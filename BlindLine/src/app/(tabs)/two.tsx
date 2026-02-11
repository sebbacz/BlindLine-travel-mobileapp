import { StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Text, View } from '@/components/Themed';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';

// Mock data for demonstration
const upcomingTrips = [
  {
    id: '1',
    from: 'Brussels-Central',
    to: 'Ghent-Sint-Pieters',
    date: 'Feb 15, 2026',
    time: '10:30',
    status: 'confirmed',
    volunteerName: 'Marie D.',
  },
  {
    id: '2',
    from: 'Antwerp-Central',
    to: 'Leuven',
    date: 'Feb 20, 2026',
    time: '14:00',
    status: 'pending',
    volunteerName: null,
  },
];

const pastTrips = [
  {
    id: '3',
    from: 'Brussels-Midi',
    to: 'Bruges',
    date: 'Feb 5, 2026',
    time: '09:15',
    status: 'completed',
    volunteerName: 'Jan V.',
  },
];

export default function MyTripsScreen() {
  const colorScheme = useColorScheme();
  const tintColor = Colors[colorScheme ?? 'light'].tint;

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'confirmed': return '#4CAF50';
      case 'pending': return '#FF9800';
      case 'completed': return '#9E9E9E';
      default: return tintColor;
    }
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case 'confirmed': return 'check-circle';
      case 'pending': return 'clock-o';
      case 'completed': return 'check';
      default: return 'circle';
    }
  };

  const renderTripCard = (trip: typeof upcomingTrips[0], isUpcoming: boolean) => (
    <TouchableOpacity
      key={trip.id}
      style={styles.tripCard}
      accessibilityRole="button"
      accessibilityLabel={`Trip from ${trip.from} to ${trip.to} on ${trip.date} at ${trip.time}. Status: ${trip.status}. ${trip.volunteerName ? `Volunteer: ${trip.volunteerName}` : 'Waiting for volunteer'}`}
    >
      <View style={styles.tripHeader}>
        <View style={styles.tripRoute}>
          <View style={styles.stationContainer}>
            <FontAwesome name="circle-o" size={12} color={tintColor} />
            <Text style={styles.stationText}>{trip.from}</Text>
          </View>
          <View style={styles.routeLine}>
            <View style={[styles.line, { backgroundColor: tintColor }]} />
            <FontAwesome name="train" size={16} color={tintColor} />
            <View style={[styles.line, { backgroundColor: tintColor }]} />
          </View>
          <View style={styles.stationContainer}>
            <FontAwesome name="map-marker" size={14} color={tintColor} />
            <Text style={styles.stationText}>{trip.to}</Text>
          </View>
        </View>
      </View>

      <View style={styles.tripDetails}>
        <View style={styles.tripDateTime}>
          <FontAwesome name="calendar" size={14} color="#666" />
          <Text style={styles.tripDateText}>{trip.date}</Text>
          <FontAwesome name="clock-o" size={14} color="#666" style={{ marginLeft: 12 }} />
          <Text style={styles.tripDateText}>{trip.time}</Text>
        </View>

        <View style={styles.tripStatus}>
          <View style={[styles.statusBadge, { backgroundColor: `${getStatusColor(trip.status)}20` }]}>
            <FontAwesome name={getStatusIcon(trip.status) as any} size={12} color={getStatusColor(trip.status)} />
            <Text style={[styles.statusText, { color: getStatusColor(trip.status) }]}>
              {trip.status.charAt(0).toUpperCase() + trip.status.slice(1)}
            </Text>
          </View>
        </View>
      </View>

      {trip.volunteerName ? (
        <View style={styles.volunteerInfo}>
          <View style={styles.volunteerAvatar}>
            <FontAwesome name="user" size={16} color="#fff" />
          </View>
          <Text style={styles.volunteerText}>
            {isUpcoming ? 'Traveling with' : 'Traveled with'}: <Text style={styles.volunteerName}>{trip.volunteerName}</Text>
          </Text>
        </View>
      ) : (
        <View style={styles.waitingVolunteer}>
          <FontAwesome name="hourglass-half" size={14} color="#FF9800" />
          <Text style={styles.waitingText}>Waiting for a volunteer match...</Text>
        </View>
      )}
    </TouchableOpacity>
  );

  return (
    <ScrollView
      style={styles.scrollView}
      contentContainerStyle={styles.scrollContent}
      accessible={true}
    >
      <View style={styles.container}>
        {/* New Trip Button */}
        <TouchableOpacity
          style={[styles.newTripButton, { backgroundColor: tintColor }]}
          accessibilityRole="button"
          accessibilityLabel="Plan a new trip"
        >
          <FontAwesome name="plus" size={18} color="#fff" />
          <Text style={styles.newTripButtonText}>Plan New Trip</Text>
        </TouchableOpacity>

        {/* Upcoming Trips */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Upcoming Trips</Text>
          {upcomingTrips.length > 0 ? (
            upcomingTrips.map(trip => renderTripCard(trip, true))
          ) : (
            <View style={styles.emptyState}>
              <FontAwesome name="calendar-o" size={40} color="#ccc" />
              <Text style={styles.emptyText}>No upcoming trips</Text>
            </View>
          )}
        </View>

        {/* Past Trips */}
        <View style={styles.section}>
          <Text style={styles.sectionTitle}>Past Trips</Text>
          {pastTrips.length > 0 ? (
            pastTrips.map(trip => renderTripCard(trip, false))
          ) : (
            <View style={styles.emptyState}>
              <FontAwesome name="history" size={40} color="#ccc" />
              <Text style={styles.emptyText}>No past trips</Text>
            </View>
          )}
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
    borderColor: 'rgba(128, 128, 128, 0.2)',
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
    borderTopColor: 'rgba(128, 128, 128, 0.1)',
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
    borderTopColor: 'rgba(128, 128, 128, 0.1)',
  },
  volunteerAvatar: {
    width: 32,
    height: 32,
    borderRadius: 16,
    backgroundColor: '#4CAF50',
    alignItems: 'center',
    justifyContent: 'center',
  },
  volunteerText: {
    fontSize: 14,
    opacity: 0.8,
  },
  volunteerName: {
    fontWeight: '600',
  },
  waitingVolunteer: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    paddingTop: 12,
    borderTopWidth: 1,
    borderTopColor: 'rgba(128, 128, 128, 0.1)',
  },
  waitingText: {
    fontSize: 14,
    color: '#FF9800',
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
});
