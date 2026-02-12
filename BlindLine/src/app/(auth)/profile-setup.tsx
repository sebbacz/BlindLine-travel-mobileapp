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

export default function ProfileSetupScreen() {
  const colorScheme = useColorScheme();
  const tintColor = Colors[colorScheme ?? 'light'].tint;
  const textColor = Colors[colorScheme ?? 'light'].text;

  const [selectedUserType, setSelectedUserType] = useState<'vip' | 'volunteer' | null>(null);
  const [phone, setPhone] = useState('');
  const [mobilityAids, setMobilityAids] = useState('');
  const [experience, setExperience] = useState('');
  const [preferences, setPreferences] = useState('');
  const [isLoading, setIsLoading] = useState(false);

  const { updateProfile, user } = useAuth();

  const handleSaveProfile = async () => {
    if (!selectedUserType) {
      Alert.alert('Error', 'Please select your user type');
      return;
    }

    setIsLoading(true);
    try {
      const profileData = {
        phone: phone || undefined,
        ...(selectedUserType === 'vip'
          ? { mobility_aids: mobilityAids, preferences }
          : { experience, preferences }
        ),
      };

      await updateProfile(selectedUserType, profileData);

      Alert.alert(
        'Profile Setup Complete!',
        'Your profile has been created successfully.',
        [
          {
            text: 'Continue',
            onPress: () => router.replace('/(tabs)'),
          },
        ]
      );
    } catch (error: any) {
      Alert.alert('Error', error.message || 'Failed to save profile');
    } finally {
      setIsLoading(false);
    }
  };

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
            <Text style={[styles.title, { color: textColor }]}>
              Complete Your Profile
            </Text>
            <Text style={[styles.subtitle, { color: textColor, opacity: 0.7 }]}>
              Help us personalize your experience
            </Text>
          </View>

          {/* User Type Selection */}
          <View style={styles.section}>
            <Text style={[styles.sectionTitle, { color: textColor }]}>
              I am a:
            </Text>

            <TouchableOpacity
              style={[
                styles.userTypeCard,
                selectedUserType === 'vip' && { borderColor: tintColor, borderWidth: 2 },
              ]}
              onPress={() => setSelectedUserType('vip')}
            >
              <View style={[styles.iconContainer, { backgroundColor: `${tintColor}15` }]}>
                <FontAwesome name="user" size={24} color={tintColor} />
              </View>
              <View style={styles.cardContent}>
                <Text style={[styles.cardTitle, { color: textColor }]}>
                  Person with Visual Impairment
                </Text>
                <Text style={[styles.cardSubtitle, { color: textColor, opacity: 0.7 }]}>
                  Looking for assistance with transit navigation
                </Text>
              </View>
              {selectedUserType === 'vip' && (
                <FontAwesome name="check-circle" size={24} color={tintColor} />
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[
                styles.userTypeCard,
                selectedUserType === 'volunteer' && { borderColor: tintColor, borderWidth: 2 },
              ]}
              onPress={() => setSelectedUserType('volunteer')}
            >
              <View style={[styles.iconContainer, { backgroundColor: `${tintColor}15` }]}>
                <FontAwesome name="heart" size={24} color={tintColor} />
              </View>
              <View style={styles.cardContent}>
                <Text style={[styles.cardTitle, { color: textColor }]}>
                  Volunteer Helper
                </Text>
                <Text style={[styles.cardSubtitle, { color: textColor, opacity: 0.7 }]}>
                  Ready to assist others with navigation
                </Text>
              </View>
              {selectedUserType === 'volunteer' && (
                <FontAwesome name="check-circle" size={24} color={tintColor} />
              )}
            </TouchableOpacity>
          </View>

          {/* Phone Number */}
          <View style={styles.section}>
            <Text style={[styles.label, { color: textColor }]}>
              Phone Number (Optional)
            </Text>
            <View style={styles.inputContainer}>
              <TextInput
                style={[styles.input, { color: textColor }]}
                value={phone}
                onChangeText={setPhone}
                placeholder="Enter your phone number"
                placeholderTextColor={textColor + '80'}
                keyboardType="phone-pad"
              />
            </View>
          </View>

          {/* Conditional Fields */}
          {selectedUserType === 'vip' && (
            <>
              <View style={styles.section}>
                <Text style={[styles.label, { color: textColor }]}>
                  Mobility Aids (Optional)
                </Text>
                <View style={styles.inputContainer}>
                  <TextInput
                    style={[styles.input, { color: textColor }]}
                    value={mobilityAids}
                    onChangeText={setMobilityAids}
                    placeholder="e.g., White cane, Guide dog, Wheelchair"
                    placeholderTextColor={textColor + '80'}
                    multiline
                  />
                </View>
              </View>

              <View style={styles.section}>
                <Text style={[styles.label, { color: textColor }]}>
                  Preferences (Optional)
                </Text>
                <View style={styles.inputContainer}>
                  <TextInput
                    style={[styles.multilineInput, { color: textColor }]}
                    value={preferences}
                    onChangeText={setPreferences}
                    placeholder="Any specific needs or preferences for assistance..."
                    placeholderTextColor={textColor + '80'}
                    multiline
                    numberOfLines={4}
                  />
                </View>
              </View>
            </>
          )}

          {selectedUserType === 'volunteer' && (
            <>
              <View style={styles.section}>
                <Text style={[styles.label, { color: textColor }]}>
                  Experience (Optional)
                </Text>
                <View style={styles.inputContainer}>
                  <TextInput
                    style={[styles.multilineInput, { color: textColor }]}
                    value={experience}
                    onChangeText={setExperience}
                    placeholder="Describe your experience helping people with visual impairments..."
                    placeholderTextColor={textColor + '80'}
                    multiline
                    numberOfLines={4}
                  />
                </View>
              </View>

              <View style={styles.section}>
                <Text style={[styles.label, { color: textColor }]}>
                  Preferences (Optional)
                </Text>
                <View style={styles.inputContainer}>
                  <TextInput
                    style={[styles.multilineInput, { color: textColor }]}
                    value={preferences}
                    onChangeText={setPreferences}
                    placeholder="Route preferences, availability, or other notes..."
                    placeholderTextColor={textColor + '80'}
                    multiline
                    numberOfLines={4}
                  />
                </View>
              </View>
            </>
          )}

          {/* Save Button */}
          <TouchableOpacity
            style={[
              styles.saveButton,
              { backgroundColor: tintColor },
              (!selectedUserType || isLoading) && { opacity: 0.5 },
            ]}
            onPress={handleSaveProfile}
            disabled={!selectedUserType || isLoading}
          >
            {isLoading ? (
              <Text style={styles.saveButtonText}>Saving...</Text>
            ) : (
              <Text style={styles.saveButtonText}>Complete Profile</Text>
            )}
          </TouchableOpacity>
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
    paddingHorizontal: 24,
    paddingTop: 60,
    paddingBottom: 40,
  },
  header: {
    marginBottom: 32,
    alignItems: 'center',
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 8,
    textAlign: 'center',
  },
  subtitle: {
    fontSize: 16,
    textAlign: 'center',
    paddingHorizontal: 20,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  userTypeCard: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: '#e1e1e1',
    marginBottom: 12,
    backgroundColor: 'transparent',
  },
  iconContainer: {
    width: 48,
    height: 48,
    borderRadius: 24,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  cardContent: {
    flex: 1,
  },
  cardTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  cardSubtitle: {
    fontSize: 14,
  },
  label: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 8,
  },
  inputContainer: {
    borderWidth: 1,
    borderColor: '#e1e1e1',
    borderRadius: 12,
    backgroundColor: 'transparent',
  },
  input: {
    padding: 16,
    fontSize: 16,
  },
  multilineInput: {
    padding: 16,
    fontSize: 16,
    minHeight: 100,
    textAlignVertical: 'top',
  },
  saveButton: {
    paddingVertical: 16,
    borderRadius: 12,
    alignItems: 'center',
    marginTop: 20,
  },
  saveButtonText: {
    color: 'white',
    fontSize: 16,
    fontWeight: '600',
  },
});
