import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { supabase } from '@/lib/supabase';

type UserType = 'traveler' | 'volunteer';

interface User {
  id: string;
  email: string | null;
  phone: string | null;
  userType: UserType;
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (data: SignUpData) => Promise<void>;
  signOut: () => Promise<void>;
}

export interface SignUpData {
  email: string;
  password: string;
  phone: string;
  userType: 'traveler' | 'volunteer';
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

async function fetchUserProfile(authUserId: string): Promise<User | null> {
  try {
    const { data: userData, error: userError } = await supabase
      .from('users')
      .select('*')
      .eq('id', authUserId)
      .maybeSingle();

    if (userError) {
      console.error('Error fetching user profile:', userError);
      return null;
    }

    if (!userData) {
      // Auth user exists but public.users row is missing
      // Try to recover by creating the user record
      console.warn('No users row found for auth user:', authUserId);
      console.log('Attempting to recover by creating user record...');

      try {
        const authUser = await supabase.auth.getUser();
        if (authUser.data?.user?.email) {
          const { error: createError } = await supabase
            .from('users')
            .insert({
              id: authUserId,
              email: authUser.data.user.email,
              phone: null
            });

          if (createError) {
            console.error('Failed to create user record:', createError);
            return null;
          }

          console.log('Successfully recovered user record');
          // Recursively call to get the newly created user
          return fetchUserProfile(authUserId);
        }
      } catch (recoveryError) {
        console.error('Recovery attempt failed:', recoveryError);
      }

      return null;
    }

    // Determine user type by checking which profile table has a row
    const { data: vipProfile, error: vipError } = await supabase
      .from('vip_profile')
      .select('id')
      .eq('user_id', authUserId)
      .maybeSingle();

    if (vipError) {
      console.warn('Error checking vip profile:', vipError);
    }

    const userType: UserType = vipProfile ? 'traveler' : 'volunteer';

    return {
      id: userData.id,
      email: userData.email,
      phone: userData.phone,
      userType,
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
    // Check for existing session on mount
    supabase.auth.getSession().then(({ data: { session } }) => {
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

      // Step 2: Insert into public.users with retry logic
      let userInsertError: any = null;
      for (let attempt = 1; attempt <= 3; attempt++) {
        const result = await supabase
          .from('users')
          .insert({ id: userId, email: data.email, phone: data.phone || null });

        if (!result.error) {
          userInsertError = null;
          break;
        }

        userInsertError = result.error;
        if (attempt < 3) {
          // Wait before retry
          await new Promise(resolve => setTimeout(resolve, 500 * attempt));
        }
      }

      if (userInsertError) {
        console.error('Failed to create user record:', userInsertError);
        throw new Error('Failed to create user profile. Please try again.');
      }

      // Step 3: Insert into the appropriate profile table with retry
      let profileError: any = null;
      const tableName = data.userType === 'traveler' ? 'vip_profile' : 'volunteer_profile';

      for (let attempt = 1; attempt <= 3; attempt++) {
        const result = await supabase
          .from(tableName)
          .insert({ user_id: userId });

        if (!result.error) {
          profileError = null;
          break;
        }

        profileError = result.error;
        if (attempt < 3) {
          await new Promise(resolve => setTimeout(resolve, 500 * attempt));
        }
      }

      if (profileError) {
        console.error('Failed to create profile:', profileError);
        throw new Error(`Failed to create ${data.userType} profile. Please try again.`);
      }

      console.log(`Successfully created ${data.userType} account`);
      // onAuthStateChange handles setting the user
    } catch (error) {
      setIsLoading(false);
      throw error;
    }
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
