import React, { useState } from 'react';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { Link, Tabs, Redirect } from 'expo-router';
import { Pressable, Modal, TouchableOpacity, StyleSheet, View as RNView, Text as RNText } from 'react-native';

import Colors from '@/constants/Colors';
import { useColorScheme } from '@/components/useColorScheme';
import { useClientOnlyValue } from '@/components/useClientOnlyValue';
import { useAuth } from '@/context/AuthContext';

// You can explore the built-in icon families and icons on the web at https://icons.expo.fyi/
function TabBarIcon(props: {
  name: React.ComponentProps<typeof FontAwesome>['name'];
  color: string;
}) {
  return <FontAwesome size={28} style={{ marginBottom: -3 }} {...props} />;
}

function UserProfileButton() {
  const colorScheme = useColorScheme();
  const { user, signOut } = useAuth();
  const [showMenu, setShowMenu] = useState(false);
  const tintColor = Colors[colorScheme ?? 'light'].tint;
  const textColor = Colors[colorScheme ?? 'light'].text;
  const bgColor = Colors[colorScheme ?? 'light'].background;

  const handleLogout = async () => {
    setShowMenu(false);
    await signOut();
  };

  return (
    <>
      <Pressable
        onPress={() => setShowMenu(true)}
        accessibilityLabel="Open user menu"
        accessibilityRole="button"
      >
        {({ pressed }) => (
          <RNView style={[styles.userButton, { backgroundColor: `${tintColor}20` }]}>
            <FontAwesome
              name="user-circle"
              size={28}
              color={tintColor}
              style={{ opacity: pressed ? 0.5 : 1 }}
            />
          </RNView>
        )}
      </Pressable>

      <Modal
        visible={showMenu}
        transparent
        animationType="fade"
        onRequestClose={() => setShowMenu(false)}
      >
        <Pressable
          style={styles.modalOverlay}
          onPress={() => setShowMenu(false)}
        >
          <RNView style={[styles.menuContainer, { backgroundColor: bgColor }]}>
            {/* User Info Section */}
            <RNView style={styles.userInfoSection}>
              <RNView style={[styles.avatarLarge, { backgroundColor: tintColor }]}>
                <FontAwesome name="user" size={32} color="#fff" />
              </RNView>
              <RNText style={[styles.userName, { color: textColor }]}>
                {user?.email || 'Guest User'}
              </RNText>
              <RNView style={[styles.userTypeBadge, {
                backgroundColor: user?.userType === 'volunteer' ? '#4CAF5020' : `${tintColor}20`
              }]}>
                <FontAwesome
                  name={user?.userType === 'volunteer' ? 'heart' : 'eye-slash'}
                  size={12}
                  color={user?.userType === 'volunteer' ? '#4CAF50' : tintColor}
                />
                <RNText style={[styles.userTypeText, {
                  color: user?.userType === 'volunteer' ? '#4CAF50' : tintColor
                }]}>
                  {user?.userType === 'volunteer' ? 'Volunteer' : 'Traveler'}
                </RNText>
              </RNView>
            </RNView>

            {/* Menu Items */}
            <RNView style={styles.menuItems}>
              <TouchableOpacity
                style={styles.menuItem}
                accessibilityLabel="Edit profile"
              >
                <FontAwesome name="edit" size={18} color={textColor} />
                <RNText style={[styles.menuItemText, { color: textColor }]}>Edit Profile</RNText>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.menuItem}
                accessibilityLabel="Settings"
              >
                <FontAwesome name="cog" size={18} color={textColor} />
                <RNText style={[styles.menuItemText, { color: textColor }]}>Settings</RNText>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.menuItem}
                accessibilityLabel="Help and support"
              >
                <FontAwesome name="question-circle" size={18} color={textColor} />
                <RNText style={[styles.menuItemText, { color: textColor }]}>Help & Support</RNText>
              </TouchableOpacity>

              <RNView style={styles.menuDivider} />

              <TouchableOpacity
                style={styles.menuItem}
                onPress={handleLogout}
                accessibilityLabel="Log out of your account"
              >
                <FontAwesome name="sign-out" size={18} color="#E53935" />
                <RNText style={[styles.menuItemText, { color: '#E53935' }]}>Log Out</RNText>
              </TouchableOpacity>
            </RNView>
          </RNView>
        </Pressable>
      </Modal>
    </>
  );
}

export default function TabLayout() {
  const colorScheme = useColorScheme();
  const { user } = useAuth();

  const isVolunteer = user?.userType === 'volunteer';
  const volunteerColor = '#4CAF50';

  return (
    <Tabs
      screenOptions={{
        tabBarActiveTintColor: isVolunteer ? volunteerColor : Colors[colorScheme ?? 'light'].tint,
        // Disable the static render of the header on web
        // to prevent a hydration error in React Navigation v6.
        headerShown: useClientOnlyValue(false, true),
      }}>
      {/* Traveler Home - visible only for travelers */}
      <Tabs.Screen
        name="index"
        options={{
          title: 'Home',
          tabBarIcon: ({ color }) => <TabBarIcon name="home" color={color} />,
          headerLeft: () => (
            <Link href="/modal" asChild>
              <Pressable>
                {({ pressed }) => (
                  <FontAwesome
                    name="info-circle"
                    size={25}
                    color={Colors[colorScheme ?? 'light'].text}
                    style={{ marginLeft: 15, opacity: pressed ? 0.5 : 1 }}
                  />
                )}
              </Pressable>
            </Link>
          ),
          headerRight: () => <UserProfileButton />,
          href: isVolunteer ? null : undefined, // Hide for volunteers
        }}
      />
      {/* Traveler Trips - visible only for travelers */}
      <Tabs.Screen
        name="two"
        options={{
          title: 'My Trips',
          tabBarIcon: ({ color }) => <TabBarIcon name="road" color={color} />,
          headerRight: () => <UserProfileButton />,
          href: isVolunteer ? null : undefined, // Hide for volunteers
        }}
      />
      {/* Volunteer Home - visible only for volunteers */}
      <Tabs.Screen
        name="volunteer-home"
        options={{
          title: 'Find Trips',
          tabBarIcon: ({ color }) => <TabBarIcon name="search" color={color} />,
          headerLeft: () => (
            <Link href="/modal" asChild>
              <Pressable>
                {({ pressed }) => (
                  <FontAwesome
                    name="info-circle"
                    size={25}
                    color={Colors[colorScheme ?? 'light'].text}
                    style={{ marginLeft: 15, opacity: pressed ? 0.5 : 1 }}
                  />
                )}
              </Pressable>
            </Link>
          ),
          headerRight: () => <UserProfileButton />,
          href: isVolunteer ? undefined : null, // Hide for travelers
        }}
      />
      {/* Volunteer Trips - visible only for volunteers */}
      <Tabs.Screen
        name="volunteer-trips"
        options={{
          title: 'My Trips',
          tabBarIcon: ({ color }) => <TabBarIcon name="heart" color={color} />,
          headerRight: () => <UserProfileButton />,
          href: isVolunteer ? undefined : null, // Hide for travelers
        }}
      />
    </Tabs>
  );
}

const styles = StyleSheet.create({
  userButton: {
    width: 40,
    height: 40,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 15,
  },
  modalOverlay: {
    flex: 1,
    backgroundColor: 'rgba(0, 0, 0, 0.5)',
    justifyContent: 'flex-start',
    alignItems: 'flex-end',
    paddingTop: 100,
    paddingRight: 16,
  },
  menuContainer: {
    width: 280,
    borderRadius: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.15,
    shadowRadius: 12,
    elevation: 8,
    overflow: 'hidden',
  },
  userInfoSection: {
    alignItems: 'center',
    paddingVertical: 24,
    paddingHorizontal: 16,
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(128, 128, 128, 0.2)',
  },
  avatarLarge: {
    width: 70,
    height: 70,
    borderRadius: 35,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  userName: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 4,
  },
  userEmail: {
    fontSize: 14,
    opacity: 0.6,
    marginBottom: 12,
  },
  userTypeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 12,
    paddingVertical: 6,
    borderRadius: 20,
    gap: 6,
  },
  userTypeText: {
    fontSize: 12,
    fontWeight: '600',
  },
  menuItems: {
    paddingVertical: 8,
  },
  menuItem: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 14,
    paddingHorizontal: 20,
    gap: 14,
  },
  menuItemText: {
    fontSize: 16,
  },
  menuDivider: {
    height: 1,
    backgroundColor: 'rgba(128, 128, 128, 0.2)',
    marginVertical: 8,
    marginHorizontal: 20,
  },
});

