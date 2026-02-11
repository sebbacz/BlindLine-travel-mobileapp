import { supabase } from './supabase';
import { Session, User as SupabaseUser, AuthError } from '@supabase/supabase-js';

export interface AuthUser {
  id: string;
  email: string;
  fullName: string;
  phone?: string;
  userType: 'traveler' | 'volunteer';
  created_at: string;
}

export interface SignUpData {
  email: string;
  password: string;
  fullName: string;
  phone: string;
  userType: 'traveler' | 'volunteer';
}

// ============ Authentication Service ============

export async function signUp({ email, password, fullName, phone, userType }: SignUpData): Promise<{ user: AuthUser; session: Session }> {
  try {
    // 1. Create the auth user in Supabase Auth
    const { data: authData, error: authError } = await supabase.auth.signUp({
      email,
      password,
      options: {
        data: {
          full_name: fullName,
          phone,
          user_type: userType,
        }
      }
    });

    if (authError) {
      // Handle specific registration errors
      if (authError.message?.includes('User already registered')) {
        throw new Error('An account with this email already exists. Please sign in instead.');
      }
      if (authError.message?.includes('Password should be at least')) {
        throw new Error('Password must be at least 6 characters long.');
      }
      throw authError;
    }

    if (!authData.user) {
      throw new Error('Registration failed - no user data returned');
    }

    // Check if email confirmation is required
    if (!authData.session) {
      // No session means email confirmation is required
      throw new Error('CONFIRMATION_REQUIRED');
    }

    // 2. Create the user profile in the public.users table
    const { error: profileError } = await supabase
      .from('users')
      .insert({
        id: authData.user.id,
        email: authData.user.email!,
        full_name: fullName,
        phone: phone || null,
        created_at: new Date().toISOString(),
      });

    if (profileError) {
      console.error('Profile creation error:', profileError);
      // Don't throw here - the auth user was created successfully
    }

    // 3. Create specific profile based on user type
    if (userType === 'traveler') {
      const { error: vipError } = await supabase
        .from('vip_profile')
        .insert({
          user_id: authData.user.id,
          mobility_aids: null,
          preferences: null,
          created_at: new Date().toISOString(),
        });

      if (vipError) {
        console.error('VIP profile creation error:', vipError);
      }
    }
    // Note: Volunteer profiles are created separately during onboarding

    const user: AuthUser = {
      id: authData.user.id,
      email: authData.user.email!,
      fullName,
      phone,
      userType,
      created_at: authData.user.created_at,
    };

    return { user, session: authData.session };

  } catch (error) {
    console.error('Sign up error:', error);
    throw error;
  }
}

export async function signIn(email: string, password: string): Promise<{ user: AuthUser; session: Session }> {
  try {
    const { data, error } = await supabase.auth.signInWithPassword({
      email,
      password,
    });

    if (error) {
      // Handle specific auth errors with better messages
      if (error.message === 'Email not confirmed') {
        throw new Error('Please check your email and click the confirmation link before signing in.');
      }
      if (error.message === 'Invalid login credentials') {
        throw new Error('Invalid email or password. Please check your credentials and try again.');
      }
      throw error;
    }

    if (!data.user || !data.session) {
      throw new Error('Login failed - no user or session returned');
    }

    // Get the user profile from our users table
    const { data: userProfile, error: profileError } = await supabase
      .from('users')
      .select('*')
      .eq('id', data.user.id)
      .single();

    if (profileError && profileError.code !== 'PGRST116') {
      console.error('Error fetching user profile:', profileError);

      // Try to create the user profile if it doesn't exist
      if (profileError.code === '42501' || profileError.message.includes('permission denied')) {
        console.warn('Permission denied when fetching user profile. Database may not be properly set up.');
      } else {
        // Try to create the user profile
        try {
          await supabase
            .from('users')
            .insert({
              id: data.user.id,
              email: data.user.email!,
              full_name: data.user.user_metadata?.full_name || data.user.email?.split('@')[0],
              phone: data.user.user_metadata?.phone,
            });
          console.log('Created missing user profile');
        } catch (insertError) {
          console.error('Failed to create user profile:', insertError);
        }
      }
    }

    // Determine user type by checking which profile exists
    let userType: 'traveler' | 'volunteer' = 'traveler';

    const { data: vipProfile } = await supabase
      .from('vip_profile')
      .select('id')
      .eq('user_id', data.user.id)
      .single();

    const { data: volunteerProfile } = await supabase
      .from('volunteer_profile')
      .select('id')
      .eq('user_id', data.user.id)
      .single();

    if (volunteerProfile) {
      userType = 'volunteer';
    }

    const user: AuthUser = {
      id: data.user.id,
      email: data.user.email!,
      fullName: data.user.user_metadata?.full_name || userProfile?.email?.split('@')[0] || 'User',
      phone: data.user.user_metadata?.phone || userProfile?.phone,
      userType,
      created_at: data.user.created_at,
    };

    return { user, session: data.session };

  } catch (error) {
    console.error('Sign in error:', error);
    throw error;
  }
}

export async function signOut(): Promise<void> {
  try {
    const { error } = await supabase.auth.signOut();
    if (error) throw error;
  } catch (error) {
    console.error('Sign out error:', error);
    throw error;
  }
}

export async function getCurrentSession(): Promise<Session | null> {
  try {
    const { data: { session }, error } = await supabase.auth.getSession();
    if (error) throw error;
    return session;
  } catch (error) {
    console.error('Get session error:', error);
    return null;
  }
}

export async function getCurrentUser(): Promise<AuthUser | null> {
  try {
    const session = await getCurrentSession();
    if (!session?.user) return null;

    // Get the user profile from our users table
    const { data: userProfile, error: profileError } = await supabase
      .from('users')
      .select('*')
      .eq('id', session.user.id)
      .single();

    if (profileError && profileError.code !== 'PGRST116') {
      console.error('Error fetching user profile:', profileError);

      // If permission denied, log it but continue with auth user data
      if (profileError.code === '42501' || profileError.message.includes('permission denied')) {
        console.warn('Permission denied when fetching user profile. Using auth user data as fallback.');
      }
    }

    // Determine user type
    let userType: 'traveler' | 'volunteer' = 'traveler';

    const { data: volunteerProfile } = await supabase
      .from('volunteer_profile')
      .select('id')
      .eq('user_id', session.user.id)
      .single();

    if (volunteerProfile) {
      userType = 'volunteer';
    }

    const user: AuthUser = {
      id: session.user.id,
      email: session.user.email!,
      fullName: session.user.user_metadata?.full_name || userProfile?.email?.split('@')[0] || 'User',
      phone: session.user.user_metadata?.phone || userProfile?.phone,
      userType,
      created_at: session.user.created_at,
    };

    return user;

  } catch (error) {
    console.error('Get current user error:', error);
    return null;
  }
}

// Listen for auth state changes
export function onAuthStateChange(callback: (event: string, session: Session | null) => void) {
  return supabase.auth.onAuthStateChange(callback);
}

// Social sign-in methods (for future implementation)
export async function signInWithGoogle(): Promise<{ user: AuthUser; session: Session } | null> {
  try {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'google',
    });

    if (error) throw error;

    // The actual user data will be available through the auth state change callback
    return null;
  } catch (error) {
    console.error('Google sign in error:', error);
    throw error;
  }
}

export async function signInWithApple(): Promise<{ user: AuthUser; session: Session } | null> {
  try {
    const { data, error } = await supabase.auth.signInWithOAuth({
      provider: 'apple',
    });

    if (error) throw error;

    return null;
  } catch (error) {
    console.error('Apple sign in error:', error);
    throw error;
  }
}

// Password reset
export async function resetPassword(email: string): Promise<void> {
  try {
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: 'blindline://reset-password',
    });

    if (error) throw error;
  } catch (error) {
    console.error('Reset password error:', error);
    throw error;
  }
}

// Resend confirmation email
export async function resendConfirmation(email: string): Promise<void> {
  try {
    const { error } = await supabase.auth.resend({
      type: 'signup',
      email: email,
    });

    if (error) throw error;
  } catch (error) {
    console.error('Resend confirmation error:', error);
    throw error;
  }
}

// Update user profile
export async function updateUserProfile(updates: Partial<Pick<AuthUser, 'fullName' | 'phone'>>): Promise<AuthUser> {
  try {
    const { data: { user }, error } = await supabase.auth.updateUser({
      data: {
        full_name: updates.fullName,
        phone: updates.phone,
      }
    });

    if (error) throw error;
    if (!user) throw new Error('No user returned from update');

    // Also update the public users table
    const { error: profileError } = await supabase
      .from('users')
      .update({
        phone: updates.phone || null,
      })
      .eq('id', user.id);

    if (profileError) {
      console.error('Profile update error:', profileError);
    }

    const currentUser = await getCurrentUser();
    if (!currentUser) throw new Error('Failed to get updated user');

    return currentUser;

  } catch (error) {
    console.error('Update user profile error:', error);
    throw error;
  }
}
