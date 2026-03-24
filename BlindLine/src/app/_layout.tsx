/**
 * Root layout for the BlindLine Expo Router application.
 *
 * This file serves as the entry point for the navigation tree. It:
 * - Loads custom fonts before rendering anything (splash screen stays visible until ready)
 * - Wraps the entire app in I18nextProvider (outermost) so all screens have access to translations
 * - Wraps the entire app in AuthProvider so auth state is globally available
 * - Delegates the actual navigation structure to RootLayoutNav (split to allow hooks inside provider)
 *
 * Navigation guard logic lives in RootLayoutNav's useEffect:
 *   - Unauthenticated users are always redirected to (auth)
 *   - Authenticated travelers without onboarding go to (onboarding)/welcome
 *   - Authenticated users with onboarding go to (tabs)
 *
 * The I18nextProvider must be the outermost wrapper because AuthProvider and screens
 * use useTranslation(), which requires the i18n context to already be mounted.
 */
import 'react-native-url-polyfill/auto';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { DarkTheme, DefaultTheme, ThemeProvider } from '@react-navigation/native';
import { useFonts } from 'expo-font';
import { Stack, useRouter, useSegments } from 'expo-router';
import * as SplashScreen from 'expo-splash-screen';
import { useEffect } from 'react';
import 'react-native-reanimated';

import { useColorScheme } from '@/components/useColorScheme';
import { AuthProvider, useAuth } from '@/context/AuthContext';
import { I18nextProvider, useTranslation } from 'react-i18next';
import i18n from '../core/i18n';

export {
  // Catch any errors thrown by the Layout component.
  ErrorBoundary,
} from 'expo-router';

export const unstable_settings = {
  // Start with the auth flow
  initialRouteName: '(auth)',
};

// Prevent the splash screen from auto-hiding before asset loading is complete.
SplashScreen.preventAutoHideAsync();

/**
 * Root layout component: loads fonts and renders providers.
 *
 * Fonts must be loaded before the navigation tree mounts, so we return null
 * while loading. Once fonts are ready, the splash screen is hidden and children render.
 */
export default function RootLayout() {
  const [loaded, error] = useFonts({
    SpaceMono: require('../../assets/fonts/SpaceMono-Regular.ttf'),
    ...FontAwesome.font,
  });

  // Expo Router uses Error Boundaries to catch errors in the navigation tree.
  useEffect(() => {
    if (error) throw error;
  }, [error]);

  useEffect(() => {
    if (loaded) {
      SplashScreen.hideAsync();
    }
  }, [loaded]);

  if (!loaded) {
    return null;
  }

  return (
    // I18nextProvider must wrap AuthProvider because AuthProvider's signUp and
    // other methods may trigger i18n-dependent UI before screens mount.
    <I18nextProvider i18n={i18n}>
      <AuthProvider>
        <RootLayoutNav />
      </AuthProvider>
    </I18nextProvider>
  );
}

/**
 * Inner navigation component — separated from RootLayout so it can consume
 * context hooks (useAuth, useTranslation) that require the providers above.
 *
 * Auth-based routing guard:
 * - This runs whenever isAuthenticated, isLoading, or route segments change.
 * - We never call router.replace() while isLoading to avoid race conditions.
 * - Volunteers skip the traveler onboarding flow entirely; they see a single
 *   volunteer-specific onboarding screen then go to profile.
 */
function RootLayoutNav() {
  const { t, i18n: i18nInstance } = useTranslation();
  const colorScheme = useColorScheme();
  const { user, isAuthenticated, isLoading } = useAuth();
  const segments = useSegments();
  const router = useRouter();

  // Sync i18n language with the user's saved preference (set during onboarding or profile).
  // This runs whenever the user record changes, keeping the language in sync after login.
  useEffect(() => {
    if (user?.preferredLanguage && user.preferredLanguage !== i18nInstance.language) {
      i18nInstance.changeLanguage(user.preferredLanguage);
    }
  }, [user?.preferredLanguage]);

  /**
   * Navigation guard: redirects users to the appropriate screen based on auth state.
   *
   * Rules:
   * 1. Not logged in + not in (auth) → go to (auth) intro screen
   * 2. Logged in + still in (auth) → check onboarding completion, then route accordingly
   * 3. Logged in + in (onboarding) + already completed → skip to tabs or profile
   * 4. Logged in + not in auth or onboarding + onboarding incomplete → force onboarding
   */
  useEffect(() => {
    if (isLoading) return;

    const inAuthGroup = segments[0] === '(auth)';
    const inOnboardingGroup = segments[0] === '(onboarding)';

    if (!isAuthenticated && !inAuthGroup) {
      // Not logged in → go to intro
      router.replace('/(auth)');
    } else if (isAuthenticated && inAuthGroup) {
      // Logged in but still in auth screens → check onboarding
      if (!user?.onboardingCompleted) {
        router.replace('/(onboarding)/welcome');
      } else {
        router.replace('/(tabs)');
      }
    } else if (isAuthenticated && inOnboardingGroup) {
      // In onboarding screens → redirect out if already completed
      if (user?.onboardingCompleted) {
        if (user?.userType === 'volunteer') {
          router.replace('/(tabs)/profile');
        } else {
          router.replace('/(tabs)');
        }
      }
    } else if (isAuthenticated && !inOnboardingGroup && !inAuthGroup) {
      // Authenticated, not in auth or onboarding → check if onboarding is needed
      if (!user?.onboardingCompleted) {
        router.replace('/(onboarding)/welcome');
      }
    }
  }, [isAuthenticated, isLoading, segments, user?.onboardingCompleted, user?.userType]);

  // Render nothing while auth state is initializing to avoid flash of wrong screen.
  if (isLoading) {
    return null;
  }

  return (
    <ThemeProvider value={colorScheme === 'dark' ? DarkTheme : DefaultTheme}>
      <Stack>
        {/* Pre-login flow: intro → landing → login → register */}
        <Stack.Screen name="(auth)" options={{ headerShown: false }} />
        {/* Traveler onboarding: welcome → vision → mobility → assistance → language */}
        <Stack.Screen name="(onboarding)" options={{ headerShown: false }} />
        {/* Main app tabs — shown after authentication + onboarding */}
        <Stack.Screen name="(tabs)" options={{ headerShown: false }} />
        {/* Modal screen for travelers to create a new trip request */}
        <Stack.Screen
          name="request-trip"
          options={{
            title: t('request_trip.header'),
            headerShown: true,
            headerBackTitle: t('common.return'),
          }}
        />
        {/* Full-screen map for volunteers to track a VIP's live GPS position */}
        <Stack.Screen
          name="traveler-location"
          options={{
            title: t('location_sharing.screen_title'),
            headerShown: true,
            headerBackTitle: t('common.return'),
          }}
        />
        <Stack.Screen name="modal" options={{ presentation: 'modal' }} />
      </Stack>
    </ThemeProvider>
  );
}
