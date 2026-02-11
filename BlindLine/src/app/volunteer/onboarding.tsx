import { useState } from 'react';
import {
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  TextInput,
  KeyboardAvoidingView,
  Platform,
  Alert,
} from 'react-native';
import { Text, View } from '@/components/Themed';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { router } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import { createVolunteerProfile } from '@/lib/volunteerService';
import { BELGIAN_STATIONS } from '@/types/database';

const EXPERIENCE_LEVELS = [
  { id: 'none', label: 'No prior experience', icon: 'star-o' },
  { id: 'some', label: 'Some experience with assisted travel', icon: 'star-half-o' },
  { id: 'experienced', label: 'Experienced volunteer', icon: 'star' },
];

export default function VolunteerOnboardingScreen() {
  const colorScheme = useColorScheme();
  const { user } = useAuth();
  const tintColor = Colors[colorScheme ?? 'light'].tint;
  const textColor = Colors[colorScheme ?? 'light'].text;
  const volunteerColor = '#4CAF50';

  const [step, setStep] = useState(1);
  const [experience, setExperience] = useState<string>('');
  const [selectedStations, setSelectedStations] = useState<string[]>([]);
  const [availability, setAvailability] = useState<string>('');
  const [motivation, setMotivation] = useState<string>('');
  const [isLoading, setIsLoading] = useState(false);

  const toggleStation = (station: string) => {
    setSelectedStations(prev =>
      prev.includes(station)
        ? prev.filter(s => s !== station)
        : [...prev, station]
    );
  };

  const handleComplete = async () => {
    if (!user) {
      Alert.alert('Error', 'You must be logged in to become a volunteer');
      return;
    }

    setIsLoading(true);
    try {
      await createVolunteerProfile(user.id, experience, {
        preferred_stations: selectedStations,
        availability,
        motivation,
      });

      Alert.alert(
        'Welcome to BlindLine!',
        'You are now registered as a volunteer. You can start helping travelers right away!',
        [
          {
            text: 'Start Helping',
            onPress: () => router.replace('/volunteer/browse'),
          },
        ]
      );
    } catch (error) {
      Alert.alert('Error', 'Failed to create volunteer profile. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  const renderStep1 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Tell us about your experience</Text>
      <Text style={styles.stepDescription}>
        This helps us match you with travelers who need your specific skills
      </Text>

      <View style={styles.optionsContainer}>
        {EXPERIENCE_LEVELS.map(level => (
          <TouchableOpacity
            key={level.id}
            style={[
              styles.optionCard,
              experience === level.id && { borderColor: volunteerColor, backgroundColor: `${volunteerColor}10` },
            ]}
            onPress={() => setExperience(level.id)}
            accessibilityRole="button"
            accessibilityState={{ selected: experience === level.id }}
          >
            <FontAwesome
              name={level.icon as any}
              size={28}
              color={experience === level.id ? volunteerColor : '#999'}
            />
            <Text style={[
              styles.optionText,
              experience === level.id && { color: volunteerColor, fontWeight: '600' },
            ]}>
              {level.label}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.inputContainer}>
        <Text style={styles.inputLabel}>Why do you want to volunteer? (Optional)</Text>
        <TextInput
          style={[styles.textArea, { color: textColor, borderColor: volunteerColor }]}
          placeholder="Share your motivation..."
          placeholderTextColor="#999"
          multiline
          numberOfLines={4}
          value={motivation}
          onChangeText={setMotivation}
          accessibilityLabel="Motivation text input"
        />
      </View>
    </View>
  );

  const renderStep2 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Preferred Stations</Text>
      <Text style={styles.stepDescription}>
        Select stations where you frequently travel or are comfortable helping
      </Text>

      <View style={styles.stationsGrid}>
        {BELGIAN_STATIONS.map(station => (
          <TouchableOpacity
            key={station}
            style={[
              styles.stationChip,
              selectedStations.includes(station) && {
                backgroundColor: volunteerColor,
                borderColor: volunteerColor
              },
            ]}
            onPress={() => toggleStation(station)}
            accessibilityRole="checkbox"
            accessibilityState={{ checked: selectedStations.includes(station) }}
          >
            <Text style={[
              styles.stationText,
              selectedStations.includes(station) && { color: '#fff' },
            ]}>
              {station}
            </Text>
          </TouchableOpacity>
        ))}
      </View>
    </View>
  );

  const renderStep3 = () => (
    <View style={styles.stepContainer}>
      <Text style={styles.stepTitle}>Your Availability</Text>
      <Text style={styles.stepDescription}>
        Let travelers know when you're typically available
      </Text>

      <View style={styles.availabilityOptions}>
        {['Weekday mornings', 'Weekday evenings', 'Weekends', 'Flexible'].map(option => (
          <TouchableOpacity
            key={option}
            style={[
              styles.availabilityChip,
              availability === option && {
                backgroundColor: volunteerColor,
                borderColor: volunteerColor
              },
            ]}
            onPress={() => setAvailability(option)}
            accessibilityRole="radio"
            accessibilityState={{ selected: availability === option }}
          >
            <Text style={[
              styles.availabilityText,
              availability === option && { color: '#fff' },
            ]}>
              {option}
            </Text>
          </TouchableOpacity>
        ))}
      </View>

      <View style={styles.summaryCard}>
        <Text style={styles.summaryTitle}>Your Volunteer Profile</Text>
        <View style={styles.summaryRow}>
          <FontAwesome name="star" size={16} color={volunteerColor} />
          <Text style={styles.summaryText}>
            Experience: {EXPERIENCE_LEVELS.find(e => e.id === experience)?.label || 'Not selected'}
          </Text>
        </View>
        <View style={styles.summaryRow}>
          <FontAwesome name="map-marker" size={16} color={volunteerColor} />
          <Text style={styles.summaryText}>
            {selectedStations.length} preferred station{selectedStations.length !== 1 ? 's' : ''}
          </Text>
        </View>
        <View style={styles.summaryRow}>
          <FontAwesome name="clock-o" size={16} color={volunteerColor} />
          <Text style={styles.summaryText}>
            {availability || 'No availability set'}
          </Text>
        </View>
      </View>
    </View>
  );

  return (
    <KeyboardAvoidingView
      style={styles.keyboardView}
      behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
    >
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        keyboardShouldPersistTaps="handled"
      >
        <View style={styles.container}>
          {/* Header */}
          <View style={styles.header}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={() => step > 1 ? setStep(step - 1) : router.back()}
              accessibilityLabel={step > 1 ? 'Go to previous step' : 'Go back'}
            >
              <FontAwesome name="arrow-left" size={20} color={textColor} />
            </TouchableOpacity>
            <View style={styles.headerCenter}>
              <View style={[styles.headerIcon, { backgroundColor: `${volunteerColor}20` }]}>
                <FontAwesome name="heart" size={24} color={volunteerColor} />
              </View>
              <Text style={styles.headerTitle}>Become a Volunteer</Text>
            </View>
            <View style={styles.headerRight} />
          </View>

          {/* Progress Indicator */}
          <View style={styles.progressContainer}>
            {[1, 2, 3].map(i => (
              <View key={i} style={styles.progressItem}>
                <View
                  style={[
                    styles.progressDot,
                    { backgroundColor: i <= step ? volunteerColor : '#ddd' },
                  ]}
                >
                  {i < step ? (
                    <FontAwesome name="check" size={12} color="#fff" />
                  ) : (
                    <Text style={[styles.progressNumber, i <= step && { color: '#fff' }]}>
                      {i}
                    </Text>
                  )}
                </View>
                {i < 3 && (
                  <View
                    style={[
                      styles.progressLine,
                      { backgroundColor: i < step ? volunteerColor : '#ddd' },
                    ]}
                  />
                )}
              </View>
            ))}
          </View>

          {/* Step Content */}
          {step === 1 && renderStep1()}
          {step === 2 && renderStep2()}
          {step === 3 && renderStep3()}

          {/* Navigation Buttons */}
          <View style={styles.navigationButtons}>
            {step < 3 ? (
              <TouchableOpacity
                style={[
                  styles.nextButton,
                  { backgroundColor: volunteerColor },
                  (step === 1 && !experience) && styles.buttonDisabled,
                ]}
                onPress={() => setStep(step + 1)}
                disabled={step === 1 && !experience}
                accessibilityRole="button"
              >
                <Text style={styles.nextButtonText}>Continue</Text>
                <FontAwesome name="arrow-right" size={16} color="#fff" />
              </TouchableOpacity>
            ) : (
              <TouchableOpacity
                style={[
                  styles.nextButton,
                  { backgroundColor: volunteerColor },
                  isLoading && styles.buttonDisabled,
                ]}
                onPress={handleComplete}
                disabled={isLoading}
                accessibilityRole="button"
              >
                <Text style={styles.nextButtonText}>
                  {isLoading ? 'Creating Profile...' : 'Complete Registration'}
                </Text>
                <FontAwesome name="check" size={16} color="#fff" />
              </TouchableOpacity>
            )}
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
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 24,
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
  headerCenter: {
    alignItems: 'center',
  },
  headerIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 8,
  },
  headerTitle: {
    fontSize: 18,
    fontWeight: '600',
  },
  headerRight: {
    width: 44,
  },
  progressContainer: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: 32,
  },
  progressItem: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  progressDot: {
    width: 32,
    height: 32,
    borderRadius: 16,
    alignItems: 'center',
    justifyContent: 'center',
  },
  progressNumber: {
    fontSize: 14,
    fontWeight: '600',
    color: '#999',
  },
  progressLine: {
    width: 40,
    height: 3,
    marginHorizontal: 4,
  },
  stepContainer: {
    flex: 1,
  },
  stepTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  stepDescription: {
    fontSize: 16,
    opacity: 0.7,
    marginBottom: 24,
    lineHeight: 22,
  },
  optionsContainer: {
    gap: 12,
    marginBottom: 24,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: 'rgba(128, 128, 128, 0.3)',
    gap: 16,
  },
  optionText: {
    fontSize: 16,
    flex: 1,
  },
  inputContainer: {
    marginBottom: 16,
  },
  inputLabel: {
    fontSize: 14,
    fontWeight: '600',
    marginBottom: 8,
  },
  textArea: {
    borderWidth: 1.5,
    borderRadius: 12,
    padding: 14,
    fontSize: 16,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  stationsGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    gap: 10,
  },
  stationChip: {
    paddingHorizontal: 14,
    paddingVertical: 10,
    borderRadius: 20,
    borderWidth: 1,
    borderColor: 'rgba(128, 128, 128, 0.3)',
  },
  stationText: {
    fontSize: 14,
  },
  availabilityOptions: {
    gap: 12,
    marginBottom: 24,
  },
  availabilityChip: {
    paddingVertical: 14,
    paddingHorizontal: 20,
    borderRadius: 12,
    borderWidth: 1.5,
    borderColor: 'rgba(128, 128, 128, 0.3)',
    alignItems: 'center',
  },
  availabilityText: {
    fontSize: 16,
  },
  summaryCard: {
    padding: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(76, 175, 80, 0.3)',
    backgroundColor: 'rgba(76, 175, 80, 0.05)',
    gap: 12,
  },
  summaryTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 8,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  summaryText: {
    fontSize: 14,
    flex: 1,
  },
  navigationButtons: {
    marginTop: 24,
    paddingBottom: 20,
  },
  nextButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 16,
    borderRadius: 28,
    gap: 10,
  },
  nextButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  buttonDisabled: {
    opacity: 0.5,
  },
});
