/**
 * CompatibilityReportScreen Component
 * Step 2: "Compatibility Report" matching the exact design:
 * - Top Header: Circular antique back button, serif "Compatibility Report" title & circular share button
 * - Hero Illustration: Classical divine Vedic couple with golden aura halo and floral branches
 * - "Overall Compatibility" Card: 82% highlighted with golden lotus emblems and description
 * - 2x2 Grid Breakdown Cards:
 *   1. 90% Emotional Connection (Ruby Heart)
 *   2. 78% Values & Beliefs (Botanical Sprig)
 *   3. 76% Marriage Prospects (Interlocking Golden Rings)
 *   4. 84% Long-term Harmony (Golden Blooming Lotus)
 * - CTA Button: "View Detailed Analysis →" in deep teal with gold rim
 * - Fixed Bottom Navigation: Active "Match" tab with circular dark badge & white heart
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
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { images } from '../../assets/images';
import { fontFamily } from '../../theme/typography';
import colors from '../../theme/colors';
import { vw, vh, rem } from '../../theme/responsive';
import { ROUTES } from '../../navigation/navigationTypes';
import { useMatchmakingStore } from '../../store/matchmakingStore';
import { POPUP_COLORS, VedicPopupFrame } from '../../components/common/VedicPopupFrame';
import { useTranslation } from '../../i18n';
import matchmakingReportPdfService from '../../services/matchmakingReportPdfService';
import {
  IconHomeFilled,
  IconChakra,
  IconHeart,
  IconNumerologyTab,
  IconMenuTab,
  IconShare,
  IconDownload,
  IconFilePdf,
  IconRubyHeart,
  IconLeaf,
  IconMatchRings,
  IconLotusGold,
} from '../../components/common/VedicIcons';

export const CompatibilityReportScreen = ({ navigation, route }) => {
  const insets = useSafeAreaInsets();
  const { t, td, language } = useTranslation();
  const [isReportActionLoading, setIsReportActionLoading] = useState(false);
  const lastMatchResult = useMatchmakingStore((state) => state.lastMatchResult);
  const matchResult = route?.params?.matchResult || lastMatchResult;

  const userName = route?.params?.userName || matchResult?.person1?.name || 'Seeker';
  const partnerName = route?.params?.partnerName || matchResult?.person2?.name || 'Partner';
  const overallScore = matchResult?.overall?.percentage || route?.params?.overallScore || '89%';
  const verdictDescription = matchResult?.overall?.verdictDescription
    ? td(matchResult.overall.verdictDescription)
    : t('matchmaking.defaultVerdict');

  const renderHighlightIcon = (icon) => {
    switch (icon) {
      case 'ruby_heart':
        return <IconRubyHeart size={rem(28)} />;
      case 'leaf':
        return <IconLeaf size={rem(26)} color={colors.success} />;
      case 'match_rings':
        return <IconMatchRings size={rem(28)} color={colors.antiqueGold} />;
      case 'lotus_gold':
        return <IconLotusGold size={rem(28)} color={colors.antiqueGold} />;
      default:
        return <IconLotusGold size={rem(28)} color={colors.antiqueGold} />;
    }
  };

  const defaultHighlights = [
    { id: 'emotional', title: t('matchmaking.emotionalConnection'), score: '90%', icon: 'ruby_heart' },
    { id: 'values', title: t('matchmaking.valuesBeliefs'), score: '78%', icon: 'leaf' },
    { id: 'marriage', title: t('matchmaking.marriageProspects'), score: '76%', icon: 'match_rings' },
    { id: 'harmony', title: t('matchmaking.longTermHarmony'), score: '84%', icon: 'lotus_gold' },
  ];

  const highlights = (matchResult?.highlights && matchResult.highlights.length >= 4)
    ? matchResult.highlights.map((h) => ({ ...h, title: td(h.title) }))
    : defaultHighlights;

  const row1 = highlights.slice(0, 2);
  const row2 = highlights.slice(2, 4);

  const handleBack = () => {
    if (navigation?.canGoBack?.()) {
      navigation.goBack();
    } else {
      navigation.navigate(ROUTES.MATCHMAKING);
    }
  };

  const handleViewDetailedAnalysis = () => {
    navigation.navigate(ROUTES.COMPATIBILITY_DETAILS, {
      userName,
      partnerName,
      overallScore,
      matchId: matchResult?.matchId || route?.params?.matchId,
      matchResult,
      person1: route?.params?.person1,
      person2: route?.params?.person2,
    });
  };

  const getReportRequestOptions = () => ({
    matchId: matchResult?.matchId || route?.params?.matchId,
    person1: route?.params?.person1,
    person2: route?.params?.person2,
    userName,
    userDob: route?.params?.userDob,
    userTob: route?.params?.userTob,
    userPob: route?.params?.userPob,
    partnerName,
    partnerDob: route?.params?.partnerDob,
    partnerTob: route?.params?.partnerTob,
    partnerPob: route?.params?.partnerPob,
    language,
  });

  const handleOpenFullMatchmakingReport = () => {
    navigation.navigate(ROUTES.MATCHMAKING_REPORT_VIEWER, getReportRequestOptions());
  };

  const handleDownloadFullMatchmakingReport = async () => {
    if (isReportActionLoading) return;
    try {
      setIsReportActionLoading(true);
      await matchmakingReportPdfService.downloadReportPdf(getReportRequestOptions());
    } catch (err) {
      Alert.alert(t('matchmaking.downloadReportTitle'), t('matchmaking.downloadError'));
    } finally {
      setIsReportActionLoading(false);
    }
  };

  const handleShareFullMatchmakingReport = async () => {
    if (isReportActionLoading) return;
    try {
      setIsReportActionLoading(true);
      await matchmakingReportPdfService.shareReportPdf(getReportRequestOptions());
    } catch (err) {
      Alert.alert(t('matchmaking.shareReport'), t('matchmaking.downloadError'));
    } finally {
      setIsReportActionLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar translucent backgroundColor="transparent" barStyle="dark-content" />

      <ImageBackground
        source={images.compatibilityReportBg || images.partnerDetailsBg || images.kundaliBg}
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
          {/* Top Header Bar: Circular Back Button, Title & Action Buttons */}
          <View style={styles.headerBar}>
            <TouchableOpacity
              style={styles.headerButtonCircle}
              onPress={handleBack}
              activeOpacity={0.75}
              hitSlop={{ top: 14, bottom: 14, left: 14, right: 14 }}
              accessibilityRole="button"
              accessibilityLabel={t('common.back')}
            >
              <Text style={styles.backButtonText}>←</Text>
            </TouchableOpacity>

            <Text style={styles.headerTitle}>{t('matchmaking.reportTitle')}</Text>

            <View style={{ width: rem(38) }} />
          </View>

          {/* Scrollable Content Container */}
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Couple Artwork Clearance Space to let background illustration shine through */}
            <View style={styles.heroArtworkSpace} />

            {/* Central "Overall Compatibility" Card with Lotus Wings */}
            <View style={styles.overallWrapper}>
              {/* Left Lotus Wing */}
              <View style={styles.lotusWingLeft} pointerEvents="none">
                <IconLotusGold size={rem(36)} color={colors.antiqueGold} />
              </View>

              {/* Main Parchment Card */}
              <View style={styles.overallCard}>
                {/* Ornate Corner Accents */}
                <View style={[styles.cornerAccent, styles.cornerTL]} />
                <View style={[styles.cornerAccent, styles.cornerTR]} />
                <View style={[styles.cornerAccent, styles.cornerBL]} />
                <View style={[styles.cornerAccent, styles.cornerBR]} />

                <Text style={styles.overallCardHeading}>{t('matchmaking.overallCompatibility')}</Text>
                <Text style={styles.overallScoreText}>{overallScore}</Text>
                <Text style={styles.overallDescription}>
                  {verdictDescription || t('matchmaking.defaultVerdict')}
                </Text>
              </View>

              {/* Right Lotus Wing */}
              <View style={styles.lotusWingRight} pointerEvents="none">
                <IconLotusGold size={rem(36)} color={colors.antiqueGold} />
              </View>
            </View>

            {/* 2x2 Grid Breakdown Cards */}
            <View style={styles.metricsGrid}>
              {/* Row 1 */}
              <View style={styles.metricsRow}>
                {row1.map((item, idx) => (
                  <View key={item.id || `h1-${idx}`} style={styles.metricCard}>
                    <View style={styles.metricIconBox}>
                      {renderHighlightIcon(item.icon || item.iconType)}
                    </View>
                    <View style={styles.metricTextBox}>
                      <Text style={styles.metricScore}>{item.score}</Text>
                      <Text style={styles.metricLabel}>{item.title}</Text>
                    </View>
                  </View>
                ))}
              </View>

              {/* Row 2 */}
              <View style={styles.metricsRow}>
                {row2.map((item, idx) => (
                  <View key={item.id || `h2-${idx}`} style={styles.metricCard}>
                    <View style={styles.metricIconBox}>
                      {renderHighlightIcon(item.icon || item.iconType)}
                    </View>
                    <View style={styles.metricTextBox}>
                      <Text style={styles.metricScore}>{item.score}</Text>
                      <Text style={styles.metricLabel}>{item.title}</Text>
                    </View>
                  </View>
                ))}
              </View>
            </View>

            {/* Primary Action Button: "View Detailed Analysis →" */}
            <TouchableOpacity
              style={styles.detailedAnalysisButton}
              onPress={handleViewDetailedAnalysis}
              activeOpacity={0.88}
            >
              <Text style={styles.detailedAnalysisText}>{t('matchmaking.viewDetailedAnalysis')}</Text>
              <Text style={styles.detailedAnalysisArrow}>→</Text>
            </TouchableOpacity>

            {/* Full 26-Section Matchmaking Report Section */}
            <View style={styles.fullReportSectionCard}>
              <View style={styles.fullReportHeaderRow}>
                <IconFilePdf size={rem(22)} color={colors.deepTeal} />
                <View style={styles.fullReportHeaderTextBox}>
                  <Text style={styles.fullReportTitle}>
                    {t('matchmaking.fullReportSectionTitle', '26-Section Matchmaking Report')}
                  </Text>
                  <Text style={styles.fullReportSubtitle}>
                    {t('matchmaking.fullReportSectionSub', 'View complete D1/D9 charts, Ashtakoota, Doshas & Verdict PDF')}
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                style={styles.fullReportViewButton}
                onPress={handleOpenFullMatchmakingReport}
                activeOpacity={0.88}
              >
                <Text style={styles.fullReportViewButtonText}>
                  {t('matchmaking.viewFullReportBtn', 'View Matchmaking Report')}
                </Text>
                <Text style={styles.fullReportViewArrow}>→</Text>
              </TouchableOpacity>

              <View style={styles.fullReportActionsRow}>
                <TouchableOpacity
                  style={styles.fullReportMiniBtnGold}
                  onPress={handleDownloadFullMatchmakingReport}
                  disabled={isReportActionLoading}
                  activeOpacity={0.85}
                >
                  {isReportActionLoading ? (
                    <ActivityIndicator size="small" color={colors.lightParchment} />
                  ) : (
                    <>
                      <IconDownload size={rem(14)} color={colors.lightParchment} />
                      <Text style={styles.fullReportMiniBtnGoldText}>{t('common.downloadPdf', 'Download PDF')}</Text>
                    </>
                  )}
                </TouchableOpacity>
                <TouchableOpacity
                  style={styles.fullReportMiniBtnTeal}
                  onPress={handleShareFullMatchmakingReport}
                  disabled={isReportActionLoading}
                  activeOpacity={0.85}
                >
                  <IconShare size={rem(14)} color={colors.deepTeal} />
                  <Text style={styles.fullReportMiniBtnTealText}>{t('common.share', 'Share')}</Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
        </View>

        {/* Fixed Vedic Bottom Navigation Bar */}
        <View
          style={[
            styles.bottomNavBar,
            { paddingBottom: Math.max(insets.bottom, vh(1)) + 2 },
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

          {/* Tab 3: Match (Active Screen) */}
          <TouchableOpacity style={styles.navTab} activeOpacity={0.7}>
            <View style={styles.activeNavBadge}>
              <IconHeart size={rem(18)} color={colors.white} filled={true} />
            </View>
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
            <IconMenuTab size={rem(21)} color={colors.secondaryText} />
            <Text style={styles.navTabLabel}>{t('nav.more')}</Text>
          </TouchableOpacity>
        </View>

        {/* Loading Overlay when generating PDF Report */}
        {isReportActionLoading && (
          <View style={styles.generatingModalOverlay}>
            <View style={styles.generatingModalWrap}>
              <VedicPopupFrame contentStyle={styles.generatingModalBox}>
                <ActivityIndicator size="large" color={POPUP_COLORS.mahoganyFill} />
                <Text style={styles.generatingTitle}>{t('matchmaking.preparingPdfTitle')}</Text>
                <Text style={styles.generatingSubtitle}>
                  {t('matchmaking.preparingPdfSub')}
                </Text>
              </VedicPopupFrame>
            </View>
          </View>
        )}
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
  headerActionsGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerButtonCircle: {
    width: rem(40),
    height: rem(40),
    borderRadius: rem(20),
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
    fontSize: rem(22.5),
    fontWeight: '700',
    color: colors.primaryText,
    letterSpacing: 0.2,
    textAlign: 'center',
  },

  // ==================== SCROLL VIEW ====================
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: rem(95),
  },

  // Clearance for couple artwork
  heroArtworkSpace: {
    height: vh(23.5),
    minHeight: rem(175),
  },

  // ==================== OVERALL COMPATIBILITY CARD ====================
  overallWrapper: {
    position: 'relative',
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: vh(1.6),
  },
  lotusWingLeft: {
    position: 'absolute',
    left: -vw(2.5),
    top: '38%',
    zIndex: 2,
  },
  lotusWingRight: {
    position: 'absolute',
    right: -vw(2.5),
    top: '38%',
    zIndex: 2,
  },
  overallCard: {
    width: '100%',
    backgroundColor: colors.lightParchment,
    borderRadius: rem(16),
    borderWidth: 1.2,
    borderColor: colors.antiqueGold,
    paddingHorizontal: vw(5),
    paddingVertical: vh(2.2),
    alignItems: 'center',
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 5,
    elevation: 3,
  },
  cornerAccent: {
    position: 'absolute',
    width: 10,
    height: 10,
    borderColor: 'rgba(212, 168, 83, 0.65)',
  },
  cornerTL: {
    top: 6,
    left: 6,
    borderTopWidth: 1,
    borderLeftWidth: 1,
  },
  cornerTR: {
    top: 6,
    right: 6,
    borderTopWidth: 1,
    borderRightWidth: 1,
  },
  cornerBL: {
    bottom: 6,
    left: 6,
    borderBottomWidth: 1,
    borderLeftWidth: 1,
  },
  cornerBR: {
    bottom: 6,
    right: 6,
    borderBottomWidth: 1,
    borderRightWidth: 1,
  },
  overallCardHeading: {
    fontFamily: fontFamily.title,
    fontSize: rem(17.5),
    fontWeight: '700',
    color: colors.primaryText,
    textAlign: 'center',
    letterSpacing: 0.2,
  },
  overallScoreText: {
    fontFamily: fontFamily.numbers,
    fontSize: rem(44),
    fontWeight: '700',
    color: colors.primaryTeal,
    textAlign: 'center',
    letterSpacing: -0.5,
    marginVertical: vh(0.4),
  },
  overallDescription: {
    fontFamily: fontFamily.subtitle,
    fontSize: rem(14.5),
    fontWeight: '600',
    color: colors.secondaryText,
    textAlign: 'center',
    lineHeight: rem(21),
    paddingHorizontal: vw(2),
  },

  // ==================== 2x2 METRICS GRID ====================
  metricsGrid: {
    gap: vh(1.2),
    marginBottom: vh(1.6),
  },
  metricsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: vw(2.5),
  },
  metricCard: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.lightParchment,
    borderRadius: rem(14),
    borderWidth: 1.2,
    borderColor: colors.antiqueGold,
    paddingHorizontal: vw(2.8),
    paddingVertical: vh(1.2),
    minHeight: rem(64),
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 1.5 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  metricIconBox: {
    width: rem(34),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: vw(2.2),
  },
  metricTextBox: {
    flex: 1,
    justifyContent: 'center',
  },
  metricScore: {
    fontFamily: fontFamily.numbers,
    fontSize: rem(17.5),
    fontWeight: '700',
    color: colors.primaryText,
    letterSpacing: 0.2,
  },
  metricLabel: {
    fontFamily: fontFamily.subtitle,
    fontSize: rem(13),
    fontWeight: '600',
    color: colors.secondaryText,
    marginTop: 2,
    lineHeight: rem(17.5),
  },

  // ==================== CTA BUTTON ====================
  detailedAnalysisButton: {
    width: '100%',
    height: rem(50),
    borderRadius: rem(25),
    backgroundColor: colors.darkTeal,
    borderWidth: 1.2,
    borderColor: colors.antiqueGold,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: vw(2),
    marginTop: vh(0.4),
    marginBottom: vh(1),
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  detailedAnalysisText: {
    fontFamily: fontFamily.title,
    fontSize: rem(15.5),
    fontWeight: '700',
    color: colors.lightParchment,
    letterSpacing: 0.3,
  },
  detailedAnalysisArrow: {
    fontSize: rem(18),
    color: colors.lightParchment,
    fontWeight: '700',
    marginTop: -2,
  },
  secondaryActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: vw(2.5),
    marginTop: vh(0.4),
    marginBottom: vh(1.2),
  },
  pdfDownloadButton: {
    flex: 1,
    height: vh(4.8),
    minHeight: rem(42),
    borderRadius: rem(22),
    backgroundColor: colors.antiqueGold,
    borderWidth: 1,
    borderColor: 'rgba(255, 255, 255, 0.4)',
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: vw(1.8),
    shadowColor: colors.antiqueGold,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.22,
    shadowRadius: 4,
    elevation: 3,
  },
  pdfDownloadText: {
    fontFamily: fontFamily.button,
    fontSize: rem(13.8),
    fontWeight: '700',
    color: colors.lightParchment,
    letterSpacing: 0.2,
  },
  shareReportSecondaryButton: {
    flex: 1,
    height: vh(4.8),
    minHeight: rem(42),
    borderRadius: rem(22),
    backgroundColor: 'rgba(248, 238, 222, 0.95)',
    borderWidth: 1.2,
    borderColor: colors.antiqueGold,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: vw(1.8),
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 1.5 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  shareReportSecondaryText: {
    fontFamily: fontFamily.button,
    fontSize: rem(13.8),
    fontWeight: '700',
    color: colors.deepTeal,
    letterSpacing: 0.2,
  },
  fullReportSectionCard: {
    marginTop: vh(0.8),
    marginBottom: vh(1.6),
    backgroundColor: colors.lightParchment,
    borderRadius: rem(16),
    borderWidth: 1.2,
    borderColor: colors.antiqueGold,
    padding: vw(4),
    gap: vh(1.1),
  },
  fullReportHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: vw(2.8),
  },
  fullReportHeaderTextBox: { flex: 1 },
  fullReportTitle: {
    fontFamily: fontFamily.title,
    fontSize: rem(16),
    fontWeight: '700',
    color: colors.primaryText,
  },
  fullReportSubtitle: {
    fontFamily: fontFamily.body,
    fontSize: rem(12.5),
    color: colors.secondaryText,
    marginTop: 2,
  },
  fullReportViewButton: {
    height: rem(44),
    borderRadius: rem(22),
    backgroundColor: colors.darkTeal,
    borderWidth: 1,
    borderColor: colors.antiqueGold,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: vw(2),
  },
  fullReportViewButtonText: {
    fontFamily: fontFamily.button,
    fontSize: rem(14.5),
    fontWeight: '700',
    color: colors.lightParchment,
  },
  fullReportViewArrow: {
    fontSize: rem(16),
    fontWeight: '700',
    color: colors.lightParchment,
  },
  fullReportActionsRow: {
    flexDirection: 'row',
    gap: vw(2.5),
  },
  fullReportMiniBtnGold: {
    flex: 1,
    height: rem(38),
    borderRadius: rem(19),
    backgroundColor: colors.antiqueGold,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: vw(1.5),
  },
  fullReportMiniBtnGoldText: {
    fontFamily: fontFamily.button,
    fontSize: rem(13),
    fontWeight: '700',
    color: colors.lightParchment,
  },
  fullReportMiniBtnTeal: {
    flex: 1,
    height: rem(38),
    borderRadius: rem(19),
    backgroundColor: 'rgba(248, 238, 222, 0.95)',
    borderWidth: 1,
    borderColor: colors.antiqueGold,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: vw(1.5),
  },
  fullReportMiniBtnTealText: {
    fontFamily: fontFamily.button,
    fontSize: rem(13),
    fontWeight: '700',
    color: colors.deepTeal,
  },
  generatingModalOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: POPUP_COLORS.backdrop,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 999,
    paddingHorizontal: vw(7),
  },
  generatingModalWrap: {
    width: '100%',
    maxWidth: rem(340),
  },
  generatingModalBox: {
    paddingVertical: vh(3),
    paddingHorizontal: vw(5),
    alignItems: 'center',
  },
  generatingTitle: {
    fontFamily: fontFamily.title,
    fontSize: rem(19),
    fontWeight: '700',
    color: POPUP_COLORS.titleText,
    marginTop: vh(1.6),
    textAlign: 'center',
  },
  generatingSubtitle: {
    fontFamily: fontFamily.body,
    fontSize: rem(14),
    fontWeight: '500',
    color: POPUP_COLORS.bodyText,
    marginTop: vh(0.8),
    textAlign: 'center',
    lineHeight: rem(20),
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

export default CompatibilityReportScreen;
