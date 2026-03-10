import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '@/lib/supabase';

type UserType = 'traveler' | 'volunteer';

interface User {
  id: string;
  email: string | null;
  phone: string | null;
  userType: UserType;
  onboardingCompleted: boolean;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (data: SignUpData) => Promise<void>;
  signOut: () => Promise<void>;
  setOnboardingCompleted: () => void;
}

export interface SignUpData {
  email: string;
  password: string;
  phone: string;
  userType: 'traveler' | 'volunteer';
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

async function fetchUserProfile(authUserId: string): Promise<User | null> {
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
    // Auth user exists but public.users row is missing (e.g. partial signup)
    console.warn('No users row found for auth user:', authUserId);
    return null;
  }

  // Determine user type by checking which profile table has a row
  const { data: vipProfile } = await supabase
    .from('vip_profile')
    .select('id, preferences')
    .eq('user_id', authUserId)
    .maybeSingle();

  const userType: UserType = vipProfile ? 'traveler' : 'volunteer';
  const onboardingCompleted = userType === 'volunteer' || (vipProfile?.preferences != null);

  return {
    id: userData.id,
    email: userData.email,
    phone: userData.phone,
    userType,
    onboardingCompleted,
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    // Check for existing session on mount
    supabase.auth.getSession().then(({ data: { session }, error }) => {
      if (error) {
        // Stale/invalid refresh token — clear it and go to login
        supabase.auth.signOut();
        setIsLoading(false);
        return;
      }
      if (session) {
        fetchUserProfile(session.user.id).then((profile) => {
          setUser(profile);
          setIsLoading(false);
        });
      } else {
        setIsLoading(false);
      }
    });

    // Listen for auth state changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (_event, session) => {
        if (session) {
          const profile = await fetchUserProfile(session.user.id);
          setUser(profile);
        } else {
          setUser(null);
        }
        setIsLoading(false);
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const signIn = async (email: string, password: string) => {
    setIsLoading(true);
    const { error } = await supabase.auth.signInWithPassword({ email, password });
    if (error) {
      setIsLoading(false);
      throw error;
    }
    // onAuthStateChange handles setting the user
  };

  const signUp = async (data: SignUpData) => {
    setIsLoading(true);
    try {
      // Step 1: Create auth user
      const { data: authData, error: authError } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
      });

      if (authError || !authData.user) {
        throw authError || new Error('Sign up failed');
      }

      const userId = authData.user.id;

      // Step 2: Insert into public.users
      const { error: userInsertError } = await supabase
        .from('users')
        .insert({ id: userId, email: data.email, phone: data.phone || null });

      if (userInsertError) throw userInsertError;

      // Step 3: Insert into the appropriate profile table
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

      // onAuthStateChange handles setting the user
    } catch (error) {
      setIsLoading(false);
      throw error;
    }
  };

  const setOnboardingCompleted = () => {
    setUser((prev) => prev ? { ...prev, onboardingCompleted: true } : prev);
  };

  const signOut = async () => {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
    // onAuthStateChange handles clearing the user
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
      }}
    >
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
}
