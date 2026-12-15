/**
 * NumerologyIntroScreen Component (Screen 2 of 10)
 * Sacred Numerology Introduction Screen matching the attached UI design:
 * - Header: Back arrow, Ornamental divider, Notification bell
 * - Title: "Numerology"
 * - Subtitle: "Discover the hidden meaning of your numbers"
 * - Center Visual: Golden mystical radial mandala wheel with numbers 1..9 and central '7'
 * - 4 Features in 2x2 grid:
 *   1. Your Core Numbers
 *   2. Life Path & Destiny
 *   3. Personal Year Cycles
 *   4. Compatibility
 * - Bottom CTA Button: "Get Started →"
 */

import React, { useEffect } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ImageBackground,
  ScrollView,
  StatusBar,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { images } from '../../assets/images';
import { fontFamily } from '../../theme/typography';
import colors from '../../theme/colors';
import { vw, vh, rem } from '../../theme/responsive';
import { ROUTES } from '../../navigation/navigationTypes';
import { useNumerologyStore } from '../../store/numerologyStore';
import { useProfileStore } from '../../store/profileStore';
import { useTranslation } from '../../i18n';
import {
  OrnamentalHeaderDivider,
  NumerologyMandalaWheel,
} from '../../components/numerology/NumerologyVisuals';
import {
  IconArrowLeft,
  IconBell,
  IconChakra,
  IconLotus,
  IconSunSurya,
  IconHeart,
} from '../../components/common/VedicIcons';
import VedicBottomNavBar from '../../components/common/VedicBottomNavBar';

export const NumerologyIntroScreen = ({ navigation }) => {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const fetchProfile = useNumerologyStore((state) => state.fetchProfile);
  const profileId = useProfileStore((state) => state.activeProfileId);

  useEffect(() => {
    fetchProfile(profileId);
  }, [fetchProfile, profileId]);

  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate(ROUTES.HOME);
    }
  };

  const handleGetStarted = () => {
    navigation.navigate(ROUTES.NUMEROLOGY_CALCULATE);
  };

  return (
    <View style={styles.container}>
      <StatusBar translucent backgroundColor="transparent" barStyle="dark-content" />
      <ImageBackground
        source={images.kundaliBg}
        style={styles.backgroundImage}
        resizeMode="cover"
       imageStyle={{ opacity: 0.45 }}>
        <View style={styles.parchmentScrim} pointerEvents="none" />

        <View
          style={[
            styles.safeAreaContainer,
            {
              paddingTop: Math.max(insets.top, vh(1.8)),
              paddingBottom: vh(7.5) + Math.max(insets.bottom, vh(1.2)),
            },
          ]}
        >
          {/* Top Header Bar */}
          <View style={styles.headerBar}>
            <TouchableOpacity
              style={styles.headerIconButton}
              activeOpacity={0.75}
              onPress={handleBack}
              accessibilityRole="button"
              accessibilityLabel="Back to home"
            >
              <IconArrowLeft size={rem(20)} color={colors.primaryText} />
            </TouchableOpacity>

            <View style={styles.headerCenterOrnament}>
              <OrnamentalHeaderDivider color={colors.antiqueGold} />
            </View>

            <TouchableOpacity
              style={styles.headerIconButton}
              activeOpacity={0.75}
              onPress={() => navigation.navigate(ROUTES.NOTIFICATIONS)}
              accessibilityRole="button"
              accessibilityLabel="Notifications"
            >
              <IconBell size={rem(19)} color={colors.primaryText} hasBadge={true} />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Title & Subtitle */}
            <View style={styles.titleSection}>
              <Text style={styles.mainTitle}>{t('numerology.title')}</Text>
              <Text style={styles.subtitle}>
                {t('numerology.introSubtitle')}
              </Text>
            </View>

            {/* Sacred Mandala Wheel Visual */}
            <View style={styles.mandalaWrapper}>
              <NumerologyMandalaWheel size={vw(58)} activeNumber={7} />
            </View>

            {/* 4 Feature Cards (2x2 Grid) */}
            <View style={styles.featureGrid}>
              {/* Feature 1: Your Core Numbers */}
              <TouchableOpacity
                style={styles.featureCard}
                activeOpacity={0.8}
                onPress={() => navigation.navigate(ROUTES.NUMEROLOGY_CORE_NUMBERS)}
              >
                <View style={styles.featureIconBox}>
                  <IconChakra size={rem(20)} color={colors.antiqueGold} />
                </View>
                <Text style={styles.featureText}>{t('numerology.coreNumbers')}</Text>
              </TouchableOpacity>

              {/* Feature 2: Life Path & Destiny */}
              <TouchableOpacity
                style={styles.featureCard}
                activeOpacity={0.8}
                onPress={() => navigation.navigate(ROUTES.NUMEROLOGY_DESTINY_DETAIL)}
              >
                <View style={styles.featureIconBox}>
                  <IconLotus size={rem(20)} color={colors.antiqueGold} />
                </View>
                <Text style={styles.featureText}>{t('numerology.lifePathDestiny')}</Text>
              </TouchableOpacity>

              {/* Feature 3: Personal Year Cycles */}
              <TouchableOpacity
                style={styles.featureCard}
                activeOpacity={0.8}
                onPress={() => navigation.navigate(ROUTES.NUMEROLOGY_PERSONAL_CYCLES)}
              >
                <View style={styles.featureIconBox}>
                  <IconSunSurya size={rem(20)} color={colors.antiqueGold} />
                </View>
                <Text style={styles.featureText}>{t('numerology.personalYearCycles')}</Text>
              </TouchableOpacity>

              {/* Feature 4: Compatibility */}
              <TouchableOpacity
                style={styles.featureCard}
                activeOpacity={0.8}
                onPress={() => navigation.navigate(ROUTES.NUMEROLOGY_COMPATIBILITY)}
              >
                <View style={styles.featureIconBox}>
                  <IconHeart size={rem(20)} color={colors.antiqueGold} filled={false} />
                </View>
                <Text style={styles.featureText}>{t('numerology.compatibility')}</Text>
              </TouchableOpacity>
            </View>
          </ScrollView>

          {/* Fixed Bottom Get Started Button */}
          <View style={styles.bottomButtonContainer}>
            <TouchableOpacity
              style={styles.getStartedButton}
              activeOpacity={0.88}
              onPress={handleGetStarted}
            >
              <Text style={styles.getStartedText}>{t('numerology.getStarted')}</Text>
            </TouchableOpacity>
          </View>
        </View>

        <VedicBottomNavBar navigation={navigation} activeTab="Numerology" />
      </ImageBackground>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.parchment,
  },
  backgroundImage: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  parchmentScrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 249, 235, 0.94)',
  },
  safeAreaContainer: {
    flex: 1,
    paddingHorizontal: vw(5),
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: vh(0.8),
  },
  headerIconButton: {
    width: rem(38),
    height: rem(38),
    borderRadius: rem(19),
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: 'rgba(200, 157, 88, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerCenterOrnament: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: vh(2),
    alignItems: 'center',
  },
  titleSection: {
    alignItems: 'center',
    marginTop: vh(1.2),
    marginBottom: vh(1.0),
  },
  mainTitle: {
    fontFamily: fontFamily.title,
    fontSize: rem(30),
    color: colors.primaryText,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  subtitle: {
    fontFamily: fontFamily.body,
    fontSize: rem(16),
    fontWeight: '600',
    color: colors.secondaryText,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: rem(23),
  },
  mandalaWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: vh(1.5),
  },
  featureGrid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    width: '100%',
    marginTop: vh(1.5),
    marginBottom: vh(1.5),
    rowGap: 12,
  },
  featureCard: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '48%',
    minHeight: vh(8.5),
    backgroundColor: colors.surface,
    borderWidth: 1.2,
    borderColor: colors.border,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 10,
    shadowColor: colors.goldDark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.14,
    shadowRadius: 4,
    elevation: 2,
  },
  featureIconBox: {
    width: rem(26),
    height: rem(26),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 8,
  },
  featureText: {
    fontFamily: fontFamily.body,
    fontSize: rem(14.5),
    fontWeight: '700',
    color: colors.primaryText,
    lineHeight: rem(19),
    flex: 1,
    flexShrink: 1,
  },
  bottomButtonContainer: {
    width: '100%',
    paddingTop: vh(1.2),
    paddingBottom: vh(0.8),
  },
  getStartedButton: {
    width: '100%',
    backgroundColor: colors.primaryTeal,
    paddingVertical: vh(1.8),
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 4,
  },
  getStartedText: {
    fontFamily: fontFamily.button,
    fontSize: rem(15),
    color: colors.white,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});

export default NumerologyIntroScreen;
