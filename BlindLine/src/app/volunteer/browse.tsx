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
import { getAvailableTripRequests, acceptTripRequest } from '@/lib/volunteerService';
import { TripRequest } from '@/types/database';

export default function VolunteerBrowseScreen() {
  const colorScheme = useColorScheme();
  const { user } = useAuth();
  const tintColor = Colors[colorScheme ?? 'light'].tint;
  const volunteerColor = '#4CAF50';

  const [tripRequests, setTripRequests] = useState<TripRequest[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  const loadTripRequests = async () => {
    try {
      const requests = await getAvailableTripRequests();
      setTripRequests(requests);
    } catch (error) {
      console.error('Error loading trip requests:', error);
      Alert.alert('Error', 'Failed to load available trips');
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadTripRequests();
  }, []);

  const onRefresh = () => {
    setRefreshing(true);
    loadTripRequests();
  };

  const handleAcceptTrip = async (tripId: string) => {
    if (!user) return;

    Alert.alert(
      'Accept Trip Request',
      'Are you sure you want to help with this trip? You will be matched with the traveler and they will be notified.',
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Accept',
          onPress: async () => {
            try {
              await acceptTripRequest(tripId, user.id);
              Alert.alert(
                'Trip Accepted!',
                'You have been matched with the traveler. You can now chat with them to coordinate your meeting.',
                [
                  {
                    text: 'View My Trips',
                    onPress: () => router.push('/(tabs)/two'),
                  },
                ]
              );
              loadTripRequests(); // Refresh the list
            } catch (error) {
              Alert.alert('Error', 'Failed to accept trip. Please try again.');
            }
          },
        },
      ]
    );
  };

  const formatDate = (dateString: string) => {
    const date = new Date(dateString);
    const now = new Date();
    const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const tripDate = new Date(date.getFullYear(), date.getMonth(), date.getDate());

    if (tripDate.getTime() === today.getTime()) {
      return 'Today';
    } else if (tripDate.getTime() === today.getTime() + 24 * 60 * 60 * 1000) {
      return 'Tomorrow';
    } else {
      return date.toLocaleDateString('en-GB', {
        weekday: 'short',
        month: 'short',
        day: 'numeric'
      });
    }
  };

  const formatTime = (dateString: string) => {
    return new Date(dateString).toLocaleTimeString('en-GB', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  const getTimeUntilDeparture = (departureTime: string) => {
    const departure = new Date(departureTime);
    const now = new Date();
    const diffHours = Math.round((departure.getTime() - now.getTime()) / (1000 * 60 * 60));

    if (diffHours < 1) {
      return 'Departing soon';
    } else if (diffHours < 24) {
      return `${diffHours}h away`;
    } else {
      const diffDays = Math.round(diffHours / 24);
      return `${diffDays}d away`;
    }
  };

  const renderTripCard = (trip: TripRequest) => (
    <View key={trip.id} style={styles.tripCard}>
      <View style={styles.tripHeader}>
        <View style={styles.urgencyBadge}>
          <FontAwesome name="clock-o" size={12} color={volunteerColor} />
          <Text style={[styles.urgencyText, { color: volunteerColor }]}>
            {getTimeUntilDeparture(trip.departure_time)}
          </Text>
        </View>
        <Text style={styles.dateText}>
          {formatDate(trip.departure_time)}
        </Text>
      </View>

      <View style={styles.routeContainer}>
        <View style={styles.stationInfo}>
          <View style={styles.stationDot}>
            <FontAwesome name="circle" size={8} color={tintColor} />
          </View>
          <Text style={styles.stationName}>{trip.departure_station}</Text>
        </View>

        <View style={styles.routeLine}>
          <View style={[styles.line, { backgroundColor: tintColor }]} />
          <FontAwesome name="train" size={16} color={tintColor} />
          <View style={[styles.line, { backgroundColor: tintColor }]} />
        </View>

        <View style={styles.stationInfo}>
          <View style={styles.stationDot}>
            <FontAwesome name="map-marker" size={12} color={tintColor} />
          </View>
          <Text style={styles.stationName}>{trip.arrival_station}</Text>
        </View>
      </View>

      <View style={styles.tripDetails}>
        <View style={styles.timeInfo}>
          <FontAwesome name="clock-o" size={14} color="#666" />
          <Text style={styles.timeText}>{formatTime(trip.departure_time)}</Text>
        </View>

        {trip.vip_profile?.mobility_aids && trip.vip_profile.mobility_aids.length > 0 && (
          <View style={styles.mobilityAids}>
            <FontAwesome name="wheelchair" size={14} color="#666" />
            <Text style={styles.mobilityAidsText}>
              {trip.vip_profile.mobility_aids.join(', ')}
            </Text>
          </View>
        )}
      </View>

      <View style={styles.travelerInfo}>
        <View style={styles.travelerAvatar}>
          <FontAwesome name="user" size={16} color="#fff" />
        </View>
        <View style={styles.travelerDetails}>
          <Text style={styles.travelerName}>
            {trip.vip_user?.email?.split('@')[0] || 'Anonymous'}
          </Text>
          <Text style={styles.travelerLabel}>Needs assistance</Text>
        </View>
      </View>

      <TouchableOpacity
        style={[styles.acceptButton, { backgroundColor: volunteerColor }]}
        onPress={() => handleAcceptTrip(trip.id)}
        accessibilityRole="button"
        accessibilityLabel={`Accept trip request from ${trip.departure_station} to ${trip.arrival_station}`}
      >
        <FontAwesome name="heart" size={16} color="#fff" />
        <Text style={styles.acceptButtonText}>Offer Help</Text>
      </TouchableOpacity>
    </View>
  );

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <FontAwesome name="spinner" size={24} color={volunteerColor} />
        <Text style={styles.loadingText}>Finding travelers who need help...</Text>
      </View>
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
        <View style={styles.header}>
          <Text style={styles.title}>Help Travelers</Text>
          <Text style={styles.subtitle}>
            {tripRequests.length} people need assistance
          </Text>
        </View>

        {tripRequests.length === 0 ? (
          <View style={styles.emptyState}>
            <FontAwesome name="heart-o" size={64} color="#ccc" />
            <Text style={styles.emptyTitle}>No trips need help right now</Text>
            <Text style={styles.emptyDescription}>
              Check back later or pull to refresh to see new requests
            </Text>
          </View>
        ) : (
          <View style={styles.tripsList}>
            {tripRequests.map(renderTripCard)}
          </View>
        )}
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
  header: {
    marginBottom: 24,
  },
  title: {
    fontSize: 28,
    fontWeight: 'bold',
    marginBottom: 4,
  },
  subtitle: {
    fontSize: 16,
    opacity: 0.6,
  },
  tripsList: {
    gap: 16,
  },
  tripCard: {
    borderRadius: 16,
    padding: 20,
    borderWidth: 1,
    borderColor: 'rgba(128, 128, 128, 0.2)',
    gap: 16,
  },
  tripHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  urgencyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(76, 175, 80, 0.1)',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 6,
  },
  urgencyText: {
    fontSize: 12,
    fontWeight: '600',
  },
  dateText: {
    fontSize: 14,
    opacity: 0.6,
  },
  routeContainer: {
    gap: 8,
  },
  stationInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  stationDot: {
    width: 20,
    alignItems: 'center',
  },
  stationName: {
    fontSize: 18,
    fontWeight: '600',
  },
  routeLine: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 6,
    gap: 8,
  },
  line: {
    height: 2,
    width: 24,
  },
  tripDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  timeInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  timeText: {
    fontSize: 16,
    fontWeight: '500',
  },
  mobilityAids: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  mobilityAidsText: {
    fontSize: 14,
    opacity: 0.6,
    fontStyle: 'italic',
  },
  travelerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(128, 128, 128, 0.1)',
  },
  travelerAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#2f95dc',
    alignItems: 'center',
    justifyContent: 'center',
  },
  travelerDetails: {
    flex: 1,
  },
  travelerName: {
    fontSize: 16,
    fontWeight: '500',
    marginBottom: 2,
  },
  travelerLabel: {
    fontSize: 12,
    opacity: 0.6,
  },
  acceptButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    gap: 8,
  },
  acceptButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  emptyState: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    paddingVertical: 80,
    gap: 16,
  },
  emptyTitle: {
    fontSize: 20,
    fontWeight: '600',
    opacity: 0.6,
  },
  emptyDescription: {
    fontSize: 16,
    opacity: 0.4,
    textAlign: 'center',
    paddingHorizontal: 40,
    lineHeight: 22,
  },
});
