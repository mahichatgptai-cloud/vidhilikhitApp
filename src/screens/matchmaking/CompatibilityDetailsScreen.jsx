/**
 * CompatibilityDetailsScreen Component
 * Step 3: "Compatibility Details" with fully dynamic API integration (Flow 5.2):
 * - Top Header: Circular antique back button & serif "Compatibility Details" title
 * - Dynamic Detailed Compatibility Aspects (Emotional, Mental, Values, Marriage, Financial, Physical, Harmony)
 * - Ashtakoota 36 Guna Milan breakdown table (Varna, Vashya, Tara, Yoni, Graha Maitri, Gana, Bhakoot, Nadi)
 * - Bottom Highlight Banner: Dynamic "Overall Recommendation" with golden sunburst emblem
 * - Fixed Bottom Navigation: Active "Match" tab with circular dark badge & white heart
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
  Alert,
  Share,
  Linking,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { images } from '../../assets/images';
import { fontFamily } from '../../theme/typography';
import colors from '../../theme/colors';
import { vw, vh, rem } from '../../theme/responsive';
import { ROUTES } from '../../navigation/navigationTypes';
import { useMatchmakingStore } from '../../store/matchmakingStore';
import { useProfileStore } from '../../store/profileStore';
import { useAuthStore } from '../../store/authStore';
import { useReportsStore } from '../../store/reportsStore';
import { POPUP_COLORS, VedicPopupFrame } from '../../components/common/VedicPopupFrame';
import { useTranslation } from '../../i18n';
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
  IconLotusGold,
  IconSunFace,
  IconMatchRings,
  IconLeaf,
  IconMoonCrescent,
  IconStarSparkle,
  IconSunSurya,
} from '../../components/common/VedicIcons';

const DEFAULT_COMPATIBILITY_ITEMS = [
  {
    id: 'emotional',
    title: 'Emotional Connection',
    score: '90%',
    description: 'Strong emotional understanding and support between both individuals.',
    iconType: 'ruby_heart',
    details: 'The moon and water elements harmonize exceptionally well, creating intuitive empathy and emotional resilience in the relationship.',
  },
  {
    id: 'mental',
    title: 'Mental Compatibility',
    score: '76%',
    description: 'Good alignment in thinking, communication and approach to life.',
    iconType: 'lotus_gold',
    details: 'Mercury positions encourage open intellectual discussions, joint problem solving, and mutual respect for individual perspectives.',
  },
  {
    id: 'values',
    title: 'Values & Beliefs',
    score: '78%',
    description: 'Similar views on family, traditions and important life values.',
    iconType: 'sun_face',
    details: 'Shared spiritual orientation, family cultural heritage, and harmonious ethical outlook facilitate long-term familial peace.',
  },
  {
    id: 'marriage',
    title: 'Marriage Prospects',
    score: '76%',
    description: 'Favorable indications for a stable and harmonious marriage.',
    iconType: 'match_rings',
    details: '7th house and Venus placements predict enduring commitment, reciprocal loyalty, and auspicious matrimonial milestones.',
  },
  {
    id: 'financial',
    title: 'Financial Harmony',
    score: '72%',
    description: 'Complementary approach towards finances and material stability.',
    iconType: 'leaf',
    details: 'Balanced wealth accumulation, prudent expenditure management, and collaborative financial aspirations.',
  },
  {
    id: 'physical',
    title: 'Physical Compatibility',
    score: '80%',
    description: 'Strong physical attraction and comfort with each other.',
    iconType: 'moon_crescent',
    details: 'Yoni Koota affinity indicates strong magnetic attraction, reciprocal comfort, and vibrant intimacy.',
  },
  {
    id: 'harmony',
    title: 'Long-term Harmony',
    score: '84%',
    description: 'Positive indications for a peaceful and fulfilling future together.',
    iconType: 'star_sparkle',
    details: 'Jupiter and 9th house blessings bestow enduring grace, mutual growth, and profound lifelong fulfillment.',
  },
];

export const CompatibilityDetailsScreen = ({ navigation, route }) => {
  const insets = useSafeAreaInsets();
  const { t, td, language } = useTranslation();
  const [expandedId, setExpandedId] = useState(null);
  const [isGenerating, setIsGenerating] = useState(false);
  const generateAndFetchPdfUrl = useReportsStore((state) => state.generateAndFetchPdfUrl);
  const profileStoreActiveId = useProfileStore((state) => state.activeProfileId);
  const authStoreActiveId = useAuthStore((state) => state.activeProfileId);
  const activeProfileId = profileStoreActiveId || authStoreActiveId;

  const matchId = route?.params?.matchId || useMatchmakingStore.getState().lastMatchResult?.matchId;
  const matchDetails = useMatchmakingStore((state) => state.matchDetails);
  const fetchMatchDetails = useMatchmakingStore((state) => state.fetchMatchDetails);
  const isLoading = useMatchmakingStore((state) => state.isLoading);

  const userName = route?.params?.userName || 'Seeker';
  const partnerName = route?.params?.partnerName || 'Partner';
  const overallScore = route?.params?.overallScore || '89%';

  useEffect(() => {
    if (matchId) {
      fetchMatchDetails(matchId);
    }
  }, [matchId, fetchMatchDetails, language]);

  const localizedAspectTitles = {
    emotional: t('matchmaking.emotionalConnection'),
    mental: t('matchmaking.mentalCompatibility'),
    values: t('matchmaking.valuesBeliefs'),
    marriage: t('matchmaking.marriageProspects'),
    financial: t('matchmaking.financialHarmony'),
    physical: t('matchmaking.physicalCompatibility'),
    harmony: t('matchmaking.longTermHarmony'),
  };

  const items = (matchDetails?.detailedAspects && matchDetails.detailedAspects.length > 0)
    ? matchDetails.detailedAspects.map((item) => ({
        ...item,
        title: td(item.title),
        description: td(item.description),
        details: item.details ? td(item.details) : item.details,
      }))
    : DEFAULT_COMPATIBILITY_ITEMS.map((item) => ({
        ...item,
        title: localizedAspectTitles[item.id] || item.title,
      }));

  const ashtakootaGunas = matchDetails?.ashtakootaGunas || [];
  const recommendation = matchDetails?.overallRecommendation;

  const handleBack = () => {
    if (navigation?.canGoBack?.()) {
      navigation.goBack();
    } else {
      navigation.navigate(ROUTES.COMPATIBILITY_REPORT);
    }
  };

  const handleDownloadPdf = async () => {
    try {
      setIsGenerating(true);
      const res = await generateAndFetchPdfUrl('matchmaking', activeProfileId);
      setIsGenerating(false);
      const pdfUrl =
        res?.downloadUrl ||
        `https://cdn.vidhilikhit.net/generated-reports/${activeProfileId || 'user'}_matchmaking_report.pdf`;

      const supported = await Linking.canOpenURL(pdfUrl).catch(() => true);
      if (supported) {
        await Linking.openURL(pdfUrl);
      } else {
        Alert.alert('Matchmaking Report URL', pdfUrl);
      }
    } catch (err) {
      console.error('Download matchmaking pdf error:', err);
      setIsGenerating(false);
      Alert.alert(
        t('matchmaking.downloadReportTitle'),
        t('matchmaking.downloadError')
      );
    }
  };

  const handleShare = async () => {
    try {
      setIsGenerating(true);
      const res = await generateAndFetchPdfUrl('matchmaking', activeProfileId);
      setIsGenerating(false);
      const pdfUrl =
        res?.downloadUrl ||
        `https://cdn.vidhilikhit.net/generated-reports/${activeProfileId || 'user'}_matchmaking_report.pdf`;

      let gunasBreakdownText = '';
      if (Array.isArray(ashtakootaGunas) && ashtakootaGunas.length > 0) {
        gunasBreakdownText =
          '\n\n⚖️ Ashtakoota 36 Guna Milan:\n' +
          ashtakootaGunas
            .map((g) => `• ${g.koota}: ${g.obtained} / ${g.maxPoints} pts`)
            .join('\n');
      }

      let aspectsText = '';
      if (Array.isArray(items) && items.length > 0) {
        aspectsText =
          '\n\n💫 Key Compatibility Aspects:\n' +
          items
            .slice(0, 5)
            .map((item) => `• ${item.title}: ${item.score}`)
            .join('\n');
      }

      const recText = recommendation
        ? `\n\n🕊️ Recommendation: ${recommendation.title || 'Auspicious'}\n${recommendation.summary || recommendation.verdict || ''}`
        : '';

      const shareMessage = `🕉️ Vidhilikhit Vedic Matchmaking Detailed Report
━━━━━━━━━━━━━━━━━━━━
💑 Celestial Match Between:
${userName} & ${partnerName}
⭐ Overall Score: ${overallScore}${recText}${gunasBreakdownText}${aspectsText}

📄 Download Complete Vedic PDF Report:
${pdfUrl}
━━━━━━━━━━━━━━━━━━━━
Calculated with high precision on Vidhilikhit Vedic Astrology`;

      await Share.share({
        title: `${userName} & ${partnerName} Detailed Compatibility`,
        message: shareMessage,
        url: pdfUrl,
      });
    } catch (err) {
      console.warn('Share detailed matchmaking report error:', err);
    } finally {
      setIsGenerating(false);
    }
  };

  const toggleExpand = (id, item) => {
    if (expandedId === id) {
      setExpandedId(null);
    } else {
      setExpandedId(id);
    }
  };

  const renderIcon = (type) => {
    switch (type) {
      case 'ruby_heart':
        return <IconRubyHeart size={rem(32)} />;
      case 'lotus_gold':
        return <IconLotusGold size={rem(30)} color={colors.antiqueGold} />;
      case 'sun_face':
        return <IconSunFace size={rem(32)} color={colors.antiqueGold} />;
      case 'match_rings':
        return <IconMatchRings size={rem(30)} color={colors.antiqueGold} />;
      case 'leaf':
        return <IconLeaf size={rem(28)} color={colors.success} />;
      case 'moon_crescent':
        return <IconMoonCrescent size={rem(30)} color={colors.cosmicBlue} />;
      case 'star_sparkle':
        return <IconStarSparkle size={rem(28)} color={colors.antiqueGold} />;
      default:
        return <IconStarSparkle size={rem(28)} color={colors.antiqueGold} />;
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar translucent backgroundColor="transparent" barStyle="dark-content" />

      <ImageBackground
        source={images.compatibilityDetailsBg || images.partnerDetailsBg || images.kundaliBg}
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
              style={styles.backButtonCircle}
              onPress={handleBack}
              activeOpacity={0.75}
              hitSlop={{ top: 14, bottom: 14, left: 14, right: 14 }}
              accessibilityRole="button"
              accessibilityLabel={t('common.back')}
            >
              <Text style={styles.backButtonText}>←</Text>
            </TouchableOpacity>

            <Text style={styles.headerTitle}>{t('matchmaking.detailsTitle')}</Text>

            <View style={{ width: rem(38) }} />
          </View>

          {/* Loading Indicator */}
          {isLoading && !matchDetails && (
            <View style={styles.loadingContainer}>
              <ActivityIndicator size="small" color={colors.antiqueGold} />
              <Text style={styles.loadingText}>{t('matchmaking.fetchingAshtakoota')}</Text>
            </View>
          )}

          {/* Scrollable Detailed Compatibility Cards List */}
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {items.map((item) => {
              const isExpanded = expandedId === item.id;
              return (
                <TouchableOpacity
                  key={item.id}
                  style={[
                    styles.compatibilityCard,
                    isExpanded && styles.compatibilityCardExpanded,
                  ]}
                  onPress={() => toggleExpand(item.id, item)}
                  activeOpacity={0.75}
                >
                  <View style={styles.cardHeaderRow}>
                    {/* Left Vedic Medallion Icon */}
                    <View style={styles.cardIconBox}>
                      {renderIcon(item.iconType || item.icon)}
                    </View>

                    {/* Right Content */}
                    <View style={styles.cardContentCol}>
                      <View style={styles.cardTopRow}>
                        <Text style={styles.cardTitleText}>{item.title}</Text>
                        <View style={styles.scoreChevronRow}>
                          <Text style={styles.scoreText}>{item.score}</Text>
                          <Text style={styles.chevronDownText}>
                            {isExpanded ? '⌃' : '⌄'}
                          </Text>
                        </View>
                      </View>

                      <Text style={styles.cardDescText}>{item.description}</Text>
                    </View>
                  </View>

                  {/* Expanded In-Depth Parashari Commentary */}
                  {isExpanded && item.details ? (
                    <View style={styles.expandedDetailsBox}>
                      <Text style={styles.expandedDetailsText}>{item.details}</Text>
                    </View>
                  ) : null}
                </TouchableOpacity>
              );
            })}

            {/* Ashtakoota 36 Gunas Table Card */}
            {ashtakootaGunas.length > 0 && (
              <View style={styles.ashtakootaCard}>
                <Text style={styles.ashtakootaTitle}>{t('matchmaking.ashtakootaTitle')}</Text>
                <View style={styles.ashtakootaDivider} />
                {ashtakootaGunas.map((g, idx) => (
                  <View
                    key={g.koota || idx}
                    style={[
                      styles.gunaRow,
                      idx !== ashtakootaGunas.length - 1 && styles.gunaRowBorder,
                    ]}
                  >
                    <View style={styles.gunaColLeft}>
                      <Text style={styles.gunaNameText}>{td(g.koota)}</Text>
                      {g.description ? (
                        <Text style={styles.gunaDescText}>{td(g.description)}</Text>
                      ) : null}
                    </View>
                    <View style={styles.gunaBadge}>
                      <Text style={styles.gunaPointsText}>
                        {g.obtained} / {g.maxPoints} {t('matchmaking.pts')}
                      </Text>
                    </View>
                  </View>
                ))}
              </View>
            )}

            {/* Bottom Highlight Banner: "Overall Recommendation" */}
            <TouchableOpacity
              style={styles.recommendationBanner}
              activeOpacity={0.88}
              onPress={() =>
                Alert.alert(
                  recommendation?.title ? td(recommendation.title) : t('matchmaking.overallVedicRec'),
                  recommendation
                    ? `${td(recommendation.verdict)}\n\n${td(recommendation.summary)}`
                    : t('matchmaking.defaultRecDesc')
                )
              }
            >
              <View style={styles.recommendationIconBox}>
                <IconSunSurya size={rem(34)} color={colors.goldLight} />
              </View>

              <View style={styles.recommendationTextBox}>
                <Text style={styles.recommendationTitle}>
                  {recommendation?.title ? td(recommendation.title) : t('matchmaking.overallRecommendation')}
                </Text>
                <Text style={styles.recommendationDesc}>
                  {recommendation?.summary
                    ? td(recommendation.summary)
                    : (recommendation?.verdict ? td(recommendation.verdict) : t('matchmaking.defaultRecDesc'))}
                </Text>
              </View>
            </TouchableOpacity>

            {/* Download & Share Action Card */}
            <View style={styles.actionButtonsContainer}>
              <TouchableOpacity
                style={styles.downloadPdfButton}
                onPress={handleDownloadPdf}
                activeOpacity={0.85}
              >
                <IconDownload size={rem(16)} color={colors.lightParchment} />
                <Text style={styles.downloadPdfButtonText}>{t('matchmaking.downloadCompletePdf')}</Text>
              </TouchableOpacity>

              <TouchableOpacity
                style={styles.shareReportButton}
                onPress={handleShare}
                activeOpacity={0.85}
              >
                <IconShare size={rem(16)} color={colors.deepTeal} />
                <Text style={styles.shareReportButtonText}>{t('matchmaking.shareReport')}</Text>
              </TouchableOpacity>
            </View>

            <TouchableOpacity
              style={styles.viewFullReportBanner}
              activeOpacity={0.88}
              onPress={() =>
                navigation.navigate(ROUTES.MATCHMAKING_REPORT_VIEWER, {
                  matchId,
                  person1: route?.params?.person1,
                  person2: route?.params?.person2,
                  userName,
                  partnerName,
                  language,
                })
              }
            >
              <IconFilePdf size={rem(18)} color={colors.lightParchment} />
              <Text style={styles.viewFullReportBannerText}>
                {t('matchmaking.viewFullReportBtn', 'View Matchmaking Report')} →
              </Text>
            </TouchableOpacity>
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
        {isGenerating && (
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
    marginBottom: vh(1.2),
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
  headerSpacer: {
    width: rem(42),
  },

  loadingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: vw(2),
    paddingVertical: vh(0.8),
  },
  loadingText: {
    fontFamily: fontFamily.subtitle,
    fontSize: rem(12.5),
    color: colors.secondaryText,
  },

  // ==================== SCROLL CONTENT ====================
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: rem(95),
  },

  // ==================== COMPATIBILITY CARD ====================
  compatibilityCard: {
    backgroundColor: colors.lightParchment,
    borderRadius: rem(15),
    borderWidth: 1.2,
    borderColor: colors.antiqueGold,
    paddingHorizontal: vw(3.8),
    paddingVertical: vh(1.4),
    marginBottom: vh(1.1),
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 1.5 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  compatibilityCardExpanded: {
    borderColor: colors.antiqueGold,
    backgroundColor: colors.surface,
  },
  cardHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  cardIconBox: {
    width: rem(42),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: vw(3.2),
  },
  cardContentCol: {
    flex: 1,
    justifyContent: 'center',
  },
  cardTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTitleText: {
    fontFamily: fontFamily.title,
    fontSize: rem(17.5),
    fontWeight: '700',
    color: colors.primaryText,
    letterSpacing: 0.2,
  },
  scoreChevronRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: vw(1.8),
  },
  scoreText: {
    fontFamily: fontFamily.numbers,
    fontSize: rem(16),
    fontWeight: '700',
    color: colors.primaryTeal,
  },
  chevronDownText: {
    fontSize: rem(15),
    color: colors.primaryText,
    fontWeight: '700',
    marginTop: -2,
  },
  cardDescText: {
    fontFamily: fontFamily.subtitle,
    fontSize: rem(14),
    fontWeight: '600',
    color: colors.secondaryText,
    marginTop: vh(0.35),
    lineHeight: rem(19.5),
  },
  expandedDetailsBox: {
    marginTop: vh(1.2),
    paddingTop: vh(1),
    borderTopWidth: 1,
    borderTopColor: 'rgba(212, 168, 83, 0.3)',
  },
  expandedDetailsText: {
    fontFamily: fontFamily.body,
    fontSize: rem(14),
    fontWeight: '500',
    color: colors.primaryText,
    lineHeight: rem(20),
    fontStyle: 'italic',
  },

  // ==================== ASHTAKOOTA 36 GUNAS TABLE ====================
  ashtakootaCard: {
    backgroundColor: colors.lightParchment,
    borderRadius: rem(15),
    borderWidth: 1.2,
    borderColor: colors.antiqueGold,
    paddingHorizontal: vw(4),
    paddingVertical: vh(1.8),
    marginVertical: vh(1),
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 1.5 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  ashtakootaTitle: {
    fontFamily: fontFamily.title,
    fontSize: rem(16.5),
    fontWeight: '700',
    color: colors.primaryText,
    letterSpacing: 0.2,
    textAlign: 'center',
  },
  ashtakootaDivider: {
    height: 1,
    backgroundColor: 'rgba(212, 168, 83, 0.4)',
    marginVertical: vh(1.2),
  },
  gunaRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: vh(0.9),
  },
  gunaRowBorder: {
    borderBottomWidth: 0.8,
    borderBottomColor: 'rgba(212, 168, 83, 0.22)',
  },
  gunaColLeft: {
    flex: 1,
    paddingRight: vw(2),
  },
  gunaNameText: {
    fontFamily: fontFamily.title,
    fontSize: rem(15.5),
    fontWeight: '700',
    color: colors.primaryText,
  },
  gunaDescText: {
    fontFamily: fontFamily.subtitle,
    fontSize: rem(13.2),
    fontWeight: '600',
    color: colors.secondaryText,
    marginTop: 2,
    lineHeight: rem(18),
  },
  gunaBadge: {
    backgroundColor: 'rgba(38, 70, 83, 0.08)',
    paddingHorizontal: vw(2.5),
    paddingVertical: vh(0.4),
    borderRadius: rem(8),
    borderWidth: 0.8,
    borderColor: 'rgba(38, 70, 83, 0.2)',
  },
  gunaPointsText: {
    fontFamily: fontFamily.numbers,
    fontSize: rem(13),
    fontWeight: '700',
    color: colors.primaryTeal,
  },

  // ==================== OVERALL RECOMMENDATION BANNER ====================
  recommendationBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.darkTeal,
    borderRadius: rem(16),
    borderWidth: 1.2,
    borderColor: colors.antiqueGold,
    paddingHorizontal: vw(4),
    paddingVertical: vh(1.5),
    marginTop: vh(0.8),
    marginBottom: vh(1),
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  recommendationIconBox: {
    width: rem(42),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: vw(3),
  },
  recommendationTextBox: {
    flex: 1,
    justifyContent: 'center',
  },
  recommendationTitle: {
    fontFamily: fontFamily.title,
    fontSize: rem(17),
    fontWeight: '700',
    color: colors.goldLight,
    letterSpacing: 0.2,
  },
  recommendationDesc: {
    fontFamily: fontFamily.subtitle,
    fontSize: rem(14),
    fontWeight: '600',
    color: colors.lightParchment,
    marginTop: 3,
    lineHeight: rem(19.5),
  },
  actionButtonsContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: vw(2.5),
    marginTop: vh(1.2),
    marginBottom: vh(2),
  },
  downloadPdfButton: {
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
  downloadPdfButtonText: {
    fontFamily: fontFamily.button,
    fontSize: rem(13),
    fontWeight: '700',
    color: colors.lightParchment,
    letterSpacing: 0.2,
  },
  shareReportButton: {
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
  shareReportButtonText: {
    fontFamily: fontFamily.button,
    fontSize: rem(13),
    fontWeight: '700',
    color: colors.deepTeal,
    letterSpacing: 0.2,
  },
  viewFullReportBanner: {
    marginTop: vh(1),
    marginBottom: vh(1.6),
    height: rem(46),
    borderRadius: rem(23),
    backgroundColor: colors.darkTeal,
    borderWidth: 1.2,
    borderColor: colors.antiqueGold,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: vw(2),
  },
  viewFullReportBannerText: {
    fontFamily: fontFamily.button,
    fontSize: rem(14.5),
    fontWeight: '700',
    color: colors.lightParchment,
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

export default CompatibilityDetailsScreen;
