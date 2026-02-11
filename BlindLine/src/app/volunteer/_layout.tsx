import { Stack } from 'expo-router';

export default function VolunteerLayout() {
  return (
    <Stack
      screenOptions={{
        headerShown: true,
        headerStyle: {
          backgroundColor: '#4CAF50',
        },
        headerTintColor: '#fff',
        headerTitleStyle: {
          fontWeight: 'bold',
        },
      }}
    >
      <Stack.Screen
        name="onboarding"
        options={{
          title: 'Become a Volunteer',
          headerShown: false,
        }}
      />
      <Stack.Screen
        name="browse"
        options={{
          title: 'Help Travelers',
        }}
      />
    </Stack>
  );
}
