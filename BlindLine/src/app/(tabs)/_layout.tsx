/**
 * Bottom tab bar layout for the main authenticated app.
 *
 * The tab bar is role-aware: tabs are conditionally shown or hidden based on
 * whether the user is a traveler or volunteer. The `href: null` pattern in
 * Expo Router hides a tab from the bar while still registering its route.
 *
 * Traveler tabs:
 *   - Home (index) — request a trip
 *   - My Trips (two) — view and manage booked trips
 *   - Profile (profile) — edit preferences and account info
 *
 * Volunteer tabs:
 *   - Home (index) — shared home screen (shows volunteer-specific content)
 *   - Available Trips (volunteer-home) — browse and offer help for pending trips
 *   - My Volunteering (volunteer-trips) — manage accepted/pending matches
 *   - Profile (profile) — edit availability and preferences
 *
 * TabBarIcon is a small helper to apply consistent sizing and bottom margin
 * adjustment to all FontAwesome icons in the tab bar.
 */
import React from 'react';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Tabs } from 'expo-router';

import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { useClientOnlyValue } from '@/components/useClientOnlyValue';
import { useAuth } from '@/context/AuthContext';
import { useTranslation } from 'react-i18next';

/**
 * Renders a FontAwesome icon for the tab bar with consistent size and positioning.
 *
 * @param props - icon name and color passed down from Expo Router's tab renderer
 */
function TabBarIcon(props: {
  name: React.ComponentProps<typeof FontAwesome>['name'];
  color: string;
}) {
  return <FontAwesome size={28} style={{ marginBottom: -3 }} {...props} />;
}

export default function TabLayout() {
  const { t } = useTranslation();
  const colorScheme = useColorScheme();
  const { user } = useAuth();
  const isVolunteer = user?.userType === 'volunteer';

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: Colors[colorScheme ?? 'light'].tint,
        // useClientOnlyValue prevents SSR mismatch when headers differ per platform
        headerShown: useClientOnlyValue(false, true),
      }}>
      {/* Home — shown to all users; content differs based on userType */}
      <Tabs.Screen
        name="index"
        options={{
          title: t('tabs.home'),
          tabBarIcon: ({ color }) => <TabBarIcon name="home" color={color} />,
        }}
      />

      {/* My Trips — travelers only; hidden from volunteers via href: null */}
      <Tabs.Screen
        name="two"
        options={{
          title: t('tabs.my_trips'),
          tabBarIcon: ({ color }) => <TabBarIcon name="road" color={color} />,
          href: isVolunteer ? null : undefined,
        }}
      />

      {/* Available Trips — volunteers only; hidden from travelers via href: null */}
      <Tabs.Screen
        name="volunteer-home"
        options={{
          title: t('tabs.volunteer'),
          tabBarIcon: ({ color }) => <TabBarIcon name="handshake-o" color={color} />,
          href: isVolunteer ? undefined : null,
        }}
      />

      {/* My Volunteering — volunteers only; hidden from travelers via href: null */}
      <Tabs.Screen
        name="volunteer-trips"
        options={{
          title: t('tabs.my_volunteering'),
          tabBarIcon: ({ color }) => <TabBarIcon name="list-alt" color={color} />,
          href: isVolunteer ? undefined : null,
        }}
      />

      {/* Profile — shown to all users; content differs based on userType */}
      <Tabs.Screen
        name="profile"
        options={{
          title: t('tabs.profile'),
          tabBarIcon: ({ color }) => <TabBarIcon name="user" color={color} />,
        }}
      />
    </Tabs>
  );
}
