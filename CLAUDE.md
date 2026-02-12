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
- `(auth)/` — login and registration screens (stack navigator)
- `(tabs)/` — main app with bottom tab navigator (Home, My Trips)

The root layout (`src/app/_layout.tsx`) wraps the app in `AuthProvider` and sets `(auth)` as the initial route group.

**State management:** React Context only. `src/context/AuthContext.tsx` manages user state with `signIn`, `signUp`, `signOut` methods. Authentication is currently mocked with timeouts — needs real API integration.

**User model:** Two user types: `'traveler'` and `'volunteer'`, defined in `AuthContext.tsx`.

**Theming:** Light/dark mode via `useColorScheme` hook and themed wrapper components in `src/components/Themed.tsx`. Color constants in `src/constants/Colors.ts`.

**Path aliases:** `@/` maps to `./src/` (configured in both `tsconfig.json` and `babel.config.js` via `module-resolver`).

## Key Configuration

- **Package:** `kdg.markgrave.BlindLine`
- **Expo SDK:** 54, new architecture enabled, typed routes enabled
- **TypeScript:** strict mode
- **EAS project ID:** `a2e50de8-92e6-4fb3-8de3-8fdc44e3f414` (owner: `thelab`)
- **URL scheme:** `blindline`
- **VSCode:** auto-fix, auto-organize imports, auto-sort members on save
