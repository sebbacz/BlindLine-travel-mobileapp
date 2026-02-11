-- COMPREHENSIVE DATABASE MIGRATION SCRIPT
-- This script fixes all permission and schema issues
-- Run this ENTIRE script in your Supabase SQL Editor

-- =========================
-- STEP 1: DISABLE RLS TEMPORARILY
-- =========================
DO $$
BEGIN
    -- Disable RLS on all tables that might exist
    IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'users' AND schemaname = 'public') THEN
        ALTER TABLE public.users DISABLE ROW LEVEL SECURITY;
    END IF;

    IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'vip_profiles' AND schemaname = 'public') THEN
        ALTER TABLE public.vip_profiles DISABLE ROW LEVEL SECURITY;
    END IF;

    IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'vip_profile' AND schemaname = 'public') THEN
        ALTER TABLE public.vip_profile DISABLE ROW LEVEL SECURITY;
    END IF;

    IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'volunteer_profiles' AND schemaname = 'public') THEN
        ALTER TABLE public.volunteer_profiles DISABLE ROW LEVEL SECURITY;
    END IF;

    IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'volunteer_profile' AND schemaname = 'public') THEN
        ALTER TABLE public.volunteer_profile DISABLE ROW LEVEL SECURITY;
    END IF;

    IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'trip_requests' AND schemaname = 'public') THEN
        ALTER TABLE public.trip_requests DISABLE ROW LEVEL SECURITY;
    END IF;

    IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'trip_request' AND schemaname = 'public') THEN
        ALTER TABLE public.trip_request DISABLE ROW LEVEL SECURITY;
    END IF;

    IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'matches' AND schemaname = 'public') THEN
        ALTER TABLE public.matches DISABLE ROW LEVEL SECURITY;
    END IF;

    IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'messages' AND schemaname = 'public') THEN
        ALTER TABLE public.messages DISABLE ROW LEVEL SECURITY;
    END IF;

    IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'reviews' AND schemaname = 'public') THEN
        ALTER TABLE public.reviews DISABLE ROW LEVEL SECURITY;
    END IF;

    IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'locations' AND schemaname = 'public') THEN
        ALTER TABLE public.locations DISABLE ROW LEVEL SECURITY;
    END IF;
END $$;

-- =========================
-- STEP 2: CREATE MISSING ENUMS
-- =========================
DO $$
BEGIN
    -- Create trip_status enum if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'trip_status') THEN
        CREATE TYPE trip_status AS ENUM ('PENDING', 'MATCHED', 'CANCELED', 'COMPLETED');
    END IF;

    -- Create match_status enum if it doesn't exist
    IF NOT EXISTS (SELECT 1 FROM pg_type WHERE typname = 'match_status') THEN
        CREATE TYPE match_status AS ENUM ('ACTIVE', 'CANCELED', 'COMPLETED');
    END IF;
END $$;

-- =========================
-- STEP 3: CREATE/UPDATE USERS TABLE
-- =========================
DO $$
BEGIN
    -- Create users table if it doesn't exist
    IF NOT EXISTS (SELECT FROM pg_tables WHERE tablename = 'users' AND schemaname = 'public') THEN
        CREATE TABLE public.users (
            id uuid primary key references auth.users(id) on delete cascade,
            email text,
            full_name text,
            phone text,
            created_at timestamp with time zone default now()
        );
    ELSE
        -- Add full_name column if it doesn't exist
        IF NOT EXISTS (SELECT FROM information_schema.columns
                       WHERE table_name='users' AND column_name='full_name' AND table_schema='public') THEN
            ALTER TABLE public.users ADD COLUMN full_name text;
        END IF;
    END IF;
END $$;

-- =========================
-- STEP 4: RENAME OLD TABLES TO NEW FORMAT
-- =========================
DO $$
BEGIN
    -- Rename vip_profiles to vip_profile
    IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'vip_profiles' AND schemaname = 'public')
       AND NOT EXISTS (SELECT FROM pg_tables WHERE tablename = 'vip_profile' AND schemaname = 'public') THEN
        ALTER TABLE public.vip_profiles RENAME TO vip_profile;
    END IF;

    -- Rename volunteer_profiles to volunteer_profile
    IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'volunteer_profiles' AND schemaname = 'public')
       AND NOT EXISTS (SELECT FROM pg_tables WHERE tablename = 'volunteer_profile' AND schemaname = 'public') THEN
        ALTER TABLE public.volunteer_profiles RENAME TO volunteer_profile;
    END IF;

    -- Rename trip_requests to trip_request
    IF EXISTS (SELECT FROM pg_tables WHERE tablename = 'trip_requests' AND schemaname = 'public')
       AND NOT EXISTS (SELECT FROM pg_tables WHERE tablename = 'trip_request' AND schemaname = 'public') THEN
        ALTER TABLE public.trip_requests RENAME TO trip_request;
    END IF;
END $$;

-- =========================
-- STEP 5: CREATE MISSING TABLES
-- =========================

-- Create vip_profile if it doesn't exist
CREATE TABLE IF NOT EXISTS public.vip_profile (
    id uuid primary key default gen_random_uuid(),
    user_id uuid unique not null references public.users(id) on delete cascade,
    mobility_aids text,
    preferences text,
    created_at timestamp with time zone default now()
);

-- Create volunteer_profile if it doesn't exist
CREATE TABLE IF NOT EXISTS public.volunteer_profile (
    id uuid primary key default gen_random_uuid(),
    user_id uuid unique not null references public.users(id) on delete cascade,
    experience text,
    preferences text,
    created_at timestamp with time zone default now()
);

-- Create trip_request if it doesn't exist
CREATE TABLE IF NOT EXISTS public.trip_request (
    id uuid primary key default gen_random_uuid(),
    vip_user_id uuid not null references public.users(id) on delete cascade,
    departure_station text not null,
    arrival_station text not null,
    departure_time timestamp with time zone not null,
    status trip_status default 'PENDING',
    created_at timestamp with time zone default now()
);

-- Create matches if it doesn't exist
CREATE TABLE IF NOT EXISTS public.matches (
    id uuid primary key default gen_random_uuid(),
    trip_request_id uuid unique not null references public.trip_request(id) on delete cascade,
    volunteer_id uuid not null references public.users(id) on delete cascade,
    matched_at timestamp with time zone default now(),
    status match_status default 'ACTIVE'
);

-- Create messages if it doesn't exist
CREATE TABLE IF NOT EXISTS public.messages (
    id uuid primary key default gen_random_uuid(),
    match_id uuid not null references public.matches(id) on delete cascade,
    sender_id uuid not null references public.users(id) on delete cascade,
    content text not null,
    created_at timestamp with time zone default now()
);

-- Create reviews if it doesn't exist
CREATE TABLE IF NOT EXISTS public.reviews (
    id uuid primary key default gen_random_uuid(),
    trip_request_id uuid not null references public.trip_request(id) on delete cascade,
    reviewer_user_id uuid not null references public.users(id) on delete cascade,
    reviewed_user_id uuid not null references public.users(id) on delete cascade,
    rating integer not null check (rating >= 1 and rating <= 5),
    comment text,
    created_at timestamp with time zone default now()
);

-- Create locations if it doesn't exist
CREATE TABLE IF NOT EXISTS public.locations (
    id uuid primary key default gen_random_uuid(),
    user_id uuid not null references public.users(id) on delete cascade,
    match_id uuid references public.matches(id) on delete cascade,
    latitude double precision not null,
    longitude double precision not null,
    recorded_at timestamp with time zone default now()
);

-- =========================
-- STEP 6: DROP ALL OLD POLICIES
-- =========================
DO $$
DECLARE
    pol_rec RECORD;
BEGIN
    -- Drop all existing policies on all tables
    FOR pol_rec IN
        SELECT tablename, policyname
        FROM pg_policies
        WHERE schemaname = 'public'
    LOOP
        EXECUTE format('DROP POLICY IF EXISTS %I ON public.%I', pol_rec.policyname, pol_rec.tablename);
    END LOOP;
END $$;

-- =========================
-- STEP 7: ENABLE RLS AND CREATE NEW POLICIES
-- =========================

-- Enable RLS
ALTER TABLE public.users ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.vip_profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.volunteer_profile ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.trip_request ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.matches ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.messages ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reviews ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.locations ENABLE ROW LEVEL SECURITY;

-- Users table policies
CREATE POLICY "users_select_own" ON public.users FOR SELECT USING (auth.uid() = id);
CREATE POLICY "users_insert_own" ON public.users FOR INSERT WITH CHECK (auth.uid() = id);
CREATE POLICY "users_update_own" ON public.users FOR UPDATE USING (auth.uid() = id);

-- VIP profile policies
CREATE POLICY "vip_profile_all_own" ON public.vip_profile FOR ALL USING (auth.uid() = user_id);

-- Volunteer profile policies
CREATE POLICY "volunteer_profile_all_own" ON public.volunteer_profile FOR ALL USING (auth.uid() = user_id);
CREATE POLICY "volunteer_profile_select_all" ON public.volunteer_profile FOR SELECT USING (true);

-- Trip request policies
CREATE POLICY "trip_request_all_own" ON public.trip_request FOR ALL USING (auth.uid() = vip_user_id);
CREATE POLICY "trip_request_select_pending" ON public.trip_request FOR SELECT USING (status = 'PENDING');

-- Matches policies
CREATE POLICY "matches_select_related" ON public.matches FOR SELECT USING (
    auth.uid() = volunteer_id OR
    auth.uid() IN (SELECT vip_user_id FROM trip_request WHERE id = trip_request_id)
);
CREATE POLICY "matches_insert_volunteer" ON public.matches FOR INSERT WITH CHECK (auth.uid() = volunteer_id);
CREATE POLICY "matches_update_related" ON public.matches FOR UPDATE USING (
    auth.uid() = volunteer_id OR
    auth.uid() IN (SELECT vip_user_id FROM trip_request WHERE id = trip_request_id)
);

-- Messages policies
CREATE POLICY "messages_select_related" ON public.messages FOR SELECT USING (
    auth.uid() IN (
        SELECT volunteer_id FROM matches WHERE id = match_id
        UNION
        SELECT vip_user_id FROM trip_request tr
        JOIN matches m ON tr.id = m.trip_request_id
        WHERE m.id = match_id
    )
);
CREATE POLICY "messages_insert_own" ON public.messages FOR INSERT WITH CHECK (
    auth.uid() = sender_id AND
    auth.uid() IN (
        SELECT volunteer_id FROM matches WHERE id = match_id
        UNION
        SELECT vip_user_id FROM trip_request tr
        JOIN matches m ON tr.id = m.trip_request_id
        WHERE m.id = match_id
    )
);

-- Reviews policies
CREATE POLICY "reviews_select_about_user" ON public.reviews FOR SELECT USING (auth.uid() = reviewed_user_id);
CREATE POLICY "reviews_insert_completed_trip" ON public.reviews FOR INSERT WITH CHECK (
    auth.uid() = reviewer_user_id AND
    EXISTS (
        SELECT 1 FROM matches m
        JOIN trip_request tr ON m.trip_request_id = tr.id
        WHERE tr.id = trip_request_id
        AND m.status = 'COMPLETED'
        AND (m.volunteer_id = auth.uid() OR tr.vip_user_id = auth.uid())
    )
);

-- Locations policies
CREATE POLICY "locations_all_own" ON public.locations FOR ALL USING (auth.uid() = user_id);

-- =========================
-- STEP 8: GRANT PERMISSIONS
-- =========================
GRANT USAGE ON SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL TABLES IN SCHEMA public TO anon, authenticated;
GRANT ALL ON ALL SEQUENCES IN SCHEMA public TO anon, authenticated;

-- =========================
-- STEP 9: UPDATE TRIGGER FUNCTION
-- =========================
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
EXCEPTION
    WHEN others THEN
        -- Log error but don't fail the auth user creation
        RAISE LOG 'Error creating user profile: %', SQLERRM;
        RETURN NEW;
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;

-- Recreate trigger
DROP TRIGGER IF EXISTS on_auth_user_created ON auth.users;
CREATE TRIGGER on_auth_user_created
    AFTER INSERT ON auth.users
    FOR EACH ROW EXECUTE FUNCTION public.handle_new_user();

-- =========================
-- STEP 10: CREATE INDEXES
-- =========================
CREATE INDEX IF NOT EXISTS idx_trip_request_status ON public.trip_request(status);
CREATE INDEX IF NOT EXISTS idx_trip_request_departure_time ON public.trip_request(departure_time);
CREATE INDEX IF NOT EXISTS idx_matches_volunteer_id ON public.matches(volunteer_id);
CREATE INDEX IF NOT EXISTS idx_matches_trip_request_id ON public.matches(trip_request_id);
CREATE INDEX IF NOT EXISTS idx_messages_match_id ON public.messages(match_id);
CREATE INDEX IF NOT EXISTS idx_reviews_reviewed_user_id ON public.reviews(reviewed_user_id);

-- =========================
-- VERIFICATION
-- =========================
SELECT 'Migration completed successfully!' as status;

