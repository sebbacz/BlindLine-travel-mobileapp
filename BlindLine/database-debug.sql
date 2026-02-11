-- Database Status Check Script
-- Run this to see what tables exist and their permissions

-- Check which tables exist
SELECT table_name, table_schema
FROM information_schema.tables
WHERE table_schema = 'public'
  AND table_name IN ('users', 'vip_profiles', 'vip_profile', 'volunteer_profiles', 'volunteer_profile', 'trip_requests', 'trip_request')
ORDER BY table_name;

-- Check RLS status
SELECT schemaname, tablename, rowsecurity
FROM pg_tables
WHERE schemaname = 'public'
  AND tablename IN ('users', 'vip_profiles', 'vip_profile', 'volunteer_profiles', 'volunteer_profile', 'trip_requests', 'trip_request');

-- Check existing policies
SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual
FROM pg_policies
WHERE schemaname = 'public'
ORDER BY tablename, policyname;

-- Check user columns
SELECT column_name, data_type, is_nullable
FROM information_schema.columns
WHERE table_schema = 'public' AND table_name = 'users'
ORDER BY ordinal_position;
