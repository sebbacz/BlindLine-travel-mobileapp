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
- `(tabs)/` — main app with bottom tab navigator; tabs are role-specific:
  - Travelers: Home (`index`), My Trips (`two`), Profile (`profile`)
  - Volunteers: Home (`volunteer-home`), My Volunteering (`volunteer-trips`), Profile (`profile`)
- `(main)/` — unused route group (legacy `match-traveler` screen)
- `/request-trip` — modal screen for travelers to create a new trip request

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

**RLS:** Row Level Security is enabled on all tables with own-row policies. Summary:
- `users` — SELECT/INSERT/UPDATE own row (`id = auth.uid()`)
- `vip_profile` — SELECT/INSERT/UPDATE own row (`user_id = auth.uid()`)
- `volunteer_profile` — SELECT/INSERT/UPDATE own row (`user_id = auth.uid()`)
- `trip_request` — SELECT/INSERT/UPDATE own row (`vip_user_id = auth.uid()`)
- `matches` — SELECT for assigned volunteer OR trip owner; UPDATE for assigned volunteer only
- `messages` — SELECT/INSERT for match participants (volunteer or trip owner), INSERT requires `sender_id = auth.uid()`

**Server-side functions (security definer):**
- `create_matches_for_trip(p_trip_id uuid)` — auto-matches a PENDING trip to the best available volunteer based on preferred routes, availability windows (dow + time range), and `is_available` flag. Creates one match and sets trip to MATCHED.
- `volunteer_accept_match(p_match_id uuid)` — confirms a match; sets the trip to MATCHED (from PENDING).
- `volunteer_decline_match(p_match_id uuid)` — cancels the match, sets trip back to PENDING, and re-runs `create_matches_for_trip` to find another volunteer.

## Navigation Flow

```
Not authenticated:
  (auth)/index (intro) → (auth)/landing (both role cards) → (auth)/login → (auth)/register

Post-login:
  Traveler without onboarding → (onboarding)/welcome → vision → mobility → assistance → language → (tabs)
  Traveler with onboarding   → (tabs)
  Volunteer                  → (tabs)

Traveler tabs:  Home | My Trips | Profile
Volunteer tabs: Home | My Volunteering | Profile
```

**Pre-auth screens:** `(auth)/index` shows a brief intro/welcome with a "Continue" button. `(auth)/landing` shows the full app showcase (hero, both action cards, how it works) — tapping either card navigates to login.

**Post-auth Home (traveler):** `(tabs)/index` — "I Need Assistance" card that navigates to `/request-trip`.

**Post-auth Home (volunteer):** `(tabs)/volunteer-home` — availability toggle, list of pending trip requests (real-time via Supabase channel subscription), "Offer to Help" button per trip.

**Request Trip:** `/request-trip` — modal screen with departure/arrival station dropdowns (15 Belgian stations), date/time pickers. Creates a `trip_request` row with status PENDING.

**My Trips (traveler):** `(tabs)/two` — upcoming vs past trips, status badges (PENDING/MATCHED/COMPLETED/CANCELED), volunteer contact info when matched, cancel button.

**My Volunteering (volunteer):** `(tabs)/volunteer-trips` — active commitments (matched trips), past trips, complete/cancel actions, traveler contact + mobility aids + preferences, impact stats.

**Profile tab:** `(tabs)/profile` shows user avatar, email, user type badge. Email and phone are editable (saves to `users` table). For travelers, all onboarding preferences are displayed as interactive option cards and can be changed (saves to `vip_profile`). For volunteers, editable fields for motivation, experience, availability, preferred stations, languages, assistance comfort, and contact method (saves to `volunteer_profile.preferences`). Log out button at the bottom.

**Onboarding:** `(onboarding)/` flow with `OnboardingProvider` context (`src/context/OnboardingContext.tsx`). Collects visual impairment (single-select), mobility aids (multi-select), assistance needs (multi-select), and language (single-select). Saves as JSON to `vip_profile.preferences` and `vip_profile.mobility_aids`.

## Services Layer

`src/services/tripService.ts` — all trip/match/availability operations:

**Traveler:** `createTripRequest`, `getTravelerTrips` (with joined match + volunteer data), `cancelTripRequest`

**Volunteer:** `getAvailableTripRequests`, `offerHelpForTrip` (creates match, updates trip to MATCHED, sets volunteer unavailable), `getVolunteerMatches` (with joined traveler profile data), `cancelVolunteerOffer`, `completeTrip`

**Availability:** `setVolunteerAvailability`, `getVolunteerAvailability`

**Real-time:** `subscribeToTripRequests` (INSERT events on `trip_request`), `subscribeToTripMatches` (all events on `matches` filtered by trip)

## Matching Flow

Two matching approaches coexist:
1. **Client-side (current UI):** Volunteer browses pending trips on `volunteer-home` → taps "Offer to Help" → `offerHelpForTrip` creates match client-side with race condition protection.
2. **Server-side (DB function):** `create_matches_for_trip` auto-matches based on volunteer `preferences` JSON (preferred routes, availability windows by day-of-week and time). Called by `volunteer_decline_match` to re-match. Volunteer confirms via `volunteer_accept_match` or declines via `volunteer_decline_match`.

**Note:** The server-side functions expect `volunteer_profile.preferences` to contain `{ active: bool, preferred_routes: [{from, to}], availability: [{dow, start, end}] }`. The UI currently does not populate these structured fields — the profile screen saves free-text preferences instead.

## Not Yet Implemented

These tables exist in the schema but have no UI:
- `messages` — chat between match participants (RLS policies are configured)
- `reviews` — post-trip ratings
- `locations` — real-time GPS tracking

## Key Configuration

- **Package:** `kdg.markgrave.BlindLine`
- **Expo SDK:** 54, new architecture enabled, typed routes enabled
- **TypeScript:** strict mode
- **EAS project ID:** `a2e50de8-92e6-4fb3-8de3-8fdc44e3f414` (owner: `thelab`)
- **URL scheme:** `blindline`
- **VSCode:** auto-fix, auto-organize imports, auto-sort members on save
