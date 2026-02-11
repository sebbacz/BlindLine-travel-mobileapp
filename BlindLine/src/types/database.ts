// Database types based on ERD

export interface User {
  id: string;
  email: string;
  full_name?: string;
  phone: string | null;
  created_at: string;
}

export interface VIPProfile {
  id: string;
  user_id: string;
  mobility_aids: string | null; // TEXT field in database
  preferences: string | null; // TEXT field in database
  created_at: string;
}

export interface VolunteerProfile {
  id: string;
  user_id: string;
  experience: string | null; // TEXT field in database
  preferences: string | null; // TEXT field in database
  created_at: string;
  // Joined fields
  user?: User;
}

export type TripRequestStatus = 'PENDING' | 'MATCHED' | 'CANCELED' | 'COMPLETED';

export interface TripRequest {
  id: string;
  vip_user_id: string;
  departure_station: string;
  arrival_station: string;
  departure_time: string;
  status: TripRequestStatus;
  created_at: string;
  // Joined fields
  vip_user?: User;
  vip_profile?: VIPProfile;
  match?: Match;
}

export type MatchStatus = 'ACTIVE' | 'CANCELED' | 'COMPLETED';

export interface Match {
  id: string;
  trip_request_id: string;
  volunteer_id: string;
  matched_at: string;
  status: MatchStatus;
  // Joined fields
  trip_request?: TripRequest;
  volunteer?: User;
  volunteer_profile?: VolunteerProfile;
}

export interface Message {
  id: string;
  match_id: string;
  sender_id: string;
  content: string;
  created_at: string;
  // Joined fields
  sender?: User;
}

export interface Review {
  id: string;
  trip_request_id: string;
  reviewer_user_id: string;
  reviewed_user_id: string;
  rating: number; // 1-5
  comment: string | null;
  created_at: string;
  // Joined fields
  reviewer?: User;
  reviewed?: User;
}

export interface Location {
  id: string;
  user_id: string;
  match_id: string | null;
  latitude: number;
  longitude: number;
  recorded_at: string;
}

// Belgian train stations for the app
export const BELGIAN_STATIONS = [
  'Brussels-Central',
  'Brussels-Midi',
  'Brussels-North',
  'Antwerp-Central',
  'Ghent-Sint-Pieters',
  'Bruges',
  'Leuven',
  'Liège-Guillemins',
  'Namur',
  'Charleroi-South',
  'Mechelen',
  'Hasselt',
  'Kortrijk',
  'Ostend',
  'Mons',
] as const;

export type BelgianStation = typeof BELGIAN_STATIONS[number];
