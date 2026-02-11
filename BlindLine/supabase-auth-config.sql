-- SUPABASE AUTH CONFIGURATION FOR DEVELOPMENT
-- Run this in your Supabase SQL Editor to disable email confirmation for easier development

-- This script disables email confirmation requirement
-- WARNING: Only use this for development/testing, not production!

-- The auth settings are configured in the Supabase Dashboard, not via SQL
-- To disable email confirmation:
--
-- 1. Go to your Supabase Dashboard: https://supabase.com/dashboard
-- 2. Select your project: wszwinnpoeojtcimiijq
-- 3. Go to Authentication > Settings
-- 4. Scroll down to "User Signups"
-- 5. DISABLE "Enable email confirmations"
-- 6. Click "Save"

-- Alternatively, you can update existing users to confirmed status:
UPDATE auth.users
SET email_confirmed_at = now(),
    confirmed_at = now()
WHERE email_confirmed_at IS NULL;

-- This query shows which users need confirmation:
SELECT id, email, email_confirmed_at, confirmed_at, created_at
FROM auth.users
WHERE email_confirmed_at IS NULL
ORDER BY created_at DESC;

SELECT 'Auth configuration complete - check Supabase Dashboard to disable email confirmations' as status;
