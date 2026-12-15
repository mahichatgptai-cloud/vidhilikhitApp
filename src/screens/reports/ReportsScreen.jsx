/**
 * ReportsScreen Component
 * "Reports" screen matching the exact design:
 * - Top Header: Circular antique back button, serif "Reports" title, and golden corner flourish
 * - Subtitle: "Get detailed reports to understand your life path, strengths and opportunities."
 * - 6 Detailed Report Cards:
 *   1. Full Kundali Report (Ancient Vedic Manuscript)
 *   2. Career Report (Bar chart with golden upward growth arrow)
 *   3. Marriage & Relationship Report (Golden wedding rings)
 *   4. Finance Report (Golden Kalash pot overflowing with coins)
 *   5. Health Report (Ayurvedic botanical leaf emblem)
 *   6. Dasha Report (Saturn celestial rings in cosmos)
 * - Bottom Hero Card: "Get Your Personalized Report" set over riverfront sunset temple panorama
 * - Fixed Vedic Bottom Navigation Bar: Home, Kundali, Match, Bot, More
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  ImageBackground,
  ScrollView,
  StatusBar,
  Alert,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { images } from '../../assets/images';
import { fontFamily } from '../../theme/typography';
import colors from '../../theme/colors';
import { vw, vh, rem } from '../../theme/responsive';
import { ROUTES } from '../../navigation/navigationTypes';
import { useReportsStore } from '../../store/reportsStore';
import { useAuthStore } from '../../store/authStore';
import { useTranslation } from '../../i18n';
import {
  IconHomeFilled,
  IconChakra,
  IconHeart,
  IconNumerologyTab,
  IconMenuTab,
  IconChevronRight,
} from '../../components/common/VedicIcons';


const REPORT_IMAGES = {
  kundali: images.reportKundali,
  report_kundali: images.reportKundali,
  career: images.reportCareer,
  report_career: images.reportCareer,
  marriage: images.reportMarriage,
  report_marriage: images.reportMarriage,
  finance: images.reportFinance,
  report_finance: images.reportFinance,
  health: images.reportHealth,
  report_health: images.reportHealth,
  dasha: images.reportDasha,
  report_dasha: images.reportDasha,
};

const REPORTS = [
  {
    id: 'kundali',
    titleKey: 'reports.fullKundaliTitle',
    descKey: 'reports.fullKundaliDesc',
    image: images.reportKundali,
    route: ROUTES.KUNDALI_REPORT_VIEWER,
  },
  {
    id: 'career',
    titleKey: 'reports.careerTitle',
    descKey: 'reports.careerDesc',
    image: images.reportCareer,
  },
  {
    id: 'marriage',
    titleKey: 'reports.marriageTitle',
    descKey: 'reports.marriageDesc',
    image: images.reportMarriage,
    route: ROUTES.MATCHMAKING,
  },
  {
    id: 'finance',
    titleKey: 'reports.financeTitle',
    descKey: 'reports.financeDesc',
    image: images.reportFinance,
  },
  {
    id: 'health',
    titleKey: 'reports.healthTitle',
    descKey: 'reports.healthDesc',
    image: images.reportHealth,
  },
  {
    id: 'dasha',
    titleKey: 'reports.dashaTitle',
    descKey: 'reports.dashaDesc',
    image: images.reportDasha,
  },
];

export const ReportsScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { t, td, language } = useTranslation();
  const [activeTab, setActiveTab] = useState('Home');
  const catalog = useReportsStore((state) => state.catalog);
  const fetchCatalog = useReportsStore((state) => state.fetchCatalog);
  const generateReport = useReportsStore((state) => state.generateReport);
  const activeProfileId = useAuthStore((state) => state.activeProfileId);

  React.useEffect(() => {
    fetchCatalog();
  }, [fetchCatalog, language]);

  const displayReports = catalog && catalog.length > 0
    ? catalog.map((item) => ({
      id: item.id,
      title: td(item.title),
      description: td(item.description),
      price: item.price ? `₹${item.price}` : (item.isFree ? t('common.free') : ''),
      image: REPORT_IMAGES[item.iconKey] || REPORT_IMAGES[item.id] || images.reportKundali,
      route: item.id === 'kundali' ? ROUTES.KUNDALI_REPORT_VIEWER : (item.id === 'marriage' ? ROUTES.MATCHMAKING : null),
    }))
    : REPORTS.map((item) => ({
      ...item,
      title: t(item.titleKey),
      description: t(item.descKey),
    }));

  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate(ROUTES.HOME);
    }
  };

  const handleReportPress = (report) => {
    if (report.route) {
      navigation.navigate(report.route);
      return;
    }
    Alert.alert(
      report.title,
      `${report.description}\n\n${t('reports.priceLabel')}: ${report.price || t('common.free')}\n\n${t('reports.generateConfirm')}`,
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('reports.generateReportBtn'),
          onPress: async () => {
            const res = await generateReport(report.id, activeProfileId);
            if (res?.success) {
              Alert.alert(
                t('reports.reportInitiated'),
                t('reports.reportStartedMsg', {
                  title: report.title,
                  jobId: res.data?.reportJobId || t('common.processing'),
                  seconds: res.data?.estimatedTimeSeconds || 8,
                })
              );
            } else {
              Alert.alert(t('reports.reportNotice'), res?.error || t('reports.unableGenerate'));
            }
          },
        },
      ]
    );
  };

  const handlePersonalizedReportPress = () => {
    Alert.alert(
      t('reports.personalizedTitle'),
      t('reports.personalizedAlertMsg'),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('reports.unlockReportBtn'),
          onPress: () =>
            Alert.alert(
              t('common.success'),
              t('reports.personalizedUnlockMsg')
            ),
        },
      ]
    );
  };

  return (
    <View style={styles.container}>
      <StatusBar translucent backgroundColor="transparent" barStyle="dark-content" />

      <ImageBackground
        source={images.homeBg}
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

            <Text style={styles.headerTitle}>{t('reports.title')}</Text>

            {/* Top Right Corner Floral Flourish Accent */}
            <View style={styles.cornerFlourishBox}>
              <Text style={styles.flourishText}>❧</Text>
            </View>
          </View>

          {/* Subtitle description */}
          <Text style={styles.headerSubtitle}>
            {t('reports.subtitle')}
          </Text>

          {/* Scrollable Report Cards */}
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* 6 Report Cards */}
            {displayReports.map((report) => (
              <TouchableOpacity
                key={report.id}
                style={styles.reportCard}
                activeOpacity={0.84}
                onPress={() => handleReportPress(report)}
              >
                {/* Left Thumbnail Illustration */}
                <View style={styles.thumbContainer}>
                  <Image
                    source={report.image}
                    style={styles.thumbImage}
                    resizeMode="cover"
                  />
                </View>

                {/* Middle Text Information */}
                <View style={styles.reportTextBox}>
                  <Text style={styles.reportTitle}>{report.title}</Text>
                  <Text style={styles.reportDesc}>{report.description}</Text>
                </View>

                {/* Right Chevron */}
                <View style={styles.chevronBox}>
                  <IconChevronRight size={rem(16)} color={colors.goldDark} strokeWidth={2.2} />
                </View>
              </TouchableOpacity>
            ))}

            {/* Bottom Hero: "Get Your Personalized Report" set in riverfront temple artwork */}
            <View style={styles.heroLandscapeCard}>
              <ImageBackground
                source={images.guidanceLandscape || images.templeHighRes}
                style={styles.landscapeBg}
                imageStyle={[styles.landscapeBgImg, { opacity: 0.45 }]}
                resizeMode="cover"
              >
                {/* Dark teal glass card inside landscape */}
                <TouchableOpacity
                  style={styles.personalizedCard}
                  activeOpacity={0.88}
                  onPress={handlePersonalizedReportPress}
                >
                  {/* Left Certificate Document Icon */}
                  <View style={styles.certIconBox}>
                    <Image
                      source={images.reportCertificate}
                      style={styles.certIconImage}
                      resizeMode="contain"
                    />
                  </View>

                  {/* Middle Text Column */}
                  <View style={styles.certTextBox}>
                    <Text style={styles.certTitle}>{t('reports.personalizedTitle')}</Text>
                    <Text style={styles.certSubtitle}>
                      {t('reports.personalizedDesc')}
                    </Text>
                  </View>

                  {/* Right Gold Chevron */}
                  <View style={styles.certChevronBox}>
                    <IconChevronRight size={rem(18)} color={colors.goldLight} strokeWidth={2.4} />
                  </View>
                </TouchableOpacity>
              </ImageBackground>
            </View>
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
            onPress={() => {
              setActiveTab('Home');
              navigation.navigate(ROUTES.HOME);
            }}
            activeOpacity={0.7}
          >
            <IconHomeFilled
              size={rem(21)}
              color={activeTab === 'Home' ? colors.primaryTeal : colors.secondaryText}
            />
            <Text
              style={[
                styles.navTabLabel,
                activeTab === 'Home' && styles.navTabLabelActive,
              ]}
            >
              {t('nav.home')}
            </Text>
          </TouchableOpacity>

          {/* Tab 2: Kundali */}
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => {
              setActiveTab('Kundali');
              navigation.navigate(ROUTES.MY_KUNDALI);
            }}
            activeOpacity={0.7}
          >
            <IconChakra size={rem(21)} color={colors.secondaryText} />
            <Text style={styles.navTabLabel}>{t('nav.kundali')}</Text>
          </TouchableOpacity>

          {/* Tab 3: Match */}
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => {
              setActiveTab('Match');
              navigation.navigate(ROUTES.MATCHMAKING);
            }}
            activeOpacity={0.7}
          >
            <IconHeart size={rem(19)} color={colors.secondaryText} />
            <Text style={styles.navTabLabel}>{t('nav.match')}</Text>
          </TouchableOpacity>

          {/* Tab 4: Numerology */}
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => {
              setActiveTab('Numerology');
              navigation.navigate(ROUTES.NUMEROLOGY_INTRO);
            }}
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
            onPress={() => {
              setActiveTab('More');
              navigation.navigate(ROUTES.MORE);
            }}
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
    backgroundColor: 'rgba(255, 248, 235, 0.05)',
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
  headerSubtitle: {
    fontFamily: fontFamily.subtitle,
    fontSize: rem(14.5),
    fontWeight: '600',
    color: colors.secondaryText,
    lineHeight: rem(20),
    textAlign: 'center',
    paddingHorizontal: vw(3),
    marginBottom: vh(1.6),
  },

  // ==================== SCROLL CONTENT ====================
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: rem(95),
  },

  // ==================== REPORT CARD ====================
  reportCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.lightParchment,
    borderRadius: rem(15),
    borderWidth: 1.2,
    borderColor: colors.antiqueGold,
    paddingHorizontal: vw(3.2),
    paddingVertical: vh(1.1),
    marginBottom: vh(1.2),
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 1.5 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  thumbContainer: {
    width: rem(64),
    height: rem(42),
    borderRadius: rem(8),
    overflow: 'hidden',
    backgroundColor: colors.lightParchment,
    borderWidth: 1,
    borderColor: 'rgba(198, 155, 72, 0.35)',
    marginRight: vw(3),
  },
  thumbImage: {
    width: '100%',
    height: '100%',
  },
  reportTextBox: {
    flex: 1,
    justifyContent: 'center',
  },
  reportTitle: {
    fontFamily: fontFamily.title,
    fontSize: rem(16),
    fontWeight: '700',
    color: colors.primaryText,
    letterSpacing: 0.2,
  },
  reportDesc: {
    fontFamily: fontFamily.subtitle,
    fontSize: rem(13),
    fontWeight: '600',
    color: colors.secondaryText,
    lineHeight: rem(18),
    marginTop: 3,
  },
  chevronBox: {
    paddingLeft: vw(1.5),
    alignItems: 'center',
    justifyContent: 'center',
  },

  // ==================== HERO LANDSCAPE BANNER ====================
  heroLandscapeCard: {
    width: '100%',
    height: rem(130),
    borderRadius: rem(16),
    overflow: 'hidden',
    marginTop: vh(0.4),
    marginBottom: vh(1),
    borderWidth: 1.2,
    borderColor: 'rgba(212, 168, 83, 0.45)',
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.12,
    shadowRadius: 4,
    elevation: 3,
  },
  landscapeBg: {
    width: '100%',
    height: '100%',
    justifyContent: 'flex-end',
    padding: vw(2.5),
  },
  landscapeBgImg: {
    opacity: 0.95,
  },
  personalizedCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.darkTeal,
    borderRadius: rem(14),
    borderWidth: 1.2,
    borderColor: colors.antiqueGold,
    paddingHorizontal: vw(3.2),
    paddingVertical: vh(1.2),
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 4,
  },
  certIconBox: {
    width: rem(34),
    height: rem(38),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: vw(2.5),
  },
  certIconImage: {
    width: rem(32),
    height: rem(36),
  },
  certTextBox: {
    flex: 1,
    justifyContent: 'center',
  },
  certTitle: {
    fontFamily: fontFamily.title,
    fontSize: rem(15.5),
    fontWeight: '700',
    color: colors.goldLight,
    letterSpacing: 0.2,
  },
  certSubtitle: {
    fontFamily: fontFamily.subtitle,
    fontSize: rem(12.5),
    fontWeight: '600',
    color: colors.border,
    lineHeight: rem(17),
    marginTop: 3,
  },
  certChevronBox: {
    paddingLeft: vw(1.5),
    alignItems: 'center',
    justifyContent: 'center',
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

export default ReportsScreen;
