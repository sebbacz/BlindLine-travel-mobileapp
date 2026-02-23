import { useState } from 'react';
import {
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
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
import DateTimePicker from '@react-native-community/datetimepicker';

// Belgian train stations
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
  const colorScheme = useColorScheme();
  const tintColor = Colors[colorScheme ?? 'light'].tint;
  const textColor = Colors[colorScheme ?? 'light'].text;
  const { user } = useAuth();

  const [departureStation, setDepartureStation] = useState('');
  const [arrivalStation, setArrivalStation] = useState('');
  const [departureDate, setDepartureDate] = useState(new Date());
  const [showDatePicker, setShowDatePicker] = useState(false);
  const [showTimePicker, setShowTimePicker] = useState(false);
  const [showDepartureDropdown, setShowDepartureDropdown] = useState(false);
  const [showArrivalDropdown, setShowArrivalDropdown] = useState(false);
  const [showDateDropdown, setShowDateDropdown] = useState(false);
  const [showTimeDropdown, setShowTimeDropdown] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDateChange = (event: any, selectedDate?: Date) => {
    if (Platform.OS === 'android') {
      setShowDatePicker(false);
    }
    if (event?.type === 'dismissed') {
      setShowDatePicker(false);
      return;
    }
    if (selectedDate) {
      const newDate = new Date(departureDate);
      newDate.setFullYear(selectedDate.getFullYear());
      newDate.setMonth(selectedDate.getMonth());
      newDate.setDate(selectedDate.getDate());
      setDepartureDate(newDate);
    }
  };

  const handleTimeChange = (event: any, selectedTime?: Date) => {
    if (Platform.OS === 'android') {
      setShowTimePicker(false);
    }
    if (event?.type === 'dismissed') {
      setShowTimePicker(false);
      return;
    }
    if (selectedTime) {
      const newDate = new Date(departureDate);
      newDate.setHours(selectedTime.getHours());
      newDate.setMinutes(selectedTime.getMinutes());
      setDepartureDate(newDate);
    }
  };

  const filterStations = (query: string) => {
    if (!query) return STATIONS;
    return STATIONS.filter((station) =>
      station.toLowerCase().includes(query.toLowerCase())
    );
  };

  const handleSubmit = async () => {
    if (!user) return;

    // Validation
    if (!departureStation) {
      setError('Please select a departure station');
      return;
    }
    if (!arrivalStation) {
      setError('Please select an arrival station');
      return;
    }
    if (departureStation === arrivalStation) {
      setError('Departure and arrival stations cannot be the same');
      return;
    }
    if (departureDate <= new Date()) {
      setError('Please select a future date and time');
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
        'Trip Requested!',
        'Your trip request has been submitted. We will notify you when a volunteer is matched.',
        [
          {
            text: 'OK',
            onPress: () => router.back(),
          },
        ]
      );
    } catch (err: any) {
      const message = err.message || 'Failed to create trip request. Please try again.';
      setError(`Error: ${message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString('en-US', {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
      year: 'numeric',
    });
  };

  const formatTime = (date: Date) => {
    return date.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const buildDateOptions = () => {
    const today = new Date();
    const options: Date[] = [];
    for (let i = 0; i < 30; i += 1) {
      const next = new Date(today);
      next.setDate(today.getDate() + i);
      options.push(next);
    }
    return options;
  };

  const buildTimeOptions = (stepMinutes = 15) => {
    const options: Date[] = [];
    const base = new Date(departureDate);
    base.setSeconds(0);
    base.setMilliseconds(0);
    for (let hour = 0; hour < 24; hour += 1) {
      for (let minute = 0; minute < 60; minute += stepMinutes) {
        const option = new Date(base);
        option.setHours(hour, minute, 0, 0);
        options.push(option);
      }
    }
    return options;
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
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => router.back()}
              accessibilityLabel="Go back"
            >
              <FontAwesome name="arrow-left" size={20} color={textColor} />
            </TouchableOpacity>
          </View>

          {/* Title Section */}
          <View style={styles.titleSection}>
            <View style={[styles.iconContainer, { backgroundColor: `${tintColor}15` }]}>
              <FontAwesome name="train" size={32} color={tintColor} />
            </View>
            <Text style={styles.title}>Request a Trip</Text>
            <Text style={styles.subtitle}>
              Tell us where you want to go and we'll find a volunteer to accompany you
            </Text>
          </View>

          {/* Form */}
          <View style={styles.formSection}>
            {/* Departure Station */}
            <View style={[styles.inputContainer, showDepartureDropdown && styles.inputContainerRaised]}>
              <Text style={styles.inputLabel}>Departure Station</Text>
              <TouchableOpacity
                style={[styles.inputWrapper, { borderColor: tintColor }]}
                onPress={() => {
                  setShowDepartureDropdown(!showDepartureDropdown);
                  setShowArrivalDropdown(false);
                }}
              >
                <FontAwesome name="circle-o" size={16} color={tintColor} style={styles.inputIcon} />
                <Text style={[styles.inputText, !departureStation && styles.placeholder]}>
                  {departureStation || 'Select departure station'}
                </Text>
                <FontAwesome name="chevron-down" size={14} color="#999" />
              </TouchableOpacity>
              {showDepartureDropdown && (
                <View style={styles.dropdown}>
                  <ScrollView style={styles.dropdownScroll} nestedScrollEnabled>
                    {filterStations('').map((station) => (
                      <TouchableOpacity
                        key={station}
                        style={styles.dropdownItem}
                        onPress={() => {
                          setDepartureStation(station);
                          setShowDepartureDropdown(false);
                        }}
                      >
                        <Text style={styles.dropdownText}>{station}</Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              )}
            </View>

            {/* Arrival Station */}
            <View style={[styles.inputContainer, showArrivalDropdown && styles.inputContainerRaisedSecondary]}>
              <Text style={styles.inputLabel}>Arrival Station</Text>
              <TouchableOpacity
                style={[styles.inputWrapper, { borderColor: tintColor }]}
                onPress={() => {
                  setShowArrivalDropdown(!showArrivalDropdown);
                  setShowDepartureDropdown(false);
                }}
              >
                <FontAwesome name="map-marker" size={18} color={tintColor} style={styles.inputIcon} />
                <Text style={[styles.inputText, !arrivalStation && styles.placeholder]}>
                  {arrivalStation || 'Select arrival station'}
                </Text>
                <FontAwesome name="chevron-down" size={14} color="#999" />
              </TouchableOpacity>
              {showArrivalDropdown && (
                <View style={styles.dropdown}>
                  <ScrollView style={styles.dropdownScroll} nestedScrollEnabled>
                    {filterStations('').map((station) => (
                      <TouchableOpacity
                        key={station}
                        style={styles.dropdownItem}
                        onPress={() => {
                          setArrivalStation(station);
                          setShowArrivalDropdown(false);
                        }}
                      >
                        <Text style={styles.dropdownText}>{station}</Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              )}
            </View>

            {/* Date Selection */}
            <View style={[styles.inputContainer, showDateDropdown && styles.inputContainerRaised]}>
              <Text style={styles.inputLabel}>Departure Date</Text>
              <TouchableOpacity
                style={[styles.inputWrapper, { borderColor: tintColor }]}
                onPress={() => {
                  setShowDateDropdown(!showDateDropdown);
                  setShowTimeDropdown(false);
                  setShowDepartureDropdown(false);
                  setShowArrivalDropdown(false);
                }}
              >
                <FontAwesome name="calendar" size={16} color={tintColor} style={styles.inputIcon} />
                <Text style={styles.inputText}>{formatDate(departureDate)}</Text>
                <FontAwesome name="chevron-down" size={14} color="#999" />
              </TouchableOpacity>
              {showDateDropdown && (
                <View style={styles.dropdown}>
                  <ScrollView style={styles.dropdownScroll} nestedScrollEnabled>
                    {buildDateOptions().map((dateOption) => (
                      <TouchableOpacity
                        key={dateOption.toISOString()}
                        style={styles.dropdownItem}
                        onPress={() => {
                          const updated = new Date(departureDate);
                          updated.setFullYear(dateOption.getFullYear());
                          updated.setMonth(dateOption.getMonth());
                          updated.setDate(dateOption.getDate());
                          setDepartureDate(updated);
                          setShowDateDropdown(false);
                        }}
                      >
                        <Text style={styles.dropdownText}>{formatDate(dateOption)}</Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              )}
            </View>

            {/* Time Selection */}
            <View style={[styles.inputContainer, showTimeDropdown && styles.inputContainerRaisedSecondary]}>
              <Text style={styles.inputLabel}>Departure Time</Text>
              <TouchableOpacity
                style={[styles.inputWrapper, { borderColor: tintColor }]}
                onPress={() => {
                  setShowTimeDropdown(!showTimeDropdown);
                  setShowDateDropdown(false);
                  setShowDepartureDropdown(false);
                  setShowArrivalDropdown(false);
                }}
              >
                <FontAwesome name="clock-o" size={18} color={tintColor} style={styles.inputIcon} />
                <Text style={styles.inputText}>{formatTime(departureDate)}</Text>
                <FontAwesome name="chevron-down" size={14} color="#999" />
              </TouchableOpacity>
              {showTimeDropdown && (
                <View style={styles.dropdown}>
                  <ScrollView style={styles.dropdownScroll} nestedScrollEnabled>
                    {buildTimeOptions().map((timeOption) => (
                      <TouchableOpacity
                        key={timeOption.toISOString()}
                        style={styles.dropdownItem}
                        onPress={() => {
                          const updated = new Date(departureDate);
                          updated.setHours(timeOption.getHours());
                          updated.setMinutes(timeOption.getMinutes());
                          setDepartureDate(updated);
                          setShowTimeDropdown(false);
                        }}
                      >
                        <Text style={styles.dropdownText}>{formatTime(timeOption)}</Text>
                      </TouchableOpacity>
                    ))}
                  </ScrollView>
                </View>
              )}
            </View>

            {/* Error Message */}
            {error && (
              <View style={styles.errorContainer}>
                <FontAwesome name="exclamation-circle" size={16} color="#E53935" />
                <Text style={styles.errorText}>{error}</Text>
              </View>
            )}

            {/* Submit Button */}
            <TouchableOpacity
              style={[styles.submitButton, { backgroundColor: tintColor }]}
              onPress={handleSubmit}
              disabled={isLoading}
              accessibilityLabel="Submit trip request"
            >
              {isLoading ? (
                <ActivityIndicator color="#fff" />
              ) : (
                <>
                  <FontAwesome name="paper-plane" size={18} color="#fff" />
                  <Text style={styles.submitButtonText}>Request Trip</Text>
                </>
              )}
            </TouchableOpacity>
          </View>

          {/* Info Section */}
          <View style={styles.infoSection}>
            <Text style={styles.infoTitle}>What happens next?</Text>
            <View style={styles.infoItem}>
              <View style={[styles.infoNumber, { backgroundColor: tintColor }]}>
                <Text style={styles.infoNumberText}>1</Text>
              </View>
              <Text style={styles.infoText}>
                Your request will be visible to all available volunteers
              </Text>
            </View>
            <View style={styles.infoItem}>
              <View style={[styles.infoNumber, { backgroundColor: tintColor }]}>
                <Text style={styles.infoNumberText}>2</Text>
              </View>
              <Text style={styles.infoText}>
                A volunteer traveling a similar route will offer to help
              </Text>
            </View>
            <View style={styles.infoItem}>
              <View style={[styles.infoNumber, { backgroundColor: tintColor }]}>
                <Text style={styles.infoNumberText}>3</Text>
              </View>
              <Text style={styles.infoText}>
                You'll be notified and can view your match in "My Trips"
              </Text>
            </View>
          </View>
        </View>
      </ScrollView>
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
  header: {
    marginBottom: 16,
  },
  backButton: {
    width: 44,
    height: 44,
    borderRadius: 22,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
    borderColor: 'rgba(128, 128, 128, 0.3)',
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
    zIndex: 1,
    position: 'relative',
  },
  inputContainerRaised: {
    zIndex: 30,
  },
  inputContainerRaisedSecondary: {
    zIndex: 20,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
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
  placeholder: {
    opacity: 0.5,
  },
  dropdown: {
    position: 'absolute',
    top: 78,
    left: 0,
    right: 0,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(128, 128, 128, 0.3)',
    maxHeight: 200,
    zIndex: 1000,
    elevation: 5,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
  },
  dropdownScroll: {
    maxHeight: 200,
  },
  dropdownItem: {
    paddingVertical: 12,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(128, 128, 128, 0.1)',
  },
  dropdownText: {
    fontSize: 16,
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
    borderWidth: 1,
    borderRadius: 10,
    paddingHorizontal: 12,
    paddingVertical: 6,
    marginTop: 6,
    marginBottom: 10,
  },
  pickerDoneText: {
    fontSize: 14,
    fontWeight: '600',
  },
});
