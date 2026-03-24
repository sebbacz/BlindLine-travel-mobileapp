/**
 * Layout for the (onboarding) route group — traveler preference collection flow.
 *
 * Wraps all onboarding screens in OnboardingProvider so that each step
 * (vision → mobility → assistance → language) can share and accumulate
 * collected data in a single context before submitting to Supabase at the end.
 *
 * Also includes the volunteer onboarding screen, which is a simpler single-step
 * flow that redirects volunteers to their profile page after completing.
 *
 * All screens have headers hidden — each screen renders its own progress bar
 * and navigation UI to allow full control over the onboarding visual design.
 *
 * OnboardingProvider is scoped here (not at root level) because onboarding
 * state is transient — it only needs to live for the duration of this flow.
 */
import { Stack } from 'expo-router';
import { OnboardingProvider } from '@/context/OnboardingContext';

export default function OnboardingLayout() {
  return (
    <OnboardingProvider>
      <Stack
        screenOptions={{
          headerShown: false,
        }}
      >
        <Stack.Screen name="welcome" />
        <Stack.Screen name="vision" />
        <Stack.Screen name="mobility" />
        <Stack.Screen name="assistance" />
        <Stack.Screen name="language" />
        {/* Volunteer onboarding screen — single step, redirects to profile */}
        <Stack.Screen name="volunteer" />
      </Stack>
    </OnboardingProvider>
  );
}
