/**
 * Home screen — the main landing tab shown to all authenticated users after onboarding.
 *
 * The screen renders different content depending on user type:
 *
 * Traveler view:
 *   - "I Need Assistance" action card → navigates to /request-trip modal
 *   - Shows the trip request flow entry point with a prominent CTA
 *
 * Volunteer view:
 *   - "I Want to Help" action card → navigates to the volunteer-home tab
 *   - Encourages volunteers to go browse available pending trips
 *
 * Both views share:
 *   - App logo / branding header
 *   - Role-specific tagline
 *   - "How It Works" feature list (same as landing page)
 *   - Partner/initiative footer
 *
 * Accessibility: decorative icons use importantForAccessibility="no" to prevent
 * screen readers from announcing them as tappable elements.
 */
import { StyleSheet, ScrollView, TouchableOpacity } from 'react-native';
import { Text, View } from '@/components/Themed';
import FontAwesome from '@expo/vector-icons/FontAwesome';
import { useColorScheme } from '@/components/useColorScheme';
import Colors from '@/constants/Colors';
import { useAuth } from '@/context/AuthContext';
import { useTranslation } from 'react-i18next';
import { router } from 'expo-router';

export default function HomeScreen() {
  const { t } = useTranslation();
  const colorScheme = useColorScheme();
  const tintColor = Colors[colorScheme ?? 'light'].tint;
  const { user } = useAuth();

  const isTraveler = user?.userType === 'traveler';

  return (
    <ScrollView
      style={styles.scrollView}
      contentContainerStyle={styles.scrollContent}
    >
      <View style={styles.container}>
        {/* Hero Section */}
        <View style={styles.heroSection}>
          <View style={styles.logoContainer} importantForAccessibility="no-hide-descendants">
            <FontAwesome
              name="train"
              size={60}
              color={tintColor}
              accessible={false}
              importantForAccessibility="no"
            />
          </View>
          <Text style={styles.appName}>{t('landing.appName')}</Text>
          {/* Role-specific tagline — traveler sees assistance-focused copy, volunteer sees volunteer copy */}
          <Text style={styles.tagline}>
            {isTraveler
              ? t('home.tagline_traveler')
              : t('home.tagline_volunteer')}
          </Text>
        </View>

        {/* Role-specific Action Card — single CTA directing to the primary action */}
        <View style={styles.actionCardsContainer}>
          {isTraveler ? (
            // Traveler: request a trip
            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => router.push('/request-trip')}
              accessibilityRole="button"
              accessibilityLabel={t('home.needAssistance.description')}
              accessibilityHint="Opens the trip request form"
            >
              <View style={[styles.iconCircle, { backgroundColor: `${tintColor}15` }]} importantForAccessibility="no-hide-descendants">
                <FontAwesome name="eye-slash" size={32} color={tintColor} accessible={false} importantForAccessibility="no" />
              </View>
              <Text style={styles.cardTitle}>{t('home.needAssistance.title')}</Text>
              <Text style={styles.cardDescription}>
                {t('home.needAssistance.description')}
              </Text>
              <View style={[styles.cardButton, { backgroundColor: tintColor }]}>
                <Text style={styles.cardButtonText}>{t('home.needAssistance.button')}</Text>
                <FontAwesome name="chevron-right" size={14} color="#fff" accessible={false} importantForAccessibility="no" />
              </View>
            </TouchableOpacity>
          ) : (
            // Volunteer: browse available trips
            <TouchableOpacity
              style={styles.actionCard}
              onPress={() => router.push('/(tabs)/volunteer-home')}
              accessibilityRole="button"
              accessibilityLabel={t('home.wantToHelp.description')}
              accessibilityHint="Opens available trips"
            >
              <View style={[styles.iconCircle, { backgroundColor: '#4CAF5015' }]} importantForAccessibility="no-hide-descendants">
                <FontAwesome name="heart" size={32} color="#4CAF50" accessible={false} importantForAccessibility="no" />
              </View>
              <Text style={styles.cardTitle}>{t('home.wantToHelp.title')}</Text>
              <Text style={styles.cardDescription}>
                {t('home.wantToHelp.description')}
              </Text>
              <View style={[styles.cardButton, { backgroundColor: '#4CAF50' }]}>
                <Text style={styles.cardButtonText}>{t('home.wantToHelp.button')}</Text>
                <FontAwesome name="chevron-right" size={14} color="#fff" accessible={false} importantForAccessibility="no" />
              </View>
            </TouchableOpacity>
          )}
        </View>

        {/* How It Works section — 4-step process explanation */}
        <View style={styles.featuresSection}>
          <Text style={styles.sectionTitle}>{t('landing.howItWorks.title')}</Text>

          <View
            style={styles.featureItem}
            accessible={true}
            accessibilityLabel={`${t('landing.howItWorks.planYourTrip.title')}. ${t('landing.howItWorks.planYourTrip.description')}`}
          >
            <View style={[styles.featureIcon, { backgroundColor: '#E3F2FD' }]} importantForAccessibility="no-hide-descendants">
              <FontAwesome name="calendar-plus-o" size={24} color={tintColor} accessible={false} importantForAccessibility="no" />
            </View>
            <View style={styles.featureText}>
              <Text style={styles.featureTitle}>{t('landing.howItWorks.planYourTrip.title')}</Text>
              <Text style={styles.featureDescription}>
                {t('landing.howItWorks.planYourTrip.description')}
              </Text>
            </View>
          </View>

          <View
            style={styles.featureItem}
            accessible={true}
            accessibilityLabel={`${t('landing.howItWorks.getMatched.title')}. ${t('landing.howItWorks.getMatched.description')}`}
          >
            <View style={[styles.featureIcon, { backgroundColor: '#E8F5E9' }]} importantForAccessibility="no-hide-descendants">
              <FontAwesome name="handshake-o" size={24} color="#4CAF50" accessible={false} importantForAccessibility="no" />
            </View>
            <View style={styles.featureText}>
              <Text style={styles.featureTitle}>{t('landing.howItWorks.getMatched.title')}</Text>
              <Text style={styles.featureDescription}>
                {t('landing.howItWorks.getMatched.description')}
              </Text>
            </View>
          </View>

          <View
            style={styles.featureItem}
            accessible={true}
            accessibilityLabel={`${t('landing.howItWorks.connectAndConfirm.title')}. ${t('landing.howItWorks.connectAndConfirm.description')}`}
          >
            <View style={[styles.featureIcon, { backgroundColor: '#FFF3E0' }]} importantForAccessibility="no-hide-descendants">
              <FontAwesome name="comments" size={24} color="#FF9800" accessible={false} importantForAccessibility="no" />
            </View>
            <View style={styles.featureText}>
              <Text style={styles.featureTitle}>{t('landing.howItWorks.connectAndConfirm.title')}</Text>
              <Text style={styles.featureDescription}>
                {t('landing.howItWorks.connectAndConfirm.description')}
              </Text>
            </View>
          </View>

          <View
            style={styles.featureItem}
            accessible={true}
            accessibilityLabel={`${t('landing.howItWorks.travelTogether.title')}. ${t('landing.howItWorks.travelTogether.description')}`}
          >
            <View style={[styles.featureIcon, { backgroundColor: '#F3E5F5' }]} importantForAccessibility="no-hide-descendants">
              <FontAwesome name="train" size={24} color="#9C27B0" accessible={false} importantForAccessibility="no" />
            </View>
            <View style={styles.featureText}>
              <Text style={styles.featureTitle}>{t('landing.howItWorks.travelTogether.title')}</Text>
              <Text style={styles.featureDescription}>
                {t('landing.howItWorks.travelTogether.description')}
              </Text>
            </View>
          </View>
        </View>

        {/* Partner Section */}
        <View style={styles.partnerSection}>
          <Text style={styles.partnerText}>
            {t('landing.partner.initiative')}
          </Text>
          <Text style={styles.partnerSubtext}>
            {t('landing.partner.accessibleTravel')}
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
  container: {
    flex: 1,
    padding: 20,
  },
  heroSection: {
    alignItems: 'center',
    paddingVertical: 30,
  },
  logoContainer: {
    width: 100,
    height: 100,
    borderRadius: 50,
    backgroundColor: 'rgba(47, 149, 220, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 16,
  },
  appName: {
    fontSize: 36,
    fontWeight: 'bold',
    marginBottom: 8,
  },
  tagline: {
    fontSize: 18,
    fontStyle: 'italic',
    opacity: 0.8,
    marginBottom: 12,
  },
  actionCardsContainer: {
    gap: 16,
    marginTop: 20,
  },
  actionCard: {
    borderRadius: 20,
    padding: 24,
    alignItems: 'center',
    backgroundColor: 'rgba(128, 128, 128, 0.05)',
    borderWidth: 1,
    borderColor: 'rgba(128, 128, 128, 0.1)',
  },
  iconCircle: {
    width: 80,
    height: 80,
    borderRadius: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 20,
  },
  cardTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 10,
  },
  cardDescription: {
    fontSize: 16,
    textAlign: 'center',
    opacity: 0.6,
    marginBottom: 24,
    lineHeight: 22,
    paddingHorizontal: 10,
  },
  cardButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 14,
    paddingHorizontal: 40,
    borderRadius: 30,
    gap: 12,
    width: '100%',
    shadowColor: '#000',
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.2,
    shadowRadius: 8,
    elevation: 4,
  },
  cardButtonText: {
    color: '#fff',
    fontSize: 18,
    fontWeight: '700',
  },
  featuresSection: {
    marginTop: 40,
  },
  sectionTitle: {
    fontSize: 24,
    fontWeight: 'bold',
    marginBottom: 20,
    textAlign: 'center',
  },
  featureItem: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: 20,
    paddingHorizontal: 10,
  },
  featureIcon: {
    width: 50,
    height: 50,
    borderRadius: 25,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 16,
  },
  featureText: {
    flex: 1,
  },
  featureTitle: {
    fontSize: 16,
    fontWeight: '600',
    marginBottom: 4,
  },
  featureDescription: {
    fontSize: 14,
    opacity: 0.7,
    lineHeight: 20,
  },
  partnerSection: {
    marginTop: 30,
    paddingVertical: 20,
    alignItems: 'center',
    borderTopWidth: 1,
    borderTopColor: 'rgba(128, 128, 128, 0.2)',
  },
  partnerText: {
    fontSize: 16,
    fontWeight: '600',
  },
  partnerSubtext: {
    fontSize: 14,
    opacity: 0.6,
    marginTop: 4,
  },
});
