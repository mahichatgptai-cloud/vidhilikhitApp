/**
 * LanguageSelectionScreen Component
 * Shown immediately after SplashScreen so users choose their preferred
 * application language before entering the onboarding flow.
 */

import React, { useState, useEffect } from 'react';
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
import colors from '../../theme/colors';
import { fontFamilies, getAutoFontFamily } from '../../theme/typography';
import { vw, vh, rem } from '../../theme/responsive';
import { ROUTES } from '../../navigation/navigationTypes';
import { useTranslation } from '../../i18n';
import {
  IconArrowRight,
  IconCheck,
  IconGlobe,
} from '../../components/common/VedicIcons';

export const LanguageSelectionScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { t, language, setLanguage, supportedLanguages } = useTranslation();
  const [selectedCode, setSelectedCode] = useState(language || 'en');

  useEffect(() => {
    if (language && language !== selectedCode) {
      setSelectedCode(language);
    }
  }, [language, selectedCode]);

  const handleSelectLanguage = (code) => {
    setSelectedCode(code);
    setLanguage(code);
  };

  const handleContinue = () => {
    if (selectedCode && selectedCode !== language) {
      setLanguage(selectedCode);
    }
    navigation.navigate(ROUTES.BRAND_INTRO);
  };

  const titleText = t('more.selectLanguageTitle');
  const subtitleText = t('more.selectLanguageSub');
  const nextText = t('common.next');

  return (
    <View style={styles.container}>
      <StatusBar translucent backgroundColor="transparent" barStyle="dark-content" />
      <ImageBackground
        source={images.screenTwo}
        style={styles.backgroundImage}
        resizeMode="cover"
        imageStyle={{ opacity: 0.45 }}
      >
        <View
          style={[
            styles.contentWrapper,
            {
              paddingTop: Math.max(insets.top, 16) + vh(1.5),
              paddingBottom: Math.max(insets.bottom, 16) + vh(1.5),
            },
          ]}
        >
          {/* Header Section */}
          <View style={styles.headerSection}>
            <View style={styles.globeBadge}>
              <IconGlobe size={rem(26)} color={colors.primaryTeal} />
            </View>
            <Text
              style={[
                styles.title,
                { fontFamily: getAutoFontFamily(titleText, fontFamilies.cormorant.bold) },
              ]}
            >
              {titleText}
            </Text>
            <Text
              style={[
                styles.subtitle,
                { fontFamily: getAutoFontFamily(subtitleText, fontFamilies.lora.medium) },
              ]}
            >
              {subtitleText}
            </Text>
          </View>

          {/* 13 Supported Languages Grid */}
          <ScrollView
            style={styles.scroll}
            contentContainerStyle={styles.gridContainer}
            showsVerticalScrollIndicator={false}
          >
            {supportedLanguages.map((lang) => {
              const isSelected = lang.code === selectedCode;
              return (
                <TouchableOpacity
                  key={lang.code}
                  style={[
                    styles.langCard,
                    isSelected ? styles.langCardSelected : styles.langCardUnselected,
                  ]}
                  activeOpacity={0.85}
                  onPress={() => handleSelectLanguage(lang.code)}
                  accessibilityRole="radio"
                  accessibilityState={{ selected: isSelected }}
                  accessibilityLabel={`${lang.nativeName} ${lang.name}`}
                >
                  <View style={styles.cardTopRow}>
                    <Text
                      style={[
                        styles.nativeName,
                        {
                          fontFamily: getAutoFontFamily(
                            lang.nativeName,
                            fontFamilies.lora.bold
                          ),
                        },
                        isSelected && styles.nativeNameSelected,
                      ]}
                      numberOfLines={1}
                    >
                      {lang.nativeName}
                    </Text>

                    <View
                      style={[
                        styles.radioIndicator,
                        isSelected
                          ? styles.radioIndicatorSelected
                          : styles.radioIndicatorUnselected,
                      ]}
                    >
                      {isSelected ? (
                        <IconCheck size={rem(12)} color={colors.lightParchment} />
                      ) : null}
                    </View>
                  </View>

                  <Text style={styles.englishLabel} numberOfLines={1}>
                    {lang.name} • {lang.code.toUpperCase()}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>

          {/* Continue / Next CTA */}
          <View style={styles.bottomContainer}>
            <TouchableOpacity
              style={styles.nextButton}
              onPress={handleContinue}
              activeOpacity={0.85}
              accessibilityRole="button"
              accessibilityLabel={nextText}
            >
              <View style={styles.buttonContent}>
                <Text
                  style={[
                    styles.nextButtonText,
                    { fontFamily: getAutoFontFamily(nextText, fontFamilies.lora.bold) },
                  ]}
                >
                  {nextText}
                </Text>
                <IconArrowRight size={18} color={colors.lightParchment} />
              </View>
            </TouchableOpacity>
          </View>
        </View>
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
  contentWrapper: {
    flex: 1,
    paddingHorizontal: vw(5),
  },
  headerSection: {
    alignItems: 'center',
    marginBottom: vh(2),
  },
  globeBadge: {
    width: rem(52),
    height: rem(52),
    borderRadius: rem(26),
    backgroundColor: 'rgba(255, 250, 238, 0.85)',
    borderWidth: 1.5,
    borderColor: colors.antiqueGold,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: vh(1.2),
    shadowColor: colors.antiqueGold,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 3,
  },
  title: {
    fontSize: rem(26),
    fontWeight: '700',
    color: colors.primaryText,
    textAlign: 'center',
    letterSpacing: 0.2,
  },
  subtitle: {
    fontSize: rem(14.5),
    fontWeight: '600',
    color: colors.secondaryText,
    textAlign: 'center',
    lineHeight: rem(20),
    marginTop: vh(0.6),
    paddingHorizontal: vw(3),
  },
  scroll: {
    flex: 1,
  },
  gridContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    paddingBottom: vh(1.5),
  },
  langCard: {
    width: '48.2%',
    borderRadius: rem(14),
    paddingHorizontal: vw(3.5),
    paddingVertical: vh(1.35),
    marginBottom: vh(1.2),
  },
  langCardSelected: {
    backgroundColor: 'rgba(255, 252, 245, 0.88)',
    borderWidth: 1.6,
    borderColor: colors.primaryTeal,
    shadowColor: colors.primaryTeal,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.14,
    shadowRadius: 5,
    elevation: 3,
  },
  langCardUnselected: {
    backgroundColor: 'rgba(255, 248, 238, 0.6)',
    borderWidth: 1.2,
    borderColor: colors.border,
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: rem(4),
  },
  nativeName: {
    flex: 1,
    fontSize: rem(16),
    fontWeight: '700',
    color: colors.primaryText,
    marginRight: vw(1.5),
  },
  nativeNameSelected: {
    color: colors.primaryTeal,
  },
  englishLabel: {
    fontFamily: fontFamilies.lora.medium,
    fontSize: rem(12),
    fontWeight: '600',
    color: colors.secondaryText,
  },
  radioIndicator: {
    width: rem(20),
    height: rem(20),
    borderRadius: rem(10),
    alignItems: 'center',
    justifyContent: 'center',
  },
  radioIndicatorSelected: {
    backgroundColor: colors.primaryTeal,
  },
  radioIndicatorUnselected: {
    borderWidth: 1.5,
    borderColor: colors.border,
    backgroundColor: 'rgba(255, 255, 255, 0.4)',
  },
  bottomContainer: {
    width: '100%',
    paddingTop: vh(1),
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
    color: colors.lightParchment,
    fontSize: rem(16.5),
    fontWeight: '700',
    letterSpacing: 0.4,
  },
});

export default LanguageSelectionScreen;
