import { useState, useEffect, useCallback } from 'react';
import { StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert } from 'react-native';
import { Text, View } from '@/components/Themed';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';

const VISION_OPTIONS = [
  { key: 'completely_blind', label: 'Completely blind', icon: 'eye-slash' as const },
  { key: 'low_vision', label: 'Low vision', icon: 'low-vision' as const },
  { key: 'skip', label: 'Prefer not to say', icon: 'user-secret' as const },
];

const MOBILITY_OPTIONS = [
  { key: 'white_cane', label: 'White cane', icon: 'minus' as const },
  { key: 'guide_dog', label: 'Guide dog', icon: 'paw' as const },
  { key: 'wheelchair', label: 'Wheelchair', icon: 'wheelchair' as const },
];

const ASSISTANCE_OPTIONS = [
  { key: 'finding_platform', label: 'Finding the platform', icon: 'map-signs' as const },
  { key: 'boarding_train', label: 'Boarding the train', icon: 'train' as const },
  { key: 'finding_seat', label: 'Finding a seat', icon: 'ticket' as const },
  { key: 'guidance_station', label: 'Guidance inside station', icon: 'building' as const },
  { key: 'announcements', label: 'Assistance with announcements', icon: 'bullhorn' as const },
];

const LANGUAGE_OPTIONS = [
  { key: 'dutch', label: 'Dutch', icon: 'comment' as const },
  { key: 'english', label: 'English', icon: 'comment' as const },
  { key: 'french', label: 'French', icon: 'comment' as const },
];

const CONTACT_OPTIONS = [
  { key: 'chat', label: 'In-app chat', icon: 'comment' as const },
  { key: 'phone', label: 'Phone call', icon: 'phone' as const },
  { key: 'sms', label: 'SMS', icon: 'envelope' as const },
];

const STATIONS = [
  'Brussels-Central',
  'Brussels-Midi',
  'Brussels-North',
  'Antwerp-Central',
  'Ghent-Sint-Pieters',
  'Bruges',
  'Leuven',
  'Liège-Guillemins',
  'Charleroi-South',
  'Namur',
  'Mechelen',
  'Ostend',
  'Hasselt',
  'Mons',
  'Kortrijk',
];

const DAY_OPTIONS = [
  { key: 0, label: 'Sun' },
  { key: 1, label: 'Mon' },
  { key: 2, label: 'Tue' },
  { key: 3, label: 'Wed' },
  { key: 4, label: 'Thu' },
  { key: 5, label: 'Fri' },
  { key: 6, label: 'Sat' },
];

const TIME_SLOTS = [
  '06:00', '07:00', '08:00', '09:00', '10:00', '11:00',
  '12:00', '13:00', '14:00', '15:00', '16:00', '17:00',
  '18:00', '19:00', '20:00', '21:00', '22:00',
];

interface AvailabilityWindow {
  dow: number;
  start: string;
  end: string;
}

interface PreferredRoute {
  from: string;
  to: string;
}

export default function ProfileScreen() {
  const colorScheme = useColorScheme();
  const tintColor = Colors[colorScheme ?? 'light'].tint;
  const textColor = Colors[colorScheme ?? 'light'].text;
  const { user, signOut } = useAuth();

  // Profile info editing
  const [email, setEmail] = useState(user?.email ?? '');
  const [phone, setPhone] = useState(user?.phone ?? '');
  const [isEditingProfile, setIsEditingProfile] = useState(false);
  const [isSavingProfile, setIsSavingProfile] = useState(false);

  // Preferences state (travelers only)
  const [visualImpairment, setVisualImpairment] = useState<string | null>(null);
  const [mobilityAids, setMobilityAids] = useState<string[]>([]);
  const [assistanceNeeds, setAssistanceNeeds] = useState<string[]>([]);
  const [language, setLanguage] = useState<string | null>(null);
  const [isSavingPrefs, setIsSavingPrefs] = useState(false);
  const [prefsChanged, setPrefsChanged] = useState(false);

  // Track original values to detect changes
  const [origPrefs, setOrigPrefs] = useState({
    visualImpairment: null as string | null,
    mobilityAids: [] as string[],
    assistanceNeeds: [] as string[],
    language: null as string | null,
  });

  const isTraveler = user?.userType === 'traveler';
  const isVolunteer = user?.userType === 'volunteer';

  // Volunteer profile state
  const [volunteerAvailability, setVolunteerAvailability] = useState<AvailabilityWindow[]>([]);
  const [volunteerRoutes, setVolunteerRoutes] = useState<PreferredRoute[]>([]);
  const [volunteerLanguages, setVolunteerLanguages] = useState<string[]>([]);
  const [volunteerAssistance, setVolunteerAssistance] = useState<string[]>([]);
  const [volunteerContact, setVolunteerContact] = useState<string | null>(null);
  const [isSavingVolunteer, setIsSavingVolunteer] = useState(false);
  const [volunteerChanged, setVolunteerChanged] = useState(false);

  const [origVolunteerPrefs, setOrigVolunteerPrefs] = useState({
    availability: [] as AvailabilityWindow[],
    routes: [] as PreferredRoute[],
    languages: [] as string[],
    assistance: [] as string[],
    contact: null as string | null,
  });

  // New availability form state
  const [newAvailDay, setNewAvailDay] = useState<number | null>(null);
  const [newAvailStart, setNewAvailStart] = useState('');
  const [newAvailEnd, setNewAvailEnd] = useState('');

  // New route form state
  const [routeDropdownOpen, setRouteDropdownOpen] = useState(false);
  const [newRouteFrom, setNewRouteFrom] = useState('');
  const [newRouteTo, setNewRouteTo] = useState('');

  const loadTravelerPreferences = useCallback(async () => {
    if (!user || !isTraveler) return;
    const { data } = await supabase
      .from('vip_profile')
      .select('preferences, mobility_aids')
      .eq('user_id', user.id)
      .maybeSingle();

    if (data) {
      let parsedPrefs: { visual_impairment?: string; assistance_needs?: string[]; language?: string } = {};
      let parsedMobility: string[] = [];

      if (data.preferences) {
        try {
          parsedPrefs = typeof data.preferences === 'string' ? JSON.parse(data.preferences) : data.preferences;
        } catch { /* ignore */ }
      }
      if (data.mobility_aids) {
        try {
          parsedMobility = typeof data.mobility_aids === 'string' ? JSON.parse(data.mobility_aids) : data.mobility_aids;
        } catch { /* ignore */ }
      }

      const vi = parsedPrefs.visual_impairment ?? null;
      const an = parsedPrefs.assistance_needs ?? [];
      const lang = parsedPrefs.language ?? null;

      setVisualImpairment(vi);
      setMobilityAids(parsedMobility);
      setAssistanceNeeds(an);
      setLanguage(lang);
      setOrigPrefs({ visualImpairment: vi, mobilityAids: parsedMobility, assistanceNeeds: an, language: lang });
      setPrefsChanged(false);
    }
  }, [user, isTraveler]);

  const loadVolunteerProfile = useCallback(async () => {
    if (!user || !isVolunteer) return;
    const { data } = await supabase
      .from('volunteer_profile')
      .select('preferences')
      .eq('user_id', user.id)
      .maybeSingle();

    if (data) {
      let parsedPrefs: {
        availability?: AvailabilityWindow[];
        preferred_routes?: { from: string; to: string }[];
        languages?: string[];
        assistance?: string[];
        contact?: string;
        active?: boolean;
      } = {};

      if (data.preferences) {
        try {
          parsedPrefs = typeof data.preferences === 'string' ? JSON.parse(data.preferences) : data.preferences;
        } catch { /* ignore */ }
      }

      const availability = Array.isArray(parsedPrefs.availability) ? parsedPrefs.availability : [];
      const routes: PreferredRoute[] = Array.isArray(parsedPrefs.preferred_routes)
        ? parsedPrefs.preferred_routes.filter((r: { from?: string; to?: string }) => r.from && r.to)
        : [];
      const languages = Array.isArray(parsedPrefs.languages) ? parsedPrefs.languages : [];
      const assistance = Array.isArray(parsedPrefs.assistance) ? parsedPrefs.assistance : [];
      const contact = parsedPrefs.contact ?? null;

      setVolunteerAvailability(availability);
      setVolunteerRoutes(routes);
      setVolunteerLanguages(languages);
      setVolunteerAssistance(assistance);
      setVolunteerContact(contact);
      setOrigVolunteerPrefs({ availability, routes, languages, assistance, contact });
      setVolunteerChanged(false);
    }
  }, [user, isVolunteer]);

  useEffect(() => {
    loadTravelerPreferences();
  }, [loadTravelerPreferences]);

  useEffect(() => {
    loadVolunteerProfile();
  }, [loadVolunteerProfile]);

  // Detect preference changes
  useEffect(() => {
    if (!isTraveler) return;
    const changed =
      visualImpairment !== origPrefs.visualImpairment ||
      language !== origPrefs.language ||
      JSON.stringify(mobilityAids.slice().sort()) !== JSON.stringify(origPrefs.mobilityAids.slice().sort()) ||
      JSON.stringify(assistanceNeeds.slice().sort()) !== JSON.stringify(origPrefs.assistanceNeeds.slice().sort());
    setPrefsChanged(changed);
  }, [visualImpairment, mobilityAids, assistanceNeeds, language, origPrefs, isTraveler]);

  // Detect volunteer changes
  useEffect(() => {
    if (!isVolunteer) return;
    const changed =
      JSON.stringify(volunteerAvailability) !== JSON.stringify(origVolunteerPrefs.availability) ||
      JSON.stringify(volunteerRoutes) !== JSON.stringify(origVolunteerPrefs.routes) ||
      volunteerContact !== origVolunteerPrefs.contact ||
      JSON.stringify(volunteerLanguages.slice().sort()) !== JSON.stringify(origVolunteerPrefs.languages.slice().sort()) ||
      JSON.stringify(volunteerAssistance.slice().sort()) !== JSON.stringify(origVolunteerPrefs.assistance.slice().sort());
    setVolunteerChanged(changed);
  }, [
    volunteerAvailability,
    volunteerRoutes,
    volunteerLanguages,
    volunteerAssistance,
    volunteerContact,
    origVolunteerPrefs,
    isVolunteer,
  ]);

  const handleSaveProfile = async () => {
    if (!user) return;
    setIsSavingProfile(true);
    try {
      const { error } = await supabase
        .from('users')
        .update({ email: email || null, phone: phone || null })
        .eq('id', user.id);

      if (error) throw error;
      setIsEditingProfile(false);
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to save profile';
      Alert.alert('Error', message);
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleSavePreferences = async () => {
    if (!user) return;
    setIsSavingPrefs(true);
    try {
      const preferences = {
        visual_impairment: visualImpairment,
        assistance_needs: assistanceNeeds,
        language,
      };

      const { error } = await supabase
        .from('vip_profile')
        .update({ preferences, mobility_aids: mobilityAids })
        .eq('user_id', user.id);

      if (error) throw error;

      setOrigPrefs({ visualImpairment, mobilityAids, assistanceNeeds, language });
      setPrefsChanged(false);
      Alert.alert('Saved', 'Your preferences have been updated.');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to save preferences';
      Alert.alert('Error', message);
    } finally {
      setIsSavingPrefs(false);
    }
  };

  const handleSaveVolunteerProfile = async () => {
    if (!user) return;
    setIsSavingVolunteer(true);
    try {
      // Pass a plain object — Supabase handles jsonb serialization
      const preferences = {
        active: true,
        availability: volunteerAvailability,
        preferred_routes: volunteerRoutes,
        languages: volunteerLanguages,
        assistance: volunteerAssistance,
        contact: volunteerContact,
      };

      const { error } = await supabase
        .from('volunteer_profile')
        .update({ preferences })
        .eq('user_id', user.id);

      if (error) throw error;

      setOrigVolunteerPrefs({
        availability: volunteerAvailability,
        routes: volunteerRoutes,
        languages: volunteerLanguages,
        assistance: volunteerAssistance,
        contact: volunteerContact,
      });
      setVolunteerChanged(false);
      Alert.alert('Saved', 'Your volunteer profile has been updated.');
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to save volunteer profile';
      Alert.alert('Error', message);
    } finally {
      setIsSavingVolunteer(false);
    }
  };

  const toggleMultiOption = (
    current: string[],
    setter: (v: string[]) => void,
    key: string,
  ) => {
    if (current.includes(key)) {
      setter(current.filter((k) => k !== key));
    } else {
      setter([...current, key]);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut();
    } catch (err) {
      const message = err instanceof Error ? err.message : 'Failed to log out';
      Alert.alert('Error', message);
    }
  };

  return (
    <ScrollView style={styles.scrollView} contentContainerStyle={styles.scrollContent}>
      <View style={styles.container}>
        {/* Avatar & User Info */}
        <View style={styles.headerSection}>
          <View style={[styles.avatar, { backgroundColor: tintColor }]}>
            <FontAwesome name="user" size={40} color="#fff" />
          </View>
          <Text style={styles.userEmail}>{user?.email || 'No email'}</Text>
          <View
            style={[
              styles.userTypeBadge,
              { backgroundColor: isTraveler ? `${tintColor}20` : '#4CAF5020' },
            ]}
          >
            <FontAwesome
              name={isTraveler ? 'eye-slash' : 'heart'}
              size={14}
              color={isTraveler ? tintColor : '#4CAF50'}
            />
            <Text style={[styles.userTypeText, { color: isTraveler ? tintColor : '#4CAF50' }]}>
              {isTraveler ? 'Traveler' : 'Volunteer'}
            </Text>
          </View>
        </View>

        {/* Profile Info Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>Profile Information</Text>
            {!isEditingProfile ? (
              <TouchableOpacity
                onPress={() => setIsEditingProfile(true)}
                accessibilityLabel="Edit profile information"
              >
                <FontAwesome name="pencil" size={16} color={tintColor} />
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                onPress={() => {
                  setIsEditingProfile(false);
                  setEmail(user?.email ?? '');
                  setPhone(user?.phone ?? '');
                }}
                accessibilityLabel="Cancel editing"
              >
                <Text style={[styles.cancelText, { color: '#E53935' }]}>Cancel</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Email */}
          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>Email</Text>
            {isEditingProfile ? (
              <TextInput
                style={[styles.fieldInput, { color: textColor, borderColor: tintColor }]}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                placeholder="Enter email"
                placeholderTextColor="#999"
                accessibilityLabel="Email input"
              />
            ) : (
              <Text style={styles.fieldValue}>{user?.email || '-'}</Text>
            )}
          </View>

          {/* Phone */}
          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>Phone</Text>
            {isEditingProfile ? (
              <TextInput
                style={[styles.fieldInput, { color: textColor, borderColor: tintColor }]}
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                placeholder="Enter phone number"
                placeholderTextColor="#999"
                accessibilityLabel="Phone input"
              />
            ) : (
              <Text style={styles.fieldValue}>{user?.phone || 'Not set'}</Text>
            )}
          </View>

          {isEditingProfile && (
            <TouchableOpacity
              style={[styles.saveButton, { backgroundColor: tintColor }]}
              onPress={handleSaveProfile}
              disabled={isSavingProfile}
              accessibilityRole="button"
              accessibilityLabel="Save profile changes"
            >
              <Text style={styles.saveButtonText}>
                {isSavingProfile ? 'Saving...' : 'Save Changes'}
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Traveler Preferences */}
        {isTraveler && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Preferences</Text>

            {/* Visual Impairment */}
            <Text style={styles.prefGroupLabel}>Visual impairment</Text>
            <View style={styles.optionsList}>
              {VISION_OPTIONS.map((opt) => {
                const selected = visualImpairment === opt.key;
                return (
                  <TouchableOpacity
                    key={opt.key}
                    style={[
                      styles.optionCard,
                      selected && { borderColor: tintColor, backgroundColor: `${tintColor}10` },
                    ]}
                    onPress={() => setVisualImpairment(opt.key)}
                    accessibilityRole="radio"
                    accessibilityState={{ selected }}
                    accessibilityLabel={opt.label}
                  >
                    <FontAwesome name={opt.icon} size={20} color={selected ? tintColor : '#999'} />
                    <Text style={[styles.optionLabel, selected && { color: tintColor, fontWeight: '600' }]}>
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Mobility Aids */}
            <Text style={styles.prefGroupLabel}>Mobility aids</Text>
            <Text style={styles.prefGroupHint}>Select all that apply</Text>
            <View style={styles.optionsList}>
              {MOBILITY_OPTIONS.map((opt) => {
                const selected = mobilityAids.includes(opt.key);
                return (
                  <TouchableOpacity
                    key={opt.key}
                    style={[
                      styles.optionCard,
                      selected && { borderColor: tintColor, backgroundColor: `${tintColor}10` },
                    ]}
                    onPress={() => toggleMultiOption(mobilityAids, setMobilityAids, opt.key)}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: selected }}
                    accessibilityLabel={opt.label}
                  >
                    <FontAwesome name={opt.icon} size={20} color={selected ? tintColor : '#999'} />
                    <Text style={[styles.optionLabel, selected && { color: tintColor, fontWeight: '600' }]}>
                      {opt.label}
                    </Text>
                    {selected && (
                      <FontAwesome name="check-circle" size={20} color={tintColor} style={styles.checkIcon} />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Assistance Needs */}
            <Text style={styles.prefGroupLabel}>Assistance needs</Text>
            <Text style={styles.prefGroupHint}>Select all that apply</Text>
            <View style={styles.optionsList}>
              {ASSISTANCE_OPTIONS.map((opt) => {
                const selected = assistanceNeeds.includes(opt.key);
                return (
                  <TouchableOpacity
                    key={opt.key}
                    style={[
                      styles.optionCard,
                      selected && { borderColor: tintColor, backgroundColor: `${tintColor}10` },
                    ]}
                    onPress={() => toggleMultiOption(assistanceNeeds, setAssistanceNeeds, opt.key)}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: selected }}
                    accessibilityLabel={opt.label}
                  >
                    <FontAwesome name={opt.icon} size={18} color={selected ? tintColor : '#999'} />
                    <Text style={[styles.optionLabel, selected && { color: tintColor, fontWeight: '600' }]}>
                      {opt.label}
                    </Text>
                    {selected && (
                      <FontAwesome name="check-circle" size={20} color={tintColor} style={styles.checkIcon} />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Language */}
            <Text style={styles.prefGroupLabel}>Preferred language</Text>
            <View style={styles.optionsList}>
              {LANGUAGE_OPTIONS.map((opt) => {
                const selected = language === opt.key;
                return (
                  <TouchableOpacity
                    key={opt.key}
                    style={[
                      styles.optionCard,
                      selected && { borderColor: tintColor, backgroundColor: `${tintColor}10` },
                    ]}
                    onPress={() => setLanguage(opt.key)}
                    accessibilityRole="radio"
                    accessibilityState={{ selected }}
                    accessibilityLabel={opt.label}
                  >
                    <FontAwesome name={opt.icon} size={20} color={selected ? tintColor : '#999'} />
                    <Text style={[styles.optionLabel, selected && { color: tintColor, fontWeight: '600' }]}>
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {/* Save Preferences Button */}
            {prefsChanged && (
              <TouchableOpacity
                style={[styles.saveButton, { backgroundColor: tintColor }]}
                onPress={handleSavePreferences}
                disabled={isSavingPrefs}
                accessibilityRole="button"
                accessibilityLabel="Save preference changes"
              >
                <Text style={styles.saveButtonText}>
                  {isSavingPrefs ? 'Saving...' : 'Save Preferences'}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Volunteer Profile */}
        {isVolunteer && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>Volunteer Profile</Text>

            <View style={styles.infoCard}>
              <Text style={styles.infoTitle}>Why this matters</Text>
              <Text style={styles.infoText}>
                Your profile helps match you with travelers who need last-minute assistance
                without NMBS 24-hour reservations. Set your availability and preferred stations
                so we can find the right trips for you.
              </Text>
            </View>

            {/* Availability Windows */}
            <Text style={styles.prefGroupLabel}>Availability windows</Text>
            <Text style={styles.prefGroupHint}>Add time slots when you can volunteer</Text>

            {volunteerAvailability.map((window, index) => (
              <View key={index} style={styles.availabilityRow}>
                <Text style={styles.availabilityDayLabel}>
                  {DAY_OPTIONS.find(d => d.key === window.dow)?.label ?? '?'}
                </Text>
                <Text style={styles.availabilityTimeLabel}>
                  {window.start} - {window.end}
                </Text>
                <TouchableOpacity
                  onPress={() => {
                    setVolunteerAvailability(prev => prev.filter((_, i) => i !== index));
                  }}
                  accessibilityLabel="Remove this availability window"
                  style={styles.removeButton}
                >
                  <FontAwesome name="times-circle" size={20} color="#E53935" />
                </TouchableOpacity>
              </View>
            ))}

            {/* Add availability window */}
            <View style={styles.addAvailabilitySection}>
              <Text style={styles.addAvailabilityLabel}>Day</Text>
              <ScrollView horizontal showsHorizontalScrollIndicator={false} style={styles.dayScroll}>
                <View style={styles.dayRow}>
                  {DAY_OPTIONS.map((day) => (
                    <TouchableOpacity
                      key={day.key}
                      style={[
                        styles.dayChip,
                        newAvailDay === day.key && { backgroundColor: tintColor },
                      ]}
                      onPress={() => setNewAvailDay(day.key)}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: newAvailDay === day.key }}
                      accessibilityLabel={day.label}
                    >
                      <Text style={[
                        styles.dayChipText,
                        newAvailDay === day.key && { color: '#fff' },
                      ]}>
                        {day.label}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>
              </ScrollView>

              <View style={styles.timeRow}>
                <View style={styles.timePickerGroup}>
                  <Text style={styles.addAvailabilityLabel}>From</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    <View style={styles.timeChipRow}>
                      {TIME_SLOTS.map((t) => (
                        <TouchableOpacity
                          key={`start-${t}`}
                          style={[
                            styles.timeChip,
                            newAvailStart === t && { backgroundColor: tintColor },
                          ]}
                          onPress={() => setNewAvailStart(t)}
                          accessibilityLabel={`Start time ${t}`}
                        >
                          <Text style={[
                            styles.timeChipText,
                            newAvailStart === t && { color: '#fff' },
                          ]}>
                            {t}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </ScrollView>
                </View>

                <View style={styles.timePickerGroup}>
                  <Text style={styles.addAvailabilityLabel}>To</Text>
                  <ScrollView horizontal showsHorizontalScrollIndicator={false}>
                    <View style={styles.timeChipRow}>
                      {TIME_SLOTS.map((t) => (
                        <TouchableOpacity
                          key={`end-${t}`}
                          style={[
                            styles.timeChip,
                            newAvailEnd === t && { backgroundColor: tintColor },
                          ]}
                          onPress={() => setNewAvailEnd(t)}
                          accessibilityLabel={`End time ${t}`}
                        >
                          <Text style={[
                            styles.timeChipText,
                            newAvailEnd === t && { color: '#fff' },
                          ]}>
                            {t}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                  </ScrollView>
                </View>
              </View>

              <TouchableOpacity
                style={[styles.addButton, { borderColor: tintColor }]}
                onPress={() => {
                  if (newAvailDay === null) {
                    Alert.alert('Select a day', 'Please pick a day of the week.');
                    return;
                  }
                  if (!newAvailStart || !newAvailEnd) {
                    Alert.alert('Select times', 'Please pick a start and end time.');
                    return;
                  }
                  if (newAvailStart >= newAvailEnd) {
                    Alert.alert('Invalid range', 'End time must be after start time.');
                    return;
                  }
                  setVolunteerAvailability(prev => [
                    ...prev,
                    { dow: newAvailDay!, start: newAvailStart, end: newAvailEnd },
                  ]);
                  setNewAvailDay(null);
                  setNewAvailStart('');
                  setNewAvailEnd('');
                }}
                accessibilityRole="button"
                accessibilityLabel="Add availability window"
              >
                <FontAwesome name="plus" size={14} color={tintColor} />
                <Text style={[styles.addButtonText, { color: tintColor }]}>Add Window</Text>
              </TouchableOpacity>
            </View>

            {/* Preferred Routes */}
            <Text style={styles.prefGroupLabel}>Preferred routes</Text>
            <Text style={styles.prefGroupHint}>Add station pairs you can help with</Text>

            {/* Existing routes */}
            {volunteerRoutes.map((route, index) => (
              <View key={index} style={styles.availabilityRow}>
                <Text style={[styles.routeLabel, { flex: 1 }]}>
                  {route.from} <FontAwesome name="arrow-right" size={12} color="#999" /> {route.to}
                </Text>
                <TouchableOpacity
                  onPress={() => setVolunteerRoutes(prev => prev.filter((_, i) => i !== index))}
                  accessibilityLabel={`Remove route ${route.from} to ${route.to}`}
                  style={styles.removeButton}
                >
                  <FontAwesome name="times-circle" size={20} color="#E53935" />
                </TouchableOpacity>
              </View>
            ))}

            {/* Add route form */}
            <TouchableOpacity
              style={[styles.dropdownToggle, { borderColor: tintColor }]}
              onPress={() => setRouteDropdownOpen(prev => !prev)}
              accessibilityRole="button"
              accessibilityLabel="Add a route"
            >
              <FontAwesome name="plus" size={14} color={tintColor} />
              <Text style={[styles.dropdownToggleText, { color: tintColor }]}>
                {routeDropdownOpen ? 'Close' : 'Add a route'}
              </Text>
              <FontAwesome
                name={routeDropdownOpen ? 'chevron-up' : 'chevron-down'}
                size={12}
                color={tintColor}
              />
            </TouchableOpacity>

            {routeDropdownOpen && (
              <View style={styles.routeFormContainer}>
                <Text style={styles.addAvailabilityLabel}>From</Text>
                <View style={styles.dropdownList}>
                  {STATIONS.map((station) => (
                    <TouchableOpacity
                      key={`from-${station}`}
                      style={[
                        styles.dropdownItem,
                        newRouteFrom === station && { backgroundColor: `${tintColor}10` },
                      ]}
                      onPress={() => setNewRouteFrom(station)}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: newRouteFrom === station }}
                      accessibilityLabel={station}
                    >
                      <FontAwesome
                        name={newRouteFrom === station ? 'dot-circle-o' : 'circle-o'}
                        size={16}
                        color={newRouteFrom === station ? tintColor : '#999'}
                      />
                      <Text style={[
                        styles.dropdownItemText,
                        newRouteFrom === station && { color: tintColor, fontWeight: '600' },
                      ]}>
                        {station}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <Text style={[styles.addAvailabilityLabel, { marginTop: 8 }]}>To</Text>
                <View style={styles.dropdownList}>
                  {STATIONS.filter(s => s !== newRouteFrom).map((station) => (
                    <TouchableOpacity
                      key={`to-${station}`}
                      style={[
                        styles.dropdownItem,
                        newRouteTo === station && { backgroundColor: `${tintColor}10` },
                      ]}
                      onPress={() => setNewRouteTo(station)}
                      accessibilityRole="radio"
                      accessibilityState={{ selected: newRouteTo === station }}
                      accessibilityLabel={station}
                    >
                      <FontAwesome
                        name={newRouteTo === station ? 'dot-circle-o' : 'circle-o'}
                        size={16}
                        color={newRouteTo === station ? tintColor : '#999'}
                      />
                      <Text style={[
                        styles.dropdownItemText,
                        newRouteTo === station && { color: tintColor, fontWeight: '600' },
                      ]}>
                        {station}
                      </Text>
                    </TouchableOpacity>
                  ))}
                </View>

                <TouchableOpacity
                  style={[styles.addButton, { borderColor: tintColor, marginTop: 8 }]}
                  onPress={() => {
                    if (!newRouteFrom) {
                      Alert.alert('Select departure', 'Please pick a departure station.');
                      return;
                    }
                    if (!newRouteTo) {
                      Alert.alert('Select arrival', 'Please pick an arrival station.');
                      return;
                    }
                    const exists = volunteerRoutes.some(
                      r => r.from === newRouteFrom && r.to === newRouteTo
                    );
                    if (exists) {
                      Alert.alert('Duplicate', 'This route is already added.');
                      return;
                    }
                    setVolunteerRoutes(prev => [...prev, { from: newRouteFrom, to: newRouteTo }]);
                    setNewRouteFrom('');
                    setNewRouteTo('');
                  }}
                  accessibilityRole="button"
                  accessibilityLabel="Add route"
                >
                  <FontAwesome name="plus" size={14} color={tintColor} />
                  <Text style={[styles.addButtonText, { color: tintColor }]}>Add Route</Text>
                </TouchableOpacity>
              </View>
            )}

            <Text style={styles.prefGroupLabel}>Languages you speak</Text>
            <Text style={styles.prefGroupHint}>Select all that apply</Text>
            <View style={styles.optionsList}>
              {LANGUAGE_OPTIONS.map((opt) => {
                const selected = volunteerLanguages.includes(opt.key);
                return (
                  <TouchableOpacity
                    key={opt.key}
                    style={[
                      styles.optionCard,
                      selected && { borderColor: tintColor, backgroundColor: `${tintColor}10` },
                    ]}
                    onPress={() => toggleMultiOption(volunteerLanguages, setVolunteerLanguages, opt.key)}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: selected }}
                    accessibilityLabel={opt.label}
                  >
                    <FontAwesome name={opt.icon} size={20} color={selected ? tintColor : '#999'} />
                    <Text style={[styles.optionLabel, selected && { color: tintColor, fontWeight: '600' }]}>
                      {opt.label}
                    </Text>
                    {selected && (
                      <FontAwesome name="check-circle" size={20} color={tintColor} style={styles.checkIcon} />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.prefGroupLabel}>Comfortable assisting with</Text>
            <Text style={styles.prefGroupHint}>Select all that apply</Text>
            <View style={styles.optionsList}>
              {ASSISTANCE_OPTIONS.map((opt) => {
                const selected = volunteerAssistance.includes(opt.key);
                return (
                  <TouchableOpacity
                    key={opt.key}
                    style={[
                      styles.optionCard,
                      selected && { borderColor: tintColor, backgroundColor: `${tintColor}10` },
                    ]}
                    onPress={() => toggleMultiOption(volunteerAssistance, setVolunteerAssistance, opt.key)}
                    accessibilityRole="checkbox"
                    accessibilityState={{ checked: selected }}
                    accessibilityLabel={opt.label}
                  >
                    <FontAwesome name={opt.icon} size={18} color={selected ? tintColor : '#999'} />
                    <Text style={[styles.optionLabel, selected && { color: tintColor, fontWeight: '600' }]}>
                      {opt.label}
                    </Text>
                    {selected && (
                      <FontAwesome name="check-circle" size={20} color={tintColor} style={styles.checkIcon} />
                    )}
                  </TouchableOpacity>
                );
              })}
            </View>

            <Text style={styles.prefGroupLabel}>Preferred contact</Text>
            <View style={styles.optionsList}>
              {CONTACT_OPTIONS.map((opt) => {
                const selected = volunteerContact === opt.key;
                return (
                  <TouchableOpacity
                    key={opt.key}
                    style={[
                      styles.optionCard,
                      selected && { borderColor: tintColor, backgroundColor: `${tintColor}10` },
                    ]}
                    onPress={() => setVolunteerContact(opt.key)}
                    accessibilityRole="radio"
                    accessibilityState={{ selected }}
                    accessibilityLabel={opt.label}
                  >
                    <FontAwesome name={opt.icon} size={20} color={selected ? tintColor : '#999'} />
                    <Text style={[styles.optionLabel, selected && { color: tintColor, fontWeight: '600' }]}>
                      {opt.label}
                    </Text>
                  </TouchableOpacity>
                );
              })}
            </View>

            {volunteerChanged && (
              <TouchableOpacity
                style={[styles.saveButton, { backgroundColor: tintColor }]}
                onPress={handleSaveVolunteerProfile}
                disabled={isSavingVolunteer}
                accessibilityRole="button"
                accessibilityLabel="Save volunteer profile changes"
              >
                <Text style={styles.saveButtonText}>
                  {isSavingVolunteer ? 'Saving...' : 'Save Volunteer Profile'}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Log Out */}
        <TouchableOpacity
          style={styles.logoutButton}
          onPress={handleLogout}
          accessibilityRole="button"
          accessibilityLabel="Log out of your account"
        >
          <FontAwesome name="sign-out" size={20} color="#E53935" />
          <Text style={styles.logoutText}>Log Out</Text>
        </TouchableOpacity>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    paddingBottom: 40,
  },
  container: {
    flex: 1,
    padding: 20,
  },
  headerSection: {
    alignItems: 'center',
    paddingVertical: 24,
  },
  avatar: {
    width: 90,
    height: 90,
    borderRadius: 45,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  userEmail: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  userTypeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 8,
  },
  userTypeText: {
    fontSize: 14,
    fontWeight: '600',
  },
  section: {
    marginBottom: 24,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(128, 128, 128, 0.2)',
    padding: 16,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 16,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  cancelText: {
    fontSize: 14,
    fontWeight: '500',
  },
  fieldContainer: {
    marginBottom: 16,
  },
  fieldLabel: {
    fontSize: 13,
    fontWeight: '600',
    opacity: 0.6,
    marginBottom: 4,
    textTransform: 'uppercase',
  },
  fieldValue: {
    fontSize: 16,
  },
  fieldInput: {
    fontSize: 16,
    borderWidth: 1.5,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 10,
  },
  prefGroupLabel: {
    fontSize: 15,
    fontWeight: '600',
    marginTop: 12,
    marginBottom: 4,
  },
  prefGroupHint: {
    fontSize: 13,
    opacity: 0.5,
    marginBottom: 8,
  },
  optionsList: {
    gap: 8,
    marginBottom: 8,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(128, 128, 128, 0.3)',
    borderRadius: 10,
    padding: 14,
    gap: 12,
  },
  optionLabel: {
    fontSize: 15,
    fontWeight: '500',
    flex: 1,
  },
  checkIcon: {
    marginLeft: 'auto',
  },
  infoCard: {
    borderRadius: 12,
    padding: 12,
    backgroundColor: 'rgba(47, 149, 220, 0.08)',
    marginBottom: 16,
  },
  infoTitle: {
    fontSize: 15,
    fontWeight: '600',
    marginBottom: 6,
  },
  infoText: {
    fontSize: 13,
    opacity: 0.7,
    lineHeight: 18,
  },
  availabilityRow: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(128, 128, 128, 0.08)',
    borderRadius: 10,
    padding: 12,
    marginBottom: 8,
    gap: 8,
  },
  availabilityDayLabel: {
    fontSize: 14,
    fontWeight: '600',
    width: 36,
  },
  availabilityTimeLabel: {
    fontSize: 14,
    flex: 1,
    opacity: 0.7,
  },
  removeButton: {
    padding: 4,
  },
  addAvailabilitySection: {
    marginBottom: 16,
    gap: 8,
  },
  addAvailabilityLabel: {
    fontSize: 13,
    fontWeight: '500',
    opacity: 0.6,
    marginBottom: 4,
  },
  dayScroll: {
    flexGrow: 0,
  },
  dayRow: {
    flexDirection: 'row',
    gap: 6,
  },
  dayChip: {
    paddingHorizontal: 12,
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: 'rgba(128, 128, 128, 0.3)',
  },
  dayChipText: {
    fontSize: 13,
    fontWeight: '500',
  },
  timeRow: {
    gap: 8,
  },
  timePickerGroup: {
    gap: 2,
  },
  timeChipRow: {
    flexDirection: 'row',
    gap: 6,
  },
  timeChip: {
    paddingHorizontal: 10,
    paddingVertical: 6,
    borderRadius: 6,
    borderWidth: 1,
    borderColor: 'rgba(128, 128, 128, 0.3)',
  },
  timeChipText: {
    fontSize: 12,
    fontWeight: '500',
  },
  addButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1.5,
    gap: 6,
    marginTop: 4,
  },
  addButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  routeLabel: {
    fontSize: 14,
    fontWeight: '500',
  },
  routeFormContainer: {
    marginBottom: 8,
  },
  dropdownToggle: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 10,
    borderWidth: 1.5,
    gap: 8,
    marginBottom: 8,
  },
  dropdownToggleText: {
    fontSize: 14,
    fontWeight: '600',
  },
  dropdownList: {
    borderWidth: 1,
    borderColor: 'rgba(128, 128, 128, 0.2)',
    borderRadius: 10,
    overflow: 'hidden',
    marginBottom: 8,
  },
  dropdownItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 14,
    paddingVertical: 12,
    gap: 10,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(128, 128, 128, 0.1)',
  },
  dropdownItemText: {
    fontSize: 14,
    fontWeight: '500',
  },
  saveButton: {
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 16,
  },
  saveButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  logoutButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    marginTop: 8,
    gap: 10,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#E5393520',
  },
  logoutText: {
    color: '#E53935',
    fontSize: 16,
    fontWeight: '600',
  },
});
