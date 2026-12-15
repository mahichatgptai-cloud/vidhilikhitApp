/**
 * OnboardingSlide2 Component
 * "Ancient Wisdom for Modern Life"
 * Compact top text layout to prevent overlap with the manuscript illustration
 */

import React from 'react';
import { images } from '../../assets/images';
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  TouchableOpacity,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { fontFamily } from '../../theme/typography';
import colors from '../../theme/colors';
import OrnamentalDivider from '../../components/common/OrnamentalDivider';
import { vw, vh, rem } from '../../theme/responsive';
import { useTranslation } from '../../i18n';

export const OnboardingSlide2 = ({ onNext, onDotPress }) => {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      <ImageBackground
        source={images.onboarding2Bg}
        style={styles.backgroundImage}
        resizeMode="cover"
       imageStyle={{ opacity: 0.45 }}>
        {/* Top Text Section */}
        <View
          style={[
            styles.topContent,
            { paddingTop: Math.max(insets.top, vh(10)) + vh(1) },
          ]}
        >
          {/* Main Title - responsive font size */}
          <Text style={styles.title}>
            {t('onboarding.slide2Title')}
          </Text>

          {/* Ornamental Divider */}
          <OrnamentalDivider
            color={colors.border}
            width={vw(28)}
            diamondSize={rem(5.5)}
            style={styles.divider}
          />

          {/* Subtitle - responsive font size */}
          <Text style={styles.subtitle}>
            {t('onboarding.slide2Subtitle')}
          </Text>
        </View>

        {/* Bottom Navigation Controls */}
        <View
          style={[
            styles.bottomContent,
            { paddingBottom: Math.max(insets.bottom, vh(3)) + vh(1.2) },
          ]}
        >
          <View style={styles.footerRow}>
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

            {/* Circular Next Arrow Button */}
            <TouchableOpacity
              style={styles.nextButton}
              onPress={onNext}
              activeOpacity={0.75}
              accessibilityLabel="Next screen"
              accessibilityRole="button"
            >
              <Text style={styles.arrowIcon}>→</Text>
            </TouchableOpacity>
          </View>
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
  topContent: {
    paddingHorizontal: vw(6),
    alignItems: 'center',
  },
  title: {
    fontFamily: fontFamily.title,
    fontSize: rem(24),
    fontWeight: '700',
    color: colors.primaryText,
    textAlign: 'center',
    lineHeight: rem(29),
    letterSpacing: 0.3,
  },
  divider: {
    marginVertical: vh(0.8),
  },
  subtitle: {
    fontFamily: fontFamily.subtitle,
    fontSize: rem(15),
    fontWeight: '600',
    color: colors.secondaryText,
    textAlign: 'center',
    lineHeight: rem(20.5),
    paddingHorizontal: vw(4),
  },
  bottomContent: {
    paddingHorizontal: vw(6),
    alignItems: 'center',
  },
  footerRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    height: vh(6),
  },
  dotsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: vw(2.5),
  },
  dot: {
    width: rem(8),
    height: rem(8),
    borderRadius: rem(4),
  },
  dotActive: {
    backgroundColor: colors.primaryText,
  },
  dotInactive: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: colors.secondaryText,
  },
  nextButton: {
    position: 'absolute',
    right: 0,
    width: rem(48),
    height: rem(48),
    borderRadius: rem(24),
    backgroundColor: colors.primaryText,
    borderWidth: 1.5,
    borderColor: colors.antiqueGold,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.antiqueGold,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 6,
  },
  arrowIcon: {
    fontFamily: fontFamily.bold,
    color: colors.goldLight,
    fontSize: rem(21),
    fontWeight: '700',
    marginTop: -2,
  },
});

export default OnboardingSlide2;
