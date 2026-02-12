// Simplified types for Supabase operations
export interface SupabaseUser {
  id: string
  email?: string | null
  phone?: string | null
}

export interface SupabaseVipProfile {
  user_id: string
  mobility_aids?: string | null
  preferences?: string | null
}

export interface SupabaseVolunteerProfile {
  user_id: string
  experience?: string | null
  preferences?: string | null
}

export interface SupabaseTripRequest {
  vip_user_id: string
  departure_station: string
  arrival_station: string
  departure_time: string
  status?: 'PENDING' | 'MATCHED' | 'CANCELED' | 'COMPLETED'
}

export interface SupabaseMatch {
  trip_request_id: string
  volunteer_id: string
  status?: 'ACTIVE' | 'CANCELED' | 'COMPLETED'
}

export interface SupabaseMessage {
  match_id: string
  sender_id: string
  content: string
}

export interface SupabaseReview {
  trip_request_id: string
  reviewer_user_id: string
  reviewed_user_id: string
  rating: number
  comment?: string | null
}

export interface SupabaseLocation {
  user_id: string
  match_id: string
  latitude: number
  longitude: number
}
