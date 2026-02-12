import React, { createContext, useContext, useState, useEffect, ReactNode } from 'react';
import { Session, User as SupabaseUser } from '@supabase/supabase-js';
import { supabase } from '@/lib/supabase';
import { User as AppUser } from '@/types/database';
import { SupabaseUser, SupabaseVipProfile, SupabaseVolunteerProfile } from '@/types/supabase-operations';

interface AuthContextType {
  user: AppUser | null;
  session: Session | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  userType: 'vip' | 'volunteer' | null;
  signIn: (email: string, password: string) => Promise<void>;
  signUp: (data: SignUpData) => Promise<void>;
  signOut: () => Promise<void>;
  updateProfile: (userType: 'vip' | 'volunteer', profileData: any) => Promise<void>;
}

interface SignUpData {
  email: string;
  password: string;
  phone?: string;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AppUser | null>(null);
  const [session, setSession] = useState<Session | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [userType, setUserType] = useState<'vip' | 'volunteer' | null>(null);

  useEffect(() => {
    // Get initial session
    supabase.auth.getSession().then(({ data: { session } }) => {
      setSession(session);
      if (session) {
        fetchUserProfile(session.user.id);
      } else {
        setIsLoading(false);
      }
    });

    // Listen for auth changes
    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      async (event, session) => {
        setSession(session);
        if (session) {
          await fetchUserProfile(session.user.id);
        } else {
          setUser(null);
          setUserType(null);
          setIsLoading(false);
        }
      }
    );

    return () => subscription.unsubscribe();
  }, []);

  const fetchUserProfile = async (userId: string) => {
    try {
      // First, get or create user record
      const { data: userData, error: userError } = await supabase
        .from('users')
        .select('*')
        .eq('id', userId)
        .single();

      if (userError && userError.code === 'PGRST116') {
        // User doesn't exist, create one
        const { data: authUser } = await supabase.auth.getUser();
        const { data: newUser, error: createError } = await supabase
          .from('users')
          .insert({
            id: userId,
            email: authUser.user?.email || null,
            phone: null,
          })
          .select()
          .single();

        if (createError) {
          console.error('Error creating user:', createError);
          throw createError;
        }
        setUser(newUser);
      } else if (userError) {
        console.error('Error fetching user:', userError);
        throw userError;
      } else {
        setUser(userData);
      }

      // Check if user has VIP or volunteer profile
      const [vipProfile, volunteerProfile] = await Promise.all([
        supabase.from('vip_profile').select('*').eq('user_id', userId).single(),
        supabase.from('volunteer_profile').select('*').eq('user_id', userId).single(),
      ]);

      if (!vipProfile.error) {
        setUserType('vip');
      } else if (!volunteerProfile.error) {
        setUserType('volunteer');
      } else {
        setUserType(null);
      }

    } catch (error) {
      console.error('Error in fetchUserProfile:', error);
    } finally {
      setIsLoading(false);
    }
  };

  const signIn = async (email: string, password: string) => {
    setIsLoading(true);
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (error) throw error;
    } catch (error) {
      console.error('Sign in error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const signUp = async (data: SignUpData) => {
    setIsLoading(true);
    try {
      const { error } = await supabase.auth.signUp({
        email: data.email,
        password: data.password,
        options: {
          data: {
            phone: data.phone,
          }
        }
      });

      if (error) throw error;
    } catch (error) {
      console.error('Sign up error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const signOut = async () => {
    setIsLoading(true);
    try {
      const { error } = await supabase.auth.signOut();
      if (error) throw error;
    } catch (error) {
      console.error('Sign out error:', error);
      throw error;
    } finally {
      setIsLoading(false);
    }
  };

  const updateProfile = async (profileType: 'vip' | 'volunteer', profileData: any) => {
    if (!user) throw new Error('No user logged in');

    try {
      if (profileType === 'vip') {
        const { error } = await supabase
          .from('vip_profile')
          .upsert({
            user_id: user.id,
            mobility_aids: profileData.mobility_aids,
            preferences: profileData.preferences,
          });

        if (error) throw error;
      } else {
        const { error } = await supabase
          .from('volunteer_profile')
          .upsert({
            user_id: user.id,
            experience: profileData.experience,
            preferences: profileData.preferences,
          });

        if (error) throw error;
      }

      // Update user table with phone if provided
      if (profileData.phone && profileData.phone !== user.phone) {
        await supabase
          .from('users')
          .update({ phone: profileData.phone })
          .eq('id', user.id);
      }

      setUserType(profileType);
    } catch (error) {
      console.error('Update profile error:', error);
      throw error;
    }
  };

  return (
    <AuthContext.Provider
      value={{
        user,
        session,
        isLoading,
        isAuthenticated: !!session && !!user,
        userType,
        signIn,
        signUp,
        signOut,
        updateProfile,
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
