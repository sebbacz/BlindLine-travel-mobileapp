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
- `/traveler-location` — full-screen map showing a VIP's live GPS position (for volunteers)

The root layout (`src/app/_layout.tsx`) wraps the app in `I18nextProvider` (outermost) and `AuthProvider`, handles auth-based routing: redirects to `/(auth)` (intro screen) when not authenticated, checks onboarding status for travelers, and redirects to `/(tabs)` when ready (via `useSegments` + `useRouter`).

**State management:** React Context only. `src/context/AuthContext.tsx` manages user state with `signIn`, `signUp`, `signOut` methods.

**User model:** `{ id, email, phone, userType, onboardingCompleted }`. Two user types: `'traveler'` (has `vip_profile` row) and `'volunteer'` (has `volunteer_profile` row). User type is determined at login by querying the `vip_profile` table — if a row exists the user is a traveler, otherwise a volunteer. `onboardingCompleted` is `true` for volunteers (always) and for travelers when `vip_profile.preferences` is non-null.

**Theming:** Light/dark mode via `useColorScheme` hook and themed wrapper components in `src/components/Themed.tsx`. Color constants in `src/constants/Colors.ts`.

**Internationalization (i18n):** Full multi-language support via `i18next` + `react-i18next` + `expo-localization`.
- Config: `src/core/i18n.ts` — initializes i18next, detects device language via `expo-localization`, falls back to `'en'`
- Translations: `src/core/languages.ts` — re-exports from per-language files in `src/core/locales/`
- Locale files: `src/core/locales/{en,nl,fr,de,pl,tr}.ts` — one file per language
- Usage in screens: `const { t } = useTranslation();` then `t('key.path')` — all screens use this pattern
- Supported languages: `en`, `nl`, `fr`, `de`, `pl`, `tr`. Adding a new language means creating `src/core/locales/<code>.ts` and adding it to `languages.ts`
- All translation keys must be added to **every** locale file — missing keys render as raw key strings (e.g. `location_sharing.track_button`)

**Path aliases:** `@/` maps to `./src/` (configured in both `tsconfig.json` and `babel.config.js` via `module-resolver`).

## Backend (Supabase)

The app uses Supabase for authentication and data storage.

**Client setup:** `src/lib/supabase.ts` — singleton client using `@supabase/supabase-js` with AsyncStorage for session persistence. Credentials are read from `expo-constants` extra config.

**Database types:** `src/lib/database.types.ts` — TypeScript types mirroring the Supabase schema, used as a generic parameter on `createClient<Database>()` for full type safety on all queries. The `preferences` and `mobility_aids` columns are typed as `unknown` (jsonb — Supabase returns parsed objects, not strings). When saving to these columns, pass plain objects — do NOT `JSON.stringify()` (Supabase handles serialization).

**Database schema (8 tables):**
- `users` — id (FK auth.users), email, phone
- `vip_profile` — traveler profile: `mobility_aids` (jsonb array), `preferences` (jsonb object with `visual_impairment`, `assistance_needs`, `language`), linked via user_id
- `volunteer_profile` — volunteer profile: `experience` (text), `is_available` (boolean), `preferences` (jsonb object — see Volunteer Preferences Format below), linked via user_id
- `trip_request` — departure/arrival station, departure_time, status enum (PENDING/MATCHED/CANCELED/COMPLETED), vip_user_id FK. Unique constraint on `matches.trip_request_id` (one match per trip).
- `matches` — links trip_request to volunteer, `vip_user_id` (denormalized FK to auth.users — required to avoid RLS circular reference), matched_at timestamp, status enum (ACTIVE/CANCELED/COMPLETED)
- `messages` — chat messages within a match (not yet implemented in UI)
- `reviews` — post-trip ratings 1-5 between users (not yet implemented in UI)
- `locations` — real-time GPS tracking within a match. Fully implemented (frontend + backend RLS + real-time). See Location Sharing section.

**Volunteer Preferences Format** (`volunteer_profile.preferences` jsonb):
```json
{
  "active": true,
  "availability": [{"dow": 1, "start": "08:00", "end": "18:00"}],
  "preferred_routes": [{"from": "Antwerp-Central", "to": "Brussels-North"}],
  "languages": ["english", "dutch"],
  "assistance": ["finding_platform", "boarding_train"],
  "contact": "phone"
}
```
- `dow` = day of week (0=Sun, 1=Mon, ..., 6=Sat)
- `preferred_routes` = specific from→to station pairs (not a flat list)
- The `create_matches_for_trip` DB function queries these fields for matching

**Auth flow (sign-up):** Three sequential steps in `AuthContext.signUp`:
1. `supabase.auth.signUp()` — creates auth user
2. Insert row into `public.users`
3. Insert row into `vip_profile` or `volunteer_profile` based on selected user type

The `onAuthStateChange` listener then fires and calls `fetchUserProfile` to populate the user context. Navigation is handled automatically by the root layout's auth redirect — screens never call `router.replace` for auth transitions.

**Environment config:** `BlindLine/app.config.ts` reads env vars and exposes them via `extra`. Credentials are stored in `BlindLine/.env.local` (gitignored). Required vars:
- `EXPO_PUBLIC_SUPABASE_URL` + `EXPO_PUBLIC_SUPABASE_ANON_KEY` — Supabase client
- `GOOGLE_MAPS_API_KEY` — Android map tiles (passed to `react-native-maps` plugin at build time; not prefixed with `EXPO_PUBLIC_` as it's consumed by the native build, not JS)

**RLS:** Row Level Security is enabled on all tables.

Summary:
- `users` — SELECT own row OR matched partner (`id IN (SELECT volunteer_id FROM matches WHERE vip_user_id = auth.uid())` and vice versa); INSERT/UPDATE own row
- `vip_profile` — SELECT own row OR matched volunteer (`user_id IN (SELECT vip_user_id FROM matches WHERE volunteer_id = auth.uid())`); INSERT/UPDATE own row
- `volunteer_profile` — SELECT/INSERT/UPDATE own row
- `trip_request` — SELECT own trips (`vip_user_id`) OR trips where volunteer is matched (`id IN (SELECT trip_request_id FROM matches WHERE volunteer_id = auth.uid())`); INSERT/UPDATE own row
- `matches` — SELECT own matches (`volunteer_id = auth.uid() OR vip_user_id = auth.uid()`); UPDATE for assigned volunteer only
- `messages` — SELECT/INSERT for match participants, INSERT requires `sender_id = auth.uid()`
- `locations` — INSERT: VIP only (`user_id = auth.uid()` + ACTIVE match exists); SELECT: VIP (own rows) OR matched volunteer (ACTIVE match). Table-level: `GRANT SELECT, INSERT ON locations TO authenticated` required (applied).

**Critical RLS pattern — no cross-table cycles:** `matches` and `trip_request` previously had a circular RLS dependency (each policy queried the other table, causing `42P17` infinite recursion). The fix was to denormalize `vip_user_id` onto the `matches` table. This allows `matches_select_own` to check traveler access via `vip_user_id = auth.uid()` directly, without querying `trip_request`. All policies that previously used `EXISTS (JOIN matches JOIN trip_request ...)` were rewritten to use `IN (SELECT ... FROM matches)` only, with no back-reference to `trip_request`. Never reintroduce a policy on `matches` that queries `trip_request`, or vice versa.

**Server-side functions (security definer):**
- `create_matches_for_trip(p_trip_id uuid)` — auto-matches a PENDING trip to the best available volunteer based on preferred_routes, availability windows (dow + time range), and is_available flag. Creates one match (ACTIVE) including `vip_user_id` (copied from `trip_request.vip_user_id`). Trip stays PENDING until volunteer accepts. Checks for existing match before inserting (idempotent). Called automatically by DB trigger `trg_match_on_trip_insert` on trip_request INSERT.
- `volunteer_accept_match(p_match_id uuid)` — volunteer confirms a pending match; sets trip to MATCHED.
- `volunteer_decline_match(p_match_id uuid)` — volunteer declines; cancels the match. Trip stays PENDING for potential re-matching.
- `trigger_match_on_trip_insert()` — trigger function that calls `create_matches_for_trip(NEW.id)` after each trip_request INSERT.

**DB trigger:** `trg_match_on_trip_insert` — AFTER INSERT on `trip_request`, calls `create_matches_for_trip`. This means matching happens automatically server-side when a traveler creates a trip. The client does NOT call the RPC manually.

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

**Post-auth Home (volunteer):** `(tabs)/volunteer-home` — availability toggle, list of pending trip requests (real-time via Supabase channel subscription), "Offer to Help" button per trip. This is the manual matching flow (legacy, still functional).

**Request Trip:** `/request-trip` — modal screen with departure/arrival station dropdowns (15 Belgian stations), date/time pickers. Creates a `trip_request` row with status PENDING. DB trigger auto-matches a volunteer.

**My Trips (traveler):** `(tabs)/two` — upcoming vs past trips, status badges (PENDING/MATCHED/COMPLETED/CANCELED), volunteer contact info when matched, cancel button. MATCHED upcoming trips show a prominent green **"Call Volunteer"** button (opens native phone dialer via `Linking.openURL('tel:...')`), a **"Share My Location" toggle** — when on, polls GPS every 10s and writes to the `locations` table. Past completed trips show a **"Review Volunteer"** button (opens `ReviewModal`). Real-time updates via `subscribeToUserTrips`.

**My Volunteering (volunteer):** `(tabs)/volunteer-trips` — three sections:
1. **Pending Requests** (orange, bell icon) — auto-matched trips awaiting accept/decline (match ACTIVE + trip PENDING). Shows Accept/Decline buttons.
2. **Active Commitments** — accepted trips (match ACTIVE + trip MATCHED). Shows Complete/Cancel buttons, a **"Track Traveler" button** that opens `/traveler-location` with the match's live map, and a green **"Call Traveler"** button (opens native phone dialer via `Linking.openURL('tel:...')`).
3. **Past Trips** — completed or canceled. Completed trips show a **"Review Traveler"** button (opens `ReviewModal`). Impact stats at bottom.

Traveler info (email, phone, mobility aids, preferences) is displayed on each trip card using formatted labels. Real-time updates via `subscribeToVolunteerMatches`.

**Profile tab:** `(tabs)/profile` shows user avatar, email, user type badge. Email and phone are editable (saves to `users` table). For travelers, all onboarding preferences are displayed as interactive option cards and can be changed (saves to `vip_profile`). For volunteers:
- Availability windows — day-of-week chip selector + from/to inline time dropdowns (30-min increments); displayed as removable chips; saved as `[{ dow, start, end }]`
- Preferred routes — from→to inline station dropdowns (15 Belgian stations); displayed as removable chips; saved as `[{ from, to }]`
- Languages spoken — multi-select option cards (Dutch, English, French)
- Comfortable assisting with — multi-select option cards (finding platform, boarding train, finding seat, station guidance, announcements)
- Preferred contact method — single-select option cards (phone, SMS) — in-app chat removed
  All saved as a plain object (not `JSON.stringify`) to `volunteer_profile.preferences` with keys: `active` (always `true`), `availability`, `preferred_routes`, `languages`, `assistance`, `contact`. Motivation and experience fields have been removed.

**Onboarding:** `(onboarding)/` flow with `OnboardingProvider` context (`src/context/OnboardingContext.tsx`). Collects visual impairment (single-select), mobility aids (multi-select), assistance needs (multi-select), and language (single-select). Saves as jsonb to `vip_profile.preferences` and `vip_profile.mobility_aids`.

## Services Layer

`src/services/locationService.ts` — GPS location sharing:
- `requestLocationPermission()` — requests foreground location permission via `expo-location`
- `getCurrentPosition()` — gets current GPS coords (balanced accuracy)
- `upsertVipLocation(userId, matchId, lat, lng)` — inserts a row into `locations` table
- `getLastKnownLocation(matchId, vipUserId)` — fetches most recent location row for a match
- `subscribeToMatchLocation(matchId, vipUserId, callback)` — real-time Supabase channel subscription on `locations` INSERT events; returns unsubscribe fn

`src/services/tripService.ts` — all trip/match/availability operations:

**Traveler:** `createTripRequest` (inserts trip, trigger handles matching), `getTravelerTrips` (with joined match + volunteer data), `cancelTripRequest`

**Volunteer:** `getAvailableTripRequests` (PENDING trips for manual browse), `offerHelpForTrip` (manual match — creates match client-side, legacy flow), `getVolunteerMatches` (all matches with joined traveler profile data, filters out trips that fail RLS), `cancelVolunteerOffer`, `completeTrip`

**Match accept/decline:** `acceptMatch(matchId)` — calls `volunteer_accept_match` RPC; `declineMatch(matchId)` — calls `volunteer_decline_match` RPC

**Availability:** `setVolunteerAvailability`, `getVolunteerAvailability`

**Real-time:** `subscribeToTripRequests` (INSERT events on `trip_request`), `subscribeToUserTrips(userId, cb)` (all changes to traveler's trips + matches), `subscribeToVolunteerMatches(volunteerId, cb)` (all changes to volunteer's matches + trips)

**Reviews:** `submitReview(tripId, rating, comment)` — calls `submit_review` RPC

## Matching Flow

**Primary flow (server-side auto-matching):**
1. Traveler creates trip → PENDING
2. DB trigger fires `create_matches_for_trip` → finds best volunteer (by routes + availability + is_available) → creates match (ACTIVE), trip stays PENDING
3. Volunteer opens "My Volunteering" → sees trip in "Pending Requests"
4. Accept → `volunteer_accept_match` RPC → trip becomes MATCHED
5. Decline → `volunteer_decline_match` RPC → match CANCELED, trip stays PENDING

**Secondary flow (manual, legacy):**
Volunteer browses PENDING trips on `volunteer-home` → "Offer to Help" → `offerHelpForTrip` creates match + sets trip to MATCHED directly (bypasses accept/decline).

## Belgian Stations

15 stations used across request-trip and volunteer profile:
Brussels-Central, Brussels-Midi, Brussels-North, Antwerp-Central, Ghent-Sint-Pieters, Bruges, Leuven, Liège-Guillemins, Charleroi-South, Namur, Mechelen, Ostend, Hasselt, Mons, Kortrijk

## Location Sharing

**Packages:** `expo-location` (GPS), `react-native-maps` (MapView). Both require a native dev-client build — run `eas build --platform android --profile development` after adding them.

**Traveler flow:** Toggle "Share My Location" on a MATCHED trip card in `(tabs)/two` → requests foreground permission → writes GPS to `locations` table every 10s via `setInterval`. Only one trip can share at a time. Interval cleared on unmount.

**Volunteer flow:** Tap "Track Traveler" on an Active Commitment in `(tabs)/volunteer-trips` → opens `/traveler-location?matchId=...&vipUserId=...` → MapView with a blue marker at the VIP's last position + real-time Supabase subscription for live updates. Shows "Waiting for location..." until first row arrives.

**Backend setup (already applied):**
```sql
ALTER TABLE locations ENABLE ROW LEVEL SECURITY;

CREATE POLICY "locations_insert_vip" ON locations FOR INSERT TO authenticated
  WITH CHECK (user_id = auth.uid() AND EXISTS (
    SELECT 1 FROM matches WHERE matches.id = match_id
      AND matches.vip_user_id = auth.uid() AND matches.status = 'ACTIVE'));

CREATE POLICY "locations_select_vip" ON locations FOR SELECT TO authenticated
  USING (user_id = auth.uid());

CREATE POLICY "locations_select_volunteer" ON locations FOR SELECT TO authenticated
  USING (EXISTS (SELECT 1 FROM matches WHERE matches.id = match_id
    AND matches.volunteer_id = auth.uid() AND matches.status = 'ACTIVE'));

GRANT SELECT, INSERT ON locations TO authenticated;
ALTER PUBLICATION supabase_realtime ADD TABLE locations;
```

## Not Yet Implemented

These tables exist in the schema but have no UI:
- `messages` — chat between match participants (RLS policies are configured)

## Implemented Since Initial Setup

- **Reviews** — `reviews` table has UI: `ReviewModal` component (`src/components/ReviewModal.tsx`), `submitReview` RPC call in `tripService.ts`. Shown on past completed trips for both traveler (review volunteer) and volunteer (review traveler). Requires `submit_review` Supabase RPC.
- **Location sharing** — fully implemented end-to-end including backend RLS (see Location Sharing section).
- **Auth token fix** — `AuthContext.getSession()` now handles stale refresh tokens by calling `signOut()` instead of crashing.
- **Phone calling** — Both VIP and volunteer can call each other once a match is accepted (trip status MATCHED). Uses `Linking.openURL('tel:...')`. VIP sees a large green "Call Volunteer" button on matched trip cards in `(tabs)/two`; volunteer sees a "Call Traveler" button in Active Commitments in `(tabs)/volunteer-trips`. Falls back to an alert if no phone number is set. Translations under `phone_call.*` key in all 6 locales.
- **Volunteer profile redesign** — Removed motivation and experience free-text fields. Availability and preferred routes replaced with structured inline pickers (day chips + time dropdowns / station dropdowns). Contact method no longer includes in-app chat (phone and SMS only). Save format corrected to plain objects matching the Supabase jsonb schema.

## Known Issues

- `src/app/(main)/_layout.tsx` has a pre-existing TypeScript error (`isOnboardingCompleted` doesn't exist on `AuthContextType`). This file is in an unused route group.

## Key Configuration

- **Package:** `kdg.markgrave.BlindLine`
- **Expo SDK:** 54, new architecture enabled, typed routes enabled
- **Native packages requiring dev-client rebuild:** `react-native-maps`, `expo-location`, `expo-localization`, `@react-native-community/datetimepicker` — all require `npx expo run:android` or an EAS dev build; app will crash on these screens in Expo Go
- **TypeScript:** strict mode
- **EAS project ID:** `a2e50de8-92e6-4fb3-8de3-8fdc44e3f414` (owner: `thelab`)
- **URL scheme:** `blindline`
- **VSCode:** auto-fix, auto-organize imports, auto-sort members on save
