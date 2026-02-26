import { useState, useEffect, useCallback } from 'react';
import {
  StyleSheet,
  ScrollView,
  TouchableOpacity,
  RefreshControl,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { Text, View } from '@/components/Themed';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { useAuth } from '@/context/AuthContext';
 import { useRouter } from 'expo-router';
import {
  getVolunteerMatches,
  cancelVolunteerOffer,
  completeTrip,
  acceptMatch,
  declineMatch,
  TripWithMatch,
} from '@/services/tripService';

const MOBILITY_LABELS: Record<string, string> = {
  white_cane: 'White cane',
  guide_dog: 'Guide dog',
  wheelchair: 'Wheelchair',
};

const ASSISTANCE_LABELS: Record<string, string> = {
  finding_platform: 'Finding platform',
  boarding_train: 'Boarding train',
  finding_seat: 'Finding seat',
  guidance_station: 'Station guidance',
  announcements: 'Announcements',
};

function formatMobilityAids(aids: string[] | null | undefined): string | null {
  if (!aids || aids.length === 0) return null;
  return aids.map(a => MOBILITY_LABELS[a] || a).join(', ');
}

function formatPreferences(prefs: Record<string, unknown> | null | undefined): string | null {
  if (!prefs) return null;
  const parts: string[] = [];
  if (prefs.visual_impairment && typeof prefs.visual_impairment === 'string') {
    parts.push(prefs.visual_impairment.replace(/_/g, ' '));
  }
  if (Array.isArray(prefs.assistance_needs) && prefs.assistance_needs.length > 0) {
    const needs = (prefs.assistance_needs as string[])
      .map(n => ASSISTANCE_LABELS[n] || n)
      .join(', ');
    parts.push(`Needs: ${needs}`);
  }
  if (prefs.language && typeof prefs.language === 'string') {
    parts.push(prefs.language.charAt(0).toUpperCase() + prefs.language.slice(1));
  }
  return parts.length > 0 ? parts.join(' · ') : null;
}

export default function VolunteerTripsScreen() {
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

  const [myTrips, setMyTrips] = useState<TripWithMatch[]>([]);
  const [refreshing, setRefreshing] = useState(false);
  const [processingId, setProcessingId] = useState<string | null>(null);

  const loadMyTrips = useCallback(async () => {
    if (!user) return;
    try {
      const trips = await getVolunteerMatches(user.id);
      setMyTrips(trips);
    } catch (error) {
      console.error('Failed to load trips:', error);
    } finally {
      setRefreshing(false);
    }
  }, [user]);

  useEffect(() => {
    loadMyTrips();
  }, [loadMyTrips]);

  const onRefresh = useCallback(() => {
    setRefreshing(true);
    loadMyTrips();
  }, [loadMyTrips]);

  const handleAcceptMatch = (trip: TripWithMatch) => {
    if (!trip.match) return;

    Alert.alert(
      'Accept Trip',
      `Accept to help with the trip from ${trip.departure_station} to ${trip.arrival_station}?`,
      [
        { text: 'Not Now', style: 'cancel' },
        {
          text: 'Accept',
          style: 'default',
          onPress: async () => {
            setProcessingId(trip.id);
            try {
              await acceptMatch(trip.match!.id);
              loadMyTrips();
              Alert.alert(
                'Accepted!',
                'You have confirmed this trip. The traveler will be notified.',
                [{ text: 'OK' }]
              );
            } catch (error) {
              const message = error instanceof Error ? error.message : 'Failed to accept';
              Alert.alert('Error', message);
            } finally {
              setProcessingId(null);
            }
          },
        },
      ]
    );
  };

  const handleDeclineMatch = (trip: TripWithMatch) => {
    if (!trip.match) return;

    Alert.alert(
      'Decline Trip',
      'Are you sure? The system will try to find another volunteer for this traveler.',
      [
        { text: 'Keep It', style: 'cancel' },
        {
          text: 'Decline',
          style: 'destructive',
          onPress: async () => {
            setProcessingId(trip.id);
            try {
              await declineMatch(trip.match!.id);
              setMyTrips((prev) => prev.filter((t) => t.id !== trip.id));
              Alert.alert('Declined', 'The trip has been declined.');
            } catch (error) {
              const message = error instanceof Error ? error.message : 'Failed to decline';
              Alert.alert('Error', message);
            } finally {
              setProcessingId(null);
            }
          },
        },
      ]
    );
  };

  const handleCancelOffer = (trip: TripWithMatch) => {
    if (!trip.match) return;

    Alert.alert(
      'Cancel Assistance',
      'Are you sure you want to cancel your offer to help with this trip?',
      [
        { text: 'No, Keep It', style: 'cancel' },
        {
          text: 'Yes, Cancel',
          style: 'destructive',
          onPress: async () => {
            setProcessingId(trip.id);
            try {
              await cancelVolunteerOffer(trip.match!.id);
              setMyTrips((prev) => prev.filter((t) => t.id !== trip.id));
              Alert.alert('Cancelled', 'Your offer has been cancelled.');
            } catch (error) {
              const message = error instanceof Error ? error.message : 'Failed to cancel';
              Alert.alert('Error', message);
            } finally {
              setProcessingId(null);
            }
          },
        },
      ]
    );
  };

  const handleCompleteTrip = (trip: TripWithMatch) => {
    Alert.alert(
      'Complete Trip',
      'Mark this trip as completed?',
      [
        { text: 'Not Yet', style: 'cancel' },
        {
          text: 'Complete',
          style: 'default',
          onPress: async () => {
            setProcessingId(trip.id);
            try {
              await completeTrip(trip.id);
              loadMyTrips(); // Refresh to update status
              Alert.alert(
                'Trip Completed',
                'Thank you for helping! Your assistance makes a real difference.',
                [{ text: 'OK' }]
              );
            } catch (error) {
              const message = error instanceof Error ? error.message : 'Failed to complete';
              Alert.alert('Error', message);
            } finally {
              setProcessingId(null);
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

  const pendingColor = '#FF9800';

  const getStatusColor = (status: string, matchStatus?: string) => {
    // Pending request = match ACTIVE but trip still PENDING (awaiting volunteer response)
    if (status === 'PENDING' && matchStatus === 'ACTIVE') return pendingColor;
    switch (status) {
      case 'MATCHED':
        return volunteerColor;
      case 'COMPLETED':
        return '#9E9E9E';
      case 'CANCELED':
        return '#E53935';
      default:
        return tintColor;
    }
  };

  const getStatusIcon = (status: string, matchStatus?: string): 'bell' | 'check-circle' | 'check' | 'times-circle' | 'handshake-o' => {
    if (status === 'PENDING' && matchStatus === 'ACTIVE') return 'bell';
    switch (status) {
      case 'MATCHED':
        return 'handshake-o';
      case 'COMPLETED':
        return 'check-circle';
      case 'CANCELED':
        return 'times-circle';
      default:
        return 'check';
    }
  };

  const getStatusLabel = (status: string, matchStatus?: string): string => {
    if (status === 'PENDING' && matchStatus === 'ACTIVE') return 'Awaiting Your Response';
    return (status ?? 'UNKNOWN').charAt(0) + (status ?? 'UNKNOWN').slice(1).toLowerCase();
  };

  // Separate trips by status
  // Pending requests: auto-matched by system, awaiting volunteer accept/decline
  const pendingRequests = myTrips.filter(
    (t) => t.status === 'PENDING' && t.match?.status === 'ACTIVE'
  );
  // Active: volunteer accepted, trip confirmed
  const activeTrips = myTrips.filter(
    (t) => t.status === 'MATCHED' && t.match?.status === 'ACTIVE'
  );
  // Past: everything that isn't pending or active
  const pastTrips = myTrips.filter(
    (t) => !pendingRequests.includes(t) && !activeTrips.includes(t)
  );

  const renderTripCard = (trip: TripWithMatch, section: 'pending' | 'active' | 'past') => {
    const { date, time } = formatDateTime(trip.departure_time);
    const isProcessing = processingId === trip.id;
    const matchStatus = trip.match?.status;
    const statusColor = getStatusColor(trip.status, matchStatus);
    const isPending = section === 'pending';
    const isActive = section === 'active';

    return (
      <View
        key={trip.id}
        style={[
          styles.tripCard,
          isPending && { borderColor: pendingColor, borderWidth: 1.5 },
        ]}
      >
        {/* Status Badge */}
        <View style={[styles.statusBadge, { backgroundColor: `${statusColor}15` }]}>
          <FontAwesome name={getStatusIcon(trip.status, matchStatus)} size={14} color={statusColor} />
          <Text style={[styles.statusText, { color: statusColor }]}>
            {getStatusLabel(trip.status, matchStatus)}
          </Text>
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
          <View style={[styles.travelerAvatar, { backgroundColor: tintColor }]}>
            <FontAwesome name="user" size={16} color="#fff" />
          </View>
          <View style={styles.travelerDetails}>
            <Text style={styles.travelerLabel}>
              {isPending ? 'Traveler needs your help' : isActive ? 'You are helping' : 'You helped'}
            </Text>
            <Text style={styles.travelerContact}>{trip.traveler_email || 'Traveler'}</Text>
            {trip.traveler_phone && (
              <Text style={styles.travelerPhone}>
                <FontAwesome name="phone" size={12} color="#666" /> {trip.traveler_phone}
              </Text>
            )}
            {formatMobilityAids(trip.traveler_mobility_aids) && (
              <Text style={styles.travelerPhone}>
                <FontAwesome name="wheelchair" size={12} color="#666" /> {formatMobilityAids(trip.traveler_mobility_aids)}
              </Text>
            )}
            {formatPreferences(trip.traveler_preferences) && (
              <Text style={styles.travelerPhone}>
                <FontAwesome name="info-circle" size={12} color="#666" /> {formatPreferences(trip.traveler_preferences)}
              </Text>
            )}
          </View>
        </View>

        {/* Accept / Decline for pending requests */}
        {isPending && (
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={[styles.actionButton, styles.acceptButton]}
              onPress={() => handleAcceptMatch(trip)}
              disabled={isProcessing}
            >
              {isProcessing ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <>
                  <FontAwesome name="check" size={16} color="#fff" />
                  <Text style={styles.actionButtonText}>Accept</Text>
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, styles.declineButton]}
              onPress={() => handleDeclineMatch(trip)}
              disabled={isProcessing}
            >
              <FontAwesome name="times" size={16} color="#E53935" />
              <Text style={[styles.actionButtonText, { color: '#E53935' }]}>Decline</Text>
            </TouchableOpacity>
          </View>
        )}

        {/* Complete / Cancel for active trips */}
        {isActive && (
          <View style={styles.actionButtons}>
            <TouchableOpacity
              style={[styles.actionButton, styles.completeButton]}
              onPress={() => handleCompleteTrip(trip)}
              disabled={isProcessing}
            >
              {isProcessing ? (
                <ActivityIndicator color="#fff" size="small" />
              ) : (
                <>
                  <FontAwesome name="check" size={16} color="#fff" />
                  <Text style={styles.actionButtonText}>Complete Trip</Text>
                </>
              )}
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.actionButton, styles.cancelButton]}
              onPress={() => handleCancelOffer(trip)}
              disabled={isProcessing}
            >
              <FontAwesome name="times" size={16} color="#E53935" />
              <Text style={[styles.actionButtonText, { color: '#E53935' }]}>Cancel</Text>
            </TouchableOpacity>
          </View>
        )}
      </View>
    );
  };

  if (isLoading) {
    return (
      <View style={styles.loadingContainer}>
        <ActivityIndicator size="large" color={volunteerColor} />
        <Text style={styles.loadingText}>Loading your trips...</Text>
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
        {/* Pending Requests — awaiting volunteer accept/decline */}
        {pendingRequests.length > 0 && (
          <View style={styles.section}>
            <View style={styles.pendingHeader}>
              <View style={[styles.pendingBadge, { backgroundColor: `${pendingColor}20` }]}>
                <Text style={[styles.pendingBadgeText, { color: pendingColor }]}>
                  {pendingRequests.length}
                </Text>
              </View>
              <Text style={styles.sectionTitle}>
                <FontAwesome name="bell" size={16} color={pendingColor} /> Pending Requests
              </Text>
            </View>
            <Text style={styles.pendingHint}>
              You have been matched with these trips. Accept or decline.
            </Text>

            {pendingRequests.map((trip) => renderTripCard(trip, 'pending'))}
          </View>
        )}

        {/* Active Trips — accepted, confirmed */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            <FontAwesome name="star" size={16} color={volunteerColor} /> Active Commitments
          </Text>

          {activeTrips.length > 0 ? (
            activeTrips.map((trip) => renderTripCard(trip, 'active'))
          ) : (
            <View style={styles.emptyState}>
              <FontAwesome name="calendar-check-o" size={40} color="#ccc" />
              <Text style={styles.emptyText}>No active trips</Text>
              <Text style={styles.emptySubtext}>
                {pendingRequests.length > 0
                  ? 'Accept a pending request above to get started'
                  : 'Browse available trips to offer your help'}
              </Text>
            </View>
          )}
        </View>

        {/* Past Trips */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>
            <FontAwesome name="history" size={16} color="#666" /> Past Trips
          </Text>

          {pastTrips.length > 0 ? (
            pastTrips.map((trip) => renderTripCard(trip, 'past'))
          ) : (
            <View style={styles.emptyState}>
              <FontAwesome name="history" size={40} color="#ccc" />
              <Text style={styles.emptyText}>No past trips yet</Text>
            </View>
          )}
        </View>

        {/* Stats Section */}
        {pastTrips.filter((t) => t.status === 'COMPLETED').length > 0 && (
          <View style={styles.statsSection}>
            <Text style={styles.statsTitle}>Your Impact</Text>
            <View style={styles.statsGrid}>
              <View style={styles.statCard}>
                <Text style={[styles.statNumber, { color: volunteerColor }]}>
                  {pastTrips.filter((t) => t.status === 'COMPLETED').length}
                </Text>
                <Text style={styles.statLabel}>Trips Completed</Text>
              </View>
              <View style={styles.statCard}>
                <FontAwesome name="heart" size={28} color={volunteerColor} />
                <Text style={styles.statLabel}>Thank You!</Text>
              </View>
            </View>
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
    gap: 12,
  },
  loadingText: {
    fontSize: 16,
    opacity: 0.6,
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
  statusBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    alignSelf: 'flex-start',
    paddingHorizontal: 10,
    paddingVertical: 4,
    borderRadius: 12,
    gap: 6,
    marginBottom: 12,
  },
  statusText: {
    fontSize: 12,
    fontWeight: '600',
  },
  tripRoute: {
    marginBottom: 12,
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
    width: 44,
    height: 44,
    borderRadius: 22,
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
    fontSize: 15,
    fontWeight: '500',
  },
  travelerPhone: {
    fontSize: 13,
    opacity: 0.7,
    marginTop: 2,
  },
  actionButtons: {
    flexDirection: 'row',
    gap: 12,
    marginTop: 12,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(128,128,128,0.1)',
  },
  actionButton: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 12,
    borderRadius: 10,
    gap: 6,
  },
  acceptButton: {
    backgroundColor: '#4CAF50',
  },
  declineButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#E53935',
  },
  completeButton: {
    backgroundColor: '#4CAF50',
  },
  cancelButton: {
    backgroundColor: 'transparent',
    borderWidth: 1,
    borderColor: '#E53935',
  },
  pendingHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    marginBottom: 4,
  },
  pendingBadge: {
    width: 26,
    height: 26,
    borderRadius: 13,
    alignItems: 'center',
    justifyContent: 'center',
  },
  pendingBadgeText: {
    fontSize: 14,
    fontWeight: 'bold',
  },
  pendingHint: {
    fontSize: 13,
    opacity: 0.6,
    marginBottom: 12,
  },
  actionButtonText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#fff',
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
  statsSection: {
    padding: 16,
    borderRadius: 16,
    borderWidth: 1,
    borderColor: 'rgba(128,128,128,0.2)',
    marginBottom: 20,
  },
  statsTitle: {
    fontSize: 18,
    fontWeight: '600',
    marginBottom: 16,
    textAlign: 'center',
  },
  statsGrid: {
    flexDirection: 'row',
    gap: 12,
  },
  statCard: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: 16,
    borderRadius: 12,
    backgroundColor: 'rgba(76, 175, 80, 0.1)',
  },
  statNumber: {
    fontSize: 32,
    fontWeight: 'bold',
  },
  statLabel: {
    fontSize: 13,
    opacity: 0.7,
    marginTop: 4,
  },
});
