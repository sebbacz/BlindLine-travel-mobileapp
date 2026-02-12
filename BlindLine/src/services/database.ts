import { supabase } from '@/lib/supabase';
import {
  User,
  VipProfile,
  VolunteerProfile,
  TripRequest,
  Match,
  Message,
  Review,
  Location,
  TripStatus
} from '@/types/database';
import {
  SupabaseTripRequest,
  SupabaseMatch,
  SupabaseMessage,
  SupabaseReview,
  SupabaseLocation
} from '@/types/supabase-operations';

export class DatabaseService {
  // User operations
  static async getCurrentUser(): Promise<User | null> {
    const { data: { user: authUser } } = await supabase.auth.getUser();
    if (!authUser) return null;

    const { data, error } = await supabase
      .from('users')
      .select('*')
      .eq('id', authUser.id)
      .single();

    if (error) {
      console.error('Error fetching user:', error);
      return null;
    }

    return data;
  }

  static async getUserProfile(userId: string): Promise<{ user: User; vipProfile?: VipProfile; volunteerProfile?: VolunteerProfile } | null> {
    const { data: user, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('id', userId)
      .single();

    if (userError) {
      console.error('Error fetching user:', userError);
      return null;
    }

    const [vipProfile, volunteerProfile] = await Promise.all([
      supabase.from('vip_profile').select('*').eq('user_id', userId).single(),
      supabase.from('volunteer_profile').select('*').eq('user_id', userId).single(),
    ]);

    return {
      user,
      vipProfile: vipProfile.error ? undefined : vipProfile.data,
      volunteerProfile: volunteerProfile.error ? undefined : volunteerProfile.data,
    };
  }

  // Trip Request operations
  static async createTripRequest(tripData: {
    departure_station: string;
    arrival_station: string;
    departure_time: string;
  }): Promise<TripRequest | null> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase
      .from('trip_request')
      .insert({
        vip_user_id: user.id,
        ...tripData,
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating trip request:', error);
      throw error;
    }

    return data;
  }

  static async getUserTripRequests(userId?: string): Promise<TripRequest[]> {
    const { data: { user } } = await supabase.auth.getUser();
    const targetUserId = userId || user?.id;

    if (!targetUserId) return [];

    const { data, error } = await supabase
      .from('trip_request')
      .select('*')
      .eq('vip_user_id', targetUserId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching trip requests:', error);
      return [];
    }

    return data;
  }

  static async getAvailableTripRequests(): Promise<TripRequest[]> {
    const { data, error } = await supabase
      .from('trip_request')
      .select('*')
      .eq('status', 'PENDING')
      .order('departure_time', { ascending: true });

    if (error) {
      console.error('Error fetching available trip requests:', error);
      return [];
    }

    return data;
  }

  static async updateTripRequestStatus(tripRequestId: string, status: TripStatus): Promise<boolean> {
    const { error } = await supabase
      .from('trip_request')
      .update({ status })
      .eq('id', tripRequestId);

    if (error) {
      console.error('Error updating trip request status:', error);
      return false;
    }

    return true;
  }

  // Match operations
  static async createMatch(tripRequestId: string, volunteerId: string): Promise<Match | null> {
    const { data, error } = await supabase
      .from('matches')
      .insert({
        trip_request_id: tripRequestId,
        volunteer_id: volunteerId,
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating match:', error);
      throw error;
    }

    // Update trip request status to MATCHED
    await this.updateTripRequestStatus(tripRequestId, 'MATCHED');

    return data;
  }

  static async getUserMatches(userId: string): Promise<Match[]> {
    const { data, error } = await supabase
      .from('matches')
      .select(`
        *,
        trip_request:trip_request_id (*)
      `)
      .or(`volunteer_id.eq.${userId},trip_request.vip_user_id.eq.${userId}`)
      .order('matched_at', { ascending: false });

    if (error) {
      console.error('Error fetching matches:', error);
      return [];
    }

    return data;
  }

  // Message operations
  static async sendMessage(matchId: string, content: string): Promise<Message | null> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase
      .from('messages')
      .insert({
        match_id: matchId,
        sender_id: user.id,
        content,
      })
      .select()
      .single();

    if (error) {
      console.error('Error sending message:', error);
      throw error;
    }

    return data;
  }

  static async getMatchMessages(matchId: string): Promise<Message[]> {
    const { data, error } = await supabase
      .from('messages')
      .select('*')
      .eq('match_id', matchId)
      .order('created_at', { ascending: true });

    if (error) {
      console.error('Error fetching messages:', error);
      return [];
    }

    return data;
  }

  // Review operations
  static async createReview(
    tripRequestId: string,
    reviewedUserId: string,
    rating: number,
    comment?: string
  ): Promise<Review | null> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase
      .from('reviews')
      .insert({
        trip_request_id: tripRequestId,
        reviewer_user_id: user.id,
        reviewed_user_id: reviewedUserId,
        rating,
        comment,
      })
      .select()
      .single();

    if (error) {
      console.error('Error creating review:', error);
      throw error;
    }

    return data;
  }

  static async getUserReviews(userId: string): Promise<Review[]> {
    const { data, error } = await supabase
      .from('reviews')
      .select('*')
      .eq('reviewed_user_id', userId)
      .order('created_at', { ascending: false });

    if (error) {
      console.error('Error fetching reviews:', error);
      return [];
    }

    return data;
  }

  // Location operations
  static async updateUserLocation(
    matchId: string,
    latitude: number,
    longitude: number
  ): Promise<Location | null> {
    const { data: { user } } = await supabase.auth.getUser();
    if (!user) throw new Error('User not authenticated');

    const { data, error } = await supabase
      .from('locations')
      .insert({
        user_id: user.id,
        match_id: matchId,
        latitude,
        longitude,
      })
      .select()
      .single();

    if (error) {
      console.error('Error updating location:', error);
      throw error;
    }

    return data;
  }

  static async getMatchLocations(matchId: string): Promise<Location[]> {
    const { data, error } = await supabase
      .from('locations')
      .select('*')
      .eq('match_id', matchId)
      .order('recorded_at', { ascending: false });

    if (error) {
      console.error('Error fetching locations:', error);
      return [];
    }

    return data;
  }

  // Realtime subscriptions
  static subscribeToMatchMessages(matchId: string, callback: (payload: any) => void) {
    return supabase
      .channel(`messages:match_id=eq.${matchId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'messages',
          filter: `match_id=eq.${matchId}`,
        },
        callback
      )
      .subscribe();
  }

  static subscribeToMatchLocations(matchId: string, callback: (payload: any) => void) {
    return supabase
      .channel(`locations:match_id=eq.${matchId}`)
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'locations',
          filter: `match_id=eq.${matchId}`,
        },
        callback
      )
      .subscribe();
  }
}
