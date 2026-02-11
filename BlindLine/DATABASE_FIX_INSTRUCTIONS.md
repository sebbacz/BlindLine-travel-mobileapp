# 🚨 IMMEDIATE FIX FOR DATABASE PERMISSION ERROR

## ⚡ URGENT: Do This Now

You're getting `permission denied for table users` because the database schema hasn't been updated. Here's the **immediate fix**:

### STEP 1: Open Supabase Dashboard
1. Go to **https://supabase.com/dashboard**
2. Select your project: `vwgprurtpgzxcgtskvkd`
3. Go to **SQL Editor** (left sidebar)

### STEP 2: Run Migration Script
1. **Copy the ENTIRE contents** of `database-migration.sql`
2. **Paste it in the SQL Editor**
3. **Click "Run"** (this will take ~30 seconds)
4. You should see: `Migration completed successfully!`

### STEP 3: Restart Your App
```bash
# Stop your current Expo app (Ctrl+C)
npm start
# Or: npx expo start
```

### STEP 4: Test
1. **Try logging in again**
2. **Permission errors should be GONE**
3. **Try creating volunteer profile**

## Expected Results

✅ **BEFORE (Current Error):**
```
WARN  Permission denied when fetching user profile
ERROR permission denied for table users
```

✅ **AFTER (Fixed):**
```
LOG  Auth event: SIGNED_IN sebastian.gondek@student.kdg.be
LOG  User profile loaded successfully
```

## What the Migration Does

🔧 **Fixes Schema Issues:**
- Renames `vip_profiles` → `vip_profile`
- Renames `volunteer_profiles` → `volunteer_profile`  
- Renames `trip_requests` → `trip_request`
- Adds missing `full_name` column

🔧 **Fixes Permission Issues:**
- Creates proper RLS policies
- Grants correct table permissions
- Updates trigger functions

## If Migration Fails

### Option A: Check Current State
Run `database-debug.sql` in SQL Editor to see what tables exist

### Option B: Fresh Setup
If migration fails completely:

1. **Delete all tables** in Supabase dashboard
2. **Run `supabase-setup.sql`** (fresh setup)
3. **Restart app**

## 🆘 Still Having Issues?

The error `permission denied for table users` means one of:

1. **Tables don't exist** (migration not run)
2. **RLS policies missing** (run migration)  
3. **Wrong table names** (old schema still active)

**The migration script handles ALL of these issues.**

---

## Why This Happened

Your app code was updated to use the new database schema (singular table names), but your actual database still has the old structure (plural table names). This created a mismatch.

**Running the migration aligns your database with your app code.**
