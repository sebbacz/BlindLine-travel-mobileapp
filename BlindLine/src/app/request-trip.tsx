/**
 * Request Trip modal screen — where travelers create a new trip assistance request.
 *
 * Form fields:
 *   - Departure station (from 15 Belgian stations, selected via AccessiblePickerModal)
 *   - Arrival station (same list, must differ from departure)
 *   - Departure date (DateTimePicker, must be in the future)
 *   - Departure time (separate DateTimePicker)
 *
 * Favorite stations: on mount, the traveler's past trip history is queried to find
 * the top 2 most-used departure and arrival stations. These appear as quick-tap badges
 * above the station dropdowns, saving repeat users from re-selecting common stations.
 *
 * Submission: calls `createTripRequest`, which inserts a `trip_request` row with
 * status=PENDING. The DB trigger `trg_match_on_trip_insert` immediately fires
 * `create_matches_for_trip` server-side — the client never calls that RPC directly.
 * After success, redirects to "My Trips" (tabs/two) via Alert OK handler.
 *
 * iOS/Android date picker differences:
 *   - Android: system dismisses picker on selection (`setShowDatePicker(false)`)
 *   - iOS: spinner stays open until "Done" is tapped (handled with a Done button)
 *
 * Accessibility: station droppers use accessibilityLabel reflecting the current value
 * so screen readers announce the selected station, not just "button".
 */
import { useState, useEffect } from 'react';
import {
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  Alert,
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
} from 'react-native';
import { Text, View } from '@/components/Themed';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { useAuth } from '@/context/AuthContext';
import { createTripRequest } from '@/services/tripService';
import { router } from 'expo-router';
import { useTranslation } from 'react-i18next';
import DateTimePicker from '@react-native-community/datetimepicker';
import { supabase } from '@/lib/supabase';
import AccessiblePickerModal from '@/components/AccessiblePickerModal';

// The 15 Belgian stations supported by the app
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

export default function RequestTripScreen() {
  const { t } = useTranslation();
  const colorScheme = useColorScheme();
  const tintColor = Colors[colorScheme ?? 'light'].tint;
  const { user } = useAuth();

  const [departureStation, setDepartureStation] = useState('');
  const [arrivalStation, setArrivalStation] = useState('');
  const [departureDate, setDepartureDate] = useState(new Date());
  // Which station modal is open: 'departure', 'arrival', or null (closed)
  const [stationModal, setStationModal] = useState<'departure' | 'arrival' | null>(null);

  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  // Top 2 most-used stations from the user's trip history (for quick selection)
  const [favoriteDepartures, setFavoriteDepartures] = useState<string[]>([]);
  const [favoriteArrivals, setFavoriteArrivals] = useState<string[]>([]);

  // On mount, fetch the user's past trips to build favorite station shortcuts.
  // Counts occurrences of each station and surfaces the top 2 as badges.
  useEffect(() => {
    const fetchFavoriteStations = async () => {
      if (!user) return;
      try {
        const { data } = await supabase
          .from('trip_request')
          .select('departure_station, arrival_station')
          .eq('vip_user_id', user.id);

        if (!data || data.length === 0) return;

        const depCount: Record<string, number> = {};
        const arrCount: Record<string, number> = {};
        data.forEach((row) => {
          depCount[row.departure_station] = (depCount[row.departure_station] || 0) + 1;
          arrCount[row.arrival_station] = (arrCount[row.arrival_station] || 0) + 1;
        });

        // Sort by frequency descending, take top 2
        const top2 = (counts: Record<string, number>) =>
          Object.entries(counts)
            .sort((a, b) => b[1] - a[1])
            .slice(0, 2)
            .map(([station]) => station);

        setFavoriteDepartures(top2(depCount));
        setFavoriteArrivals(top2(arrCount));
      } catch (err) {
        console.error('Error fetching favorites:', err);
      }
    };

    fetchFavoriteStations();
  }, [user]);

  /**
   * Validates the form and submits the trip request.
   * After successful insert, the DB trigger fires automatically on the server.
   * On success, an alert is shown and the user is redirected to "My Trips".
   */
  const handleSubmit = async () => {
    if (!user) return;

    if (!departureStation) {
      setError(t('request_trip.validation.error_dep'));
      return;
    }
    if (!arrivalStation) {
      setError(t('request_trip.validation.error_arr'));
      return;
    }
    if (departureStation === arrivalStation) {
      setError(t('request_trip.validation.error_same'));
      return;
    }
    if (departureDate <= new Date()) {
      setError(t('request_trip.validation.error_future'));
      return;
    }

    setError(null);
    setIsLoading(true);

    try {
      await createTripRequest({
        vipUserId: user.id,
        departureStation,
        arrivalStation,
        departureTime: departureDate.toISOString(),
      });

      Alert.alert(
        t('request_trip.alerts.success_title'),
        t('request_trip.alerts.success_msg'),
        // Navigate to My Trips after user taps OK so they can see the new PENDING trip
        [{ text: 'OK', onPress: () => router.replace('/(tabs)/two') }]
      );
    } catch (err: any) {
      const message = err.message || t('request_trip.alerts.error_msg');
      setError(`Error: ${message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString(undefined, {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString(undefined, {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  /**
   * Handles date picker changes, preserving the existing time component.
   * On Android, the picker auto-dismisses after selection. On iOS, it stays
   * open until the user taps "Done".
   */
  const onDateChange = (event: any, selectedDate?: Date) => {
    const currentDate = selectedDate || departureDate;
    setShowDatePicker(Platform.OS === 'ios'); // iOS: keep open; Android: auto-close
    // Preserve the time portion from the existing departureDate
    const updated = new Date(currentDate);
    updated.setHours(departureDate.getHours());
    updated.setMinutes(departureDate.getMinutes());
    setDepartureDate(updated);
  };

  /**
   * Handles time picker changes, preserving the existing date component.
   * On Android, the picker auto-dismisses after selection.
   */
  const onTimeChange = (event: any, selectedTime?: Date) => {
    const currentTime = selectedTime || departureDate;
    setShowTimePicker(Platform.OS === 'ios');
    // Preserve the date portion from the existing departureDate
    const updated = new Date(departureDate);
    updated.setHours(currentTime.getHours());
    updated.setMinutes(currentTime.getMinutes());
    setDepartureDate(updated);
  };

  return (
    <KeyboardAvoidingView
      style={styles.keyboardView}
      behavior={Platform.OS === 'ios' ? 'padding' : undefined}
    >
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
        automaticallyAdjustKeyboardInsets={true}
      >
        <View style={styles.container}>
          {/* Title Section */}
          <View style={styles.titleSection}>
            <View style={[styles.iconContainer, { backgroundColor: `${tintColor}15` }]} importantForAccessibility="no-hide-descendants">
              <FontAwesome name="train" size={32} color={tintColor} accessible={false} importantForAccessibility="no" />
            </View>
            <Text style={styles.title}>{t('request_trip.header')}</Text>
            <Text style={styles.subtitle}>{t('request_trip.subtitle')}</Text>
          </View>

          {/* Form */}
          <View style={styles.formSection}>
            {/* Departure Station — shows favorite badges if the user has trip history */}
            <View style={styles.inputContainer}>
              <View style={styles.stationLabelContainer}>
                <Text style={styles.inputLabel}>{t('request_trip.labels.departure')}</Text>
                {favoriteDepartures.length > 0 && (
                  <View style={styles.favoritesContainer}>
                    {favoriteDepartures.map((fav) => (
                      <TouchableOpacity
                        key={fav}
                        style={[styles.favoriteBadge, { backgroundColor: `${tintColor}15` }]}
                        onPress={() => setDepartureStation(fav)}
                        accessibilityRole="button"
                        accessibilityLabel={`${t('request_trip.labels.departure')}: ${fav}`}
                      >
                        <FontAwesome name="star" size={10} color={tintColor} accessible={false} />
                        <Text style={[styles.favoriteText, { color: tintColor }]}>{fav}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </View>
              <TouchableOpacity
                style={[styles.inputWrapper, { borderColor: tintColor }]}
                onPress={() => setStationModal('departure')}
                accessibilityRole="button"
                accessibilityLabel={
                  departureStation
                    ? `${t('request_trip.labels.departure')}: ${departureStation}`
                    : t('request_trip.placeholders.departure')
                }
              >
                <FontAwesome name="circle-o" size={16} color={tintColor} style={styles.inputIcon} accessible={false} />
                <Text style={[styles.inputText, !departureStation && styles.placeholderText]}>
                  {departureStation || t('request_trip.placeholders.departure')}
                </Text>
                <FontAwesome name="chevron-down" size={14} color="#999" accessible={false} />
              </TouchableOpacity>
            </View>

            {/* Arrival Station */}
            <View style={styles.inputContainer}>
              <View style={styles.stationLabelContainer}>
                <Text style={styles.inputLabel}>{t('request_trip.labels.arrival')}</Text>
                {favoriteArrivals.length > 0 && (
                  <View style={styles.favoritesContainer}>
                    {favoriteArrivals.map((fav) => (
                      <TouchableOpacity
                        key={fav}
                        style={[styles.favoriteBadge, { backgroundColor: `${tintColor}15` }]}
                        onPress={() => setArrivalStation(fav)}
                        accessibilityRole="button"
                        accessibilityLabel={`${t('request_trip.labels.arrival')}: ${fav}`}
                      >
                        <FontAwesome name="star" size={10} color={tintColor} accessible={false} />
                        <Text style={[styles.favoriteText, { color: tintColor }]}>{fav}</Text>
                      </TouchableOpacity>
                    ))}
                  </View>
                )}
              </View>
              <TouchableOpacity
                style={[styles.inputWrapper, { borderColor: tintColor }]}
                onPress={() => setStationModal('arrival')}
                accessibilityRole="button"
                accessibilityLabel={
                  arrivalStation
                    ? `${t('request_trip.labels.arrival')}: ${arrivalStation}`
                    : t('request_trip.placeholders.arrival')
                }
              >
                <FontAwesome name="map-marker" size={18} color={tintColor} style={styles.inputIcon} accessible={false} />
                <Text style={[styles.inputText, !arrivalStation && styles.placeholderText]}>
                  {arrivalStation || t('request_trip.placeholders.arrival')}
                </Text>
                <FontAwesome name="chevron-down" size={14} color="#999" accessible={false} />
              </TouchableOpacity>
            </View>

            {/* Date Selection */}
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>{t('request_trip.labels.date')}</Text>
              <TouchableOpacity
                style={[styles.inputWrapper, { borderColor: tintColor }]}
                onPress={() => {
                  setShowDatePicker(true);
                  setShowTimePicker(false); // Close time picker when date is opened
                }}
                accessibilityRole="button"
                accessibilityLabel={`${t('request_trip.labels.date')}: ${formatDate(departureDate)}`}
              >
                <FontAwesome name="calendar" size={16} color={tintColor} style={styles.inputIcon} accessible={false} />
                <Text style={styles.inputText}>{formatDate(departureDate)}</Text>
                <FontAwesome name="chevron-down" size={14} color="#999" accessible={false} />
              </TouchableOpacity>
              {showDatePicker && (
                <DateTimePicker
                  value={departureDate}
                  mode="date"
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                  onChange={onDateChange}
                  minimumDate={new Date()} // Prevent selecting past dates
                />
              )}
              {/* iOS: "Done" button to dismiss the spinner-style date picker */}
              {Platform.OS === 'ios' && showDatePicker && (
                <TouchableOpacity style={styles.pickerDone} onPress={() => setShowDatePicker(false)} accessibilityRole="button" accessibilityLabel="Done">
                  <Text style={[styles.pickerDoneText, { color: tintColor }]}>Done</Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Time Selection */}
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>{t('request_trip.labels.time')}</Text>
              <TouchableOpacity
                style={[styles.inputWrapper, { borderColor: tintColor }]}
                onPress={() => {
                  setShowTimePicker(true);
                  setShowDatePicker(false); // Close date picker when time is opened
                }}
                accessibilityRole="button"
                accessibilityLabel={`${t('request_trip.labels.time')}: ${formatTime(departureDate)}`}
              >
                <FontAwesome name="clock-o" size={18} color={tintColor} style={styles.inputIcon} accessible={false} />
                <Text style={styles.inputText}>{formatTime(departureDate)}</Text>
                <FontAwesome name="chevron-down" size={14} color="#999" accessible={false} />
              </TouchableOpacity>
              {showTimePicker && (
                <DateTimePicker
                  value={departureDate}
                  mode="time"
                  is24Hour={true}
                  display={Platform.OS === 'ios' ? 'spinner' : 'default'}
                  onChange={onTimeChange}
                />
              )}
              {/* iOS: "Done" button to dismiss the spinner-style time picker */}
              {Platform.OS === 'ios' && showTimePicker && (
                <TouchableOpacity style={styles.pickerDone} onPress={() => setShowTimePicker(false)} accessibilityRole="button" accessibilityLabel="Done">
                  <Text style={[styles.pickerDoneText, { color: tintColor }]}>Done</Text>
                </TouchableOpacity>
              )}
            </View>

            {/* Error Message — uses accessibilityRole="alert" so screen readers announce it immediately */}
            {error && (
              <View
                style={styles.errorContainer}
                accessible={true}
                accessibilityRole="alert"
                accessibilityLabel={error}
              >
                <FontAwesome name="exclamation-circle" size={16} color="#E53935" accessible={false} />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            {/* Submit Button */}
            <TouchableOpacity
              style={[styles.submitButton, { backgroundColor: tintColor }]}
              onPress={handleSubmit}
              disabled={isLoading}
              accessibilityRole="button"
              accessibilityLabel={t('request_trip.button')}
            >
              {isLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <FontAwesome name="paper-plane" size={18} color="#fff" accessible={false} />
                  <Text style={styles.submitButtonText}>{t('request_trip.button')}</Text>
                </>
              )}
            </TouchableOpacity>
          </View>

          {/* "What happens next" info section — explains the matching and journey flow */}
          <View style={styles.infoSection}>
            <Text style={styles.infoTitle}>{t('request_trip.next_steps.title')}</Text>
            <View style={styles.infoItem}>
              <View style={[styles.infoNumber, { backgroundColor: tintColor }]}>
                <Text style={styles.infoNumberText}>1</Text>
              </View>
              <Text style={styles.infoText}>{t('request_trip.next_steps.step1')}</Text>
            </View>
            <View style={styles.infoItem}>
              <View style={[styles.infoNumber, { backgroundColor: tintColor }]}>
                <Text style={styles.infoNumberText}>2</Text>
              </View>
              <Text style={styles.infoText}>{t('request_trip.next_steps.step2')}</Text>
            </View>
            <View style={styles.infoItem}>
              <View style={[styles.infoNumber, { backgroundColor: tintColor }]}>
                <Text style={styles.infoNumberText}>3</Text>
              </View>
              <Text style={styles.infoText}>{t('request_trip.next_steps.step3')}</Text>
            </View>
          </View>
        </View>
      </ScrollView>

      {/* Station picker modals — rendered outside ScrollView to overlay the screen */}
      <AccessiblePickerModal
        visible={stationModal === 'departure'}
        title={t('request_trip.labels.departure')}
        stations={STATIONS}
        onSelect={setDepartureStation}
        onClose={() => setStationModal(null)}
      />
      <AccessiblePickerModal
        visible={stationModal === 'arrival'}
        title={t('request_trip.labels.arrival')}
        stations={STATIONS}
        onSelect={setArrivalStation}
        onClose={() => setStationModal(null)}
      />
    </KeyboardAvoidingView>
  );
}

const styles = StyleSheet.create({
  keyboardView: {
    flex: 1,
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  container: {
    flex: 1,
    padding: 20,
  },
  titleSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  iconContainer: {
    width: 70,
    height: 70,
    borderRadius: 35,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  title: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  subtitle: {
    fontSize: 15,
    opacity: 0.7,
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 20,
  },
  formSection: {
    marginBottom: 24,
  },
  inputContainer: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  stationLabelContainer: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  favoritesContainer: {
    flexDirection: 'row',
    gap: 6,
  },
  favoriteBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  favoriteText: {
    fontSize: 11,
    fontWeight: '600',
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderRadius: 12,
    paddingHorizontal: 14,
    height: 50,
  },
  inputIcon: {
    marginRight: 12,
    width: 20,
    textAlign: 'center',
  },
  inputText: {
    flex: 1,
    fontSize: 16,
  },
  placeholderText: {
    color: '#999',
  },
  errorContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 16,
    padding: 12,
    backgroundColor: 'rgba(229, 57, 53, 0.1)',
    borderRadius: 8,
  },
  errorText: {
    color: '#E53935',
    fontSize: 14,
    flex: 1,
  },
  submitButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    height: 52,
    borderRadius: 26,
    gap: 10,
    marginTop: 8,
  },
  submitButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  infoSection: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(128, 128, 128, 0.2)',
  },
  infoTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 16,
  },
  infoItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 12,
    marginBottom: 12,
  },
  infoNumber: {
    width: 24,
    height: 24,
    borderRadius: 12,
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoNumberText: {
    color: '#fff',
    fontSize: 12,
    fontWeight: '600',
  },
  infoText: {
    flex: 1,
    fontSize: 14,
    opacity: 0.7,
    lineHeight: 20,
  },
  pickerDone: {
    alignSelf: 'flex-end',
    paddingHorizontal: 12,
    paddingVertical: 8,
    marginTop: 4,
  },
  pickerDoneText: {
    fontSize: 16,
    fontWeight: '600',
  },
});
