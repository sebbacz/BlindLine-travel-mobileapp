export type TripStatus = 'PENDING' | 'MATCHED' | 'CANCELED' | 'COMPLETED'
export type MatchStatus = 'ACTIVE' | 'CANCELED' | 'COMPLETED'

export interface User {
  id: string
  email: string | null
  phone: string | null
  created_at: string
}

export interface VipProfile {
  id: string
  user_id: string
  mobility_aids: string | null
  preferences: string | null
  created_at: string
}

export interface VolunteerProfile {
  id: string
  user_id: string
  experience: string | null
  preferences: string | null
  created_at: string
}

export interface TripRequest {
  id: string
  vip_user_id: string
  departure_station: string
  arrival_station: string
  departure_time: string
  status: TripStatus
  created_at: string
}

export interface Match {
  id: string
  trip_request_id: string
  volunteer_id: string
  matched_at: string
  status: MatchStatus
}

export interface Message {
  id: string
  match_id: string
  sender_id: string
  content: string
  created_at: string
}

export interface Review {
  id: string
  trip_request_id: string
  reviewer_user_id: string
  reviewed_user_id: string
  rating: number
  comment: string | null
  created_at: string
}

export interface Location {
  id: string
  user_id: string
  match_id: string
  latitude: number
  longitude: number
  recorded_at: string
}

export interface Database {
  public: {
    Tables: {
      users: {
        Row: User
        Insert: {
          id: string
          email?: string | null
          phone?: string | null
        }
        Update: {
          email?: string | null
          phone?: string | null
        }
      }
      vip_profile: {
        Row: VipProfile
        Insert: {
          user_id: string
          mobility_aids?: string | null
          preferences?: string | null
        }
        Update: {
          user_id?: string
          mobility_aids?: string | null
          preferences?: string | null
        }
      }
      volunteer_profile: {
        Row: VolunteerProfile
        Insert: {
          user_id: string
          experience?: string | null
          preferences?: string | null
        }
        Update: {
          user_id?: string
          experience?: string | null
          preferences?: string | null
        }
      }
      trip_request: {
        Row: TripRequest
        Insert: {
          vip_user_id: string
          departure_station: string
          arrival_station: string
          departure_time: string
          status?: TripStatus
        }
        Update: {
          vip_user_id?: string
          departure_station?: string
          arrival_station?: string
          departure_time?: string
          status?: TripStatus
        }
      }
      matches: {
        Row: Match
        Insert: {
          trip_request_id: string
          volunteer_id: string
          status?: MatchStatus
        }
        Update: {
          trip_request_id?: string
          volunteer_id?: string
          matched_at?: string
          status?: MatchStatus
        }
      }
      messages: {
        Row: Message
        Insert: {
          match_id: string
          sender_id: string
          content: string
        }
        Update: {
          match_id?: string
          sender_id?: string
          content?: string
        }
      }
      reviews: {
        Row: Review
        Insert: {
          trip_request_id: string
          reviewer_user_id: string
          reviewed_user_id: string
          rating: number
          comment?: string | null
        }
        Update: {
          trip_request_id?: string
          reviewer_user_id?: string
          reviewed_user_id?: string
          rating?: number
          comment?: string | null
        }
      }
      locations: {
        Row: Location
        Insert: {
          user_id: string
          match_id: string
          latitude: number
          longitude: number
        }
        Update: {
          user_id?: string
          match_id?: string
          latitude?: number
          longitude?: number
          recorded_at?: string
        }
      }
    }
    Views: {}
    Functions: {}
    Enums: {
      trip_status: TripStatus
      match_status: MatchStatus
    }
  }
}
