# BlindLine Mobile App 🚂

A React Native app connecting visually impaired travelers with volunteers for assisted train journeys across Belgium.

## Features 🌟

- **Authentication**: Secure user registration and login with Supabase
- **User Types**: Separate flows for travelers (VIP) and volunteers
- **Trip Matching**: Smart matching system connecting travelers with volunteers
- **Real-time Chat**: Communication between matched users
- **Review System**: Rating and feedback for completed trips
- **Accessibility First**: Designed with screen readers and accessibility in mind

## Tech Stack 🛠️

- **Frontend**: React Native with Expo
- **Backend**: Supabase (PostgreSQL + Auth)
- **Navigation**: Expo Router
- **State Management**: React Context
- **Icons**: FontAwesome
- **TypeScript**: Full type safety

## Setup Instructions 🚀

### 1. Prerequisites

- Node.js (v18 or higher)
- npm or yarn
- Expo CLI (`npm install -g @expo/cli`)
- Supabase account

### 2. Clone and Install

```bash
git clone <your-repo-url>
cd BlindLine
npm install
```

### 3. Supabase Setup

1. Create a new Supabase project at [supabase.com](https://supabase.com)
2. Copy your project URL and anon key from Settings > API
3. Create `.env` file (copy from `.env.example`):

```bash
cp .env.example .env
```

4. Update `.env` with your Supabase credentials:

```env
EXPO_PUBLIC_SUPABASE_URL=https://your-project.supabase.co
EXPO_PUBLIC_SUPABASE_ANON_KEY=your-anon-key-here
```

5. Run the database setup script in Supabase SQL Editor:
   - Go to your Supabase dashboard
   - Navigate to SQL Editor
   - Copy and run the contents of `supabase-setup.sql`

### 4. Configure Authentication

In your Supabase dashboard:

1. **Authentication > Settings**:
   - Enable email confirmation (optional but recommended)
   - Set site URL to your app's URL
   
2. **Authentication > URL Configuration**:
   - Add redirect URLs for password reset

### 5. Run the App

```bash
# Start the development server
npm start

# Or run on specific platform
npm run ios
npm run android
npm run web
```

## Database Schema 📊

The app follows the ERD structure with these main tables:

- **users** - Extended user profiles
- **vip_profiles** - Traveler profiles with mobility needs
- **volunteer_profiles** - Volunteer profiles and preferences
- **trip_requests** - Travel assistance requests
- **matches** - Connections between travelers and volunteers
- **messages** - Real-time chat system
- **reviews** - Rating and feedback system
- **locations** - Optional GPS tracking

## App Structure 📱

```
src/
├── app/                    # Expo Router pages
│   ├── (auth)/            # Authentication screens
│   ├── (tabs)/            # Main app tabs
│   └── volunteer/         # Volunteer-specific screens
├── components/            # Reusable UI components
├── context/              # React Context providers
├── lib/                  # Services and utilities
│   ├── supabase.ts       # Supabase client
│   ├── authService.ts    # Authentication logic
│   └── volunteerService.ts # Volunteer operations
└── types/                # TypeScript type definitions
```

## Key Features Implementation 🎯

### Authentication Flow
- **Registration**: Creates auth user + profile in database
- **Login**: Validates credentials and loads user profile
- **Session Management**: Persistent sessions with automatic refresh
- **User Types**: Automatically detects traveler vs volunteer

### Volunteer System
- **Onboarding**: 3-step registration with experience and preferences
- **Trip Browsing**: Real-time list of available trip requests
- **Matching**: One-click acceptance creates match and updates trip status
- **Dashboard**: Overview of active trips and quick actions

### Accessibility Features
- **Screen Reader Support**: All buttons and inputs have accessibility labels
- **High Contrast**: Colors chosen for visibility
- **Large Touch Targets**: Easy navigation for users with motor impairments
- **Voice Over Navigation**: Proper heading structure and focus management

## Environment Variables 🔐

Required environment variables in `.env`:

```env
EXPO_PUBLIC_SUPABASE_URL=          # Your Supabase project URL
EXPO_PUBLIC_SUPABASE_ANON_KEY=     # Your Supabase anon public key
```

## Development Notes 📝

### Authentication State
- User sessions are automatically persisted in AsyncStorage
- Auth state changes are handled globally via React Context
- Route protection ensures authenticated access to main app

### Database Operations
- All database operations use Row Level Security (RLS)
- Type-safe queries with TypeScript interfaces
- Error handling with user-friendly messages

### Real-time Features
- Messages use Supabase real-time subscriptions
- Trip status updates are reflected immediately
- Location tracking ready for implementation

## Contributing 🤝

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

## Support 💬

For support and questions:
- Open an issue on GitHub
- Contact the Markgrave team

## License 📄

This project is part of the Markgrave initiative for accessible transportation.
