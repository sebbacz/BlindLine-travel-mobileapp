import { StyleSheet, ScrollView, TouchableOpacity, Image, Alert } from 'react-native';
import { Text, View } from '@/components/Themed';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { router } from 'expo-router';
import { useAuth } from '@/context/AuthContext';

export default function HomeScreen() {
  const colorScheme = useColorScheme();
  const tintColor = Colors[colorScheme ?? 'light'].tint;
  const { user } = useAuth();

  const handleRequestTrip = () => {
    if (user?.userType === 'traveler') {
      router.push('/request-trip');
    } else {
      Alert.alert(
        'Traveler Account Required',
        'You need to be logged in as a traveler to request a trip.',
        [{ text: 'OK' }]
      );
    }
  };

  const handleBecomeVolunteer = () => {
    Alert.alert(
      'Already Logged In',
      'To become a volunteer, please register a new account and select "Volunteer" as your user type.',
      [{ text: 'OK' }]
    );
  };

  return (
    <ScrollView
      style={styles.scrollView}
      contentContainerStyle={styles.scrollContent}
      accessible={true}
    >
      <View style={styles.container}>
        {/* Hero Section */}
        <View style={styles.heroSection}>
          <View style={styles.logoContainer}>
            <FontAwesome
              name="train"
              size={60}
              color={tintColor}
              accessibilityLabel="BlindLine train logo"
            />
          </View>
          <Text style={styles.appName}>BlindLine</Text>
          <Text style={styles.tagline}>
            Travel together, travel freely
          </Text>
          <Text style={styles.description}>
            Connecting visually impaired travelers with volunteers for seamless train journeys across Belgium
          </Text>
        </View>

        {/* Main Action Cards */}
        <View style={styles.actionCardsContainer}>
          <TouchableOpacity
            style={[styles.actionCard, { borderColor: tintColor }]}
            onPress={handleRequestTrip}
            accessibilityRole="button"
            accessibilityLabel="I need travel assistance. Tap to find a volunteer companion for your journey"
            accessibilityHint="Opens the trip request form"
          >
            <View style={[styles.iconCircle, { backgroundColor: tintColor }]}>
              <FontAwesome name="eye-slash" size={32} color="#fff" />
            </View>
            <Text style={styles.cardTitle}>I Need Assistance</Text>
            <Text style={styles.cardDescription}>
              Find a volunteer companion to travel with you on your train journey
            </Text>
            <View style={[styles.cardButton, { backgroundColor: tintColor }]}>
              <Text style={styles.cardButtonText}>Request a Trip</Text>
            </View>
          </TouchableOpacity>

          <TouchableOpacity
            style={[styles.actionCard, { borderColor: '#4CAF50' }]}
            onPress={handleBecomeVolunteer}
            accessibilityRole="button"
            accessibilityLabel="I want to volunteer. Tap to help someone travel safely"
            accessibilityHint="Opens volunteer registration"
          >
            <View style={[styles.iconCircle, { backgroundColor: '#4CAF50' }]}>
              <FontAwesome name="heart" size={32} color="#fff" />
            </View>
            <Text style={styles.cardTitle}>I Want to Help</Text>
            <Text style={styles.cardDescription}>
              Volunteer your time to accompany a visually impaired traveler
            </Text>
            <View style={[styles.cardButton, { backgroundColor: '#4CAF50' }]}>
              <Text style={styles.cardButtonText}>Become a Volunteer</Text>
            </View>
          </TouchableOpacity>
        </View>

        {/* Quick Features */}
        <View style={styles.featuresSection}>
          <Text style={styles.sectionTitle}>How It Works</Text>

          <View style={styles.featureItem}>
            <View style={[styles.featureIcon, { backgroundColor: '#E3F2FD' }]}>
              <FontAwesome name="calendar-plus-o" size={24} color={tintColor} />
            </View>
            <View style={styles.featureText}>
              <Text style={styles.featureTitle}>Plan Your Trip</Text>
              <Text style={styles.featureDescription}>
                Enter your departure, destination, and preferred travel time
              </Text>
            </View>
          </View>

          <View style={styles.featureItem}>
            <View style={[styles.featureIcon, { backgroundColor: '#E8F5E9' }]}>
              <FontAwesome name="handshake-o" size={24} color="#4CAF50" />
            </View>
            <View style={styles.featureText}>
              <Text style={styles.featureTitle}>Get Matched</Text>
              <Text style={styles.featureDescription}>
                Our platform finds a verified volunteer traveling the same route
              </Text>
            </View>
          </View>

          <View style={styles.featureItem}>
            <View style={[styles.featureIcon, { backgroundColor: '#FFF3E0' }]}>
              <FontAwesome name="comments" size={24} color="#FF9800" />
            </View>
            <View style={styles.featureText}>
              <Text style={styles.featureTitle}>Connect & Confirm</Text>
              <Text style={styles.featureDescription}>
                Chat with your match and confirm the meeting point
              </Text>
            </View>
          </View>

          <View style={styles.featureItem}>
            <View style={[styles.featureIcon, { backgroundColor: '#F3E5F5' }]}>
              <FontAwesome name="train" size={24} color="#9C27B0" />
            </View>
            <View style={styles.featureText}>
              <Text style={styles.featureTitle}>Travel Together</Text>
              <Text style={styles.featureDescription}>
                Meet at the station and enjoy your journey with confidence
              </Text>
            </View>
          </View>
        </View>



        {/* Partner Section */}
        <View style={styles.partnerSection}>
          <Text style={styles.partnerText}>
            A Markgrave Initiative
          </Text>
          <Text style={styles.partnerSubtext}>
            Working together for accessible travel
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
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
  heroSection: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  logoContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(47, 149, 220, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  appName: {
    fontSize: 36,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  tagline: {
    fontSize: 18,
    fontStyle: 'italic',
    opacity: 0.8,
    marginBottom: 12,
  },
  description: {
    fontSize: 16,
    textAlign: 'center',
    lineHeight: 24,
    paddingHorizontal: 20,
    opacity: 0.7,
  },
  actionCardsContainer: {
    gap: 16,
    marginTop: 20,
  },
  actionCard: {
    borderWidth: 2,
    borderRadius: 16,
    padding: 24,
    alignItems: 'center',
  },
  iconCircle: {
    width: 70,
    height: 70,
    borderRadius: 35,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  cardTitle: {
    fontSize: 22,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  cardDescription: {
    fontSize: 14,
    textAlign: 'center',
    opacity: 0.7,
    marginBottom: 16,
    lineHeight: 20,
  },
  cardButton: {
    paddingVertical: 12,
    paddingHorizontal: 32,
    borderRadius: 25,
  },
  cardButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  featuresSection: {
    marginTop: 40,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    paddingHorizontal: 10,
  },
  featureIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  featureText: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 14,
    opacity: 0.7,
    lineHeight: 20,
  },
  statsSection: {
    marginTop: 30,
    paddingVertical: 20,
  },
  statsContainer: {
    flexDirection: 'row',
    justifyContent: 'space-around',
    alignItems: 'center',
  },
  statItem: {
    alignItems: 'center',
    flex: 1,
  },
  statNumber: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: 12,
    opacity: 0.7,
    marginTop: 4,
    textAlign: 'center',
  },
  statDivider: {
    width: 1,
    height: 40,
    backgroundColor: 'rgba(128, 128, 128, 0.3)',
  },
  partnerSection: {
    marginTop: 30,
    paddingVertical: 20,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: 'rgba(128, 128, 128, 0.2)',
  },
  partnerText: {
    fontSize: 16,
    fontWeight: '600',
  },
  partnerSubtext: {
    fontSize: 14,
    opacity: 0.6,
    marginTop: 4,
  },
});
