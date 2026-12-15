/**
 * MatchmakingIntroScreen Component
 * First Matchmaking Screen matching the exact design:
 * - Top Header: Circular antique back button & "Matchmaking" serif title
 * - Hero Illustration: Vedic couple gazing under golden moon framed by marigold florals
 * - Hero Card: "Find Your Cosmic Connection" with subtitle & "Find a Match →" teal button
 * - "How It Works" Section with 3-step vertical timeline:
 *   1. Enter birth details
 *   2. Get compatibility analysis
 *   3. Understand insights
 * - Fixed Bottom Navigation: Active "Match" tab with circular dark badge & white heart
 */

import React, { useCallback } from 'react';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  ImageBackground,
  ScrollView,
  StatusBar,
} from 'react-native';
import { useFocusEffect } from '@react-navigation/native';
import { images } from '../../assets/images';
import { fontFamily } from '../../theme/typography';
import colors from '../../theme/colors';
import { vw, vh, rem } from '../../theme/responsive';
import { ROUTES } from '../../navigation/navigationTypes';
import { useAuthStore } from '../../store/authStore';
import { useProfileStore } from '../../store/profileStore';
import { useKundaliStore } from '../../store/kundaliStore';
import { formatLocationForDisplay } from '../../utils/birthDetailsHelper';
import { useTranslation } from '../../i18n';
import {
  IconHomeFilled,
  IconChakra,
  IconHeart,
  IconNumerologyTab,
  IconMenuTab,
} from '../../components/common/VedicIcons';

export const MatchmakingIntroScreen = ({ navigation, route }) => {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const user = useAuthStore((state) => state.user);
  const activeProfile = useProfileStore((state) => state.activeProfile);
  const overviewProfile = useKundaliStore((state) => state.overview?.profile);

  useFocusEffect(
    useCallback(() => {
      if (!useProfileStore.getState().activeProfile) {
        useProfileStore.getState().fetchProfiles().catch(() => {});
      }
    }, [])
  );

  // User details to pass to partner details step
  const rawName =
    route?.params?.userDetails?.name ||
    activeProfile?.name ||
    activeProfile?.fullName ||
    overviewProfile?.fullName ||
    overviewProfile?.name ||
    user?.fullName ||
    user?.name ||
    '';

  const userDetails = {
    name: rawName,
    dob:
      route?.params?.userDetails?.dob ||
      activeProfile?.dobFormatted ||
      activeProfile?.dob ||
      overviewProfile?.birthDate ||
      overviewProfile?.dobFormatted ||
      user?.birthDetails?.dobFormatted ||
      user?.birthDetails?.dob ||
      user?.dob ||
      '',
    tob:
      route?.params?.userDetails?.tob ||
      activeProfile?.tobFormatted ||
      activeProfile?.tob ||
      overviewProfile?.birthTime ||
      overviewProfile?.tobFormatted ||
      user?.birthDetails?.tobFormatted ||
      user?.birthDetails?.tobTime ||
      user?.birthDetails?.tob ||
      user?.tob ||
      '',
    pob: formatLocationForDisplay(
      route?.params?.userDetails?.pob ||
      activeProfile?.pob ||
      overviewProfile?.birthPlace ||
      overviewProfile?.pob ||
      user?.birthDetails?.pob ||
      user?.birthDetails?.place ||
      user?.pob ||
      ''
    ),
  };

  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate(ROUTES.HOME);
    }
  };

  const handleFindMatch = () => {
    navigation.navigate(ROUTES.PARTNER_DETAILS, { userDetails });
  };

  return (
    <View style={styles.container}>
      <StatusBar translucent backgroundColor="transparent" barStyle="dark-content" />

      <ImageBackground
        source={images.matchmakingBg || images.homeBg}
        style={styles.backgroundImage}
        resizeMode="cover"
       imageStyle={{ opacity: 0.45 }}>
        {/* Soft Ambient Parchment Scrim */}
        <View style={styles.parchmentScrim} pointerEvents="none" />

        <View
          style={[
            styles.mainContent,
            {
              paddingTop: Math.max(insets.top, vh(1.8)),
              paddingBottom: vh(7.4) + Math.max(insets.bottom, vh(1.2)),
            },
          ]}
        >
          {/* Top Header Bar: Circular Back Button & Title */}
          <View style={styles.headerBar}>
            <TouchableOpacity
              style={styles.backButtonCircle}
              onPress={handleBack}
              activeOpacity={0.75}
              hitSlop={{ top: 14, bottom: 14, left: 14, right: 14 }}
              accessibilityRole="button"
              accessibilityLabel={t('common.back')}
            >
              <Text style={styles.backButtonText}>←</Text>
            </TouchableOpacity>

            <Text style={styles.headerTitle}>{t('matchmaking.title')}</Text>

            {/* Top Right Corner Floral Flourish Accent */}
            <View style={styles.cornerFlourishBox}>
              <Text style={styles.flourishText}>❧</Text>
            </View>
          </View>

          {/* Scrollable Content */}
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Hero Couple Illustration (if not part of fixed bg or to ensure crisp rendering) */}
            <View style={styles.heroCoupleCard}>
              <Image
                source={images.matchmakingHeroCouple || images.matchmakingBg}
                style={styles.heroCoupleImage}
                resizeMode="cover"
              />
            </View>

            {/* Hero Scroll Card: "Find Your Cosmic Connection" */}
            <View style={styles.cosmicCard}>
              {/* Corner decorative scroll ornaments */}
              <View style={[styles.cardCornerOrnament, styles.cornerTopLeft]}>
                <Text style={styles.cornerOrnamentText}>𑁍</Text>
              </View>
              <View style={[styles.cardCornerOrnament, styles.cornerTopRight]}>
                <Text style={styles.cornerOrnamentText}>𑁍</Text>
              </View>
              <View style={[styles.cardCornerOrnament, styles.cornerBottomLeft]}>
                <Text style={styles.cornerOrnamentText}>𑁍</Text>
              </View>
              <View style={[styles.cardCornerOrnament, styles.cornerBottomRight]}>
                <Text style={styles.cornerOrnamentText}>𑁍</Text>
              </View>

              <Text style={styles.cosmicTitle}>{t('matchmaking.findCosmicTitle')}</Text>
              <Text style={styles.cosmicSubtitle}>
                {t('matchmaking.findCosmicSub')}
              </Text>

              {/* "Find a Match →" CTA Button */}
              <TouchableOpacity
                style={styles.findMatchButton}
                activeOpacity={0.85}
                onPress={handleFindMatch}
                accessibilityRole="button"
                accessibilityLabel={t('matchmaking.findAMatch')}
              >
                <Text style={styles.findMatchText}>{t('matchmaking.findAMatch')}</Text>
                <Text style={styles.findMatchArrow}>→</Text>
              </TouchableOpacity>
            </View>

            {/* "How It Works" Section */}
            <View style={styles.howItWorksSection}>
              <Text style={styles.howItWorksHeading}>{t('matchmaking.howItWorks')}</Text>

              {/* 3-Step Timeline with continuous vertical connecting line */}
              <View style={styles.timelineContainer}>
                {/* Continuous vertical timeline connector line */}
                <View style={styles.timelineLine} />

                {/* Step 1 */}
                <View style={styles.timelineItem}>
                  <View style={styles.stepBadge}>
                    <Text style={styles.stepBadgeText}>1</Text>
                  </View>
                  <View style={styles.stepTextBox}>
                    <Text style={styles.stepTitle}>{t('matchmaking.step1Title')}</Text>
                    <Text style={styles.stepSubtitle}>
                      {t('matchmaking.step1Sub')}
                    </Text>
                  </View>
                </View>

                {/* Step 2 */}
                <View style={styles.timelineItem}>
                  <View style={styles.stepBadge}>
                    <Text style={styles.stepBadgeText}>2</Text>
                  </View>
                  <View style={styles.stepTextBox}>
                    <Text style={styles.stepTitle}>{t('matchmaking.step2Title')}</Text>
                    <Text style={styles.stepSubtitle}>
                      {t('matchmaking.step2Sub')}
                    </Text>
                  </View>
                </View>

                {/* Step 3 */}
                <View style={styles.timelineItem}>
                  <View style={styles.stepBadge}>
                    <Text style={styles.stepBadgeText}>3</Text>
                  </View>
                  <View style={styles.stepTextBox}>
                    <Text style={styles.stepTitle}>{t('matchmaking.step3Title')}</Text>
                    <Text style={styles.stepSubtitle}>
                      {t('matchmaking.step3Sub')}
                    </Text>
                  </View>
                </View>
              </View>
            </View>
          </ScrollView>
        </View>

        {/* Fixed Vedic Bottom Navigation Bar with Match tab Active */}
        <View
          style={[
            styles.bottomNavBar,
            { paddingBottom: Math.max(insets.bottom, rem(8)) + 4 },
          ]}
        >
          {/* Tab 1: Home */}
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => navigation.navigate(ROUTES.HOME)}
            activeOpacity={0.7}
          >
            <IconHomeFilled size={rem(21)} color={colors.secondaryText} />
            <Text style={styles.navTabLabel}>{t('nav.home')}</Text>
          </TouchableOpacity>

          {/* Tab 2: Kundali */}
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => navigation.navigate(ROUTES.MY_KUNDALI)}
            activeOpacity={0.7}
          >
            <IconChakra size={rem(21)} color={colors.secondaryText} />
            <Text style={styles.navTabLabel}>{t('nav.kundali')}</Text>
          </TouchableOpacity>

          {/* Tab 3: Match (ACTIVE) */}
          <TouchableOpacity
            style={styles.navTab}
            activeOpacity={0.9}
          >
            <IconHeart size={rem(21)} color={colors.primaryTeal} filled={true} />
            <Text style={[styles.navTabLabel, styles.navTabLabelActive]}>
              {t('nav.match')}
            </Text>
          </TouchableOpacity>

          {/* Tab 4: Numerology */}
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => navigation.navigate(ROUTES.NUMEROLOGY_INTRO)}
            activeOpacity={0.7}
          >
            <IconNumerologyTab size={rem(21)} color={colors.secondaryText} />
            <Text style={styles.navTabLabel} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.72}>
              {t('nav.numerology')}
            </Text>
          </TouchableOpacity>

          {/* Tab 5: More */}
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => navigation.navigate(ROUTES.MORE)}
            activeOpacity={0.7}
          >
            <IconMenuTab size={rem(19)} color={colors.secondaryText} />
            <Text style={styles.navTabLabel}>{t('nav.more')}</Text>
          </TouchableOpacity>
        </View>
      </ImageBackground>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  backgroundImage: {
    width: '100%',
    height: '100%',
  },
  parchmentScrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 248, 235, 0.04)',
  },
  mainContent: {
    flex: 1,
    paddingHorizontal: vw(4.5),
  },

  // ==================== HEADER BAR ====================
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: vh(0.4),
    paddingHorizontal: vw(0.5),
  },
  backButtonCircle: {
    width: rem(42),
    height: rem(42),
    borderRadius: rem(21),
    backgroundColor: 'rgba(248, 238, 222, 0.92)',
    borderWidth: 1.2,
    borderColor: 'rgba(212, 168, 83, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 1.5 },
    shadowOpacity: 0.12,
    shadowRadius: 3,
    elevation: 2,
  },
  backButtonText: {
    fontFamily: fontFamily.bold,
    fontSize: rem(22),
    fontWeight: '700',
    color: colors.primaryText,
    marginTop: -2,
  },
  headerTitle: {
    fontFamily: fontFamily.title,
    fontSize: rem(26),
    fontWeight: '700',
    color: colors.primaryText,
    letterSpacing: 0.2,
    textAlign: 'center',
    flex: 1,
    marginLeft: -vw(2),
  },
  cornerFlourishBox: {
    width: rem(36),
    alignItems: 'flex-end',
    justifyContent: 'center',
    opacity: 0.65,
  },
  flourishText: {
    fontSize: rem(22),
    color: colors.goldDark,
  },

  // ==================== SCROLL CONTENT ====================
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: rem(95),
  },

  // ==================== HERO COUPLE ARTWORK ====================
  heroCoupleCard: {
    width: '100%',
    height: rem(152),
    borderRadius: rem(18),
    overflow: 'hidden',
    marginTop: vh(0.4),
    marginBottom: vh(1.2),
    borderWidth: 1.2,
    borderColor: 'rgba(212, 168, 83, 0.45)',
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.14,
    shadowRadius: 4,
    elevation: 3,
  },
  heroCoupleImage: {
    width: '100%',
    height: '100%',
  },

  // ==================== COSMIC CONNECTION CARD ====================
  cosmicCard: {
    position: 'relative',
    backgroundColor: colors.lightParchment,
    borderRadius: rem(16),
    borderWidth: 1.2,
    borderColor: colors.antiqueGold,
    paddingHorizontal: vw(4.5),
    paddingTop: vh(2),
    paddingBottom: vh(2.2),
    marginBottom: vh(1.8),
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    alignItems: 'center',
  },
  cardCornerOrnament: {
    position: 'absolute',
    opacity: 0.35,
  },
  cornerTopLeft: {
    top: 5,
    left: 7,
  },
  cornerTopRight: {
    top: 5,
    right: 7,
  },
  cornerBottomLeft: {
    bottom: 5,
    left: 7,
  },
  cornerBottomRight: {
    bottom: 5,
    right: 7,
  },
  cornerOrnamentText: {
    fontSize: rem(11),
    color: colors.goldDark,
  },
  cosmicTitle: {
    fontFamily: fontFamily.title,
    fontSize: rem(19),
    fontWeight: '700',
    color: colors.primaryText,
    letterSpacing: 0.2,
    textAlign: 'center',
    marginBottom: 6,
  },
  cosmicSubtitle: {
    fontFamily: fontFamily.subtitle,
    fontSize: rem(14.5),
    fontWeight: '600',
    color: colors.secondaryText,
    lineHeight: rem(20.5),
    textAlign: 'center',
    marginBottom: vh(1.8),
  },

  // "Find a Match →" Button
  findMatchButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: colors.darkTeal,
    borderRadius: rem(24),
    borderWidth: 1.2,
    borderColor: colors.antiqueGold,
    paddingVertical: vh(1.2),
    paddingHorizontal: vw(8),
    minWidth: rem(180),
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 3,
    elevation: 4,
  },
  findMatchText: {
    fontFamily: fontFamily.title,
    fontSize: rem(14.5),
    fontWeight: '700',
    color: colors.goldLight,
    letterSpacing: 0.2,
    marginRight: 6,
  },
  findMatchArrow: {
    fontSize: rem(16),
    fontWeight: '700',
    color: colors.goldLight,
  },

  // ==================== HOW IT WORKS ====================
  howItWorksSection: {
    marginTop: vh(0.4),
    paddingHorizontal: vw(1),
  },
  howItWorksHeading: {
    fontFamily: fontFamily.title,
    fontSize: rem(18),
    fontWeight: '700',
    color: colors.primaryText,
    letterSpacing: 0.2,
    marginBottom: vh(1.4),
  },
  timelineContainer: {
    position: 'relative',
    paddingLeft: vw(2),
  },
  timelineLine: {
    position: 'absolute',
    left: rem(13.5),
    top: rem(14),
    bottom: rem(20),
    width: 1.6,
    backgroundColor: colors.antiqueGold,
    opacity: 0.65,
  },
  timelineItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: vh(1.8),
  },
  stepBadge: {
    width: rem(28),
    height: rem(28),
    borderRadius: rem(14),
    backgroundColor: colors.darkTeal,
    borderWidth: 1.4,
    borderColor: colors.antiqueGold,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: vw(3.5),
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.2,
    shadowRadius: 2,
    elevation: 2,
  },
  stepBadgeText: {
    fontFamily: fontFamily.title,
    fontSize: rem(13),
    fontWeight: '700',
    color: colors.goldLight,
    marginTop: -1,
  },
  stepTextBox: {
    flex: 1,
    justifyContent: 'center',
    paddingTop: 2,
  },
  stepTitle: {
    fontFamily: fontFamily.title,
    fontSize: rem(16),
    fontWeight: '700',
    color: colors.primaryText,
    letterSpacing: 0.15,
    marginBottom: 3,
  },
  stepSubtitle: {
    fontFamily: fontFamily.subtitle,
    fontSize: rem(13.8),
    fontWeight: '600',
    color: colors.secondaryText,
    lineHeight: rem(19),
  },

    // ==================== BOTTOM NAVIGATION BAR ====================
  bottomNavBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    width: '100%',
    backgroundColor: colors.surface,
    borderTopWidth: 1.2,
    borderTopColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingTop: rem(8),
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 8,
  },
  navTab: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  navTabLabel: {
    fontFamily: fontFamily.bold,
    fontSize: rem(10.8),
    color: colors.secondaryText,
    marginTop: 2,
  },
  navTabLabelActive: {
    color: colors.primaryTeal,
    fontWeight: '700',
  },
});

export default MatchmakingIntroScreen;
