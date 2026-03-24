/**
 * My Trips screen — the traveler's trip management dashboard (tab "two").
 *
 * Displays all of a traveler's trip requests, separated into:
 * - Upcoming: trips that are PENDING or MATCHED with a future departure time
 * - Past: trips that are COMPLETED, CANCELED, or have a past departure time
 *
 * Features per trip card:
 * - Route (departure → arrival), date/time, and color-coded status badge
 * - Volunteer contact info when a match is MATCHED (email + phone)
 * - "Waiting for volunteer..." indicator when PENDING
 * - Green "Call Volunteer" button for MATCHED trips (opens native phone dialer)
 * - "Share My Location" toggle for MATCHED trips — polls GPS every 10s and writes
 *   to the locations table so the volunteer can track in real-time
 * - Cancel button for upcoming non-canceled trips
 * - "Review Volunteer" button on past COMPLETED trips
 *
 * Real-time: subscribeToUserTrips() listens for changes to trip_request and matches
 * filtered by vip_user_id, so the list updates automatically when a volunteer
 * accepts or declines.
 *
 * Location sharing guard: sharingMatchIdRef is a ref (not state) so that the async
 * GPS callback can synchronously check if sharing is still active without a stale
 * closure. The interval is cleared on unmount and when the matching trip is no
 * longer MATCHED.
 *
 * No-match alert: if a trip has been PENDING for 10+ minutes without a match,
 * the user is offered the option to cancel or create a new trip.
 *
 * Redirects volunteers away: if a volunteer lands on this screen, they are
 * redirected to the home tab since this screen is traveler-only.
 */
import { useState, useEffect, useCallback, useRef } from 'react';
import {
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
  ActivityIndicator,
  Switch,
  Linking,
} from 'react-native';
import { Text, View } from '@/components/Themed';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { useAuth } from '@/context/AuthContext';
import { useRouter } from 'expo-router';
import { useTranslation } from 'react-i18next';
import {
  getTravelerTrips,
  cancelTripRequest,
  submitReview,
  subscribeToUserTrips,
  TripWithMatch,
} from '@/services/tripService';
import {
  requestLocationPermission,
  getCurrentPosition,
  upsertVipLocation,
} from '@/services/locationService';
import ReviewModal from '@/components/ReviewModal';

export default function MyTripsScreen() {
  const { t } = useTranslation();
  const colorScheme = useColorScheme();
  const tintColor = Colors[colorScheme ?? 'light'].tint;
  const { user } = useAuth();
  const router = useRouter();

  const [trips, setTrips] = useState<TripWithMatch[]>([]);
  const [isLoading, setIsLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [cancelingId, setCancelingId] = useState<string | null>(null);
  const [reviewModalVisible, setReviewModalVisible] = useState(false);
  const [selectedTrip, setSelectedTrip] = useState<TripWithMatch | null>(null);
  // sharingMatchId is the match whose location is currently being shared (null = not sharing)
  const [sharingMatchId, setSharingMatchId] = useState<string | null>(null);
  // notifiedTripIds tracks which PENDING trips we've already shown the "no match" alert for
  const [notifiedTripIds, setNotifiedTripIds] = useState<Set<string>>(new Set());
  // intervalRef holds the setInterval handle for GPS polling — cleared on unmount
  const intervalRef = useRef<ReturnType<typeof setInterval> | null>(null);
  // sharingMatchIdRef is a synchronous mirror of sharingMatchId used in async GPS callbacks
  // to detect if sharing was stopped while an async GPS fetch was in-flight
  const sharingMatchIdRef = useRef<string | null>(null);

  /**
   * Loads all trips for the current traveler from Supabase.
   * getTravelerTrips joins matches and volunteer info in a single batch.
   */
  const loadTrips = useCallback(async () => {
    if (!user) return;
    try {
      const data = await getTravelerTrips(user.id);
      setTrips(data);
    } catch (error) {
      console.error('Failed to load trips:', error);
    } finally {
      setIsLoading(false);
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => {
    loadTrips();
  }, [loadTrips]);

  // Real-time updates: re-fetch when any of this traveler's trips or matches change
  useEffect(() => {
    if (!user) return;
    const subscription = subscribeToUserTrips(user.id, loadTrips);
    return () => {
      subscription.unsubscribe();
    };
  }, [user, loadTrips]);

  /**
   * Periodically checks if any PENDING trip has been waiting >10 minutes without a match.
   * If so, shows an alert offering to cancel or create a new trip.
   * notifiedTripIds prevents showing the same alert twice for the same trip.
   */
  useEffect(() => {
    const checkNoMatchFound = () => {
      const tenMinutesAgo = new Date(Date.now() - 10 * 60 * 1000);

      const tripToNotify = trips.find(trip =>
        trip.status === 'PENDING' &&
        trip.created_at &&
        new Date(trip.created_at) < tenMinutesAgo &&
        !notifiedTripIds.has(trip.id)
      );

      if (tripToNotify) {
        setNotifiedTripIds(prev => new Set(prev).add(tripToNotify.id));

        Alert.alert(
          t('traveler_trips.alerts.no_match_title'),
          t('traveler_trips.alerts.no_match_msg'),
          [
            {
              text: t('traveler_trips.actions.cancel_trip'),
              style: 'destructive',
              onPress: async () => {
                try {
                  await cancelTripRequest(tripToNotify.id);
                  loadTrips();
                } catch (error) {
                  Alert.alert('Error', t('traveler_trips.alerts.error_cancel'));
                }
              }
            },
            {
              text: t('traveler_trips.actions.new_trip'),
              onPress: async () => {
                try {
                  await cancelTripRequest(tripToNotify.id);
                  loadTrips();
                  router.push('/request-trip');
                } catch (error) {
                  router.push('/request-trip');
                }
              }
            }
          ],
          { cancelable: false }
        );
      }
    };

    const interval = setInterval(checkNoMatchFound, 10000); // Check every 10 seconds
    checkNoMatchFound();

    return () => clearInterval(interval);
  }, [trips, notifiedTripIds, t, loadTrips, router]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadTrips();
  }, [loadTrips]);

  /**
   * Submits a review for a completed trip via the submit_review Supabase RPC.
   * Optimistically updates the local trip list to show the review was submitted
   * before the server fetch completes.
   */
  const handleReviewSubmit = async (rating: number, comment: string) => {
    if (!selectedTrip) return;
    try {
      await submitReview(selectedTrip.id, rating, comment);
      Alert.alert(t('reviews.success_title'), t('reviews.success_msg'));

      // Optimistically update the UI before refreshing
      setTrips(currentTrips =>
        currentTrips.map(trip =>
          trip.id === selectedTrip.id
            ? { ...trip, has_review: true, review: { rating, comment } }
            : trip
        )
      );

      loadTrips();
    } catch (error) {
      throw error;
    }
  };

  /**
   * Cancels a trip request after user confirmation.
   * Sets status to CANCELED and also cancels any active matches.
   */
  const handleCancelTrip = (trip: TripWithMatch) => {
    Alert.alert(
      t('traveler_trips.alerts.cancel_title'),
      t('traveler_trips.alerts.cancel_msg'),
      [
        { text: t('volunteer_home.offer_help.cancel'), style: 'cancel' },
        {
          text: t('traveler_trips.actions.cancel_trip'),
          style: 'destructive',
          onPress: async () => {
            setCancelingId(trip.id);
            try {
              await cancelTripRequest(trip.id);
              loadTrips();
              Alert.alert(t('traveler_trips.alerts.cancel_success_title'), t('traveler_trips.alerts.cancel_success_msg'));
            } catch (error) {
              const message = error instanceof Error ? error.message : t('traveler_trips.alerts.error_cancel');
              Alert.alert('Error', message);
            } finally {
              setCancelingId(null);
            }
          },
        },
      ]
    );
  };

  // Clear the GPS polling interval when the screen unmounts to prevent memory leaks
  useEffect(() => {
    return () => {
      sharingMatchIdRef.current = null;
      if (intervalRef.current) clearInterval(intervalRef.current);
    };
  }, []);

  /**
   * Auto-stops location sharing if the active match is no longer in MATCHED status.
   * This handles cases where the volunteer cancels or completes the trip while
   * the traveler has the location toggle on.
   */
  useEffect(() => {
    if (!sharingMatchId) return;
    const stillActive = trips.some(
      (t) => t.match?.id === sharingMatchId && t.status === 'MATCHED'
    );
    if (!stillActive) {
      // Nullify the ref immediately (synchronous) so any in-flight share() bails early
      sharingMatchIdRef.current = null;
      if (intervalRef.current) clearInterval(intervalRef.current);
      setSharingMatchId(null);
    }
  }, [trips, sharingMatchId]);

  /**
   * Enables or disables GPS location sharing for a specific match.
   *
   * When enabling:
   * 1. Requests foreground location permission
   * 2. Captures the matchId in a ref for use in async callbacks
   * 3. Calls share() immediately for an instant update, then every 10 seconds
   *
   * The ref guard inside share() prevents stale writes: if the user toggles
   * off while a GPS fetch is in-flight, the write is skipped.
   *
   * @param matchId - the match to share location for
   * @param enable - true to start sharing, false to stop
   */
  const handleToggleSharing = async (matchId: string, enable: boolean) => {
    if (!user) return;

    if (!enable) {
      if (intervalRef.current) clearInterval(intervalRef.current);
      setSharingMatchId(null);
      return;
    }

    const granted = await requestLocationPermission();
    if (!granted) {
      Alert.alert(
        t('location_sharing.permission_denied_title'),
        t('location_sharing.permission_denied_msg')
      );
      return;
    }

    // Stop any existing sharing interval before starting a new one
    if (intervalRef.current) clearInterval(intervalRef.current);
    sharingMatchIdRef.current = matchId;
    setSharingMatchId(matchId);

    const share = async () => {
      // Guard: bail out if sharing was stopped while this async call was in-flight
      if (sharingMatchIdRef.current !== matchId) return;
      try {
        const { latitude, longitude } = await getCurrentPosition();
        if (sharingMatchIdRef.current !== matchId) return;
        await upsertVipLocation(user.id, matchId, latitude, longitude);
      } catch (err) {
        console.error('Location sharing error:', err);
      }
    };

    // Share immediately, then every 10 seconds
    share();
    intervalRef.current = setInterval(share, 10000);
  };

  /**
   * Opens the native phone dialer for the volunteer's phone number.
   * Falls back to an alert if no phone number is on record.
   *
   * @param phone - volunteer's phone number string (e.g., "+32 472 000 000")
   */
  const handleCallVolunteer = (phone: string | undefined) => {
    if (!phone) {
      Alert.alert(t('phone_call.no_phone_title'), t('phone_call.no_phone_msg'));
      return;
    }
    Linking.openURL(`tel:${phone}`);
  };

  /**
   * Formats a UTC ISO timestamp into separate localized date and time strings
   * using the device's current locale.
   */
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
      date: date.toLocaleDateString(undefined, dateOptions),
      time: date.toLocaleTimeString(undefined, timeOptions),
    };
  };

  /** Maps trip status to a semantic color for the status badge. */
  const getStatusColor = (status: string) => {
    switch (status) {
      case 'MATCHED': return '#4CAF50';
      case 'PENDING': return '#FF9800';
      case 'COMPLETED': return '#9E9E9E';
      case 'CANCELED': return '#E53935';
      default: return tintColor;
    }
  };

  /** Maps trip status to a FontAwesome icon name for the status badge. */
  const getStatusIcon = (status: string): 'check-circle' | 'clock-o' | 'check' | 'times-circle' | 'circle' => {
    switch (status) {
      case 'MATCHED': return 'check-circle';
      case 'PENDING': return 'clock-o';
      case 'COMPLETED': return 'check';
      case 'CANCELED': return 'times-circle';
      default: return 'circle';
    }
  };

  // Separate upcoming and past trips based on status and departure time
  const now = new Date();
  const upcomingTrips = trips.filter(
    (t) => t.status !== 'COMPLETED' && t.status !== 'CANCELED' && t.match?.status !== 'COMPLETED' && new Date(t.departure_time) >= now
  );
  const pastTrips = trips.filter(
    (t) => t.status === 'COMPLETED' || t.status === 'CANCELED' || t.match?.status === 'COMPLETED' || new Date(t.departure_time) < now
  );

  /**
   * Renders a single trip card with all relevant information and action buttons.
   *
   * @param trip - trip data including joined match and volunteer info
   * @param isUpcoming - true for the upcoming section, false for past
   */
  const renderTripCard = (trip: TripWithMatch, isUpcoming: boolean) => {
    const { date, time } = formatDateTime(trip.departure_time);
    const statusColor = getStatusColor(trip.status);
    const isCanceling = cancelingId === trip.id;
    // isActuallyCompleted covers both trip.status COMPLETED and match.status COMPLETED
    const isActuallyCompleted = trip.status === 'COMPLETED' || trip.match?.status === 'COMPLETED';

    return (
      <View
        key={trip.id}
        style={styles.tripCard}
      >
        <View style={styles.tripHeader}>
          <View style={styles.tripRoute}>
            <View style={styles.stationContainer}>
              <FontAwesome name="circle-o" size={12} color={tintColor} accessible={false} importantForAccessibility="no" />
              <Text style={styles.stationText}>{trip.departure_station}</Text>
            </View>
            <View style={styles.routeLine} importantForAccessibility="no-hide-descendants">
              <View style={[styles.line, { backgroundColor: tintColor }]} />
              <FontAwesome name="train" size={16} color={tintColor} accessible={false} importantForAccessibility="no" />
              <View style={[styles.line, { backgroundColor: tintColor }]} />
            </View>
            <View style={styles.stationContainer}>
              <FontAwesome name="map-marker" size={14} color={tintColor} accessible={false} importantForAccessibility="no" />
              <Text style={styles.stationText}>{trip.arrival_station}</Text>
            </View>
          </View>
        </View>

        <View style={styles.tripDetails}>
          <View
            style={styles.tripDateTime}
            accessible={true}
            accessibilityLabel={`${date}, ${time}`}
          >
            <FontAwesome name="calendar" size={14} color="#666" accessible={false} importantForAccessibility="no" />
            <Text style={styles.tripDateText}>{date}</Text>
            <FontAwesome name="clock-o" size={14} color="#666" style={{ marginLeft: 12 }} accessible={false} importantForAccessibility="no" />
            <Text style={styles.tripDateText}>{time}</Text>
          </View>

          <View style={styles.tripStatus}>
            <View
              style={[styles.statusBadge, { backgroundColor: `${statusColor}20` }]}
              accessible={true}
              accessibilityLabel={t(`traveler_trips.status.${trip.status.toLowerCase()}`, { defaultValue: trip.status })}
            >
              <FontAwesome name={getStatusIcon(trip.status)} size={12} color={statusColor} accessible={false} importantForAccessibility="no" />
              <Text style={[styles.statusText, { color: statusColor }]}>
                {t(`traveler_trips.status.${trip.status.toLowerCase()}`, { defaultValue: trip.status })}
              </Text>
            </View>
          </View>
        </View>

        {/* Volunteer info section — shown when a match exists */}
        {trip.match?.volunteer_email ? (
          <View style={styles.volunteerInfo}>
            <View style={styles.volunteerAvatar} importantForAccessibility="no-hide-descendants">
              <FontAwesome name="user" size={16} color="#fff" accessible={false} importantForAccessibility="no" />
            </View>
            <View style={styles.volunteerDetails}>
              <Text style={styles.volunteerText}>
                {isUpcoming ? t('traveler_trips.labels.traveling_with') : t('traveler_trips.labels.traveled_with')}:
              </Text>
              <Text style={styles.volunteerName}>{trip.match.volunteer_email}</Text>
              {trip.match.volunteer_phone && (
                <Text
                  style={styles.volunteerPhone}
                  accessibilityLabel={trip.match.volunteer_phone}
                >
                  <FontAwesome name="phone" size={12} color="#666" /> {trip.match.volunteer_phone}
                </Text>
              )}
            </View>
          </View>
        ) : trip.status === 'PENDING' ? (
          // Show waiting indicator while auto-matching algorithm searches for a volunteer
          <View
            style={styles.waitingVolunteer}
            accessible={true}
            accessibilityLabel={t('traveler_trips.status.waiting')}
          >
            <FontAwesome name="hourglass-half" size={14} color="#FF9800" accessible={false} importantForAccessibility="no" />
            <Text style={styles.waitingText}>{t('traveler_trips.status.waiting')}</Text>
          </View>
        ) : null}

        {/* Call Volunteer — prominent green button, only for MATCHED upcoming trips */}
        {isUpcoming && trip.status === 'MATCHED' && trip.match && (
          <TouchableOpacity
            style={styles.callButton}
            onPress={() => handleCallVolunteer(trip.match?.volunteer_phone)}
            accessibilityRole="button"
            accessibilityLabel={t('phone_call.call_volunteer')}
          >
            <FontAwesome name="phone" size={20} color="#fff" accessible={false} importantForAccessibility="no" />
            <Text style={styles.callButtonText}>{t('phone_call.call_volunteer')}</Text>
          </TouchableOpacity>
        )}

        {/* Location Sharing — toggle + map button, only for MATCHED upcoming trips */}
        {isUpcoming && trip.status === 'MATCHED' && trip.match && (
          <View style={styles.locationRow}>
            <View style={styles.locationLabelRow}>
              <FontAwesome name="map-marker" size={14} color="#3b82f6" accessible={false} importantForAccessibility="no" />
              <Text style={styles.locationLabel}>{t('location_sharing.share_label')}</Text>
              {sharingMatchId === trip.match.id && (
                // Green "Active" indicator shown when this trip is currently sharing GPS
                <View style={styles.activeIndicator}>
                  <Text style={styles.activeText}>{t('location_sharing.sharing_active')}</Text>
                </View>
              )}
            </View>
            <View style={{ flexDirection: 'row', alignItems: 'center', gap: 12 }}>
              {/* Map button opens the traveler-location screen for the volunteer to track */}
              <TouchableOpacity
                onPress={() => router.push({
                  pathname: '/traveler-location',
                  params: { matchId: trip.match!.id, vipUserId: trip.vip_user_id }
                })}
                style={{ padding: 8 }}
                accessibilityRole="button"
                accessibilityLabel={t('location_sharing.view_map')}
              >
                <FontAwesome name="map" size={20} color="#3b82f6" accessible={false} importantForAccessibility="no" />
              </TouchableOpacity>
              <Switch
                value={sharingMatchId === trip.match.id}
                onValueChange={(val) => handleToggleSharing(trip.match!.id, val)}
                trackColor={{ false: '#d1d5db', true: '#93c5fd' }}
                thumbColor={sharingMatchId === trip.match.id ? '#3b82f6' : '#9ca3af'}
                accessibilityLabel={t('location_sharing.share_label')}
                accessibilityHint={t('location_sharing.share_hint')}
              />
            </View>
          </View>
        )}

        {/* Action Buttons */}
        <View style={styles.cardActions}>
          {/* Cancel button — shown for all upcoming non-canceled trips */}
          {isUpcoming && trip.status !== 'CANCELED' && (
            <TouchableOpacity
              style={styles.cancelButton}
              onPress={() => handleCancelTrip(trip)}
              disabled={isCanceling}
              accessibilityRole="button"
              accessibilityLabel={t('traveler_trips.actions.cancel_trip')}
            >
              {isCanceling ? (
                <ActivityIndicator color="#E53935" size="small" />
              ) : (
                <>
                  <FontAwesome name="times" size={14} color="#E53935" accessible={false} importantForAccessibility="no" />
                  <Text style={styles.cancelButtonText}>{t('traveler_trips.actions.cancel_trip')}</Text>
                </>
              )}
            </TouchableOpacity>
          )}

          {/* Review button — shown for past completed trips */}
          {!isUpcoming && isActuallyCompleted && (
            <View style={{ flexDirection: 'row', gap: 8 }}>
              {!trip.has_review ? (
                // First-time review: filled button
                <TouchableOpacity
                  style={[styles.reviewButton, { backgroundColor: tintColor, flex: 1 }]}
                  onPress={() => {
                    setSelectedTrip(trip);
                    setReviewModalVisible(true);
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={t('reviews.title_volunteer')}
                >
                  <FontAwesome name="star" size={14} color="#fff" accessible={false} importantForAccessibility="no" />
                  <Text style={[styles.reviewButtonText, { color: "#fff" }]}>
                    {t('reviews.title_volunteer')}
                  </Text>
                </TouchableOpacity>
              ) : (
                // Edit review: outline button
                <TouchableOpacity
                  style={[styles.reviewButton, { backgroundColor: 'transparent', borderWidth: 1, borderColor: tintColor, flex: 1 }]}
                  onPress={() => {
                    setSelectedTrip(trip);
                    setReviewModalVisible(true);
                  }}
                  accessibilityRole="button"
                  accessibilityLabel={t('reviews.edit_review', { defaultValue: 'Edit Review' })}
                >
                  <FontAwesome name="edit" size={14} color={tintColor} accessible={false} importantForAccessibility="no" />
                  <Text style={[styles.reviewButtonText, { color: tintColor }]}>
                    {t('reviews.edit_review', { defaultValue: 'Edit Review' })}
                  </Text>
                </TouchableOpacity>
              )}
            </View>
          )}
        </View>
      </View>
    );
  };

  // Redirect volunteers away — this is a traveler-only screen
  useEffect(() => {
    if (user?.userType === 'volunteer') {
      router.replace('/(tabs)');
    }
  }, [user?.userType]);

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={tintColor} />
        <Text style={styles.loadingText}>{t('traveler_trips.loading')}</Text>
      </View>
    );
  }

  return (
    <View style={{ flex: 1 }}>
      <ScrollView
        style={styles.scrollView}
        contentContainerStyle={styles.scrollContent}
        refreshControl={
          <RefreshControl
            refreshing={refreshing}
            onRefresh={onRefresh}
            tintColor={tintColor}
          />
        }
      >
        <View style={styles.container}>
          {/* Quick access button to create a new trip request */}
          <TouchableOpacity
            style={[styles.newTripButton, { backgroundColor: tintColor }]}
            onPress={() => router.push('/request-trip')}
            accessibilityRole="button"
            accessibilityLabel={t('traveler_trips.plan_new_trip')}
          >
            <FontAwesome name="plus" size={18} color="#fff" accessible={false} importantForAccessibility="no" />
            <Text style={styles.newTripButtonText}>{t('traveler_trips.plan_new_trip')}</Text>
          </TouchableOpacity>

          {/* Upcoming Trips */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('traveler_trips.sections.upcoming')}</Text>
            {upcomingTrips.length > 0 ? (
              upcomingTrips.map(trip => renderTripCard(trip, true))
            ) : (
              <View
                style={styles.emptyState}
                accessible={true}
                accessibilityLabel={`${t('traveler_trips.empty.no_upcoming')}. ${t('traveler_trips.empty.no_upcoming_hint')}`}
              >
                <FontAwesome name="calendar-o" size={40} color="#ccc" accessible={false} importantForAccessibility="no" />
                <Text style={styles.emptyText}>{t('traveler_trips.empty.no_upcoming')}</Text>
                <Text style={styles.emptySubtext}>{t('traveler_trips.empty.no_upcoming_hint')}</Text>
              </View>
            )}
          </View>

          {/* Past Trips */}
          <View style={styles.section}>
            <Text style={styles.sectionTitle}>{t('traveler_trips.sections.past')}</Text>
            {pastTrips.length > 0 ? (
              pastTrips.map(trip => renderTripCard(trip, false))
            ) : (
              <View
                style={styles.emptyState}
                accessible={true}
                accessibilityLabel={t('traveler_trips.empty.no_past')}
              >
                <FontAwesome name="history" size={40} color="#ccc" accessible={false} importantForAccessibility="no" />
                <Text style={styles.emptyText}>{t('traveler_trips.empty.no_past')}</Text>
              </View>
            )}
          </View>
        </View>
      </ScrollView>

      {/* Review modal — rendered outside ScrollView to cover the full screen */}
      <ReviewModal
        isVisible={reviewModalVisible}
        onClose={() => setReviewModalVisible(false)}
        onSubmit={handleReviewSubmit}
        title={selectedTrip?.has_review ? t('reviews.edit_review', { defaultValue: 'Edit Review' }) : t('reviews.title_volunteer')}
        initialRating={selectedTrip?.review?.rating}
        initialComment={selectedTrip?.review?.comment || ''}
      />
    </View>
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
  newTripButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    borderRadius: 12,
    marginBottom: 24,
    gap: 8,
  },
  newTripButtonText: {
    color: '#fff',
    fontSize: 16,
    fontWeight: '600',
  },
  section: {
    marginBottom: 24,
  },
  sectionTitle: {
    fontSize: 20,
    fontWeight: 'bold',
    marginBottom: 16,
  },
  tripCard: {
    borderRadius: 12,
    padding: 16,
    marginBottom: 12,
    borderWidth: 1,
    borderColor: 'rgba(128,128,128,0.2)',
  },
  tripHeader: {
    marginBottom: 12,
  },
  tripRoute: {
    gap: 4,
  },
  stationContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  stationText: {
    fontSize: 16,
    fontWeight: '500',
  },
  routeLine: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingLeft: 5,
    paddingVertical: 4,
    gap: 8,
  },
  line: {
    height: 2,
    width: 20,
  },
  tripDetails: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(128,128,128,0.1)',
  },
  tripDateTime: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
  },
  tripDateText: {
    fontSize: 14,
    opacity: 0.7,
  },
  tripStatus: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 6,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  volunteerInfo: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(128,128,128,0.1)',
  },
  volunteerAvatar: {
    width: 36,
    height: 36,
    borderRadius: 18,
    backgroundColor: '#4CAF50',
    alignItems: 'center',
    justifyContent: 'center',
  },
  volunteerDetails: {
    flex: 1,
  },
  volunteerText: {
    fontSize: 12,
    opacity: 0.6,
  },
  volunteerName: {
    fontSize: 14,
    fontWeight: '600',
  },
  volunteerPhone: {
    fontSize: 13,
    opacity: 0.7,
    marginTop: 2,
  },
  waitingVolunteer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(128,128,128,0.1)',
  },
  waitingText: {
    fontSize: 14,
    color: '#FF9800',
  },
  cardActions: {
    marginTop: 12,
  },
  cancelButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#E53935',
    gap: 6,
  },
  cancelButtonText: {
    color: '#E53935',
    fontSize: 14,
    fontWeight: '500',
  },
  reviewButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
    borderRadius: 8,
    gap: 6,
  },
  reviewButtonText: {
    fontSize: 14,
    fontWeight: '600',
  },
  emptyState: {
    alignItems: 'center',
    paddingVertical: 40,
    gap: 8,
  },
  emptyText: {
    fontSize: 16,
    opacity: 0.5,
  },
  emptySubtext: {
    fontSize: 14,
    opacity: 0.4,
  },
  callButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: '#22c55e',
    paddingVertical: 14,
    borderRadius: 12,
    marginTop: 12,
    gap: 10,
  },
  callButtonText: {
    color: '#fff',
    fontSize: 17,
    fontWeight: '700',
  },
  locationRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingTop: 12,
    marginTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(128, 128, 128, 0.1)',
  },
  locationLabelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    flex: 1,
  },
  locationLabel: {
    fontSize: 14,
    fontWeight: '500',
    color: '#3b82f6',
  },
  activeIndicator: {
    backgroundColor: '#dcfce7',
    borderRadius: 10,
    paddingHorizontal: 8,
    paddingVertical: 2,
    marginLeft: 6,
  },
  activeText: {
    fontSize: 11,
    color: '#16a34a',
    fontWeight: '600',
  },
});
