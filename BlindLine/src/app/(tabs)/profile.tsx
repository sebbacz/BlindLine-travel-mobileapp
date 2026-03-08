import { useState, useEffect, useCallback, useMemo } from 'react';
import { StyleSheet, ScrollView, TouchableOpacity, TextInput, Alert } from 'react-native';
import { Text, View } from '@/components/Themed';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { useAuth } from '@/context/AuthContext';
import { supabase } from '@/lib/supabase';
import { useTranslation } from 'react-i18next';

export default function ProfileScreen() {
  const { t } = useTranslation();
  const colorScheme = useColorScheme();
  const tintColor = Colors[colorScheme ?? 'light'].tint;
  const textColor = Colors[colorScheme ?? 'light'].text;
  const { user, signOut } = useAuth();

  const VISION_OPTIONS = useMemo(() => [
    { key: 'completely_blind', label: t('onboarding_vision.options.completely_blind'), icon: 'eye-slash' as const },
    { key: 'low_vision', label: t('onboarding_vision.options.low_vision'), icon: 'low-vision' as const },
    { key: 'skip', label: t('onboarding_vision.options.skip'), icon: 'user-secret' as const },
  ], [t]);

  const MOBILITY_OPTIONS = useMemo(() => [
    { key: 'white_cane', label: t('onboarding_mobility.options.white_cane'), icon: 'minus' as const },
    { key: 'guide_dog', label: t('onboarding_mobility.options.guide_dog'), icon: 'paw' as const },
    { key: 'wheelchair', label: t('onboarding_mobility.options.wheelchair'), icon: 'wheelchair' as const },
  ], [t]);

  const ASSISTANCE_OPTIONS = useMemo(() => [
    { key: 'finding_platform', label: t('onboarding_assistance.options.finding_platform'), icon: 'map-signs' as const },
    { key: 'boarding_train', label: t('onboarding_assistance.options.boarding_train'), icon: 'train' as const },
    { key: 'finding_seat', label: t('onboarding_assistance.options.finding_seat'), icon: 'ticket' as const },
    { key: 'guidance_station', label: t('onboarding_assistance.options.guidance_station'), icon: 'building' as const },
    { key: 'announcements', label: t('onboarding_assistance.options.announcements'), icon: 'bullhorn' as const },
  ], [t]);

  const LANGUAGE_OPTIONS = useMemo(() => [
    { key: 'dutch', label: t('onboarding_language.options.dutch'), icon: 'comment' as const },
    { key: 'english', label: t('onboarding_language.options.english'), icon: 'comment' as const },
    { key: 'french', label: t('onboarding_language.options.french'), icon: 'comment' as const },
  ], [t]);

  const CONTACT_OPTIONS = useMemo(() => [
    { key: 'chat', label: t('profile.contact_methods.chat'), icon: 'comment' as const },
    { key: 'phone', label: t('profile.contact_methods.phone'), icon: 'phone' as const },
    { key: 'sms', label: t('profile.contact_methods.sms'), icon: 'envelope' as const },
  ], [t]);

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
  const [volunteerMotivation, setVolunteerMotivation] = useState('');
  const [volunteerExperience, setVolunteerExperience] = useState('');
  const [volunteerAvailability, setVolunteerAvailability] = useState('');
  const [volunteerStations, setVolunteerStations] = useState('');
  const [volunteerLanguages, setVolunteerLanguages] = useState<string[]>([]);
  const [volunteerAssistance, setVolunteerAssistance] = useState<string[]>([]);
  const [volunteerContact, setVolunteerContact] = useState<string | null>(null);
  const [isSavingVolunteer, setIsSavingVolunteer] = useState(false);
  const [volunteerChanged, setVolunteerChanged] = useState(false);

  const [origVolunteerPrefs, setOrigVolunteerPrefs] = useState({
    motivation: '',
    experience: '',
    availability: '',
    stations: '',
    languages: [] as string[],
    assistance: [] as string[],
    contact: null as string | null,
  });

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
      .select('experience, preferences')
      .eq('user_id', user.id)
      .maybeSingle();

    if (data) {
      let parsedPrefs: {
        motivation?: string;
        availability?: string;
        stations?: string;
        languages?: string[];
        assistance?: string[];
        contact?: string;
      } = {};

      if (data.preferences) {
        try {
          parsedPrefs = typeof data.preferences === 'string' ? JSON.parse(data.preferences) : data.preferences;
        } catch { /* ignore */ }
      }

      const motivation = parsedPrefs.motivation ?? '';
      const availability = parsedPrefs.availability ?? '';
      const stations = parsedPrefs.stations ?? '';
      const languages = parsedPrefs.languages ?? [];
      const assistance = parsedPrefs.assistance ?? [];
      const contact = parsedPrefs.contact ?? null;
      const experience = data.experience ?? '';

      setVolunteerMotivation(motivation);
      setVolunteerAvailability(availability);
      setVolunteerStations(stations);
      setVolunteerLanguages(languages);
      setVolunteerAssistance(assistance);
      setVolunteerContact(contact);
      setVolunteerExperience(experience);
      setOrigVolunteerPrefs({
        motivation,
        experience,
        availability,
        stations,
        languages,
        assistance,
        contact,
      });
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
      volunteerMotivation !== origVolunteerPrefs.motivation ||
      volunteerExperience !== origVolunteerPrefs.experience ||
      volunteerAvailability !== origVolunteerPrefs.availability ||
      volunteerStations !== origVolunteerPrefs.stations ||
      volunteerContact !== origVolunteerPrefs.contact ||
      JSON.stringify(volunteerLanguages.slice().sort()) !== JSON.stringify(origVolunteerPrefs.languages.slice().sort()) ||
      JSON.stringify(volunteerAssistance.slice().sort()) !== JSON.stringify(origVolunteerPrefs.assistance.slice().sort());
    setVolunteerChanged(changed);
  }, [
    volunteerMotivation,
    volunteerExperience,
    volunteerAvailability,
    volunteerStations,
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
      const message = err instanceof Error ? err.message : t('profile.alerts.error_profile');
      Alert.alert(t('profile.alerts.error_title'), message);
    } finally {
      setIsSavingProfile(false);
    }
  };

  const handleSavePreferences = async () => {
    if (!user) return;
    setIsSavingPrefs(true);
    try {
      const preferences = JSON.stringify({
        visual_impairment: visualImpairment,
        assistance_needs: assistanceNeeds,
        language,
      });
      const mobility = JSON.stringify(mobilityAids);

      const { error } = await supabase
        .from('vip_profile')
        .update({ preferences, mobility_aids: mobility })
        .eq('user_id', user.id);

      if (error) throw error;

      setOrigPrefs({ visualImpairment, mobilityAids, assistanceNeeds, language });
      setPrefsChanged(false);
      Alert.alert(t('profile.alerts.saved_title'), t('profile.alerts.traveler_msg'));
    } catch (err) {
      const message = err instanceof Error ? err.message : t('profile.alerts.error_prefs');
      Alert.alert(t('profile.alerts.error_title'), message);
    } finally {
      setIsSavingPrefs(false);
    }
  };

  const handleSaveVolunteerProfile = async () => {
    if (!user) return;
    setIsSavingVolunteer(true);
    try {
      const preferences = JSON.stringify({
        motivation: volunteerMotivation,
        availability: volunteerAvailability,
        stations: volunteerStations,
        languages: volunteerLanguages,
        assistance: volunteerAssistance,
        contact: volunteerContact,
      });

      const { error } = await supabase
        .from('volunteer_profile')
        .update({
          experience: volunteerExperience || null,
          preferences,
        })
        .eq('user_id', user.id);

      if (error) throw error;

      setOrigVolunteerPrefs({
        motivation: volunteerMotivation,
        experience: volunteerExperience,
        availability: volunteerAvailability,
        stations: volunteerStations,
        languages: volunteerLanguages,
        assistance: volunteerAssistance,
        contact: volunteerContact,
      });
      setVolunteerChanged(false);
      Alert.alert(t('profile.alerts.saved_title'), t('profile.alerts.volunteer_msg'));
    } catch (err) {
      const message = err instanceof Error ? err.message : t('profile.alerts.error_volunteer');
      Alert.alert(t('profile.alerts.error_title'), message);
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
      const message = err instanceof Error ? err.message : t('profile.alerts.error_logout');
      Alert.alert(t('profile.alerts.error_title'), message);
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
          <Text style={styles.userEmail}>{user?.email || t('profile.no_email')}</Text>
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
              {isTraveler ? t('profile.user_type.traveler') : t('profile.user_type.volunteer')}
            </Text>
          </View>
        </View>

        {/* Profile Info Section */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>{t('profile.sections.info')}</Text>
            {!isEditingProfile ? (
              <TouchableOpacity
                onPress={() => setIsEditingProfile(true)}
                accessibilityLabel={t('profile.actions.edit')}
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
                accessibilityLabel={t('profile.actions.cancel')}
              >
                <Text style={[styles.cancelText, { color: '#E53935' }]}>{t('profile.actions.cancel')}</Text>
              </TouchableOpacity>
            )}
          </View>

          {/* Email */}
          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>{t('profile.fields.email')}</Text>
            {isEditingProfile ? (
              <TextInput
                style={[styles.fieldInput, { color: textColor, borderColor: tintColor }]}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
                placeholder={t('profile.fields.placeholder_email')}
                placeholderTextColor="#999"
                accessibilityLabel={t('profile.fields.email')}
              />
            ) : (
              <Text style={styles.fieldValue}>{user?.email || '-'}</Text>
            )}
          </View>

          {/* Phone */}
          <View style={styles.fieldContainer}>
            <Text style={styles.fieldLabel}>{t('profile.fields.phone')}</Text>
            {isEditingProfile ? (
              <TextInput
                style={[styles.fieldInput, { color: textColor, borderColor: tintColor }]}
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                placeholder={t('profile.fields.placeholder_phone')}
                placeholderTextColor="#999"
                accessibilityLabel={t('profile.fields.phone')}
              />
            ) : (
              <Text style={styles.fieldValue}>{user?.phone || t('profile.fields.not_set')}</Text>
            )}
          </View>

          {isEditingProfile && (
            <TouchableOpacity
              style={[styles.saveButton, { backgroundColor: tintColor }]}
              onPress={handleSaveProfile}
              disabled={isSavingProfile}
              accessibilityRole="button"
              accessibilityLabel={t('profile.actions.save_changes')}
            >
              <Text style={styles.saveButtonText}>
                {isSavingProfile ? t('profile.actions.saving') : t('profile.actions.save_changes')}
              </Text>
            </TouchableOpacity>
          )}
        </View>

        {/* Traveler Preferences */}
        {isTraveler && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('profile.sections.preferences')}</Text>

            {/* Visual Impairment */}
            <Text style={styles.prefGroupLabel}>{t('onboarding_vision.question')}</Text>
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
            <Text style={styles.prefGroupLabel}>{t('onboarding_mobility.question')}</Text>
            <Text style={styles.prefGroupHint}>{t('onboarding_mobility.hint')}</Text>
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
            <Text style={styles.prefGroupLabel}>{t('onboarding_assistance.question')}</Text>
            <Text style={styles.prefGroupHint}>{t('onboarding_assistance.hint')}</Text>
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
            <Text style={styles.prefGroupLabel}>{t('onboarding_language.question')}</Text>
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
                accessibilityLabel={t('profile.actions.save_preferences')}
              >
                <Text style={styles.saveButtonText}>
                  {isSavingPrefs ? t('profile.actions.saving') : t('profile.actions.save_preferences')}
                </Text>
              </TouchableOpacity>
            )}
          </View>
        )}

        {/* Volunteer Profile */}
        {isVolunteer && (
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('profile.sections.volunteer')}</Text>

            <View style={styles.infoCard}>
              <Text style={styles.infoTitle}>{t('profile.volunteer_info.why_title')}</Text>
              <Text style={styles.infoText}>
                {t('profile.volunteer_info.why_text')}
              </Text>
            </View>

            <Text style={styles.prefGroupLabel}>{t('profile.volunteer_info.motivation_title')}</Text>
            <TextInput
              style={[styles.fieldInput, styles.notesInput, { color: textColor, borderColor: tintColor }]}
              value={volunteerMotivation}
              onChangeText={setVolunteerMotivation}
              placeholder={t('profile.volunteer_info.motivation_hint')}
              placeholderTextColor="#999"
              multiline={true}
              numberOfLines={4}
              textAlignVertical="top"
              accessibilityLabel={t('profile.volunteer_info.motivation_title')}
            />

            <Text style={styles.prefGroupLabel}>{t('profile.volunteer_info.experience_title')}</Text>
            <TextInput
              style={[styles.fieldInput, styles.notesInput, { color: textColor, borderColor: tintColor }]}
              value={volunteerExperience}
              onChangeText={setVolunteerExperience}
              placeholder={t('profile.volunteer_info.experience_hint')}
              placeholderTextColor="#999"
              multiline={true}
              numberOfLines={4}
              textAlignVertical="top"
              accessibilityLabel={t('profile.volunteer_info.experience_title')}
            />

            <Text style={styles.prefGroupLabel}>{t('profile.volunteer_info.availability_title')}</Text>
            <TextInput
              style={[styles.fieldInput, { color: textColor, borderColor: tintColor }]}
              value={volunteerAvailability}
              onChangeText={setVolunteerAvailability}
              placeholder={t('profile.volunteer_info.availability_hint')}
              placeholderTextColor="#999"
              accessibilityLabel={t('profile.volunteer_info.availability_title')}
            />

            <Text style={styles.prefGroupLabel}>{t('profile.volunteer_info.routes_title')}</Text>
            <TextInput
              style={[styles.fieldInput, { color: textColor, borderColor: tintColor }]}
              value={volunteerStations}
              onChangeText={setVolunteerStations}
              placeholder={t('profile.volunteer_info.routes_hint')}
              placeholderTextColor="#999"
              accessibilityLabel={t('profile.volunteer_info.routes_title')}
            />

            <Text style={styles.prefGroupLabel}>{t('profile.volunteer_info.languages_title')}</Text>
            <Text style={styles.prefGroupHint}>{t('profile.volunteer_info.languages_hint')}</Text>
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

            <Text style={styles.prefGroupLabel}>{t('profile.volunteer_info.assisting_title')}</Text>
            <Text style={styles.prefGroupHint}>{t('profile.volunteer_info.assisting_hint')}</Text>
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

            <Text style={styles.prefGroupLabel}>{t('profile.volunteer_info.contact_title')}</Text>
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
                accessibilityLabel={t('profile.actions.save_volunteer')}
              >
                <Text style={styles.saveButtonText}>
                  {isSavingVolunteer ? t('profile.actions.saving') : t('profile.actions.save_volunteer')}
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
          accessibilityLabel={t('profile.actions.logout')}
        >
          <FontAwesome name="sign-out" size={20} color="#E53935" />
          <Text style={styles.logoutText}>{t('profile.actions.logout')}</Text>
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
  notesInput: {
    minHeight: 90,
    marginBottom: 12,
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
