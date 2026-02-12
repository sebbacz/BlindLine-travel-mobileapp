import { useState, useEffect } from 'react';
import { DatabaseService } from '@/services/database';
import { Message, Location } from '@/types/database';
import { supabase } from '@/lib/supabase';

export function useMatchMessages(matchId: string | null) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!matchId) {
      setMessages([]);
      setLoading(false);
      return;
    }

    // Fetch initial messages
    const fetchMessages = async () => {
      try {
        const initialMessages = await DatabaseService.getMatchMessages(matchId);
        setMessages(initialMessages);
      } catch (error) {
        console.error('Error fetching messages:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchMessages();

    // Subscribe to real-time updates
    const subscription = DatabaseService.subscribeToMatchMessages(
      matchId,
      (payload) => {
        if (payload.eventType === 'INSERT') {
          setMessages(prev => [...prev, payload.new]);
        } else if (payload.eventType === 'UPDATE') {
          setMessages(prev =>
            prev.map(msg =>
              msg.id === payload.new.id ? payload.new : msg
            )
          );
        } else if (payload.eventType === 'DELETE') {
          setMessages(prev =>
            prev.filter(msg => msg.id !== payload.old.id)
          );
        }
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, [matchId]);

  const sendMessage = async (content: string) => {
    if (!matchId) return;

    try {
      await DatabaseService.sendMessage(matchId, content);
    } catch (error) {
      console.error('Error sending message:', error);
      throw error;
    }
  };

  return {
    messages,
    loading,
    sendMessage,
  };
}

export function useMatchLocation(matchId: string | null) {
  const [locations, setLocations] = useState<Location[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!matchId) {
      setLocations([]);
      setLoading(false);
      return;
    }

    // Fetch initial locations
    const fetchLocations = async () => {
      try {
        const initialLocations = await DatabaseService.getMatchLocations(matchId);
        setLocations(initialLocations);
      } catch (error) {
        console.error('Error fetching locations:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchLocations();

    // Subscribe to real-time location updates
    const subscription = DatabaseService.subscribeToMatchLocations(
      matchId,
      (payload) => {
        if (payload.eventType === 'INSERT') {
          setLocations(prev => [payload.new, ...prev]);
        } else if (payload.eventType === 'UPDATE') {
          setLocations(prev =>
            prev.map(loc =>
              loc.id === payload.new.id ? payload.new : loc
            )
          );
        }
      }
    );

    return () => {
      subscription.unsubscribe();
    };
  }, [matchId]);

  const updateLocation = async (latitude: number, longitude: number) => {
    if (!matchId) return;

    try {
      await DatabaseService.updateUserLocation(matchId, latitude, longitude);
    } catch (error) {
      console.error('Error updating location:', error);
      throw error;
    }
  };

  return {
    locations,
    loading,
    updateLocation,
  };
}

export function useTripRequests() {
  const [tripRequests, setTripRequests] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchUserTripRequests = async () => {
    try {
      const requests = await DatabaseService.getUserTripRequests();
      setTripRequests(requests);
    } catch (error) {
      console.error('Error fetching trip requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const fetchAvailableTripRequests = async () => {
    try {
      const requests = await DatabaseService.getAvailableTripRequests();
      setTripRequests(requests);
    } catch (error) {
      console.error('Error fetching available trip requests:', error);
    } finally {
      setLoading(false);
    }
  };

  const createTripRequest = async (tripData: {
    departure_station: string;
    arrival_station: string;
    departure_time: string;
  }) => {
    try {
      const newTrip = await DatabaseService.createTripRequest(tripData);
      if (newTrip) {
        setTripRequests(prev => [newTrip, ...prev]);
      }
      return newTrip;
    } catch (error) {
      console.error('Error creating trip request:', error);
      throw error;
    }
  };

  return {
    tripRequests,
    loading,
    fetchUserTripRequests,
    fetchAvailableTripRequests,
    createTripRequest,
    refetch: fetchUserTripRequests,
  };
}

export function useMatches() {
  const [matches, setMatches] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchMatches = async () => {
    try {
      const { data: { user } } = await supabase.auth.getUser();
      if (user) {
        const userMatches = await DatabaseService.getUserMatches(user.id);
        setMatches(userMatches);
      }
    } catch (error) {
      console.error('Error fetching matches:', error);
    } finally {
      setLoading(false);
    }
  };

  const createMatch = async (tripRequestId: string, volunteerId: string) => {
    try {
      const newMatch = await DatabaseService.createMatch(tripRequestId, volunteerId);
      if (newMatch) {
        setMatches(prev => [newMatch, ...prev]);
      }
      return newMatch;
    } catch (error) {
      console.error('Error creating match:', error);
      throw error;
    }
  };

  useEffect(() => {
    fetchMatches();
  }, []);

  return {
    matches,
    loading,
    createMatch,
    refetch: fetchMatches,
  };
}
