/**
 * DailyGuidanceScreen Component
 * "Daily Guidance" screen matching the exact design:
 * - Top Header: Circular antique back button & serif "Daily Guidance" title
 * - Date Header with riverfront sunset temple panorama & previous-day selector
 * - Dynamic Today Vedic guidance and Panchang details
 * - "Overall Guidance" Card with golden radiant Sun medallion
 * - 2x2 Grid: Career (Briefcase), Finance (Gold Coins), Relationships (Ruby Heart), Health (Leaf)
 * - "Lucky Elements" Card: Color (Saffron), Number (5), Direction (East), Gemstone (Citrine)
 * - "Today's Affirmation" Card: Deep teal banner with gold lotus mandalas & inspirational quote
 * - Fixed Bottom Navigation Bar: Home, Kundali, Match, Bot, More
 */

import React, { useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ImageBackground,
  ScrollView,
  StatusBar,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { images } from '../../assets/images';
import { fontFamily } from '../../theme/typography';
import colors from '../../theme/colors';
import { useGuidanceStore } from '../../store/guidanceStore';
import { useTranslation } from '../../i18n';
import { vw, vh, rem } from '../../theme/responsive';
import { ROUTES } from '../../navigation/navigationTypes';
import {
  IconHomeFilled,
  IconChakra,
  IconHeart,
  IconNumerologyTab,
  IconMenuTab,
  IconRubyHeart,
  IconLeaf,
  IconSunFace,
  IconBriefcase,
  IconGoldCoins,
  IconGemCitrine,
  IconCompassRose,
} from '../../components/common/VedicIcons';

export const DailyGuidanceScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { t, td } = useTranslation();
  const forecasts = useGuidanceStore((state) => state.forecasts);
  const fetchForecast = useGuidanceStore((state) => state.fetchForecast);
  const isLoading = useGuidanceStore((state) => state.isLoading);

  useFocusEffect(
    useCallback(() => {
      fetchForecast('today');
    }, [fetchForecast])
  );

  const todayData = forecasts.today;

  const dateFormatted = todayData?.dateFormatted ? td(todayData.dateFormatted) : (isLoading ? t('guidance.loading') : t('guidance.today'));
  const dayName = todayData?.dayName ? td(todayData.dayName) : '';

  const overallTitle = todayData?.overall?.title ? td(todayData.overall.title) : t('guidance.overallGuidance');
  const overallDesc =
    todayData?.overall?.description
      ? td(todayData.overall.description)
      : (isLoading
          ? t('guidance.loadingForecast')
          : t('guidance.defaultOverall'));

  const careerTitle = todayData?.domains?.career?.title ? td(todayData.domains.career.title) : t('guidance.career');
  const careerDesc = todayData?.domains?.career?.description ? td(todayData.domains.career.description) : '';

  const financeTitle = todayData?.domains?.finance?.title ? td(todayData.domains.finance.title) : t('guidance.finance');
  const financeDesc = todayData?.domains?.finance?.description ? td(todayData.domains.finance.description) : '';

  const relationshipsTitle = todayData?.domains?.relationships?.title ? td(todayData.domains.relationships.title) : t('guidance.relationships');
  const relationshipsDesc = todayData?.domains?.relationships?.description ? td(todayData.domains.relationships.description) : '';

  const healthTitle = todayData?.domains?.health?.title ? td(todayData.domains.health.title) : t('guidance.health');
  const healthDesc = todayData?.domains?.health?.description ? td(todayData.domains.health.description) : '';

  const luckyColorName = todayData?.luckyElements?.colorName ? td(todayData.luckyElements.colorName) : t('guidance.defaultColor');
  const luckyColorHex = todayData?.luckyElements?.colorHex || colors.warning;
  const luckyNumber = String(todayData?.luckyElements?.number ?? '5');
  const luckyDirection = todayData?.luckyElements?.direction ? td(todayData.luckyElements.direction) : t('guidance.defaultDirection');
  const luckyGemstone = todayData?.luckyElements?.gemstone ? td(todayData.luckyElements.gemstone) : t('guidance.defaultGemstone');

  const affirmationTitle = todayData?.affirmation?.title ? td(todayData.affirmation.title) : t('guidance.todaysAffirmation');
  const affirmationText =
    todayData?.affirmation?.quote
      ? td(todayData.affirmation.quote)
      : t('guidance.defaultAffirmation');

  const panchang = todayData?.panchang;

  const handleBack = () => {
    if (navigation?.canGoBack?.()) {
      navigation.goBack();
    } else {
      navigation.navigate(ROUTES.HOME);
    }
  };

  const handlePreviousDate = () => {
    Alert.alert(
      t('guidance.calendarSelectorTitle'),
      t('guidance.calendarSelectorMsg')
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar translucent backgroundColor="transparent" barStyle="dark-content" />

      <ImageBackground
        source={images.guidanceBg || images.partnerDetailsBg || images.kundaliBg}
        style={styles.backgroundImage}
        resizeMode="cover"
       imageStyle={{ opacity: 0.45 }}>
        <View style={styles.parchmentScrim} pointerEvents="none" />

        <View
          style={[
            styles.mainContent,
            {
              paddingTop: Math.max(insets.top, vh(1.5)),
              paddingBottom: vh(7.5) + Math.max(insets.bottom, vh(1)),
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
              accessibilityLabel="Go back"
            >
              <Text style={styles.backButtonText}>←</Text>
            </TouchableOpacity>

            <Text style={styles.headerTitle}>{t('guidance.title')}</Text>

            <View style={styles.headerSpacer} />
          </View>

          {/* Date Header with Panoramic Sunset Temple Artwork */}
          <View style={styles.heroLandscapeCard}>
            <ImageBackground
              source={images.guidanceLandscape || images.templeLandscape}
              style={styles.landscapeBg}
              imageStyle={[styles.landscapeBgImg, { opacity: 0.45 }]}
              resizeMode="cover"
            >
              <View style={styles.dateSelectorRow}>
                <TouchableOpacity
                  style={styles.dateNavButton}
                  onPress={handlePreviousDate}
                  activeOpacity={0.75}
                  accessibilityRole="button"
                  accessibilityLabel="Previous date"
                >
                  <Text style={styles.dateNavArrow}>←</Text>
                </TouchableOpacity>

                <View style={styles.dateTextBox}>
                  <Text style={styles.dateMainText}>{dateFormatted}</Text>
                  {dayName ? <Text style={styles.dateDayText}>{dayName}</Text> : null}
                </View>
              </View>
            </ImageBackground>
          </View>

          {/* Scrollable Content */}
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Panchang Bar */}
            {panchang && (
              <View style={styles.panchangCard}>
                <View style={styles.panchangRow}>
                  {panchang.tithi ? (
                    <View style={styles.panchangCol}>
                      <Text style={styles.panchangLabel}>{t('guidance.tithi')}</Text>
                      <Text style={styles.panchangValue}>{td(panchang.tithi)}</Text>
                    </View>
                  ) : null}
                  {panchang.tithi && panchang.nakshatra ? <View style={styles.panchangDivider} /> : null}
                  {panchang.nakshatra ? (
                    <View style={styles.panchangCol}>
                      <Text style={styles.panchangLabel}>{t('guidance.nakshatra')}</Text>
                      <Text style={styles.panchangValue}>{td(panchang.nakshatra)}</Text>
                    </View>
                  ) : null}
                  {(panchang.tithi || panchang.nakshatra) && panchang.rahuKaal ? <View style={styles.panchangDivider} /> : null}
                  {panchang.rahuKaal ? (
                    <View style={styles.panchangCol}>
                      <Text style={styles.panchangLabel}>{t('guidance.rahuKaal')}</Text>
                      <Text style={styles.panchangValue}>{td(panchang.rahuKaal)}</Text>
                    </View>
                  ) : null}
                </View>
              </View>
            )}

            {/* Card 1: Overall Guidance */}
            <TouchableOpacity
              style={styles.overallGuidanceCard}
              activeOpacity={0.85}
              onPress={() =>
                Alert.alert(
                  overallTitle,
                  overallDesc
                )
              }
            >
              <View style={styles.sunMedallionBox}>
                <IconSunFace size={rem(44)} color={colors.antiqueGold} />
              </View>

              <View style={styles.overallContentCol}>
                <Text style={styles.overallTitle}>{overallTitle}</Text>
                <Text style={styles.overallDesc}>{overallDesc}</Text>
              </View>
            </TouchableOpacity>

            {/* 2x2 Grid: Career, Finance, Relationships, Health */}
            <View style={styles.gridContainer}>
              {/* Row 1: Career & Finance */}
              <View style={styles.gridRow}>
                {/* Career Card */}
                <TouchableOpacity
                  style={styles.gridCard}
                  activeOpacity={0.8}
                  onPress={() =>
                    Alert.alert(
                      careerTitle,
                      careerDesc
                    )
                  }
                >
                  <View style={styles.gridIconBox}>
                    <IconBriefcase size={rem(30)} />
                  </View>
                  <View style={styles.gridTextBox}>
                    <Text style={styles.gridCardTitle}>{careerTitle}</Text>
                    <Text style={styles.gridCardDesc}>{careerDesc}</Text>
                  </View>
                </TouchableOpacity>

                {/* Finance Card */}
                <TouchableOpacity
                  style={styles.gridCard}
                  activeOpacity={0.8}
                  onPress={() =>
                    Alert.alert(
                      financeTitle,
                      financeDesc
                    )
                  }
                >
                  <View style={styles.gridIconBox}>
                    <IconGoldCoins size={rem(32)} />
                  </View>
                  <View style={styles.gridTextBox}>
                    <Text style={styles.gridCardTitle}>{financeTitle}</Text>
                    <Text style={styles.gridCardDesc}>{financeDesc}</Text>
                  </View>
                </TouchableOpacity>
              </View>

              {/* Row 2: Relationships & Health */}
              <View style={styles.gridRow}>
                {/* Relationships Card */}
                <TouchableOpacity
                  style={styles.gridCard}
                  activeOpacity={0.8}
                  onPress={() =>
                    Alert.alert(
                      relationshipsTitle,
                      relationshipsDesc
                    )
                  }
                >
                  <View style={styles.gridIconBox}>
                    <IconRubyHeart size={rem(28)} />
                  </View>
                  <View style={styles.gridTextBox}>
                    <Text style={styles.gridCardTitle}>{relationshipsTitle}</Text>
                    <Text style={styles.gridCardDesc}>{relationshipsDesc}</Text>
                  </View>
                </TouchableOpacity>

                {/* Health Card */}
                <TouchableOpacity
                  style={styles.gridCard}
                  activeOpacity={0.8}
                  onPress={() =>
                    Alert.alert(
                      healthTitle,
                      healthDesc
                    )
                  }
                >
                  <View style={styles.gridIconBox}>
                    <IconLeaf size={rem(28)} color={colors.success} />
                  </View>
                  <View style={styles.gridTextBox}>
                    <Text style={styles.gridCardTitle}>{healthTitle}</Text>
                    <Text style={styles.gridCardDesc}>{healthDesc}</Text>
                  </View>
                </TouchableOpacity>
              </View>
            </View>

            {/* SECTION: Lucky Elements */}
            <View style={styles.sectionHeaderRow}>
              <Text style={styles.sectionHeading}>{t('guidance.luckyElements')}</Text>
            </View>

            <View style={styles.luckyCard}>
              {/* Col 1: Color */}
              <View style={styles.luckyCol}>
                <Text style={styles.luckyLabel}>{t('guidance.color')}</Text>
                <View
                  style={[
                    styles.colorCircle,
                    { backgroundColor: luckyColorHex },
                  ]}
                />
                <Text style={styles.luckyValue}>{luckyColorName}</Text>
              </View>

              <View style={styles.luckyDivider} />

              {/* Col 2: Number */}
              <View style={styles.luckyCol}>
                <Text style={styles.luckyLabel}>{t('guidance.number')}</Text>
                <View style={styles.numberBox}>
                  <Text style={styles.luckyNumberBig}>{luckyNumber}</Text>
                </View>
                <View style={{ height: rem(15) }} />
              </View>

              <View style={styles.luckyDivider} />

              {/* Col 3: Direction */}
              <View style={styles.luckyCol}>
                <Text style={styles.luckyLabel}>{t('guidance.direction')}</Text>
                <View style={styles.directionBox}>
                  <IconCompassRose size={rem(24)} color={colors.antiqueGold} />
                </View>
                <Text style={styles.luckyValue}>{luckyDirection}</Text>
              </View>

              <View style={styles.luckyDivider} />

              {/* Col 4: Gemstone */}
              <View style={styles.luckyCol}>
                <Text style={styles.luckyLabel}>{t('guidance.gemstone')}</Text>
                <View style={styles.gemstoneBox}>
                  <IconGemCitrine size={rem(24)} />
                </View>
                <Text style={styles.luckyValue}>{luckyGemstone}</Text>
              </View>
            </View>

            {/* Bottom Card: Today's Affirmation */}
            <TouchableOpacity
              style={styles.affirmationCard}
              activeOpacity={0.88}
              onPress={() =>
                Alert.alert(
                  affirmationTitle,
                  affirmationText
                )
              }
            >
              <View style={styles.affirmationMandala}>
                <IconChakra size={rem(26)} color={colors.goldLight} />
              </View>

              <View style={styles.affirmationCenter}>
                <Text style={styles.affirmationHeading}>
                  {affirmationTitle}
                </Text>
                <Text style={styles.affirmationQuote}>
                  {affirmationText}
                </Text>
              </View>

              <View style={styles.affirmationMandala}>
                <IconChakra size={rem(26)} color={colors.goldLight} />
              </View>
            </TouchableOpacity>
          </ScrollView>
        </View>

        {/* Fixed Vedic Bottom Navigation Bar */}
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

          {/* Tab 3: Match */}
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => navigation.navigate(ROUTES.MATCHMAKING)}
            activeOpacity={0.7}
          >
            <IconHeart size={rem(19)} color={colors.secondaryText} />
            <Text style={styles.navTabLabel}>{t('nav.match')}</Text>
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
            <IconMenuTab size={rem(21)} color={colors.secondaryText} />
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
    marginBottom: vh(0.8),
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
    fontSize: rem(23),
    fontWeight: '700',
    color: colors.primaryText,
    letterSpacing: 0.2,
    textAlign: 'center',
  },
  headerSpacer: {
    width: rem(42),
  },

  // ==================== DATE HERO LANDSCAPE ====================
  heroLandscapeCard: {
    width: '100%',
    height: rem(100),
    borderRadius: rem(10),
    overflow: 'hidden',
    marginBottom: vh(1.2),
    borderWidth: 1.2,
    borderColor: 'rgba(212, 168, 83, 0.45)',
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
  },
  landscapeBg: {
    width: '100%',
    height: '100%',
    justifyContent: 'center',
  },
  landscapeBgImg: {
    opacity: 0.90,
  },
  dateSelectorRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: vw(4),
  },
  dateNavButton: {
    width: rem(34),
    height: rem(34),
    borderRadius: rem(17),
    backgroundColor: colors.lightParchment,
    borderWidth: 1,
    borderColor: colors.antiqueGold,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: vw(3),
  },
  dateNavArrow: {
    fontFamily: fontFamily.title,
    fontSize: rem(17),
    fontWeight: '700',
    color: colors.primaryText,
    marginTop: -2,
  },
  dateTextBox: {
    justifyContent: 'center',
  },
  dateMainText: {
    fontFamily: fontFamily.title,
    fontSize: rem(18),
    fontWeight: '700',
    color: colors.white,
    letterSpacing: 0.2,
  },
  dateDayText: {
    fontFamily: fontFamily.subtitle,
    fontSize: rem(14.5),
    fontWeight: '600',
    color: colors.white,
    marginTop: 1,
  },

  // ==================== PANCHANG CARD ====================
  panchangCard: {
    backgroundColor: colors.lightParchment,
    borderRadius: rem(14),
    borderWidth: 1.2,
    borderColor: colors.antiqueGold,
    paddingVertical: vh(1.4),
    paddingHorizontal: vw(3),
    marginBottom: vh(1.8),
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  panchangRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
  },
  panchangCol: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: 4,
  },
  panchangLabel: {
    fontFamily: fontFamily.subtitle,
    fontSize: rem(12),
    fontWeight: '700',
    color: colors.secondaryText,
    textTransform: 'uppercase',
    letterSpacing: 0.5,
  },
  panchangValue: {
    fontFamily: fontFamily.title,
    fontSize: rem(14.5),
    fontWeight: '700',
    color: colors.primaryText,
    marginTop: 2,
    textAlign: 'center',
  },
  panchangDivider: {
    width: 1,
    height: rem(28),
    backgroundColor: 'rgba(212, 168, 83, 0.35)',
  },

  // ==================== SCROLL CONTENT ====================
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: rem(95),
  },

  // ==================== OVERALL GUIDANCE CARD ====================
  overallGuidanceCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.lightParchment,
    borderRadius: rem(16),
    borderWidth: 1.2,
    borderColor: colors.antiqueGold,
    paddingHorizontal: vw(4),
    paddingVertical: vh(1.6),
    marginBottom: vh(1.2),
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  sunMedallionBox: {
    width: rem(48),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: vw(3.5),
  },
  overallContentCol: {
    flex: 1,
    justifyContent: 'center',
  },
  overallTitle: {
    fontFamily: fontFamily.title,
    fontSize: rem(18),
    fontWeight: '700',
    color: colors.primaryText,
    letterSpacing: 0.2,
  },
  overallDesc: {
    fontFamily: fontFamily.subtitle,
    fontSize: rem(14.5),
    fontWeight: '600',
    color: colors.secondaryText,
    marginTop: vh(0.35),
    lineHeight: rem(20),
  },

  // ==================== 2x2 GRID ====================
  gridContainer: {
    gap: vh(1.2),
    marginBottom: vh(1.2),
  },
  gridRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: vw(2.5),
  },
  gridCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.lightParchment,
    borderRadius: rem(15),
    borderWidth: 1.2,
    borderColor: colors.antiqueGold,
    paddingHorizontal: vw(3),
    paddingVertical: vh(1.4),
    minHeight: rem(68),
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 1.5 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  gridIconBox: {
    width: rem(34),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: vw(2.4),
  },
  gridTextBox: {
    flex: 1,
    justifyContent: 'center',
  },
  gridCardTitle: {
    fontFamily: fontFamily.title,
    fontSize: rem(16.5),
    fontWeight: '700',
    color: colors.primaryText,
    letterSpacing: 0.2,
  },
  gridCardDesc: {
    fontFamily: fontFamily.subtitle,
    fontSize: rem(13),
    fontWeight: '600',
    color: colors.secondaryText,
    marginTop: 2,
    lineHeight: rem(17.5),
  },

  // ==================== LUCKY ELEMENTS ====================
  sectionHeaderRow: {
    marginTop: vh(0.6),
    marginBottom: vh(0.8),
    paddingHorizontal: vw(0.5),
  },
  sectionHeading: {
    fontFamily: fontFamily.title,
    fontSize: rem(18),
    fontWeight: '700',
    color: colors.primaryText,
    letterSpacing: 0.2,
  },
  luckyCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.lightParchment,
    borderRadius: rem(16),
    borderWidth: 1.2,
    borderColor: colors.antiqueGold,
    paddingVertical: vh(1.4),
    paddingHorizontal: vw(2),
    marginBottom: vh(1.4),
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  luckyCol: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  luckyDivider: {
    width: 1,
    height: '75%',
    backgroundColor: 'rgba(212, 168, 83, 0.35)',
  },
  luckyLabel: {
    fontFamily: fontFamily.subtitle,
    fontSize: rem(13),
    fontWeight: '600',
    color: colors.secondaryText,
    marginBottom: vh(0.5),
  },
  colorCircle: {
    width: rem(24),
    height: rem(24),
    borderRadius: rem(12),
    borderWidth: 1,
    borderColor: 'rgba(0, 0, 0, 0.1)',
    marginBottom: vh(0.4),
  },
  numberBox: {
    height: rem(24),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: vh(0.4),
  },
  luckyNumberBig: {
    fontFamily: fontFamily.numbers,
    fontSize: rem(25),
    fontWeight: '700',
    color: colors.primaryTeal,
    marginTop: -4,
  },
  directionBox: {
    height: rem(24),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: vh(0.4),
  },
  gemstoneBox: {
    height: rem(24),
    justifyContent: 'center',
    alignItems: 'center',
    marginBottom: vh(0.4),
  },
  luckyValue: {
    fontFamily: fontFamily.title,
    fontSize: rem(12.8),
    fontWeight: '700',
    color: colors.primaryText,
  },

  // ==================== TODAY'S AFFIRMATION ====================
  affirmationCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.darkTeal,
    borderRadius: rem(16),
    borderWidth: 1.2,
    borderColor: colors.antiqueGold,
    paddingHorizontal: vw(3.5),
    paddingVertical: vh(1.6),
    marginBottom: vh(1),
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  affirmationMandala: {
    width: rem(32),
    alignItems: 'center',
    justifyContent: 'center',
    opacity: 0.9,
  },
  affirmationCenter: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: vw(2),
  },
  affirmationHeading: {
    fontFamily: fontFamily.title,
    fontSize: rem(16),
    fontWeight: '700',
    color: colors.goldLight,
    letterSpacing: 0.2,
    marginBottom: 3,
    textAlign: 'center',
  },
  affirmationQuote: {
    fontFamily: fontFamily.subtitle,
    fontSize: rem(14),
    fontWeight: '500',
    fontStyle: 'italic',
    color: colors.lightParchment,
    textAlign: 'center',
    lineHeight: rem(19.5),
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

export default DailyGuidanceScreen;
