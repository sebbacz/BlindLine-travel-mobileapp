/**
 * Layout for the (auth) route group: intro, landing, login, register screens.
 *
 * All auth screens share a single Stack navigator with headers hidden — each
 * screen manages its own header-like UI (logo, back button, etc.) to allow
 * full-bleed designs without a native header bar.
 *
 * This group is the initial route (set via unstable_settings in _layout.tsx)
 * so unauthenticated users always land here first.
 */
import { Stack } from 'expo-router';

export default function AuthLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: false,
      }}
    />
  );
}
