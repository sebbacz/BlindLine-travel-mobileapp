-- BlindLine Database Setup Script
-- Run this in your Supabase SQL Editor to create all necessary tables

-- =========================
-- ENUM TYPES
-- =========================

create type trip_status as enum (
  'PENDING',
  'MATCHED',
  'CANCELED',
  'COMPLETED'
);

create type match_status as enum (
  'ACTIVE',
  'CANCELED',
  'COMPLETED'
);

-- =========================
-- USERS
-- =========================

create table public.users (
  id uuid primary key references auth.users(id) on delete cascade,
  email text,
  full_name text,
  phone text,
  created_at timestamp with time zone default now()
);

-- =========================
-- VIP_PROFILE
-- =========================

create table public.vip_profile (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique not null references public.users(id) on delete cascade,
  mobility_aids text,
  preferences text,
  created_at timestamp with time zone default now()
);

-- =========================
-- VOLUNTEER_PROFILE
-- =========================

create table public.volunteer_profile (
  id uuid primary key default gen_random_uuid(),
  user_id uuid unique not null references public.users(id) on delete cascade,
  experience text,
  preferences text,
  created_at timestamp with time zone default now()
);

-- =========================
-- TRIP_REQUEST
-- =========================

create table public.trip_request (
  id uuid primary key default gen_random_uuid(),
  vip_user_id uuid not null references public.users(id) on delete cascade,
  departure_station text not null,
  arrival_station text not null,
  departure_time timestamp with time zone not null,
  status trip_status default 'PENDING',
  created_at timestamp with time zone default now()
);

-- =========================
-- MATCHES
-- =========================

create table public.matches (
  id uuid primary key default gen_random_uuid(),
  trip_request_id uuid unique not null references public.trip_request(id) on delete cascade,
  volunteer_id uuid not null references public.users(id) on delete cascade,
  matched_at timestamp with time zone default now(),
  status match_status default 'ACTIVE'
);

-- =========================
-- MESSAGES
-- =========================

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  match_id uuid not null references public.matches(id) on delete cascade,
  sender_id uuid not null references public.users(id) on delete cascade,
  content text not null,
  created_at timestamp with time zone default now()
);

-- =========================
-- REVIEWS
-- =========================

create table public.reviews (
  id uuid primary key default gen_random_uuid(),
  trip_request_id uuid not null references public.trip_request(id) on delete cascade,
  reviewer_user_id uuid not null references public.users(id) on delete cascade,
  reviewed_user_id uuid not null references public.users(id) on delete cascade,
  rating integer not null check (rating >= 1 and rating <= 5),
  comment text,
  created_at timestamp with time zone default now()
);

-- =========================
-- LOCATIONS
-- =========================

create table public.locations (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.users(id) on delete cascade,
  match_id uuid references public.matches(id) on delete cascade,
  latitude double precision not null,
  longitude double precision not null,
  recorded_at timestamp with time zone default now()
);

-- Create indexes for better performance
CREATE INDEX IF NOT EXISTS idx_trip_request_status ON public.trip_request(status);
CREATE INDEX IF NOT EXISTS idx_trip_request_departure_time ON public.trip_request(departure_time);
CREATE INDEX IF NOT EXISTS idx_matches_volunteer_id ON public.matches(volunteer_id);
CREATE INDEX IF NOT EXISTS idx_matches_trip_request_id ON public.matches(trip_request_id);
CREATE INDEX IF NOT EXISTS idx_messages_match_id ON public.messages(match_id);
CREATE INDEX IF NOT EXISTS idx_reviews_reviewed_user_id ON public.reviews(reviewed_user_id);

-- Set up Row Level Security (RLS)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vip_profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.volunteer_profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trip_request ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.locations ENABLE ROW LEVEL SECURITY;

-- RLS Policies

-- Users can read and update their own profile
CREATE POLICY "Users can view own profile" ON public.users
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can insert own profile" ON public.users
    FOR INSERT WITH CHECK (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.users
    FOR UPDATE USING (auth.uid() = id);

-- VIP Profiles
CREATE POLICY "VIP users can manage own profile" ON public.vip_profile
    FOR ALL USING (auth.uid() = user_id);

-- Volunteer Profiles
CREATE POLICY "Volunteers can manage own profile" ON public.volunteer_profile
    FOR ALL USING (auth.uid() = user_id);

-- Anyone can read volunteer profiles for matching
CREATE POLICY "Anyone can view volunteer profiles" ON public.volunteer_profile
    FOR SELECT USING (true);

-- Trip Requests
CREATE POLICY "VIP users can manage own trip requests" ON public.trip_request
    FOR ALL USING (auth.uid() = vip_user_id);

-- Volunteers can view pending trip requests
CREATE POLICY "Volunteers can view pending trips" ON public.trip_request
    FOR SELECT USING (status = 'PENDING');

-- Matches
CREATE POLICY "Users can view their matches" ON public.matches
    FOR SELECT USING (
        auth.uid() = volunteer_id OR
        auth.uid() IN (SELECT vip_user_id FROM trip_request WHERE id = trip_request_id)
    );

CREATE POLICY "Volunteers can create matches" ON public.matches
    FOR INSERT WITH CHECK (auth.uid() = volunteer_id);

CREATE POLICY "Users can update their matches" ON public.matches
    FOR UPDATE USING (
        auth.uid() = volunteer_id OR
        auth.uid() IN (SELECT vip_user_id FROM trip_request WHERE id = trip_request_id)
    );

-- Messages
CREATE POLICY "Users can view messages in their matches" ON public.messages
    FOR SELECT USING (
        auth.uid() IN (
            SELECT volunteer_id FROM matches WHERE id = match_id
            UNION
            SELECT vip_user_id FROM trip_request tr
            JOIN matches m ON tr.id = m.trip_request_id
            WHERE m.id = match_id
        )
    );

CREATE POLICY "Users can send messages in their matches" ON public.messages
    FOR INSERT WITH CHECK (
        auth.uid() = sender_id AND
        auth.uid() IN (
            SELECT volunteer_id FROM matches WHERE id = match_id
            UNION
            SELECT vip_user_id FROM trip_request tr
            JOIN matches m ON tr.id = m.trip_request_id
            WHERE m.id = match_id
        )
    );

-- Reviews
CREATE POLICY "Users can view reviews about them" ON public.reviews
    FOR SELECT USING (auth.uid() = reviewed_user_id);

CREATE POLICY "Users can create reviews for completed trips" ON public.reviews
    FOR INSERT WITH CHECK (
        auth.uid() = reviewer_user_id AND
        EXISTS (
            SELECT 1 FROM matches m
            JOIN trip_request tr ON m.trip_request_id = tr.id
            WHERE tr.id = trip_request_id
            AND m.status = 'COMPLETED'
            AND (m.volunteer_id = auth.uid() OR tr.vip_user_id = auth.uid())
        )
    );

-- Locations (if implementing GPS tracking)
CREATE POLICY "Users can manage own locations" ON public.locations
    FOR ALL USING (auth.uid() = user_id);

-- Function to automatically create user profile when auth.users is created
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.users (id, email, full_name, phone)
    VALUES (
        NEW.id,
        NEW.email,
        NEW.raw_user_meta_data->>'full_name',
        NEW.raw_user_meta_data->>'phone'
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to call the function when a new user is created
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Grant permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;

COMMENT ON TABLE public.users IS 'Extended user profiles linked to auth.users';
COMMENT ON TABLE public.vip_profile IS 'Profiles for visually impaired passengers';
COMMENT ON TABLE public.volunteer_profile IS 'Profiles for volunteers who help passengers';
COMMENT ON TABLE public.trip_request IS 'Trip requests from VIP users needing assistance';
COMMENT ON TABLE public.matches IS 'Matches between trip requests and volunteers';
COMMENT ON TABLE public.messages IS 'Chat messages between matched users';
COMMENT ON TABLE public.reviews IS 'Rating and review system';
COMMENT ON TABLE public.locations IS 'GPS location tracking for safety';

-- Set up Row Level Security (RLS)
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vip_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.volunteer_profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trip_requests ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.locations ENABLE ROW LEVEL SECURITY;

-- RLS Policies

-- Users can read and update their own profile
CREATE POLICY "Users can view own profile" ON public.users
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON public.users
    FOR UPDATE USING (auth.uid() = id);

-- VIP Profiles
CREATE POLICY "VIP users can manage own profile" ON public.vip_profiles
    FOR ALL USING (auth.uid() = user_id);

-- Volunteer Profiles
CREATE POLICY "Volunteers can manage own profile" ON public.volunteer_profiles
    FOR ALL USING (auth.uid() = user_id);

-- Anyone can read volunteer profiles for matching
CREATE POLICY "Anyone can view volunteer profiles" ON public.volunteer_profiles
    FOR SELECT USING (true);

-- Trip Requests
CREATE POLICY "VIP users can manage own trip requests" ON public.trip_requests
    FOR ALL USING (auth.uid() = vip_user_id);

-- Volunteers can view pending trip requests
CREATE POLICY "Volunteers can view pending trips" ON public.trip_requests
    FOR SELECT USING (status = 'PENDING');

-- Matches
CREATE POLICY "Users can view their matches" ON public.matches
    FOR SELECT USING (
        auth.uid() = volunteer_id OR
        auth.uid() IN (SELECT vip_user_id FROM trip_requests WHERE id = trip_request_id)
    );

CREATE POLICY "Volunteers can create matches" ON public.matches
    FOR INSERT WITH CHECK (auth.uid() = volunteer_id);

CREATE POLICY "Users can update their matches" ON public.matches
    FOR UPDATE USING (
        auth.uid() = volunteer_id OR
        auth.uid() IN (SELECT vip_user_id FROM trip_requests WHERE id = trip_request_id)
    );

-- Messages
CREATE POLICY "Users can view messages in their matches" ON public.messages
    FOR SELECT USING (
        auth.uid() IN (
            SELECT volunteer_id FROM matches WHERE id = match_id
            UNION
            SELECT vip_user_id FROM trip_requests tr
            JOIN matches m ON tr.id = m.trip_request_id
            WHERE m.id = match_id
        )
    );

CREATE POLICY "Users can send messages in their matches" ON public.messages
    FOR INSERT WITH CHECK (
        auth.uid() = sender_id AND
        auth.uid() IN (
            SELECT volunteer_id FROM matches WHERE id = match_id
            UNION
            SELECT vip_user_id FROM trip_requests tr
            JOIN matches m ON tr.id = m.trip_request_id
            WHERE m.id = match_id
        )
    );

-- Reviews
CREATE POLICY "Users can view reviews about them" ON public.reviews
    FOR SELECT USING (auth.uid() = reviewed_user_id);

CREATE POLICY "Users can create reviews for completed trips" ON public.reviews
    FOR INSERT WITH CHECK (
        auth.uid() = reviewer_user_id AND
        EXISTS (
            SELECT 1 FROM matches m
            JOIN trip_requests tr ON m.trip_request_id = tr.id
            WHERE tr.id = trip_request_id
            AND m.status = 'COMPLETED'
            AND (m.volunteer_id = auth.uid() OR tr.vip_user_id = auth.uid())
        )
    );

-- Locations (if implementing GPS tracking)
CREATE POLICY "Users can manage own locations" ON public.locations
    FOR ALL USING (auth.uid() = user_id);

-- Function to automatically create user profile when auth.users is created
CREATE OR REPLACE FUNCTION public.handle_new_user()
RETURNS TRIGGER AS $$
BEGIN
    INSERT INTO public.users (id, email, phone)
    VALUES (
        NEW.id,
        NEW.email,
        NEW.raw_user_meta_data->>'phone'
    );
    RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Trigger to call the function when a new user is created
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- Grant permissions
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;

-- Insert some sample Belgian train stations data (optional)
INSERT INTO public.trip_requests (vip_user_id, departure_station, arrival_station, departure_time) VALUES
-- This is just sample data structure - actual data will be inserted by users
ON CONFLICT DO NOTHING;

COMMENT ON TABLE public.users IS 'Extended user profiles linked to auth.users';
COMMENT ON TABLE public.vip_profiles IS 'Profiles for visually impaired passengers';
COMMENT ON TABLE public.volunteer_profiles IS 'Profiles for volunteers who help passengers';
COMMENT ON TABLE public.trip_requests IS 'Trip requests from VIP users needing assistance';
COMMENT ON TABLE public.matches IS 'Matches between trip requests and volunteers';
COMMENT ON TABLE public.messages IS 'Chat messages between matched users';
COMMENT ON TABLE public.reviews IS 'Rating and review system';
COMMENT ON TABLE public.locations IS 'GPS location tracking for safety';
