/**
 * AstrologyInsightsSlide Component
 * Screen 2 of New Onboarding: "Personalized Astrology Insights"
 */

import React from 'react';
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  TouchableOpacity,
  ScrollView,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { images } from '../../assets/images';
import { fontFamily } from '../../theme/typography';
import colors from '../../theme/colors';
import OrnamentalDivider from '../../components/common/OrnamentalDivider';
import {
  IconTrend,
  IconHeart,
  IconBriefcase,
  IconLotus,
} from '../../components/common/VedicIcons';
import { vw, vh, rem } from '../../theme/responsive';
import { useTranslation } from '../../i18n';

const INSIGHT_ITEMS = [
  {
    id: 'understand',
    titleKey: 'onboarding.understandTitle',
    descKey: 'onboarding.understandDesc',
    renderIcon: () => <IconTrend size={rem(22)} color={colors.goldLight} />,
  },
  {
    id: 'relationships',
    titleKey: 'onboarding.betterRelTitle',
    descKey: 'onboarding.betterRelDesc',
    renderIcon: () => <IconHeart size={rem(22)} color={colors.goldLight} />,
  },
  {
    id: 'career',
    titleKey: 'onboarding.careerTitle',
    descKey: 'onboarding.careerDesc',
    renderIcon: () => <IconBriefcase size={rem(22)} color={colors.goldLight} />,
  },
  {
    id: 'clarity',
    titleKey: 'onboarding.clarityTitle',
    descKey: 'onboarding.clarityDesc',
    renderIcon: () => <IconLotus size={rem(22)} color={colors.goldLight} />,
  },
];

export const AstrologyInsightsSlide = ({ onNext, onSkip, onDotPress }) => {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      <ImageBackground
        source={images.parchmentBg}
        style={styles.backgroundImage}
        resizeMode="cover"
       imageStyle={{ opacity: 0.45 }}>
        {/* Header Bar: Centered 3 Dots + Top-Right Skip Button */}
        <View style={[styles.headerBar, { paddingTop: Math.max(insets.top, vh(11)) + vh(1) }]}>
          <View style={styles.headerLeftSpacer} />

          {/* 3 Pagination Dots */}
          <View style={styles.dotsContainer}>
            <TouchableOpacity
              onPress={() => onDotPress?.(0)}
              activeOpacity={0.8}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              style={[styles.dot, styles.dotInactive]}
            />
            <TouchableOpacity
              onPress={() => onDotPress?.(1)}
              activeOpacity={0.8}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              style={[styles.dot, styles.dotActive]}
            />
            <TouchableOpacity
              onPress={() => onDotPress?.(2)}
              activeOpacity={0.8}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              style={[styles.dot, styles.dotInactive]}
            />
          </View>

          {/* Skip Button */}
          <TouchableOpacity
            style={styles.skipButton}
            onPress={onSkip}
            activeOpacity={0.7}
            hitSlop={{ top: 12, bottom: 12, left: 16, right: 16 }}
          >
            <Text style={styles.skipText}>{t('common.skip')}</Text>
          </TouchableOpacity>
        </View>

        {/* Top Text Section */}
        <View style={styles.topTextSection}>
          <Text style={styles.title}>
            {t('onboarding.insightsTitle')}
          </Text>

          <OrnamentalDivider
            color={colors.border}
            width={vw(28)}
            diamondSize={rem(5.5)}
            style={styles.divider}
          />
        </View>

        {/* Feature Cards List */}
        <ScrollView
          style={styles.featuresList}
          contentContainerStyle={styles.featuresContent}
          showsVerticalScrollIndicator={false}
          bounces={false}
        >
          {INSIGHT_ITEMS.map((item) => (
            <View key={item.id} style={styles.featureRow}>
              {/* Circular Gold-Bordered Icon Badge */}
              <View style={styles.iconBadge}>
                {item.renderIcon()}
              </View>

              {/* Text Block */}
              <View style={styles.featureTextContainer}>
                <Text style={styles.featureTitle}>{t(item.titleKey)}</Text>
                <Text style={styles.featureDescription}>{t(item.descKey)}</Text>
              </View>
            </View>
          ))}
        </ScrollView>

        {/* Bottom Section: Wide "Next →" Pill */}
        <View style={[styles.bottomSection, { paddingBottom: Math.max(insets.bottom, vh(2.5)) + vh(1.2) }]}>
          <TouchableOpacity
            style={styles.nextButton}
            onPress={onNext}
            activeOpacity={0.85}
            accessibilityLabel={t('common.next')}
            accessibilityRole="button"
          >
            <View style={styles.buttonContent}>
              <Text style={styles.buttonText}>{t('common.next')}</Text>
              <Text style={styles.buttonArrow}>→</Text>
            </View>
          </TouchableOpacity>
        </View>
      </ImageBackground>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    width: vw(100),
    height: vh(100),
    backgroundColor: colors.parchment,
  },
  backgroundImage: {
    width: '100%',
    height: '100%',
    justifyContent: 'space-between',
  },
  headerBar: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: vw(6),
    height: vh(5.8),
  },
  headerLeftSpacer: {
    width: rem(48),
  },
  dotsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: vw(2),
    marginBottom: vh(7),
  },
  dot: {
    width: rem(7.5),
    height: rem(7.5),
    borderRadius: rem(3.75),
  },
  dotActive: {
    backgroundColor: colors.primaryText,
  },
  dotInactive: {
    backgroundColor: 'transparent',
    borderWidth: 1.4,
    borderColor: colors.secondaryText,
  },
  skipButton: {
    width: rem(48),
    alignItems: 'flex-end',
    justifyContent: 'center',
  },
  skipText: {
    fontFamily: fontFamily.bold,
    fontSize: rem(14),
    fontWeight: '600',
    color: colors.secondaryText,
  },
  topTextSection: {
    alignItems: 'center',
    paddingHorizontal: vw(6),
    marginTop: vh(0.5),
  },
  title: {
    fontFamily: fontFamily.title,
    fontSize: rem(26),
    fontWeight: '700',
    color: colors.primaryText,
    textAlign: 'center',
    lineHeight: rem(33),
    letterSpacing: 0.3,
  },
  divider: {
    marginVertical: vh(1),
  },
  featuresList: {
    flex: 1,
    paddingHorizontal: vw(6),
  },
  featuresContent: {
    paddingVertical: vh(1),
    gap: vh(1.8),
  },
  featureRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: vh(0.5),
  },
  iconBadge: {
    width: rem(48),
    height: rem(48),
    borderRadius: rem(24),
    backgroundColor: colors.darkTeal,
    borderWidth: 1.5,
    borderColor: colors.antiqueGold,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: vw(4),
    shadowColor: colors.antiqueGold,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
  },
  featureTextContainer: {
    flex: 1,
  },
  featureTitle: {
    fontFamily: fontFamily.title,
    fontSize: rem(16.5),
    fontWeight: '700',
    color: colors.primaryText,
    marginBottom: 3,
    letterSpacing: 0.2,
  },
  featureDescription: {
    fontFamily: fontFamily.regular,
    fontSize: rem(13.5),
    fontWeight: '600',
    color: colors.secondaryText,
    lineHeight: rem(19),
  },
  bottomSection: {
    width: '100%',
    paddingHorizontal: vw(6),
  },
  nextButton: {
    width: '100%',
    height: vh(6.2),
    minHeight: rem(48),
    borderRadius: rem(26),
    backgroundColor: colors.darkTeal,
    borderWidth: 1.5,
    borderColor: colors.antiqueGold,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.antiqueGold,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.28,
    shadowRadius: 8,
    elevation: 6,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: vw(2),
  },
  buttonText: {
    fontFamily: fontFamily.bold,
    color: colors.lightParchment,
    fontSize: rem(16.5),
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  buttonArrow: {
    fontFamily: fontFamily.bold,
    color: colors.lightParchment,
    fontSize: rem(18),
    fontWeight: '700',
    marginTop: -1,
  },
});

export default AstrologyInsightsSlide;
