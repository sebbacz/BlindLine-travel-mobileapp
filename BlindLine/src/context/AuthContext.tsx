/**
 * AuthContext — global authentication state and user profile for the entire app.
 *
 * Provides:
 *   - `user`: the currently signed-in user (null if not authenticated)
 *   - `isLoading`: true while the initial session check or a sign-in/up is in progress
 *   - `isAuthenticated`: derived boolean (!!user)
 *   - `signIn`, `signUp`, `signOut` — auth operations
 *   - `setOnboardingCompleted` — local state mutation (no Supabase write) used by the
 *     onboarding flow to signal completion without a full profile refresh
 *   - `updatePreferredLanguage` — local state mutation used when the user changes
 *     language in the onboarding or profile screen
 *
 * User type detection:
 *   Determined in `fetchUserProfile` by querying the `vip_profile` table.
 *   If a row exists → 'traveler'. Otherwise → 'volunteer'.
 *   This single query drives all role-based UI branching in the app.
 *
 * Onboarding state:
 *   `onboardingCompleted` for travelers = `vip_profile.preferences != null`.
 *   For volunteers it is `true` as soon as `volunteer_profile.preferences != null`
 *   (they don't have a multi-step onboarding flow like travelers do).
 *
 * Session initialization:
 *   On mount, `getSession()` is called. If Supabase returns a refresh token error
 *   (stale/expired token), `signOut()` is called instead of crashing, so the user
 *   is cleanly redirected to the auth screen.
 *
 * Navigation:
 *   AuthContext never calls router methods. All navigation after auth state changes
 *   is handled exclusively by the root layout's useEffect guard in `src/app/_layout.tsx`.
 */
import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '@/lib/supabase';

type UserType = 'traveler' | 'volunteer';

interface User {
  id: string;
  email: string | null;
  phone: string | null;
  userType: UserType;
  onboardingCompleted: boolean;
  preferredLanguage: string | null;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (data: SignUpData) => Promise<void>;
  signOut: () => Promise<void>;
  setOnboardingCompleted: () => void;
  updatePreferredLanguage: (lang: string | null) => void;
}

export interface SignUpData {
  email: string;
  password: string;
  phone: string;
  userType: 'traveler' | 'volunteer';
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

/**
 * Fetches and assembles the full user profile from the database.
 *
 * Queries `users` for base info, then `vip_profile` to determine user type.
 * If no `vip_profile` row exists, falls back to checking `volunteer_profile`.
 *
 * Returns null if any critical query fails or the users row is missing
 * (can happen briefly after sign-up before the INSERT completes).
 *
 * @param authUserId - The Supabase auth user ID (from session.user.id)
 */
async function fetchUserProfile(authUserId: string): Promise<User | null> {
  try {
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('id', authUserId)
      .maybeSingle();

    if (userError) {
      console.error('Failed to fetch user profile:', userError);
      return null;
    }

    if (!userData) {
      console.warn('No users row found for auth user:', authUserId);
      return null;
    }

    // Determine user type: presence of a vip_profile row = traveler, otherwise volunteer.
    // We also fetch preferences here to derive onboardingCompleted and preferredLanguage.
    const { data: vipProfile } = await supabase
      .from('vip_profile')
      .select('id, preferences')
      .eq('user_id', authUserId)
      .maybeSingle();

    const userType: UserType = vipProfile ? 'traveler' : 'volunteer';

    let preferredLanguage: string | null = null;
    let onboardingCompleted = false;

    if (userType === 'traveler') {
      // Onboarding is complete when vip_profile.preferences is non-null
      onboardingCompleted = vipProfile?.preferences != null;
      if (vipProfile?.preferences) {
        try {
          // preferences may be a plain object (from Supabase jsonb) or a JSON string
          // if written with JSON.stringify() (OnboardingContext does this currently)
          const prefs = typeof vipProfile.preferences === 'string'
            ? JSON.parse(vipProfile.preferences)
            : vipProfile.preferences;
          preferredLanguage = prefs.language || null;
        } catch (e) {
          console.error('Failed to parse traveler preferences:', e);
        }
      }
    } else {
      // Volunteer — fetch their profile to check onboarding and extract language
      const { data: volunteerProfile } = await supabase
        .from('volunteer_profile')
        .select('preferences')
        .eq('user_id', authUserId)
        .maybeSingle();

      // Volunteers complete "onboarding" when their preferences are non-null
      onboardingCompleted = volunteerProfile?.preferences != null;
      if (volunteerProfile?.preferences) {
        try {
          const prefs = typeof volunteerProfile.preferences === 'string'
            ? JSON.parse(volunteerProfile.preferences)
            : volunteerProfile.preferences;
          // Volunteers can speak multiple languages; use the first as the preferred one
          preferredLanguage = prefs.languages?.[0] || null;
        } catch (e) {
          console.error('Failed to parse volunteer preferences:', e);
        }
      }
    }

    return {
      id: userData.id,
      email: userData.email,
      phone: userData.phone,
      userType,
      onboardingCompleted,
      preferredLanguage,
    };
  } catch (error) {
    console.error('Unexpected error in fetchUserProfile:', error);
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // On mount: restore the existing session from AsyncStorage (or equivalent).
    // If the refresh token is stale, sign out cleanly rather than throwing.
    const initSession = async () => {
      try {
        const { data: { session }, error } = await supabase.auth.getSession();

        if (error) {
          // This handles "Refresh Token Not Found" and other auth initialization errors
          console.warn('Auth session initialization error, signing out:', error.message);
          await supabase.auth.signOut();
          setUser(null);
          return;
        }

        if (session) {
          const profile = await fetchUserProfile(session.user.id);
          setUser(profile);
        } else {
          setUser(null);
        }
      } catch (err) {
        console.error('Critical error during auth init:', err);
        // Fallback to signed out state
        setUser(null);
      } finally {
        setIsLoading(false);
      }
    };

    initSession();

    // Listen for subsequent auth state changes (sign in, sign out, token refresh)
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        if (event === 'SIGNED_OUT') {
          setUser(null);
          setIsLoading(false);
        } else if (session) {
          const profile = await fetchUserProfile(session.user.id);
          if (profile) {
            setUser(profile);
            setIsLoading(false);
          }
        } else {
          setUser(null);
          setIsLoading(false);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  /**
   * Signs the user in with email and password.
   * On success, `onAuthStateChange` fires and `fetchUserProfile` populates the user context.
   * Navigation is handled by the root layout guard — never called here.
   * Throws on error so the login screen can display the localized error message.
   */
  const signIn = async (email: string, password: string) => {
    setIsLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setIsLoading(true); // Keep loading state until we handle error or success
      setIsLoading(false);
      throw error;
    }
  };

  /**
   * Creates a new user account in three sequential steps:
   *   1. supabase.auth.signUp() — creates the Supabase Auth user
   *   2. INSERT into public.users — stores email and phone
   *   3. INSERT into vip_profile or volunteer_profile — determines role for the rest of the app
   *
   * The userType inserted in step 3 is permanent — it cannot be changed after registration.
   * After all three steps, fetchUserProfile() is called to populate the context immediately
   * (without waiting for onAuthStateChange, which may fire before the profile rows exist).
   */
  const signUp = async (data: SignUpData) => {
    setIsLoading(true);
    try {
      // Step 1: Create the Supabase Auth user
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
      });

      if (authError || !authData.user) {
        throw authError || new Error('Sign up failed');
      }

      const userId = authData.user.id;

      // Step 2: Create the public.users row (mirrors auth.users for app data)
      const { error: userInsertError } = await supabase
        .from('users')
        .insert({ id: userId, email: data.email, phone: data.phone || null });

      if (userInsertError) throw userInsertError;

      // Step 3: Create the role-specific profile row.
      // vip_profile row = traveler. volunteer_profile row = volunteer.
      // This is the single source of truth for userType throughout the app.
      if (data.userType === 'traveler') {
        const { error: profileError } = await supabase
          .from('vip_profile')
          .insert({ user_id: userId });
        if (profileError) throw profileError;
      } else {
        const { error: profileError } = await supabase
          .from('volunteer_profile')
          .insert({ user_id: userId });
        if (profileError) throw profileError;
      }

      const profile = await fetchUserProfile(userId);
      setUser(profile);
      setIsLoading(false);
    } catch (error) {
      setIsLoading(false);
      throw error;
    }
  };

  /**
   * Marks onboarding as complete in local state without a Supabase write.
   * The actual preferences write happens in OnboardingContext.submitOnboarding().
   * This is a local mutation so the root layout re-renders and redirects to (tabs).
   */
  const setOnboardingCompleted = () => {
    setUser((prev) => prev ? { ...prev, onboardingCompleted: true } : prev);
  };

  /** Updates the preferred language in local state (e.g. after onboarding or profile change). */
  const updatePreferredLanguage = (lang: string | null) => {
    setUser((prev) => prev ? { ...prev, preferredLanguage: lang } : prev);
  };

  const signOut = async () => {
    try {
      await supabase.auth.signOut();
    } catch (error) {
      console.error('Error during sign out:', error);
    }
    // Always clear local state even if the Supabase call fails
    setUser(null);
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        isLoading,
        isAuthenticated: !!user,
        signIn,
        signUp,
        signOut,
        setOnboardingCompleted,
        updatePreferredLanguage,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

/**
 * Hook to access the auth context.
 * Must be used inside an AuthProvider — throws if called outside.
 */
export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
