/**
 * OnboardingSlide1 Component
 * "Your Story is Written in the Stars"
 * Reduced font sizes and enhanced text readability with subtle scrim & text shadow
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
import { vw, vh, rem } from '../../theme/responsive';
import { useTranslation } from '../../i18n';

export const OnboardingSlide1 = ({ onNext, onDotPress }) => {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();

  return (
    <View style={styles.container}>
      <ImageBackground
        source={images.onboarding1Bg}
        style={styles.backgroundImage}
        resizeMode="cover"
       imageStyle={{ opacity: 0.45 }}>
        <View
          style={[
            styles.bottomContent,
            { paddingBottom: Math.max(insets.bottom, vh(3.5)) + vh(1.2) },
          ]}
        >
          {/* Text Card with subtle scrim for crystal clear readability */}
          <View style={styles.textContainer}>
            {/* Main Title - responsive bold crisp white with shadow */}
            <Text style={styles.title}>
              {t('onboarding.slide1Title')}
            </Text>

            {/* Subtitle - responsive readable warm cream with shadow */}
            <Text style={styles.subtitle}>
              {t('onboarding.slide1Subtitle')}
            </Text>
          </View>

          {/* Navigation Controls: Centered Dots + Bottom Right Next Button */}
          <View style={styles.footerRow}>
            {/* 3 Pagination Dots */}
            <View style={styles.dotsContainer}>
              <TouchableOpacity
                onPress={() => onDotPress?.(0)}
                activeOpacity={0.8}
                hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                style={[styles.dot, styles.dotActive]}
              />
              <TouchableOpacity
                onPress={() => onDotPress?.(1)}
                activeOpacity={0.8}
                hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
                style={[styles.dot, styles.dotInactive]}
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
    backgroundColor: colors.primaryText,
  },
  backgroundImage: {
    width: '100%',
    height: '100%',
    justifyContent: 'flex-end',
  },
  bottomContent: {
    paddingHorizontal: vw(6),
    alignItems: 'center',
    paddingTop: vh(2),
  },
  textContainer: {
    alignItems: 'center',
    marginBottom: vh(2.8),
    paddingHorizontal: vw(2),
  },
  title: {
    fontFamily: fontFamily.title,
    fontSize: rem(24),
    fontWeight: '700',
    color: colors.white,
    textAlign: 'center',
    lineHeight: rem(30),
    letterSpacing: 0.3,
    marginBottom: vh(1.2),
    textShadowColor: 'rgba(0, 0, 0, 0.85)',
    textShadowOffset: { width: 0, height: 1.5 },
    textShadowRadius: 5,
  },
  subtitle: {
    fontFamily: fontFamily.subtitle,
    fontSize: rem(15),
    fontWeight: '600',
    color: colors.lightParchment,
    textAlign: 'center',
    lineHeight: rem(21),
    paddingHorizontal: vw(2),
    textShadowColor: 'rgba(0, 0, 0, 0.85)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 4,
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
    backgroundColor: colors.white,
  },
  dotInactive: {
    backgroundColor: 'transparent',
    borderWidth: 1.5,
    borderColor: colors.border,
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

export default OnboardingSlide1;
