/**
 * Mobility aids onboarding step (step 2 of 4 for travelers).
 *
 * Collects whether the traveler uses mobility aids (yes/no/skip).
 * This is a simplified binary question — the actual aids are not enumerated here.
 *
 * The selected value is stored as a single-element array in OnboardingContext
 * as `mobilityAids` (e.g., ['yes'] or ['no']).
 * At submission, it is written to `vip_profile.mobility_aids` (jsonb array).
 *
 * Design note: mobilityAids is an array type in context because the data model
 * supports multiple aids, but this onboarding step only collects a yes/no answer.
 * The profile screen allows more detailed editing.
 *
 * Progress bar shows 50% completion (step 2/4).
 * Next button is always enabled (mobility is optional to answer).
 *
 * Navigation: Next → (onboarding)/assistance
 */
import { StyleSheet, TouchableOpacity } from 'react-native';
import { Text, View } from '@/components/Themed';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { useRouter } from 'expo-router';
import { useOnboarding } from '@/context/OnboardingContext';
import { useTranslation } from 'react-i18next';

export default function MobilityScreen() {
  const { t } = useTranslation();
  const colorScheme = useColorScheme();
  const tintColor = Colors[colorScheme ?? 'light'].tint;
  const router = useRouter();
  const { data, setMobilityAids } = useOnboarding();

  // Read back the first (and only) element since this is a single-select question
  const selected = data.mobilityAids[0] || '';

  const OPTIONS = [
    { key: 'yes', label: t('onboarding_mobility.options.yes'), icon: 'check' as const },
    { key: 'no', label: t('onboarding_mobility.options.no'), icon: 'close' as const },
    { key: 'skip', label: t('onboarding_mobility.options.skip'), icon: 'forward' as const },
  ];

  /**
   * Wraps the selection in an array to match the mobilityAids array type in context.
   * Only one item can be selected at a time on this step.
   */
  const selectOption = (key: string) => {
    setMobilityAids([key]);
  };

  return (
    <View style={styles.container}>
      {/* Progress bar — 50% for step 2 of 4 */}
      <View style={styles.progressContainer}>
        <View style={styles.progressTrack}>
          <View style={[styles.progressFill, { width: '50%', backgroundColor: tintColor }]} />
        </View>
        <Text style={styles.progressText}>{t('onboarding_mobility.progress')}</Text>
      </View>

      {/* Question */}
      <Text style={styles.question}>{t('onboarding_mobility.question')}</Text>
      {t('onboarding_mobility.hint') ? <Text style={styles.hint}>{t('onboarding_mobility.hint')}</Text> : null}

      {/* Single-select radio options — accessibilityRole="radio" signals mutual exclusivity */}
      <View style={styles.options}>
        {OPTIONS.map((option) => {
          const isSelected = selected === option.key;
          return (
            <TouchableOpacity
              key={option.key}
              style={[
                styles.optionCard,
                isSelected && { borderColor: tintColor, backgroundColor: `${tintColor}10` },
              ]}
              onPress={() => selectOption(option.key)}
              accessibilityRole="radio"
              accessibilityLabel={option.label}
              accessibilityState={{ selected: isSelected }}
            >
              <FontAwesome
                name={option.icon}
                size={24}
                color={isSelected ? tintColor : '#999'}
              />
              <Text
                style={[
                  styles.optionLabel,
                  isSelected && { color: tintColor, fontWeight: '600' },
                ]}
              >
                {option.label}
              </Text>
              {isSelected && (
                <FontAwesome
                  name="check-circle"
                  size={22}
                  color={tintColor}
                  style={styles.checkIcon}
                />
              )}
            </TouchableOpacity>
          );
        })}
      </View>

      {/* Next button — always enabled, mobility info is optional */}
      <TouchableOpacity
        style={[styles.button, { backgroundColor: tintColor }]}
        onPress={() => router.push('/(onboarding)/assistance')}
        accessibilityRole="button"
        accessibilityLabel={t('onboarding_mobility.nextButton')}
      >
        <Text style={styles.buttonText}>{t('onboarding_mobility.nextButton')}</Text>
        <FontAwesome name="arrow-right" size={18} color="#fff" />
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    padding: 24,
    paddingTop: 60,
  },
  progressContainer: {
    marginBottom: 32,
  },
  progressTrack: {
    height: 6,
    borderRadius: 3,
    backgroundColor: 'rgba(128, 128, 128, 0.2)',
    marginBottom: 8,
  },
  progressFill: {
    height: '100%',
    borderRadius: 3,
  },
  progressText: {
    fontSize: 14,
    opacity: 0.5,
  },
  question: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  hint: {
    fontSize: 15,
    opacity: 0.5,
    marginBottom: 24,
  },
  options: {
    flex: 1,
    gap: 12,
  },
  optionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1.5,
    borderColor: 'rgba(128, 128, 128, 0.3)',
    borderRadius: 12,
    padding: 18,
    gap: 16,
  },
  optionLabel: {
    fontSize: 17,
    fontWeight: '500',
    flex: 1,
  },
  checkIcon: {
    marginLeft: 'auto',
  },
  button: {
    height: 52,
    borderRadius: 26,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 10,
  },
  buttonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '600',
  },
});
