import { useState, useEffect } from 'react';
import {
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
} from 'react-native';
import { Text, View } from '@/components/Themed';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { router } from 'expo-router';
import { useAuth } from '@/context/AuthContext';
import {
  getVolunteerProfile,
  getAvailableTripRequests,
  getVolunteerMatches,
  acceptTripRequest
} from '@/lib/volunteerService';
import { TripRequest, Match, VolunteerProfile } from '@/types/database';

export default function VolunteerTabScreen() {
  const colorScheme = useColorScheme();
  const { user } = useAuth();
  const tintColor = Colors[colorScheme ?? 'light'].tint;
  const volunteerColor = '#4CAF50';

  const [volunteerProfile, setVolunteerProfile] = useState<VolunteerProfile | null>(null);
  const [availableTrips, setAvailableTrips] = useState<TripRequest[]>([]);
  const [activeMatches, setActiveMatches] = useState<Match[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadData = async () => {
    if (!user) return;

    try {
      const [profile, trips, matches] = await Promise.all([
        getVolunteerProfile(user.id),
        getAvailableTripRequests(),
        getVolunteerMatches(user.id),
      ]);

      setVolunteerProfile(profile);
      setAvailableTrips(trips.slice(0, 3)); // Show only first 3
      setActiveMatches(matches.filter(m => m.status === 'ACTIVE'));
    } catch (error) {
      console.error('Error loading volunteer data:', error);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [user]);

  const onRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  const handleAcceptTrip = async (tripId: string) => {
    if (!user) return;

    try {
      await acceptTripRequest(tripId, user.id);
      Alert.alert('Trip Accepted!', 'You can now chat with the traveler.');
      loadData(); // Refresh data
    } catch (error) {
      Alert.alert('Error', 'Failed to accept trip. Please try again.');
    }
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <FontAwesome name="heart" size={32} color={volunteerColor} />
        <Text style={styles.loadingText}>Loading your volunteer dashboard...</Text>
      </View>
    );
  }

  // If no volunteer profile, redirect to onboarding
  if (!volunteerProfile) {
    return (
      <ScrollView style={styles.scrollView}>
        <View style={styles.container}>
          <View style={styles.onboardingPrompt}>
            <View style={[styles.heroIcon, { backgroundColor: `${volunteerColor}20` }]}>
              <FontAwesome name="heart" size={48} color={volunteerColor} />
            </View>
            <Text style={styles.onboardingTitle}>Become a Volunteer</Text>
            <Text style={styles.onboardingDescription}>
              Help visually impaired travelers navigate train journeys safely and confidently
            </Text>
            <TouchableOpacity
              style={[styles.onboardingButton, { backgroundColor: volunteerColor }]}
              onPress={() => router.push('/volunteer/onboarding')}
            >
              <Text style={styles.onboardingButtonText}>Get Started</Text>
              <FontAwesome name="arrow-right" size={16} color="#fff" />
            </TouchableOpacity>
          </View>
        </View>
      </ScrollView>
    );
  }

  return (
    <ScrollView
      style={styles.scrollView}
      contentContainerStyle={styles.scrollContent}
      refreshControl={
        <RefreshControl refreshing={refreshing} onRefresh={onRefresh} />
      }
    >
      <View style={styles.container}>
        {/* Welcome Header */}
        <View style={styles.welcomeSection}>
          <Text style={styles.welcomeTitle}>Ready to Help! 💚</Text>
          <Text style={styles.welcomeSubtitle}>
            {activeMatches.length} active trip{activeMatches.length !== 1 ? 's' : ''} • {availableTrips.length} people need help
          </Text>
        </View>

        {/* Active Trips */}
        {activeMatches.length > 0 && (
          <View style={styles.section}>
            <View style={styles.sectionHeader}>
              <Text style={styles.sectionTitle}>Your Active Trips</Text>
              <TouchableOpacity onPress={() => router.push('/(tabs)/two')}>
                <Text style={[styles.seeAllText, { color: volunteerColor }]}>View All</Text>
              </TouchableOpacity>
            </View>

            {activeMatches.slice(0, 2).map(match => (
              <View key={match.id} style={styles.activeMatchCard}>
                <View style={styles.matchHeader}>
                  <Text style={styles.matchRoute}>
                    {match.trip_request?.departure_station} → {match.trip_request?.arrival_station}
                  </Text>
                  <View style={[styles.statusBadge, { backgroundColor: `${volunteerColor}20` }]}>
                    <FontAwesome name="check-circle" size={12} color={volunteerColor} />
                    <Text style={[styles.statusText, { color: volunteerColor }]}>Matched</Text>
                  </View>
                </View>
                <Text style={styles.matchTime}>
                  {match.trip_request && formatTime(match.trip_request.departure_time)}
                </Text>
                <TouchableOpacity
                  style={[styles.chatButton, { borderColor: volunteerColor }]}
                  onPress={() => {/* Navigate to chat */}}
                >
                  <FontAwesome name="comment" size={14} color={volunteerColor} />
                  <Text style={[styles.chatButtonText, { color: volunteerColor }]}>Chat</Text>
                </TouchableOpacity>
              </View>
            ))}
          </View>
        )}

        {/* Available Trip Requests */}
        <View style={styles.section}>
          <View style={styles.sectionHeader}>
            <Text style={styles.sectionTitle}>People Need Help</Text>
            <TouchableOpacity onPress={() => router.push('/volunteer/browse')}>
              <Text style={[styles.seeAllText, { color: volunteerColor }]}>See All</Text>
            </TouchableOpacity>
          </View>

          {availableTrips.length === 0 ? (
            <View style={styles.emptyState}>
              <FontAwesome name="heart-o" size={32} color="#ccc" />
              <Text style={styles.emptyText}>No trips need help right now</Text>
            </View>
          ) : (
            availableTrips.map(trip => (
              <View key={trip.id} style={styles.tripCard}>
                <View style={styles.tripRoute}>
                  <Text style={styles.routeText}>
                    {trip.departure_station} → {trip.arrival_station}
                  </Text>
                  <Text style={styles.tripTime}>{formatTime(trip.departure_time)}</Text>
                </View>

                <View style={styles.travelerInfo}>
                  <FontAwesome name="user-circle" size={20} color={tintColor} />
                  <Text style={styles.travelerText}>Needs assistance</Text>
                </View>

                <TouchableOpacity
                  style={[styles.helpButton, { backgroundColor: volunteerColor }]}
                  onPress={() => handleAcceptTrip(trip.id)}
                >
                  <FontAwesome name="heart" size={14} color="#fff" />
                  <Text style={styles.helpButtonText}>Offer Help</Text>
                </TouchableOpacity>
              </View>
            ))
          )}
        </View>

        {/* Quick Actions */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Quick Actions</Text>
          <View style={styles.actionsGrid}>
            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => router.push('/volunteer/browse')}
            >
              <FontAwesome name="search" size={24} color={volunteerColor} />
              <Text style={styles.actionText}>Browse Trips</Text>
            </TouchableOpacity>

            <TouchableOpacity style={styles.actionCard}>
              <FontAwesome name="star" size={24} color="#FF9800" />
              <Text style={styles.actionText}>My Reviews</Text>
            </TouchableOpacity>
          </View>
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
    padding: 16,
  },
  loadingContainer: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    gap: 16,
  },
  loadingText: {
    fontSize: 16,
    opacity: 0.6,
  },
  onboardingPrompt: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 60,
    gap: 20,
  },
  heroIcon: {
    width: 100,
    height: 100,
    borderRadius: 50,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  onboardingTitle: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  onboardingDescription: {
    fontSize: 16,
    textAlign: 'center',
    opacity: 0.7,
    lineHeight: 24,
    paddingHorizontal: 40,
  },
  onboardingButton: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 16,
    paddingHorizontal: 32,
    borderRadius: 28,
    gap: 10,
  },
  onboardingButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
  welcomeSection: {
    marginBottom: 24,
  },
  welcomeTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  welcomeSubtitle: {
    fontSize: 16,
    opacity: 0.6,
  },
  section: {
    marginBottom: 24,
  },
  sectionHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
  },
  seeAllText: {
    fontSize: 14,
    fontWeight: '500',
  },
  activeMatchCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(76, 175, 80, 0.3)',
    backgroundColor: 'rgba(76, 175, 80, 0.05)',
    marginBottom: 12,
  },
  matchHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 8,
  },
  matchRoute: {
    fontSize: 16,
    fontWeight: '600',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 8,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 4,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  matchTime: {
    fontSize: 14,
    opacity: 0.6,
    marginBottom: 12,
  },
  chatButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 8,
    borderRadius: 8,
    borderWidth: 1,
    gap: 6,
  },
  chatButtonText: {
    fontSize: 14,
    fontWeight: '500',
  },
  tripCard: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(128, 128, 128, 0.2)',
    marginBottom: 12,
    gap: 12,
  },
  tripRoute: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  routeText: {
    fontSize: 16,
    fontWeight: '600',
  },
  tripTime: {
    fontSize: 14,
    opacity: 0.6,
  },
  travelerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  travelerText: {
    fontSize: 14,
    opacity: 0.7,
  },
  helpButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
  },
  helpButtonText: {
    color: '#fff',
    fontSize: 14,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
    gap: 12,
  },
  emptyText: {
    fontSize: 16,
    opacity: 0.5,
  },
  actionsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  actionCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 20,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(128, 128, 128, 0.2)',
    gap: 8,
  },
  actionText: {
    fontSize: 14,
    fontWeight: '500',
  },
});
