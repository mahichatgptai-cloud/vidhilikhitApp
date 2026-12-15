/**
 * BirthTimeAccuracyScreen Component
 * Step 2: "Birth Time Accuracy"
 * Uses background image screen_two.png with ancient Vedic manuscript, astrolabe globe, oil lamp, and sunrise.
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ImageBackground,
  ScrollView,
  StatusBar,
  Dimensions,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { images } from '../../assets/images';
import { fontFamily } from '../../theme/typography';
import colors from '../../theme/colors';
import { ROUTES } from '../../navigation/navigationTypes';
import { useAuthStore } from '../../store/authStore';
import userApi from '../../api/managers/userApi';
import { vw, vh, rem } from '../../theme/responsive';
import { useTranslation } from '../../i18n';
import {
  IconArrowLeft,
  IconArrowRight,
  IconTarget,
  IconClock,
  IconQuestionCircle,
  IconInfo,
} from '../../components/common/VedicIcons';

const ACCURACY_OPTIONS = [
  {
    id: 'exact',
    titleKey: 'onboarding.exactTimeTitle',
    descKey: 'onboarding.exactTimeDesc',
    icon: (color) => <IconTarget size={28} color={color} />,
  },
  {
    id: 'approximate',
    titleKey: 'onboarding.approxTimeTitle',
    descKey: 'onboarding.approxTimeDesc',
    icon: (color) => <IconClock size={28} color={color} />,
  },
  {
    id: 'unknown',
    titleKey: 'onboarding.unknownTimeTitle',
    descKey: 'onboarding.unknownTimeDesc',
    icon: (color) => <IconQuestionCircle size={28} color={color} />,
  },
];

export const BirthTimeAccuracyScreen = ({ navigation, route }) => {
  const insets = useSafeAreaInsets();
  const user = useAuthStore((state) => state.user);
  const updateUser = useAuthStore((state) => state.updateUser);
  const { t } = useTranslation();

  const initialChoice =
    route?.params?.tobChoice ||
    user?.tobChoice ||
    user?.birthDetails?.tobChoice ||
    'exact';

  const [selectedChoice, setSelectedChoice] = useState(initialChoice);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleNext = async () => {
    setIsSubmitting(true);
    try {
      await updateUser({
        tobChoice: selectedChoice,
      });

      // Partial details stored in state; full profile saved at final review step

      // Navigate to Step 3: Birth Details (DOB, TOB, POB)
      navigation.navigate(ROUTES.BIRTH_DETAILS, {
        ...route?.params,
        tobChoice: selectedChoice,
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar translucent backgroundColor="transparent" barStyle="dark-content" />
      <ImageBackground
        source={images.screenTwo}
        style={styles.backgroundImage}
        resizeMode="cover"
        imageStyle={{ opacity: 0.45 }}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingTop: Math.max(insets.top, 16) + 6,
              paddingBottom: Math.max(insets.bottom, 16) + 16,
            },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header Bar: Circular Back Button + 6-Segment Progress Bar (Step 2 active) */}
          <View style={styles.headerBar}>
            <TouchableOpacity
              style={styles.backButtonCircle}
              onPress={() => navigation.goBack()}
              activeOpacity={0.7}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              accessibilityRole="button"
              accessibilityLabel={t('common.back')}
            >
              <IconArrowLeft size={20} color={colors.primaryText} />
            </TouchableOpacity>

            <View style={styles.progressContainer}>
              {/* Segment 1 & 2: Active filled dark teal */}
              <View style={[styles.progressSegment, styles.progressSegmentActive]} />
              <View style={[styles.progressSegment, styles.progressSegmentActive]} />
              {/* Segments 3-6: Inactive muted parchment */}
              <View style={styles.progressSegment} />
              <View style={styles.progressSegment} />
              <View style={styles.progressSegment} />
              <View style={styles.progressSegment} />
            </View>

            <View style={styles.headerRightSpacer} />
          </View>

          {/* Heading Section */}
          <View style={styles.titleSection}>
            <Text style={styles.title}>{t('onboarding.birthTimeTitle')}</Text>
            <Text style={styles.subtitle}>
              {t('onboarding.birthTimeSubtitle')}
            </Text>
          </View>

          {/* Accuracy Choice Cards */}
          <View style={styles.cardsContainer}>
            {ACCURACY_OPTIONS.map((option) => {
              const isSelected = selectedChoice === option.id;
              return (
                <TouchableOpacity
                  key={option.id}
                  style={[
                    styles.optionCard,
                    isSelected ? styles.optionCardSelected : styles.optionCardUnselected,
                  ]}
                  onPress={() => setSelectedChoice(option.id)}
                  activeOpacity={0.85}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: isSelected }}
                >
                  {/* Left Icon */}
                  <View style={styles.iconContainer}>
                    {option.icon(colors.primaryText)}
                  </View>

                  {/* Texts */}
                  <View style={styles.textContainer}>
                    <Text style={styles.optionTitle}>{t(option.titleKey)}</Text>
                    <Text style={styles.optionDescription}>{t(option.descKey)}</Text>
                  </View>

                  {/* Right Radio Indicator */}
                  <View
                    style={[
                      styles.radioCircle,
                      isSelected ? styles.radioCircleSelected : styles.radioCircleUnselected,
                    ]}
                  >
                    {isSelected && <View style={styles.radioDot} />}
                  </View>
                </TouchableOpacity>
              );
            })}

            {/* Information Callout Box */}
            <View style={styles.infoCallout}>
              <View style={styles.infoIconBox}>
                <IconInfo size={17} color={colors.secondaryText} />
              </View>
              <Text style={styles.infoText}>
                {t('onboarding.birthTimeNote')}
              </Text>
            </View>
          </View>

          {/* Flexible Space showcasing the manuscript and astrolabe scenery */}
          <View style={styles.scenerySpacer} />

          {/* Action Button: Next → */}
          <View style={styles.bottomContainer}>
            <TouchableOpacity
              style={styles.nextButton}
              onPress={handleNext}
              activeOpacity={0.85}
              disabled={isSubmitting}
              accessibilityRole="button"
              accessibilityLabel={t('common.next')}
            >
              <View style={styles.buttonContent}>
                <Text style={styles.nextButtonText}>{t('common.next')}</Text>
                <IconArrowRight size={18} color={colors.lightParchment} />
              </View>
            </TouchableOpacity>
          </View>
        </ScrollView>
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
    width: '100%',
    height: '100%',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: vw(5.5),
    flexGrow: 1,
  },
  headerBar: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: vh(1.2),
  },
  backButtonCircle: {
    width: vw(9.8),
    height: vw(9.8),
    borderRadius: vw(4.9),
    backgroundColor: 'rgba(255, 245, 230, 0.65)',
    borderWidth: 1,
    borderColor: 'rgba(220, 195, 168, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: vw(3.5),
  },
  progressContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: vw(1.5),
    paddingHorizontal: vw(2),
  },
  headerRightSpacer: {
    width: vw(9.8),
  },
  progressSegment: {
    flex: 1,
    height: vh(0.48),
    borderRadius: rem(2),
    backgroundColor: 'rgba(195, 175, 148, 0.45)',
  },
  progressSegmentActive: {
    backgroundColor: colors.darkTeal,
  },
  titleSection: {
    alignItems: 'center',
    marginTop: vh(2.2),
    marginBottom: vh(2.2),
  },
  title: {
    fontFamily: fontFamily.title,
    fontSize: rem(26),
    fontWeight: '700',
    color: colors.primaryText,
    textAlign: 'center',
    letterSpacing: 0.2,
  },
  subtitle: {
    fontFamily: fontFamily.subtitle,
    fontSize: rem(15),
    fontWeight: '600',
    color: colors.secondaryText,
    textAlign: 'center',
    lineHeight: rem(21),
    marginTop: vh(0.8),
    paddingHorizontal: vw(3),
  },
  cardsContainer: {
    width: '100%',
    gap: vh(1.5),
  },
  optionCard: {
    width: '100%',
    borderRadius: rem(14),
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: vw(4),
    paddingVertical: vh(1.5),
  },
  optionCardSelected: {
    backgroundColor: 'rgba(255, 252, 245, 0.65)',
    borderWidth: 1.5,
    borderColor: colors.primaryTeal,
    shadowColor: colors.primaryTeal,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 3,
  },
  optionCardUnselected: {
    backgroundColor: 'rgba(255, 248, 238, 0.45)',
    borderWidth: 1.2,
    borderColor: colors.border,
  },
  iconContainer: {
    width: vw(9.5),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: vw(3.5),
  },
  textContainer: {
    flex: 1,
    justifyContent: 'center',
  },
  optionTitle: {
    fontFamily: fontFamily.bold,
    fontSize: rem(16),
    fontWeight: '700',
    color: colors.primaryText,
    marginBottom: 4,
  },
  optionDescription: {
    fontFamily: fontFamily.regular,
    fontSize: rem(13.5),
    fontWeight: '600',
    color: colors.secondaryText,
    lineHeight: rem(19),
  },
  radioCircle: {
    width: rem(22),
    height: rem(22),
    borderRadius: rem(11),
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: vw(2.5),
  },
  radioCircleSelected: {
    borderWidth: 2,
    borderColor: colors.primaryTeal,
  },
  radioCircleUnselected: {
    borderWidth: 1.8,
    borderColor: colors.border,
  },
  radioDot: {
    width: rem(10),
    height: rem(10),
    borderRadius: rem(5),
    backgroundColor: colors.primaryTeal,
  },
  infoCallout: {
    width: '100%',
    backgroundColor: 'rgba(240, 222, 198, 0.45)',
    borderWidth: 1,
    borderColor: 'rgba(210, 185, 155, 0.55)',
    borderRadius: rem(12),
    paddingVertical: vh(1.2),
    paddingHorizontal: vw(3),
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: vh(0.5),
  },
  infoIconBox: {
    marginRight: vw(2.5),
    alignItems: 'center',
    justifyContent: 'center',
  },
  infoText: {
    flex: 1,
    fontFamily: fontFamily.regular,
    fontSize: rem(13.5),
    fontWeight: '600',
    color: colors.secondaryText,
    lineHeight: rem(19),
  },
  scenerySpacer: {
    flex: 1,
    minHeight: vh(4),
  },
  bottomContainer: {
    width: '100%',
    paddingTop: vh(0.6),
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
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 6,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: vw(2),
  },
  nextButtonText: {
    fontFamily: fontFamily.bold,
    color: colors.lightParchment,
    fontSize: rem(16.5),
    fontWeight: '700',
    letterSpacing: 0.4,
  },
});

export default BirthTimeAccuracyScreen;
