import { supabase } from './supabase';
import {
  VolunteerProfile,
  TripRequest,
  Match,
  Message,
  Review
} from '@/types/database';

// ============ Volunteer Profile Operations ============

export async function createVolunteerProfile(
  userId: string,
  experience: string,
  preferences?: Record<string, any>
): Promise<VolunteerProfile | null> {
  const { data, error } = await supabase
    .from('volunteer_profile')
    .insert({
      user_id: userId,
      experience,
      preferences: preferences ? JSON.stringify(preferences) : null,
    })
    .select()
    .single();

  if (error) {
    console.error('Error creating volunteer profile:', error);

    // Provide more helpful error messages
    if (error.code === '42501') {
      throw new Error('Database permission error. Please ensure the database is properly set up with the new schema.');
    } else if (error.code === '42P01') {
      throw new Error('Database table not found. Please run the database migration script.');
    }

    throw error;
  }

  return data;
}

export async function getVolunteerProfile(userId: string): Promise<VolunteerProfile | null> {
  const { data, error } = await supabase
    .from('volunteer_profile')
    .select('*, user:users(*)')
    .eq('user_id', userId)
    .single();

  if (error && error.code !== 'PGRST116') {
    console.error('Error fetching volunteer profile:', error);

    if (error.code === '42501') {
      throw new Error('Database permission error. Please ensure the database is properly set up.');
    }

    throw error;
  }

  return data;
}

export async function updateVolunteerProfile(
  profileId: string,
  updates: Partial<Pick<VolunteerProfile, 'experience' | 'preferences'>>
): Promise<VolunteerProfile | null> {
  const { data, error } = await supabase
    .from('volunteer_profile')
    .update(updates)
    .eq('id', profileId)
    .select()
    .single();

  if (error) {
    console.error('Error updating volunteer profile:', error);
    throw error;
  }

  return data;
}

// ============ Trip Request Operations (for Volunteers) ============

export async function getAvailableTripRequests(): Promise<TripRequest[]> {
  const { data, error } = await supabase
    .from('trip_request')
    .select(`
      *,
      vip_user:users!vip_user_id(*),
      vip_profile:vip_profile!vip_user_id(*)
    `)
    .eq('status', 'PENDING')
    .gte('departure_time', new Date().toISOString())
    .order('departure_time', { ascending: true });

  if (error) {
    console.error('Error fetching available trips:', error);
    throw error;
  }

  return data || [];
}

export async function getTripRequestById(tripId: string): Promise<TripRequest | null> {
  const { data, error } = await supabase
    .from('trip_request')
    .select(`
      *,
      vip_user:users!vip_user_id(*),
      vip_profile:vip_profile!vip_user_id(*),
      match:matches(*)
    `)
    .eq('id', tripId)
    .single();

  if (error) {
    console.error('Error fetching trip request:', error);
    throw error;
  }

  return data;
}

// ============ Match Operations ============

export async function acceptTripRequest(
  tripRequestId: string,
  volunteerId: string
): Promise<Match | null> {
  // Start a transaction by using RPC or multiple operations
  // First, create the match
  const { data: match, error: matchError } = await supabase
    .from('matches')
    .insert({
      trip_request_id: tripRequestId,
      volunteer_id: volunteerId,
      status: 'ACTIVE',
      matched_at: new Date().toISOString(),
    })
    .select()
    .single();

  if (matchError) {
    console.error('Error creating match:', matchError);
    throw matchError;
  }

  // Update the trip request status to MATCHED
  const { error: updateError } = await supabase
    .from('trip_request')
    .update({ status: 'MATCHED' })
    .eq('id', tripRequestId);

  if (updateError) {
    console.error('Error updating trip status:', updateError);
    // Rollback: delete the match
    await supabase.from('matches').delete().eq('id', match.id);
    throw updateError;
  }

  return match;
}

export async function getVolunteerMatches(volunteerId: string): Promise<Match[]> {
  const { data, error } = await supabase
    .from('matches')
    .select(`
      *,
      trip_request:trip_request(
        *,
        vip_user:users!vip_user_id(*)
      )
    `)
    .eq('volunteer_id', volunteerId)
    .order('matched_at', { ascending: false });

  if (error) {
    console.error('Error fetching volunteer matches:', error);
    throw error;
  }

  return data || [];
}

export async function cancelMatch(matchId: string): Promise<void> {
  // Get the match to find the trip request
  const { data: match, error: fetchError } = await supabase
    .from('matches')
    .select('trip_request_id')
    .eq('id', matchId)
    .single();

  if (fetchError) {
    console.error('Error fetching match:', fetchError);
    throw fetchError;
  }

  // Update match status
  const { error: matchError } = await supabase
    .from('matches')
    .update({ status: 'CANCELED' })
    .eq('id', matchId);

  if (matchError) {
    console.error('Error canceling match:', matchError);
    throw matchError;
  }

  // Update trip request back to PENDING
  const { error: tripError } = await supabase
    .from('trip_request')
    .update({ status: 'PENDING' })
    .eq('id', match.trip_request_id);

  if (tripError) {
    console.error('Error updating trip status:', tripError);
    throw tripError;
  }
}

export async function completeMatch(matchId: string): Promise<void> {
  // Get the match to find the trip request
  const { data: match, error: fetchError } = await supabase
    .from('matches')
    .select('trip_request_id')
    .eq('id', matchId)
    .single();

  if (fetchError) {
    console.error('Error fetching match:', fetchError);
    throw fetchError;
  }

  // Update match status
  const { error: matchError } = await supabase
    .from('matches')
    .update({ status: 'COMPLETED' })
    .eq('id', matchId);

  if (matchError) {
    console.error('Error completing match:', matchError);
    throw matchError;
  }

  // Update trip request to COMPLETED
  const { error: tripError } = await supabase
    .from('trip_request')
    .update({ status: 'COMPLETED' })
    .eq('id', match.trip_request_id);

  if (tripError) {
    console.error('Error updating trip status:', tripError);
    throw tripError;
  }
}

// ============ Message Operations ============

export async function getMatchMessages(matchId: string): Promise<Message[]> {
  const { data, error } = await supabase
    .from('messages')
    .select('*, sender:users!sender_id(*)')
    .eq('match_id', matchId)
    .order('created_at', { ascending: true });

  if (error) {
    console.error('Error fetching messages:', error);
    throw error;
  }

  return data || [];
}

export async function sendMessage(
  matchId: string,
  senderId: string,
  content: string
): Promise<Message | null> {
  const { data, error } = await supabase
    .from('messages')
    .insert({
      match_id: matchId,
      sender_id: senderId,
      content,
    })
    .select('*, sender:users!sender_id(*)')
    .single();

  if (error) {
    console.error('Error sending message:', error);
    throw error;
  }

  return data;
}

// Subscribe to new messages in real-time
export function subscribeToMessages(
  matchId: string,
  onMessage: (message: Message) => void
) {
  return supabase
    .channel(`messages:${matchId}`)
    .on(
      'postgres_changes',
      {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
        filter: `match_id=eq.${matchId}`,
      },
      async (payload) => {
        // Fetch the full message with sender info
        const { data } = await supabase
          .from('messages')
          .select('*, sender:users!sender_id(*)')
          .eq('id', payload.new.id)
          .single();

        if (data) {
          onMessage(data);
        }
      }
    )
    .subscribe();
}

// ============ Review Operations ============

export async function createReview(
  tripRequestId: string,
  reviewerUserId: string,
  reviewedUserId: string,
  rating: number,
  comment?: string
): Promise<Review | null> {
  const { data, error } = await supabase
    .from('reviews')
    .insert({
      trip_request_id: tripRequestId,
      reviewer_user_id: reviewerUserId,
      reviewed_user_id: reviewedUserId,
      rating,
      comment: comment || null,
    })
    .select()
    .single();

  if (error) {
    console.error('Error creating review:', error);
    throw error;
  }

  return data;
}

export async function getVolunteerReviews(volunteerId: string): Promise<Review[]> {
  const { data, error } = await supabase
    .from('reviews')
    .select('*, reviewer:users!reviewer_user_id(*)')
    .eq('reviewed_user_id', volunteerId)
    .order('created_at', { ascending: false });

  if (error) {
    console.error('Error fetching reviews:', error);
    throw error;
  }

  return data || [];
}

export async function getVolunteerAverageRating(volunteerId: string): Promise<number> {
  const { data, error } = await supabase
    .from('reviews')
    .select('rating')
    .eq('reviewed_user_id', volunteerId);

  if (error) {
    console.error('Error fetching ratings:', error);
    throw error;
  }

  if (!data || data.length === 0) {
    return 0;
  }

  const sum = data.reduce((acc, review) => acc + review.rating, 0);
  return sum / data.length;
}
