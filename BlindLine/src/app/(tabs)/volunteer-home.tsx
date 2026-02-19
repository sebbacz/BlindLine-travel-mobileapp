import { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
  ActivityIndicator,
  Switch,
} from 'react-native';
import { Text, View } from '@/components/Themed';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'expo-router';
import {
  getAvailableTripRequests,
  offerHelpForTrip,
  subscribeToTripRequests,
  setVolunteerAvailability,
  getVolunteerAvailability,
  AvailableTripRequest,
} from '@/services/tripService';

export default function VolunteerHomeScreen() {
  const colorScheme = useColorScheme();
  const tintColor = Colors[colorScheme ?? 'light'].tint;
  const volunteerColor = '#4CAF50';
  const { user, isLoading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isLoading) return;
    if (user?.userType !== 'volunteer') {
      router.replace('/(tabs)');
    }
  }, [isLoading, router, user?.userType]);

  const [availableTrips, setAvailableTrips] = useState<AvailableTripRequest[]>([]);
  const [isLoadingTrips, setIsLoadingTrips] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [offeringTripId, setOfferingTripId] = useState<string | null>(null);
  const [isAvailable, setIsAvailable] = useState(false);
  const [updatingAvailability, setUpdatingAvailability] = useState(false);

  const loadAvailableTrips = useCallback(async () => {
    if (!user) return;
    try {
      // Load availability status
      const availability = await getVolunteerAvailability(user.id);
      setIsAvailable(availability);

      // Load trips only if available
      if (availability) {
        const trips = await getAvailableTripRequests();
        setAvailableTrips(trips);
      } else {
        setAvailableTrips([]);
      }
    } catch (error) {
      console.error('Failed to load trips:', error);
    } finally {
      setIsLoadingTrips(false);
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => {
    loadAvailableTrips();

    // Subscribe to new trip requests
    const unsubscribe = subscribeToTripRequests((newTrip) => {
      setAvailableTrips((prev) => [newTrip as AvailableTripRequest, ...prev]);
    });

    return () => unsubscribe();
  }, [loadAvailableTrips]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadAvailableTrips();
  }, [loadAvailableTrips]);

  const handleAvailabilityToggle = async (value: boolean) => {
    if (!user) return;

    setUpdatingAvailability(true);
    try {
      await setVolunteerAvailability(user.id, value);
      setIsAvailable(value);

      if (value) {
        loadAvailableTrips();
      } else {
        setAvailableTrips([]);
      }

      Alert.alert(
        value ? 'You\'re Available!' : 'Status Updated',
        value
          ? 'You are now available to help travelers. Check for available trips!'
          : 'You are no longer available. You won\'t see new trip requests.'
      );
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Failed to update availability';
      Alert.alert('Error', message);
      setIsAvailable(!value);
    } finally {
      setUpdatingAvailability(false);
    }
  };

  const handleOfferHelp = async (trip: AvailableTripRequest) => {
    if (!user) return;

    Alert.alert(
      'Offer Help',
      `Would you like to accompany the traveler from ${trip.departure_station} to ${trip.arrival_station}?`,
      [
        { text: 'Cancel', style: 'cancel' },
        {
          text: 'Yes, I\'ll Help',
          style: 'default',
          onPress: async () => {
            setOfferingTripId(trip.id);
            try {
              await offerHelpForTrip(trip.id, user.id);
              // Remove from available list
              setAvailableTrips((prev) => prev.filter((t) => t.id !== trip.id));
              Alert.alert(
                'Success!',
                'You have been matched with the traveler. Check "My Trips" for details.',
                [{ text: 'OK' }]
              );
            } catch (error) {
              const message = error instanceof Error ? error.message : 'Failed to offer help';
              Alert.alert('Error', message);
            } finally {
              setOfferingTripId(null);
            }
          },
        },
      ]
    );
  };

  const formatDateTime = (dateString: string) => {
    const date = new Date(dateString);
    const dateOptions: Intl.DateTimeFormatOptions = {
      weekday: 'short',
      month: 'short',
      day: 'numeric',
    };
    const timeOptions: Intl.DateTimeFormatOptions = {
      hour: '2-digit',
      minute: '2-digit',
    };
    return {
      date: date.toLocaleDateString('en-US', dateOptions),
      time: date.toLocaleTimeString('en-US', timeOptions),
    };
  };

  const getTimeUntilTrip = (dateString: string) => {
    const tripDate = new Date(dateString);
    const now = new Date();
    const diffMs = tripDate.getTime() - now.getTime();
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60));
    const diffDays = Math.floor(diffHours / 24);

    if (diffDays > 0) {
      return `in ${diffDays} day${diffDays > 1 ? 's' : ''}`;
    } else if (diffHours > 0) {
      return `in ${diffHours} hour${diffHours > 1 ? 's' : ''}`;
    } else {
      return 'Soon';
    }
  };

  const renderTripCard = (trip: AvailableTripRequest) => {
    const { date, time } = formatDateTime(trip.departure_time);
    const timeUntil = getTimeUntilTrip(trip.departure_time);
    const isOffering = offeringTripId === trip.id;

    return (
      <View
        key={trip.id}
        style={styles.tripCard}
        accessibilityRole="button"
        accessibilityLabel={`Trip request from ${trip.departure_station} to ${trip.arrival_station} on ${date} at ${time}. ${timeUntil}`}
      >
        {/* Urgency Badge */}
        <View style={[styles.urgencyBadge, { backgroundColor: `${volunteerColor}15` }]}>
          <FontAwesome name="clock-o" size={12} color={volunteerColor} />
          <Text style={[styles.urgencyText, { color: volunteerColor }]}>{timeUntil}</Text>
        </View>

        {/* Route Info */}
        <View style={styles.tripRoute}>
          <View style={styles.stationContainer}>
            <View style={[styles.stationDot, { backgroundColor: tintColor }]} />
            <View style={styles.stationInfo}>
              <Text style={styles.stationLabel}>From</Text>
              <Text style={styles.stationText}>{trip.departure_station}</Text>
            </View>
          </View>

          <View style={styles.routeLine}>
            <View style={[styles.line, { backgroundColor: 'rgba(128,128,128,0.3)' }]} />
            <FontAwesome name="train" size={18} color={tintColor} />
            <View style={[styles.line, { backgroundColor: 'rgba(128,128,128,0.3)' }]} />
          </View>

          <View style={styles.stationContainer}>
            <View style={[styles.stationDot, { backgroundColor: volunteerColor }]} />
            <View style={styles.stationInfo}>
              <Text style={styles.stationLabel}>To</Text>
              <Text style={styles.stationText}>{trip.arrival_station}</Text>
            </View>
          </View>
        </View>

        {/* Date/Time */}
        <View style={styles.tripDateTime}>
          <View style={styles.dateTimeItem}>
            <FontAwesome name="calendar" size={14} color="#666" />
            <Text style={styles.dateTimeText}>{date}</Text>
          </View>
          <View style={styles.dateTimeItem}>
            <FontAwesome name="clock-o" size={14} color="#666" />
            <Text style={styles.dateTimeText}>{time}</Text>
          </View>
        </View>

        {/* Traveler Info */}
        <View style={styles.travelerInfo}>
          <View style={styles.travelerAvatar}>
            <FontAwesome name="user" size={16} color="#fff" />
          </View>
          <View style={styles.travelerDetails}>
            <Text style={styles.travelerLabel}>Traveler needs assistance</Text>
            <Text style={styles.travelerContact}>{trip.traveler_email}</Text>
          </View>
        </View>

        {/* Action Button */}
        <TouchableOpacity
          style={[styles.offerButton, { backgroundColor: volunteerColor }]}
          onPress={() => handleOfferHelp(trip)}
          disabled={isOffering}
          accessibilityRole="button"
          accessibilityLabel="Offer to help this traveler"
        >
          {isOffering ? (
            <ActivityIndicator color="#fff" size="small" />
          ) : (
            <>
              <FontAwesome name="heart" size={18} color="#fff" />
              <Text style={styles.offerButtonText}>Offer to Help</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    );
  };

  if (isLoadingTrips) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={volunteerColor} />
        <Text style={styles.loadingText}>Loading available trips...</Text>
      </View>
    );
  }

  return (
    <ScrollView
      style={styles.scrollView}
      contentContainerStyle={styles.scrollContent}
      refreshControl={
        <RefreshControl
          refreshing={refreshing}
          onRefresh={onRefresh}
          tintColor={volunteerColor}
        />
      }
    >
      <View style={styles.container}>
        {/* Availability Toggle */}
        <View style={[styles.availabilitySection, { borderColor: volunteerColor }]}>
          <View style={styles.availabilityHeader}>
            <View style={styles.availabilityLeft}>
              <FontAwesome
                name={isAvailable ? 'check-circle' : 'circle'}
                size={24}
                color={isAvailable ? volunteerColor : '#999'}
              />
              <View style={styles.availabilityText}>
                <Text style={styles.availabilityTitle}>
                  {isAvailable ? 'You\'re Available!' : 'Set Available'}
                </Text>
                <Text style={styles.availabilitySubtitle}>
                  {isAvailable
                    ? 'Showing available trips'
                    : 'Turn on to see trip requests'}
                </Text>
              </View>
            </View>
            <Switch
              value={isAvailable}
              onValueChange={handleAvailabilityToggle}
              disabled={updatingAvailability}
              trackColor={{ false: '#d0d0d0', true: `${volunteerColor}40` }}
              thumbColor={isAvailable ? volunteerColor : '#f0f0f0'}
              style={styles.switch}
            />
          </View>
        </View>
        {/* Header Section */}
        <View style={styles.headerSection}>
          <View style={[styles.headerIcon, { backgroundColor: `${volunteerColor}15` }]}>
            <FontAwesome name="heart" size={32} color={volunteerColor} />
          </View>
          <Text style={styles.headerTitle}>Help a Traveler</Text>
          <Text style={styles.headerSubtitle}>
            Browse trip requests from visually impaired travelers who need a companion
          </Text>
        </View>

        {/* Stats Bar */}
        <View style={styles.statsBar}>
          <View style={styles.statItem}>
            <Text style={[styles.statNumber, { color: volunteerColor }]}>
              {availableTrips.length}
            </Text>
            <Text style={styles.statLabel}>Available Trips</Text>
          </View>
        </View>

        {/* Available Trips */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            <FontAwesome name="search" size={16} color={volunteerColor} /> Trips Needing Help
          </Text>

          {availableTrips.length > 0 ? (
            availableTrips.map(renderTripCard)
          ) : (
            <View style={styles.emptyState}>
              {!isAvailable ? (
                <>
                  <FontAwesome name="circle-o" size={50} color="#ccc" />
                  <Text style={styles.emptyTitle}>You're Not Available</Text>
                  <Text style={styles.emptyText}>
                    Toggle the availability switch above to start seeing and helping travelers.
                  </Text>
                </>
              ) : (
                <>
                  <FontAwesome name="check-circle" size={50} color="#ccc" />
                  <Text style={styles.emptyTitle}>No Trips Available</Text>
                  <Text style={styles.emptyText}>
                    All travelers currently have companions. Check back later or pull down to refresh.
                  </Text>
                </>
              )}
            </View>
          )}
        </View>

        {/* Tips Section */}
        <View style={styles.tipsSection}>
          <Text style={styles.tipsTitle}>Volunteer Tips</Text>
          <View style={styles.tipItem}>
            <FontAwesome name="check" size={14} color={volunteerColor} />
            <Text style={styles.tipText}>
              Meet at the designated meeting point 10 minutes early
            </Text>
          </View>
          <View style={styles.tipItem}>
            <FontAwesome name="check" size={14} color={volunteerColor} />
            <Text style={styles.tipText}>
              Offer your elbow for the traveler to hold
            </Text>
          </View>
          <View style={styles.tipItem}>
            <FontAwesome name="check" size={14} color={volunteerColor} />
            <Text style={styles.tipText}>
              Describe the surroundings and any obstacles
            </Text>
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
    gap: 12,
  },
  loadingText: {
    fontSize: 16,
    opacity: 0.6,
  },
  availabilitySection: {
    borderWidth: 1.5,
    borderRadius: 12,
    padding: 16,
    marginBottom: 20,
  },
  availabilityHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  availabilityLeft: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  availabilityText: {
    flex: 1,
  },
  availabilityTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 2,
  },
  availabilitySubtitle: {
    fontSize: 12,
    opacity: 0.6,
  },
  switch: {
    marginLeft: 8,
  },
  headerSection: {
    alignItems: 'center',
    paddingVertical: 20,
    marginBottom: 16,
  },
  headerIcon: {
    width: 70,
    height: 70,
    borderRadius: 35,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 12,
  },
  headerTitle: {
    fontSize: 26,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  headerSubtitle: {
    fontSize: 15,
    opacity: 0.7,
    textAlign: 'center',
    lineHeight: 22,
    paddingHorizontal: 20,
  },
  statsBar: {
    flexDirection: 'row',
    justifyContent: 'center',
    paddingVertical: 16,
    marginBottom: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(128,128,128,0.2)',
  },
  statItem: {
    alignItems: 'center',
  },
  statNumber: {
    fontSize: 28,
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: 13,
    opacity: 0.6,
    marginTop: 2,
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
  },
  tripCard: {
    borderRadius: 16,
    padding: 16,
    marginBottom: 16,
    borderWidth: 1,
    borderColor: 'rgba(128,128,128,0.2)',
  },
  urgencyBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 6,
    marginBottom: 12,
  },
  urgencyText: {
    fontSize: 12,
    fontWeight: '600',
  },
  tripRoute: {
    marginBottom: 16,
  },
  stationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  stationDot: {
    width: 12,
    height: 12,
    borderRadius: 6,
  },
  stationInfo: {
    flex: 1,
  },
  stationLabel: {
    fontSize: 11,
    opacity: 0.5,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  stationText: {
    fontSize: 16,
    fontWeight: '600',
  },
  routeLine: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 5,
    paddingVertical: 8,
    gap: 8,
  },
  line: {
    height: 2,
    width: 20,
  },
  tripDateTime: {
    flexDirection: 'row',
    gap: 20,
    paddingTop: 12,
    paddingBottom: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(128,128,128,0.1)',
  },
  dateTimeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  dateTimeText: {
    fontSize: 14,
    opacity: 0.7,
  },
  travelerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    paddingVertical: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(128,128,128,0.1)',
  },
  travelerAvatar: {
    width: 40,
    height: 40,
    borderRadius: 20,
    backgroundColor: '#2F95DC',
    alignItems: 'center',
    justifyContent: 'center',
  },
  travelerDetails: {
    flex: 1,
  },
  travelerLabel: {
    fontSize: 12,
    opacity: 0.6,
  },
  travelerContact: {
    fontSize: 14,
    fontWeight: '500',
  },
  offerButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 12,
    gap: 8,
  },
  offerButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 50,
    paddingHorizontal: 20,
  },
  emptyTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginTop: 16,
    marginBottom: 8,
  },
  emptyText: {
    fontSize: 14,
    opacity: 0.6,
    textAlign: 'center',
    lineHeight: 22,
  },
  tipsSection: {
    padding: 16,
    borderRadius: 12,
    borderWidth: 1,
    borderColor: 'rgba(128,128,128,0.2)',
    marginBottom: 20,
  },
  tipsTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 12,
  },
  tipItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: 10,
    marginBottom: 8,
  },
  tipText: {
    flex: 1,
    fontSize: 14,
    opacity: 0.7,
    lineHeight: 20,
  },
});
