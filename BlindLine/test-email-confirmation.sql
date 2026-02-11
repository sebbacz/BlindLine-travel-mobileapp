-- TEST EMAIL CONFIRMATION STATUS
-- Run this to check the current status of email confirmation in your Supabase project

-- Check auth configuration
SELECT
    'Email Confirmation Status Check' as test_name,
    CASE
        WHEN EXISTS (
            SELECT 1 FROM auth.users
            WHERE email_confirmed_at IS NULL
            AND created_at > now() - interval '1 day'
        )
        THEN 'Email confirmation is ENABLED - users need to confirm emails'
        ELSE 'Email confirmation may be DISABLED or no recent unconfirmed users'
    END as status;

-- Show recent users and their confirmation status
SELECT
    email,
    created_at,
    email_confirmed_at,
    CASE
        WHEN email_confirmed_at IS NOT NULL THEN '✅ Confirmed'
        ELSE '❌ Not Confirmed'
    END as confirmation_status
FROM auth.users
WHERE created_at > now() - interval '7 days'
ORDER BY created_at DESC
LIMIT 10;

-- Count confirmed vs unconfirmed users
SELECT
    COUNT(*) FILTER (WHERE email_confirmed_at IS NOT NULL) as confirmed_users,
    COUNT(*) FILTER (WHERE email_confirmed_at IS NULL) as unconfirmed_users,
    COUNT(*) as total_users
FROM auth.users;
