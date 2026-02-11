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
import { Link, router } from 'expo-router';
import { useAuth } from '@/context/AuthContext';

export default function RegisterScreen() {
  const colorScheme = useColorScheme();
  const { signUp } = useAuth();
  const tintColor = Colors[colorScheme ?? 'light'].tint;
  const textColor = Colors[colorScheme ?? 'light'].text;

  const [userType, setUserType] = useState<'traveler' | 'volunteer' | null>(null);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  const handleRegister = async () => {
    // Validation
    if (!userType) {
      Alert.alert('Error', 'Please select whether you are a traveler or volunteer');
      return;
    }

    if (!fullName.trim()) {
      Alert.alert('Error', 'Please enter your full name');
      return;
    }

    if (!email.trim()) {
      Alert.alert('Error', 'Please enter your email address');
      return;
    }

    if (!password) {
      Alert.alert('Error', 'Please enter a password');
      return;
    }

    if (password.length < 6) {
      Alert.alert('Error', 'Password must be at least 6 characters long');
      return;
    }

    if (password !== confirmPassword) {
      Alert.alert('Error', 'Passwords do not match');
      return;
    }

    setIsLoading(true);
    try {
      await signUp({
        email: email.trim(),
        password,
        fullName: fullName.trim(),
        phone: phone.trim(),
        userType,
      });

      Alert.alert(
        'Registration Successful!',
        'Welcome to BlindLine! You can now start using the app.',
        [
          {
            text: 'Continue',
            onPress: () => router.replace('/(tabs)'),
          },
        ]
      );
    } catch (error: any) {
      console.error('Registration error:', error);

      if (error.message === 'CONFIRMATION_REQUIRED') {
        Alert.alert(
          'Check Your Email',
          'We sent you a confirmation email. Please click the link in your email to activate your account, then try signing in.',
          [
            {
              text: 'Resend Email',
              onPress: async () => {
                try {
                  const { resendConfirmation } = await import('@/lib/authService');
                  await resendConfirmation(email.trim());
                  Alert.alert('Email Sent', 'Confirmation email sent again. Please check your inbox.');
                } catch (resendError) {
                  Alert.alert('Error', 'Failed to resend confirmation email.');
                }
              },
            },
            {
              text: 'Go to Login',
              onPress: () => router.push('/(auth)/login'),
            },
          ]
        );
        return;
      }

      let errorMessage = 'Registration failed. Please try again.';

      if (error.message?.includes('User already registered')) {
        errorMessage = 'An account with this email already exists. Please sign in instead.';
      } else if (error.message?.includes('Invalid email')) {
        errorMessage = 'Please enter a valid email address.';
      } else if (error.message?.includes('Password')) {
        errorMessage = 'Password must be at least 6 characters long.';
      } else if (error.message) {
        errorMessage = error.message;
      }

      Alert.alert('Registration Failed', errorMessage);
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
            <Link href="/(auth)/login" asChild>
              <TouchableOpacity
                style={styles.backButton}
                accessibilityLabel="Go back to login"
              >
                <FontAwesome name="arrow-left" size={20} color={textColor} />
              </TouchableOpacity>
            </Link>
          </View>

          {/* Logo Section */}
          <View style={styles.logoSection}>
            <View style={[styles.logoContainer, { backgroundColor: `${tintColor}15` }]}>
              <FontAwesome
                name="train"
                size={40}
                color={tintColor}
                accessibilityLabel="BlindLine train logo"
              />
            </View>
            <Text style={styles.formTitle}>Create Account</Text>
            <Text style={styles.formSubtitle}>Join the BlindLine community</Text>
          </View>

          {/* User Type Selection */}
          <View style={styles.userTypeSection}>
            <Text style={styles.inputLabel}>I am registering as:</Text>
            <View style={styles.userTypeButtons}>
              <TouchableOpacity
                style={[
                  styles.userTypeButton,
                  userType === 'traveler' && { borderColor: tintColor, backgroundColor: `${tintColor}10` },
                ]}
                onPress={() => setUserType('traveler')}
                accessibilityRole="button"
                accessibilityState={{ selected: userType === 'traveler' }}
                accessibilityLabel="Register as a traveler who needs assistance"
              >
                <FontAwesome
                  name="eye-slash"
                  size={24}
                  color={userType === 'traveler' ? tintColor : '#999'}
                />
                <Text
                  style={[
                    styles.userTypeText,
                    userType === 'traveler' && { color: tintColor, fontWeight: '600' },
                  ]}
                >
                  Traveler
                </Text>
                <Text style={styles.userTypeSubtext}>I need assistance</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={[
                  styles.userTypeButton,
                  userType === 'volunteer' && { borderColor: '#4CAF50', backgroundColor: 'rgba(76, 175, 80, 0.1)' },
                ]}
                onPress={() => setUserType('volunteer')}
                accessibilityRole="button"
                accessibilityState={{ selected: userType === 'volunteer' }}
                accessibilityLabel="Register as a volunteer to help travelers"
              >
                <FontAwesome
                  name="heart"
                  size={24}
                  color={userType === 'volunteer' ? '#4CAF50' : '#999'}
                />
                <Text
                  style={[
                    styles.userTypeText,
                    userType === 'volunteer' && { color: '#4CAF50', fontWeight: '600' },
                  ]}
                >
                  Volunteer
                </Text>
                <Text style={styles.userTypeSubtext}>I want to help</Text>
              </TouchableOpacity>
            </View>
          </View>

          {/* Registration Form */}
          <View style={styles.formSection}>
            {/* Full Name Input */}
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Full Name</Text>
              <View style={[styles.inputWrapper, { borderColor: tintColor }]}>
                <FontAwesome name="user" size={18} color="#999" style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, { color: textColor }]}
                  placeholder="Enter your full name"
                  placeholderTextColor="#999"
                  autoCapitalize="words"
                  autoComplete="name"
                  value={fullName}
                  onChangeText={setFullName}
                  accessibilityLabel="Full name input field"
                />
              </View>
            </View>

            {/* Email Input */}
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Email</Text>
              <View style={[styles.inputWrapper, { borderColor: tintColor }]}>
                <FontAwesome name="envelope" size={16} color="#999" style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, { color: textColor }]}
                  placeholder="Enter your email"
                  placeholderTextColor="#999"
                  keyboardType="email-address"
                  autoCapitalize="none"
                  autoComplete="email"
                  value={email}
                  onChangeText={setEmail}
                  accessibilityLabel="Email input field"
                />
              </View>
            </View>

            {/* Phone Input */}
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Phone Number</Text>
              <View style={[styles.inputWrapper, { borderColor: tintColor }]}>
                <FontAwesome name="phone" size={18} color="#999" style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, { color: textColor }]}
                  placeholder="+32 XXX XX XX XX"
                  placeholderTextColor="#999"
                  keyboardType="phone-pad"
                  autoComplete="tel"
                  value={phone}
                  onChangeText={setPhone}
                  accessibilityLabel="Phone number input field"
                />
              </View>
            </View>

            {/* Password Input */}
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Password</Text>
              <View style={[styles.inputWrapper, { borderColor: tintColor }]}>
                <FontAwesome name="lock" size={18} color="#999" style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, { color: textColor }]}
                  placeholder="Create a password"
                  placeholderTextColor="#999"
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoComplete="new-password"
                  value={password}
                  onChangeText={setPassword}
                  accessibilityLabel="Password input field"
                />
                <TouchableOpacity
                  onPress={() => setShowPassword(!showPassword)}
                  accessibilityLabel={showPassword ? 'Hide password' : 'Show password'}
                  style={styles.eyeButton}
                >
                  <FontAwesome
                    name={showPassword ? 'eye' : 'eye-slash'}
                    size={18}
                    color="#999"
                  />
                </TouchableOpacity>
              </View>
            </View>

            {/* Confirm Password Input */}
            <View style={styles.inputContainer}>
              <Text style={styles.inputLabel}>Confirm Password</Text>
              <View style={[styles.inputWrapper, { borderColor: tintColor }]}>
                <FontAwesome name="lock" size={18} color="#999" style={styles.inputIcon} />
                <TextInput
                  style={[styles.input, { color: textColor }]}
                  placeholder="Confirm your password"
                  placeholderTextColor="#999"
                  secureTextEntry={!showPassword}
                  autoCapitalize="none"
                  autoComplete="new-password"
                  value={confirmPassword}
                  onChangeText={setConfirmPassword}
                  accessibilityLabel="Confirm password input field"
                />
              </View>
            </View>

            {/* Terms and Conditions */}
            <View style={styles.termsContainer}>
              <Text style={styles.termsText}>
                By registering, you agree to our{' '}
                <Text style={[styles.termsLink, { color: tintColor }]}>Terms of Service</Text>
                {' '}and{' '}
                <Text style={[styles.termsLink, { color: tintColor }]}>Privacy Policy</Text>
              </Text>
            </View>

            {/* Register Button */}
            <TouchableOpacity
              style={[
                styles.registerButton,
                { backgroundColor: userType === 'volunteer' ? '#4CAF50' : tintColor },
              ]}
              onPress={handleRegister}
              disabled={isLoading || !userType}
              accessibilityRole="button"
              accessibilityLabel="Create your account"
            >
              {isLoading ? (
                <Text style={styles.registerButtonText}>Creating Account...</Text>
              ) : (
                <Text style={styles.registerButtonText}>Create Account</Text>
              )}
            </TouchableOpacity>
          </View>

          {/* Login Link */}
          <View style={styles.loginSection}>
            <Text style={styles.loginText}>Already have an account? </Text>
            <Link href="/(auth)/login" asChild>
              <TouchableOpacity accessibilityLabel="Sign in to existing account">
                <Text style={[styles.loginLink, { color: tintColor }]}>Sign In</Text>
              </TouchableOpacity>
            </Link>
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
    padding: 24,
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
  logoSection: {
    alignItems: 'center',
    marginBottom: 24,
  },
  logoContainer: {
    width: 70,
    height: 70,
    borderRadius: 35,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  formTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  formSubtitle: {
    fontSize: 16,
    opacity: 0.6,
  },
  userTypeSection: {
    marginBottom: 20,
  },
  userTypeButtons: {
    flexDirection: 'row',
    gap: 12,
  },
  userTypeButton: {
    flex: 1,
    borderWidth: 1.5,
    borderColor: 'rgba(128, 128, 128, 0.3)',
    borderRadius: 12,
    padding: 16,
    alignItems: 'center',
    gap: 8,
  },
  userTypeText: {
    fontSize: 16,
    fontWeight: '500',
  },
  userTypeSubtext: {
    fontSize: 12,
    opacity: 0.6,
  },
  formSection: {
    marginBottom: 20,
  },
  inputContainer: {
    marginBottom: 14,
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
  input: {
    flex: 1,
    fontSize: 16,
    height: '100%',
  },
  eyeButton: {
    padding: 8,
  },
  termsContainer: {
    marginTop: 8,
    marginBottom: 20,
  },
  termsText: {
    fontSize: 13,
    opacity: 0.7,
    lineHeight: 20,
    textAlign: 'center',
  },
  termsLink: {
    fontWeight: '600',
  },
  registerButton: {
    height: 52,
    borderRadius: 26,
    alignItems: 'center',
    justifyContent: 'center',
  },
  registerButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  loginSection: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    marginTop: 16,
  },
  loginText: {
    fontSize: 16,
    opacity: 0.7,
  },
  loginLink: {
    fontSize: 16,
    fontWeight: '600',
  },
});
