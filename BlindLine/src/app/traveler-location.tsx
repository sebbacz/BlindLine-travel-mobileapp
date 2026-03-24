/**
 * Traveler Location screen — a full-screen map showing a VIP's live GPS position.
 *
 * This screen is opened by volunteers from "My Volunteering" when they tap
 * "Track Traveler" on an Active Commitment card. It receives two query params:
 *   - `matchId`: used to subscribe to the correct Supabase realtime channel
 *   - `vipUserId`: passed to `getLastKnownLocation` and used as a secondary
 *     filter in `subscribeToMatchLocation` (guards against receiving another
 *     VIP's location on the same match channel)
 *
 * On mount:
 *   1. Fetches the last known location from the `locations` table so the map
 *      isn't empty while waiting for the next GPS broadcast.
 *   2. Subscribes to realtime INSERT events on `locations` filtered by matchId.
 *
 * The "X seconds ago" counter (elapsed) resets to 0 each time a new GPS row
 * arrives. This is implemented via `resetElapsed()` which clears the previous
 * setInterval and starts a fresh one-second ticker. The interval ref
 * (`elapsedRef`) is cleared on unmount to prevent memory leaks.
 *
 * `INITIAL_DELTA = 0.005` results in a close (~500m radius) zoom level,
 * appropriate for tracking within a train station or on a platform.
 *
 * The map animates to each new position with a 500ms transition.
 */
import React, { useEffect, useRef, useState } from 'react';
import {
  ActivityIndicator,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import MapView, { Marker, Region, PROVIDER_GOOGLE } from 'react-native-maps';
import { useLocalSearchParams } from 'expo-router';
import { useTranslation } from 'react-i18next';
import {
  getLastKnownLocation,
  LocationRow,
  subscribeToMatchLocation,
} from '@/services/locationService';

// 0.005 degrees ≈ ~550m visible radius, suitable for station-level tracking
const INITIAL_DELTA = 0.005;

export default function TravelerLocationScreen() {
  const { t } = useTranslation();
  const { matchId, vipUserId } = useLocalSearchParams<{
    matchId: string;
    vipUserId: string;
  }>();

  const [location, setLocation] = useState<LocationRow | null>(null);
  const [lastUpdated, setLastUpdated] = useState<Date | null>(null);
  const [loading, setLoading] = useState(true);
  // Seconds since the last GPS update, displayed in the info card
  const [elapsed, setElapsed] = useState(0);
  const mapRef = useRef<MapView>(null);
  // Ref to the active setInterval so it can be cleared on new location or unmount
  const elapsedRef = useRef<ReturnType<typeof setInterval> | null>(null);

  /**
   * Resets the "X seconds ago" elapsed counter to 0 and restarts the ticker.
   * Called every time a new location row arrives (from initial fetch or realtime).
   * Using a ref (not state) for the interval ID means React re-renders from
   * state changes don't accidentally spawn multiple concurrent intervals.
   */
  function resetElapsed() {
    setElapsed(0);
    if (elapsedRef.current) clearInterval(elapsedRef.current);
    elapsedRef.current = setInterval(() => {
      setElapsed(prev => prev + 1);
    }, 1000);
  }

  /**
   * Handles a new location row (from either initial fetch or realtime subscription).
   * Updates state and smoothly pans the map to the new coordinates.
   */
  function handleNewLocation(row: LocationRow) {
    setLocation(row);
    setLastUpdated(new Date());
    resetElapsed();

    const region: Region = {
      latitude: row.latitude,
      longitude: row.longitude,
      latitudeDelta: INITIAL_DELTA,
      longitudeDelta: INITIAL_DELTA,
    };
    // Animate with 500ms duration so the transition isn't jarring
    mapRef.current?.animateToRegion(region, 500);
  }

  useEffect(() => {
    if (!matchId || !vipUserId) {
      setLoading(false);
      return;
    }

    // Fetch last known position first so the map isn't empty on open.
    // Errors are silently ignored since the volunteer can still wait for a realtime update.
    getLastKnownLocation(matchId, vipUserId)
      .then(row => {
        if (row) handleNewLocation(row);
      })
      .catch(() => {/* silently ignore until backend RLS is ready */})
      .finally(() => setLoading(false));

    // Subscribe for realtime location updates
    const unsubscribe = subscribeToMatchLocation(matchId, vipUserId, handleNewLocation);

    return () => {
      unsubscribe();
      // Clear elapsed ticker on unmount to prevent "Can't perform state update on unmounted component"
      if (elapsedRef.current) clearInterval(elapsedRef.current);
    };
  }, [matchId, vipUserId]);

  // Derive map region from the last received location
  const region: Region | undefined = location
    ? {
        latitude: location.latitude,
        longitude: location.longitude,
        latitudeDelta: INITIAL_DELTA,
        longitudeDelta: INITIAL_DELTA,
      }
    : undefined;

  return (
    <View style={styles.container}>
      {loading ? (
        // Show a spinner while the initial location fetch is in flight
        <View style={styles.centerContent}>
          <ActivityIndicator size="large" color="#3b82f6" />
        </View>
      ) : !location ? (
        // Fetch complete but no location row exists yet — VIP hasn't started sharing
        <View style={styles.centerContent}>
          <Text style={styles.waitingText}>{t('location_sharing.waiting')}</Text>
        </View>
      ) : (
        <>
          {/* Full-screen Google Map with a blue marker at the VIP's current position */}
          <MapView
            ref={mapRef}
            provider={PROVIDER_GOOGLE}
            style={styles.map}
            initialRegion={region}
            showsUserLocation={false}
            showsMyLocationButton={false}
          >
            <Marker
              coordinate={{
                latitude: location.latitude,
                longitude: location.longitude,
              }}
              title={t('location_sharing.screen_title')}
              pinColor="#3b82f6"
            />
          </MapView>

          {/* Info card overlaid at the bottom showing coordinates and staleness */}
          <View style={styles.infoCard}>
            <Text style={styles.coordText}>
              {location.latitude.toFixed(5)}°{' '}
              {location.latitude >= 0 ? 'N' : 'S'},{' '}
              {location.longitude.toFixed(5)}°{' '}
              {location.longitude >= 0 ? 'E' : 'W'}
            </Text>
            <Text style={styles.updatedText}>
              {t('location_sharing.last_updated')}:{' '}
              {t('location_sharing.seconds_ago', { count: elapsed })}
            </Text>
          </View>
        </>
      )}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  map: {
    flex: 1,
  },
  centerContent: {
    flex: 1,
    justifyContent: 'center',
    alignItems: 'center',
    padding: 32,
  },
  waitingText: {
    fontSize: 16,
    color: '#6b7280',
    textAlign: 'center',
  },
  infoCard: {
    position: 'absolute',
    bottom: 32,
    left: 16,
    right: 16,
    backgroundColor: 'rgba(255,255,255,0.95)',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 16,
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 6,
    elevation: 4,
  },
  coordText: {
    fontSize: 14,
    fontWeight: '600',
    color: '#111827',
    marginBottom: 4,
  },
  updatedText: {
    fontSize: 12,
    color: '#6b7280',
  },
});
