/**
 * OnboardingContext — transient state accumulator for the traveler onboarding flow.
 *
 * Scoped to the `(onboarding)/` route group via its _layout.tsx, so this context
 * only exists while the user is in the onboarding stack. It collects the user's
 * selections across 4 screens before writing them to Supabase in one batch.
 *
 * Data collected:
 *   - visualImpairment: single-select key (e.g. 'completely_blind', 'low_vision')
 *   - mobilityAids: array of keys (e.g. ['yes'] or ['no'])
 *   - assistanceNeeds: multi-select array (e.g. ['finding_platform', 'boarding_train'])
 *   - language: single-select locale key (e.g. 'en', 'nl', 'fr') or 'skip'
 *
 * submitOnboarding():
 *   Writes collected data to Supabase in a single UPDATE on vip_profile.
 *   After success, calls `setOnboardingCompleted()` (local state in AuthContext)
 *   and `updatePreferredLanguage()` so the root layout guard navigates to (tabs).
 *
 * Note on JSON.stringify usage:
 *   This context currently uses JSON.stringify() for `preferences` and `mobilityAids`
 *   before writing to Supabase. This differs from the profile screen and CLAUDE.md guidance
 *   which recommend passing plain objects. Both work because Supabase's JS client
 *   serializes strings as-is and objects via JSON.stringify internally, but the
 *   profile screen's approach (plain objects) is preferred for consistency.
 *
 * Volunteers do not use this context — their onboarding is a single screen with
 * no data collection, handled directly in `(onboarding)/volunteer.tsx`.
 */
import React, { createContext, useContext, useState, ReactNode } from 'react';
import { supabase } from '@/lib/supabase';
import { useAuth } from '@/context/AuthContext';

interface OnboardingData {
  visualImpairment: string | null;
  mobilityAids: string[];
  assistanceNeeds: string[];
  language: string | null;
}

interface OnboardingContextType {
  data: OnboardingData;
  setVisualImpairment: (value: string | null) => void;
  setMobilityAids: (value: string[]) => void;
  setAssistanceNeeds: (value: string[]) => void;
  setLanguage: (value: string | null) => void;
  submitOnboarding: () => Promise<void>;
  isSubmitting: boolean;
}

const OnboardingContext = createContext<OnboardingContextType | undefined>(undefined);

export function OnboardingProvider({ children }: { children: ReactNode }) {
  const { user, setOnboardingCompleted, updatePreferredLanguage } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [data, setData] = useState<OnboardingData>({
    visualImpairment: null,
    mobilityAids: [],
    assistanceNeeds: [],
    language: null,
  });

  const setVisualImpairment = (value: string | null) => {
    setData((prev) => ({ ...prev, visualImpairment: value }));
  };

  const setMobilityAids = (value: string[]) => {
    setData((prev) => ({ ...prev, mobilityAids: value }));
  };

  const setAssistanceNeeds = (value: string[]) => {
    setData((prev) => ({ ...prev, assistanceNeeds: value }));
  };

  const setLanguage = (value: string | null) => {
    setData((prev) => ({ ...prev, language: value }));
  };

  /**
   * Writes all collected onboarding data to `vip_profile` in a single UPDATE.
   *
   * Language 'skip' is normalized to null before saving — the user has indicated
   * they don't want to specify a language preference.
   *
   * After a successful write:
   *   1. `updatePreferredLanguage(langValue)` — updates local auth state so
   *      any language-aware components reflect the change without a full profile reload.
   *   2. `setOnboardingCompleted()` — flips the local flag in AuthContext, which
   *      causes the root layout guard to redirect from (onboarding) to (tabs).
   *
   * Note: JSON.stringify() is used here for preferences and mobilityAids, which
   * stores them as JSON strings in the jsonb column. The `fetchUserProfile` and
   * `loadTravelerPreferences` functions both handle this by checking `typeof === 'string'`
   * before parsing. The profile screen writes plain objects instead, which is the
   * preferred approach going forward.
   */
  const submitOnboarding = async () => {
    if (!user) throw new Error('User not authenticated');

    setIsSubmitting(true);
    try {
      // Normalize 'skip' to null — the app treats null language as "no preference"
      const langValue = data.language === 'skip' ? null : data.language;

      const preferences = JSON.stringify({
        visual_impairment: data.visualImpairment,
        assistance_needs: data.assistanceNeeds,
        language: langValue,
      });

      const mobilityAids = JSON.stringify(data.mobilityAids);

      const { error: profileUpdateError } = await supabase
        .from('vip_profile')
        .update({
          mobility_aids: mobilityAids,
          preferences: preferences,
        })
        .eq('user_id', user.id);

      if (profileUpdateError) throw new Error(profileUpdateError.message);

      // Update local auth state so root layout redirects without waiting for a full reload
      updatePreferredLanguage(langValue);
      setOnboardingCompleted();
    } catch (err: unknown) {
      console.error('Failed to submit onboarding:', err);
      throw err;
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <OnboardingContext.Provider
      value={{
        data,
        setVisualImpairment,
        setMobilityAids,
        setAssistanceNeeds,
        setLanguage,
        submitOnboarding,
        isSubmitting,
      }}
    >
      {children}
    </OnboardingContext.Provider>
  );
}

/**
 * Hook to access the onboarding context.
 * Must be used inside an OnboardingProvider — throws if called outside the onboarding stack.
 */
export function useOnboarding() {
  const context = useContext(OnboardingContext);
  if (context === undefined) {
    throw new Error('useOnboarding must be used within an OnboardingProvider');
  }
  return context;
}
