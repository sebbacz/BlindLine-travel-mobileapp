# BlindLine

**Travel together, travel freely.**

BlindLine is a mobile application designed to connect visually impaired travelers with dedicated volunteers for safe and confident train journeys across Belgium. This initiative helps bridge the gap in accessible travel by providing human-to-human assistance for "last-mile" navigation within train stations.

---

## 🌟 Project Overview

Navigating complex train stations and boarding the right train can be a significant challenge for visually impaired individuals, especially when 24-hour advance reservations (like those required by NMBS) aren't feasible for spontaneous travel. BlindLine provides a platform for real-time or scheduled assistance by matching travelers with volunteers who are already planning similar routes.

### Key Features

#### For Travelers (VIPs)
- **Request a Trip:** Input departure, destination, and preferred travel time.
- **Onboarding:** Personalized setup for visual impairment level, mobility aids, and specific assistance needs (e.g., finding a seat, boarding the train).
- **Real-time Tracking:** Share live GPS location with matched volunteers to facilitate meeting at the station.
- **Direct Communication:** Secure calling features to connect with your volunteer.
- **Trip History:** Manage upcoming and past journeys.

#### For Volunteers
- **Help Others:** Browse available trip requests and offer assistance.
- **Flexible Availability:** Set recurring availability windows and preferred routes.
- **Live Navigation:** Use integrated maps to locate the traveler within the station.
- **Impact Tracking:** View your contribution history and completed trips.

---

## 🛠 Tech Stack

- **Frontend:** [React Native](https://reactnative.dev/) with [Expo](https://expo.dev/) (SDK 54)
- **Language:** [TypeScript](https://www.typescriptlang.org/)
- **Routing:** [Expo Router](https://docs.expo.dev/router/introduction/) (File-based)
- **State Management:** React Context API
- **Backend & Database:** [Supabase](https://supabase.com/) (Auth, PostgreSQL, Real-time, Storage)
- **Internationalization:** i18next (Supporting English, Dutch, French, German, Polish, Turkish)
- **Maps & Location:** Google Maps API, Expo Location

---

## 📂 Project Structure

```text
.
├── BlindLine/              # Main Expo application
│   ├── src/
│   │   ├── app/            # File-based routing (Expo Router)
│   │   ├── components/     # Reusable UI components
│   │   ├── context/        # Auth and Onboarding context providers
│   │   ├── core/           # i18n configuration and locales
│   │   ├── lib/            # Supabase client and database types
│   │   ├── services/       # API and business logic (Trips, Location)
│   │   └── constants/      # Styles and theme constants
│   ├── assets/             # Images and fonts
│   └── app.config.ts       # Expo configuration
├── docs/                   # Additional documentation (Schema, ERD)
└── README.md               # Root documentation
```

---

## 🚀 Getting Started

Detailed technical instructions for developers can be found in the [BlindLine/README.md](./BlindLine/README.md).

### Quick Start (Development)
1. Navigate to the app directory: `cd BlindLine`
2. Install dependencies: `npm install`
3. Set up environment variables in `.env.local`
4. Start the development server: `npm start`

---

## 🧪 Matching Logic

BlindLine employs a sophisticated server-side matching system:
1. **Auto-matching:** When a traveler requests a trip, a Supabase trigger fires an RPC function that scans for volunteers with matching preferred routes and availability.
2. **Manual Offer:** Volunteers can also browse a live feed of pending requests and offer help directly.
3. **Status Flow:** `PENDING` → `MATCHED` (Accepted by Volunteer) → `COMPLETED` / `CANCELED`.

---

## 🔒 Security & Privacy

- **Row Level Security (RLS):** All data access is strictly controlled via Supabase RLS policies. Volunteers can only see the location and contact details of travelers they are actively matched with.
- **Secure Storage:** User sessions and sensitive keys are managed via `expo-secure-store`.

---

