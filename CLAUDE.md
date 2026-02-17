# CLAUDE.md

This file provides guidance to Claude Code (claude.ai/code) when working with code in this repository.

## Project Overview

BlindLine is a React Native (Expo) mobile app connecting visually impaired travelers with volunteers for train journeys in Belgium. The Expo app lives in the `BlindLine/` subdirectory.

## Commands

All commands run from `BlindLine/`:

```bash
# Install dependencies
npm install

# Start Expo dev server
npm start

# Platform-specific
npm run android
npm run ios
npm run web

# EAS builds
eas build --platform android --profile development
eas build --platform android --profile preview
eas build --platform android --profile production
```

Android native builds use Gradle from the repo root (`gradlew`/`gradlew.bat`).

## Architecture

**Routing:** Expo Router with file-based routing in `src/app/`. Route groups use parenthesized folders:
- `(auth)/` — pre-login flow: intro screen (`index`), landing page (`landing`), login, register (stack navigator)
- `(onboarding)/` — traveler onboarding: welcome, vision, mobility, assistance, language (stack navigator)
- `(tabs)/` — main app with bottom tab navigator (Home, My Trips, Profile)

The root layout (`src/app/_layout.tsx`) wraps the app in `AuthProvider` and handles auth-based routing: redirects to `/(auth)` (intro screen) when not authenticated, checks onboarding status for travelers, and redirects to `/(tabs)` when ready (via `useSegments` + `useRouter`).

**State management:** React Context only. `src/context/AuthContext.tsx` manages user state with `signIn`, `signUp`, `signOut` methods.

**User model:** `{ id, email, phone, userType, onboardingCompleted }`. Two user types: `'traveler'` (has `vip_profile` row) and `'volunteer'` (has `volunteer_profile` row). User type is determined at login by querying the `vip_profile` table — if a row exists the user is a traveler, otherwise a volunteer. `onboardingCompleted` is `true` for volunteers (always) and for travelers when `vip_profile.preferences` is non-null.

**Theming:** Light/dark mode via `useColorScheme` hook and themed wrapper components in `src/components/Themed.tsx`. Color constants in `src/constants/Colors.ts`.

**Path aliases:** `@/` maps to `./src/` (configured in both `tsconfig.json` and `babel.config.js` via `module-resolver`).

## Backend (Supabase)

The app uses Supabase for authentication and data storage.

**Client setup:** `src/lib/supabase.ts` — singleton client using `@supabase/supabase-js` with AsyncStorage for session persistence. Credentials are read from `expo-constants` extra config.

**Database types:** `src/lib/database.types.ts` — TypeScript types mirroring the Supabase schema, used as a generic parameter on `createClient<Database>()` for full type safety on all queries.

**Database schema (8 tables):**
- `users` — id (FK auth.users), email, phone
- `vip_profile` — traveler profile (mobility_aids, preferences), linked via user_id
- `volunteer_profile` — volunteer profile (experience, preferences), linked via user_id
- `trip_request` — departure/arrival station, time, status (PENDING/MATCHED/CANCELED/COMPLETED)
- `matches` — links trip_request to volunteer, status (ACTIVE/CANCELED/COMPLETED)
- `messages` — chat messages within a match
- `reviews` — post-trip ratings (1-5) between users
- `locations` — real-time GPS tracking within a match

**Auth flow (sign-up):** Three sequential steps in `AuthContext.signUp`:
1. `supabase.auth.signUp()` — creates auth user
2. Insert row into `public.users`
3. Insert row into `vip_profile` or `volunteer_profile` based on selected user type

The `onAuthStateChange` listener then fires and calls `fetchUserProfile` to populate the user context. Navigation is handled automatically by the root layout's auth redirect — screens never call `router.replace` for auth transitions.

**Environment config:** `BlindLine/app.config.ts` reads `EXPO_PUBLIC_SUPABASE_URL` and `EXPO_PUBLIC_SUPABASE_ANON_KEY` from env vars and exposes them via `extra`. Credentials are stored in `BlindLine/.env.local` (gitignored).

**RLS:** Row Level Security is enabled on all tables. Policies and GRANTs must be configured in Supabase for each table the app accesses. Currently configured:
- `users` — UPDATE policy `auth.uid() = id`; GRANT UPDATE (email, phone) to authenticated
- `vip_profile` — UPDATE allowed for own rows (used by onboarding and profile preferences editing)

## Navigation Flow

```
Not authenticated:
  (auth)/index (intro) → (auth)/landing (both role cards) → (auth)/login → (auth)/register

Post-login:
  Traveler without onboarding → (onboarding)/welcome → vision → mobility → assistance → language → (tabs)
  Traveler with onboarding   → (tabs)
  Volunteer                  → (tabs)

(tabs) bottom navbar: Home | My Trips | Profile
```

**Pre-auth screens:** `(auth)/index` shows a brief intro/welcome with a "Continue" button. `(auth)/landing` shows the full app showcase (hero, both action cards, how it works) — tapping either card navigates to login.

**Post-auth Home:** `(tabs)/index` is role-specific — travelers see only the "I Need Assistance" card, volunteers see only the "I Want to Help" card.

**Profile tab:** `(tabs)/profile` shows user avatar, email, user type badge. Email and phone are editable (saves to `users` table). For travelers, all onboarding preferences (visual impairment, mobility aids, assistance needs, language) are displayed as interactive option cards and can be changed (saves to `vip_profile`). Log out button at the bottom.

**Onboarding:** `(onboarding)/` flow with `OnboardingProvider` context (`src/context/OnboardingContext.tsx`). Collects visual impairment (single-select), mobility aids (multi-select), assistance needs (multi-select), and language (single-select). Saves as JSON to `vip_profile.preferences` and `vip_profile.mobility_aids`.

## Key Configuration

- **Package:** `kdg.markgrave.BlindLine`
- **Expo SDK:** 54, new architecture enabled, typed routes enabled
- **TypeScript:** strict mode
- **EAS project ID:** `a2e50de8-92e6-4fb3-8de3-8fdc44e3f414` (owner: `thelab`)
- **URL scheme:** `blindline`
- **VSCode:** auto-fix, auto-organize imports, auto-sort members on save
