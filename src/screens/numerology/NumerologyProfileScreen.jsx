/** Numerology profile dashboard backed by the active profile API. */

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ImageBackground,
  ScrollView,
  StatusBar,
  ActivityIndicator,
  Alert,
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
  GoldenMedallion,
} from '../../components/numerology/NumerologyVisuals';
import {
  IconArrowLeft,
  IconBell,
  IconChevronRight,
  IconChakra,
  IconSunSurya,
  IconHeart,
  IconDownload,
  IconShare,
  IconFilePdf,
} from '../../components/common/VedicIcons';
import numerologyReportPdfService from '../../services/numerologyReportPdfService';
import VedicBottomNavBar from '../../components/common/VedicBottomNavBar';

const readNumber = (value, keys) => {
  if (value === null || value === undefined) return '—';
  if (typeof value !== 'object') return value;
  return keys.map((key) => value[key]).find((item) => item !== null && item !== undefined) ?? '—';
};

export const NumerologyProfileScreen = ({ navigation }) => {
  const { t, language } = useTranslation();
  const insets = useSafeAreaInsets();
  const [isReportBusy, setIsReportBusy] = useState(false);
  const profile = useNumerologyStore((state) => state.profile);
  const isLoading = useNumerologyStore((state) => state.isLoading);
  const error = useNumerologyStore((state) => state.error);
  const fetchProfile = useNumerologyStore((state) => state.fetchProfile);
  const profileId = useProfileStore((state) => state.activeProfileId);

  useEffect(() => {
    fetchProfile(profileId);
  }, [fetchProfile, profileId, language]);

  const fullName = profile?.fullName || profile?.name || '';
  const destinyRoot = readNumber(profile?.destinyNumber, ['root', 'number', 'value']);
  const birthCompound = readNumber(profile?.birthNumber, ['compound', 'compoundNumber', 'number', 'value']);
  const nameCompound = readNumber(profile?.nameNumber, ['compound', 'compoundNumber', 'number', 'value']);

  const cycles = profile?.cycles || profile?.personalCycles || {};
  const personalYear = readNumber(cycles?.year ?? cycles?.personalYear, ['number', 'value', 'root']);
  const personalMonth = readNumber(cycles?.month ?? cycles?.personalMonth, ['number', 'value', 'root']);
  const personalDay = readNumber(cycles?.day ?? cycles?.personalDay, ['number', 'value', 'root']);

  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate(ROUTES.HOME);
    }
  };

  const getReportOptions = () => ({
    profileId,
    fullName,
    dob: profile?.dob,
    gender: profile?.gender,
    language,
  });

  const handleOpenNumerologyReport = () => {
    navigation.navigate(ROUTES.NUMEROLOGY_REPORT_VIEWER, getReportOptions());
  };

  const handleDownloadNumerologyPdf = async () => {
    if (isReportBusy) return;
    try {
      setIsReportBusy(true);
      await numerologyReportPdfService.downloadReportPdf(getReportOptions());
    } catch (err) {
      Alert.alert(t('reports.viewer.downloadErrorTitle'), err.message || t('reports.viewer.downloadErrorMsg'));
    } finally {
      setIsReportBusy(false);
    }
  };

  const handleShareNumerologyPdf = async () => {
    if (isReportBusy) return;
    try {
      setIsReportBusy(true);
      await numerologyReportPdfService.shareReportPdf(getReportOptions());
    } catch (err) {
      Alert.alert(t('reports.viewer.downloadNoticeTitle'), err.message || t('reports.viewer.downloadNoticeMsg'));
    } finally {
      setIsReportBusy(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar translucent backgroundColor="transparent" barStyle="dark-content" />
      <ImageBackground
        source={images.homeBg}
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
              accessibilityLabel="Back"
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
            {/* Title & User Name */}
            <View style={styles.titleSection}>
              <Text style={styles.mainTitle}>{t('numerology.profileTitle')}</Text>
              <Text style={styles.userName}>{fullName}</Text>
              {isLoading && !profile && <ActivityIndicator color={colors.primaryTeal} />}
              {!isLoading && error && <Text style={styles.userName}>{error}</Text>}
            </View>

            {/* Golden Trio Medallion Display */}
            <View style={styles.trioContainer}>
              {/* Left: Birth Number */}
              <TouchableOpacity
                style={styles.trioSideItem}
                activeOpacity={0.8}
                onPress={() => navigation.navigate(ROUTES.NUMEROLOGY_CORE_NUMBERS)}
              >
                <GoldenMedallion
                  number={birthCompound}
                  size={vw(18)}
                  label={t('numerology.birth')}
                  isMain={false}
                />
              </TouchableOpacity>

              {/* Center: Destiny Number (Life Path) */}
              <TouchableOpacity
                style={styles.trioCenterItem}
                activeOpacity={0.85}
                onPress={() => navigation.navigate(ROUTES.NUMEROLOGY_DESTINY_DETAIL)}
              >
                <GoldenMedallion
                  number={destinyRoot}
                  size={vw(27)}
                  label={t('numerology.destinyNumber')}
                  isMain={true}
                />
              </TouchableOpacity>

              {/* Right: Name Number */}
              <TouchableOpacity
                style={styles.trioSideItem}
                activeOpacity={0.8}
                onPress={() => navigation.navigate(ROUTES.NUMEROLOGY_CALCULATION_BREAKDOWN)}
              >
                <GoldenMedallion
                  number={nameCompound}
                  size={vw(18)}
                  label={t('numerology.name')}
                  isMain={false}
                />
              </TouchableOpacity>
            </View>

            {/* Mini Stat Cards Row (Personal Year, Month, Day) */}
            <TouchableOpacity
              style={styles.cyclesRow}
              activeOpacity={0.85}
              onPress={() => navigation.navigate(ROUTES.NUMEROLOGY_PERSONAL_CYCLES)}
            >
              {/* Card 1: Personal Year */}
              <View style={styles.miniCycleCard}>
                <Text style={styles.miniCycleLabel}>{t('numerology.personalYear')}</Text>
                <Text style={styles.miniCycleNumber}>{personalYear}</Text>
              </View>

              {/* Card 2: Personal Month */}
              <View style={styles.miniCycleCard}>
                <Text style={styles.miniCycleLabel}>{t('numerology.personalMonth')}</Text>
                <Text style={styles.miniCycleNumber}>{personalMonth}</Text>
              </View>

              {/* Card 3: Personal Day */}
              <View style={styles.miniCycleCard}>
                <Text style={styles.miniCycleLabel}>{t('numerology.personalDay')}</Text>
                <Text style={styles.miniCycleNumber}>{personalDay}</Text>
              </View>
            </TouchableOpacity>

            {/* Action Card 1: Detailed Analysis */}
            <TouchableOpacity
              style={styles.actionCard}
              activeOpacity={0.85}
              onPress={() => navigation.navigate(ROUTES.NUMEROLOGY_DESTINY_DETAIL)}
            >
              <View style={styles.actionLeft}>
                <Text style={styles.actionSparkle}>✨</Text>
                <Text style={styles.actionCardTitle}>{t('numerology.detailedAnalysis')}</Text>
              </View>
              <IconChevronRight size={rem(18)} color={colors.antiqueGold} />
            </TouchableOpacity>

            {/* Action Card 2: Calculation Breakdown */}
            <TouchableOpacity
              style={styles.actionCard}
              activeOpacity={0.85}
              onPress={() => navigation.navigate(ROUTES.NUMEROLOGY_CALCULATION_BREAKDOWN)}
            >
              <View style={styles.actionLeft}>
                <Text style={styles.actionSparkle}>✨</Text>
                <Text style={styles.actionCardTitle}>{t('numerology.calcBreakdown')}</Text>
              </View>
              <IconChevronRight size={rem(18)} color={colors.antiqueGold} />
            </TouchableOpacity>

            {/* Section: Explore Deeper */}
            <Text style={styles.exploreHeading}>{t('numerology.exploreDeeper')}</Text>

            <View style={styles.quickNavGrid}>
              {/* Card A: Core Numbers */}
              <TouchableOpacity
                style={styles.quickNavCard}
                activeOpacity={0.85}
                onPress={() => navigation.navigate(ROUTES.NUMEROLOGY_CORE_NUMBERS)}
              >
                <View style={styles.quickNavIconBox}>
                  <IconChakra size={rem(22)} color={colors.antiqueGold} />
                </View>
                <View style={styles.quickNavTextBox}>
                  <Text style={styles.quickNavTitle}>{t('numerology.coreNumbersTitle')}</Text>
                  <Text style={styles.quickNavSub}>{t('numerology.coreNumbersSub')}</Text>
                </View>
                <IconChevronRight size={rem(16)} color={colors.antiqueGold} />
              </TouchableOpacity>

              {/* Card B: Personal Cycles */}
              <TouchableOpacity
                style={styles.quickNavCard}
                activeOpacity={0.85}
                onPress={() => navigation.navigate(ROUTES.NUMEROLOGY_PERSONAL_CYCLES)}
              >
                <View style={styles.quickNavIconBox}>
                  <IconSunSurya size={rem(22)} color={colors.antiqueGold} />
                </View>
                <View style={styles.quickNavTextBox}>
                  <Text style={styles.quickNavTitle}>{t('numerology.personalCyclesTitle')}</Text>
                  <Text style={styles.quickNavSub}>{t('numerology.personalCyclesSub')}</Text>
                </View>
                <IconChevronRight size={rem(16)} color={colors.antiqueGold} />
              </TouchableOpacity>

              {/* Card C: Numerology & Kundali */}
              <TouchableOpacity
                style={styles.quickNavCard}
                activeOpacity={0.85}
                onPress={() => navigation.navigate(ROUTES.NUMEROLOGY_KUNDALI)}
              >
                <View style={styles.quickNavIconBox}>
                  <Text style={{ fontSize: rem(20) }}>☸</Text>
                </View>
                <View style={styles.quickNavTextBox}>
                  <Text style={styles.quickNavTitle}>{t('numerology.numerologyKundaliTitle')}</Text>
                  <Text style={styles.quickNavSub}>{t('numerology.numerologyKundaliSub')}</Text>
                </View>
                <IconChevronRight size={rem(16)} color={colors.antiqueGold} />
              </TouchableOpacity>

              {/* Card D: Compatibility */}
              <TouchableOpacity
                style={styles.quickNavCard}
                activeOpacity={0.85}
                onPress={() => navigation.navigate(ROUTES.NUMEROLOGY_COMPATIBILITY)}
              >
                <View style={styles.quickNavIconBox}>
                  <IconHeart size={rem(20)} color={colors.antiqueGold} />
                </View>
                <View style={styles.quickNavTextBox}>
                  <Text style={styles.quickNavTitle}>{t('numerology.compatCheckTitle')}</Text>
                  <Text style={styles.quickNavSub}>{t('numerology.compatCheckSub')}</Text>
                </View>
                <IconChevronRight size={rem(16)} color={colors.antiqueGold} />
              </TouchableOpacity>
            </View>

            {/* Section: Complete Numerology Report */}
            <Text style={styles.exploreHeading}>
              {t('numerology.reportSectionHeading', 'Numerology Report')}
            </Text>
            <View style={styles.reportSectionCard}>
              <View style={styles.reportHeaderRow}>
                <View style={styles.quickNavIconBox}>
                  <IconFilePdf size={rem(22)} color={colors.primaryTeal} />
                </View>
                <View style={styles.quickNavTextBox}>
                  <Text style={styles.quickNavTitle}>
                    {t('numerology.fullReportCardTitle', '22-Section Chaldean Report')}
                  </Text>
                  <Text style={styles.quickNavSub}>
                    {t('numerology.fullReportCardSub', 'View complete analysis, Compound 1–52, 9-Year Forecast & PDF')}
                  </Text>
                </View>
              </View>

              <TouchableOpacity
                style={styles.reportViewButton}
                activeOpacity={0.85}
                onPress={handleOpenNumerologyReport}
              >
                <Text style={styles.reportViewButtonText}>
                  {t('numerology.viewFullReportBtn', 'View Numerology Report')}
                </Text>
                <Text style={styles.reportViewArrow}>→</Text>
              </TouchableOpacity>

              <View style={styles.reportActionsRow}>
                <TouchableOpacity
                  style={styles.reportDownloadBtn}
                  activeOpacity={0.85}
                  disabled={isReportBusy}
                  onPress={handleDownloadNumerologyPdf}
                >
                  {isReportBusy ? (
                    <ActivityIndicator size="small" color={colors.lightParchment} />
                  ) : (
                    <>
                      <IconDownload size={rem(15)} color={colors.lightParchment} />
                      <Text style={styles.reportDownloadBtnText}>
                        {t('common.downloadPdf', 'Download PDF')}
                      </Text>
                    </>
                  )}
                </TouchableOpacity>

                <TouchableOpacity
                  style={styles.reportShareBtn}
                  activeOpacity={0.85}
                  disabled={isReportBusy}
                  onPress={handleShareNumerologyPdf}
                >
                  <IconShare size={rem(15)} color={colors.deepTeal} />
                  <Text style={styles.reportShareBtnText}>
                    {t('common.share', 'Share')}
                  </Text>
                </TouchableOpacity>
              </View>
            </View>
          </ScrollView>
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
    paddingBottom: vh(4),
  },
  titleSection: {
    alignItems: 'center',
    marginTop: vh(1.2),
    marginBottom: vh(2),
  },
  mainTitle: {
    fontFamily: fontFamily.title,
    fontSize: rem(24),
    color: colors.primaryText,
    fontWeight: '700',
    textAlign: 'center',
  },
  userName: {
    fontFamily: fontFamily.title,
    fontSize: rem(20),
    fontWeight: '600',
    color: colors.secondaryText,
    marginTop: 4,
  },
  trioContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: vh(1.8),
    gap: 16,
  },
  trioSideItem: {
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 18,
  },
  trioCenterItem: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  cyclesRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginVertical: vh(2.2),
    gap: 10,
  },
  miniCycleCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1.2,
    borderColor: colors.border,
    borderRadius: 12,
    paddingVertical: 12,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.goldDark,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12,
    shadowRadius: 3,
    elevation: 2,
  },
  miniCycleLabel: {
    fontFamily: fontFamily.body,
    fontSize: rem(13),
    fontWeight: '600',
    color: colors.secondaryText,
    marginBottom: 4,
    textAlign: 'center',
  },
  miniCycleNumber: {
    fontFamily: fontFamily.title,
    fontSize: rem(22),
    color: colors.primaryText,
    fontWeight: '700',
  },
  actionCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderWidth: 1.2,
    borderColor: colors.border,
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 16,
    marginBottom: 12,
    shadowColor: colors.goldDark,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12,
    shadowRadius: 3,
    elevation: 2,
  },
  actionLeft: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  actionSparkle: {
    fontSize: rem(16),
    marginRight: 10,
  },
  actionCardTitle: {
    fontFamily: fontFamily.title,
    fontSize: rem(16.5),
    color: colors.primaryText,
    fontWeight: '700',
  },
  exploreHeading: {
    fontFamily: fontFamily.title,
    fontSize: rem(20),
    color: colors.primaryText,
    fontWeight: '700',
    marginTop: vh(2),
    marginBottom: 12,
  },
  quickNavGrid: {
    gap: 10,
  },
  quickNavCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: 'rgba(200, 157, 88, 0.45)',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  quickNavIconBox: {
    width: rem(32),
    height: rem(32),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  quickNavTextBox: {
    flex: 1,
  },
  quickNavTitle: {
    fontFamily: fontFamily.title,
    fontSize: rem(16),
    color: colors.primaryText,
    fontWeight: '700',
  },
  quickNavSub: {
    fontFamily: fontFamily.body,
    fontSize: rem(13.5),
    fontWeight: '500',
    color: colors.secondaryText,
    marginTop: 3,
    lineHeight: rem(18),
  },
  reportSectionCard: {
    backgroundColor: colors.surface,
    borderWidth: 1.2,
    borderColor: colors.antiqueGold,
    borderRadius: 14,
    padding: 14,
    gap: 10,
    marginBottom: vh(1.5),
  },
  reportHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  reportViewButton: {
    height: rem(44),
    borderRadius: 22,
    backgroundColor: colors.darkTeal,
    borderWidth: 1,
    borderColor: colors.antiqueGold,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  reportViewButtonText: {
    fontFamily: fontFamily.button,
    fontSize: rem(14.5),
    fontWeight: '700',
    color: colors.lightParchment,
  },
  reportViewArrow: {
    fontSize: rem(16),
    fontWeight: '700',
    color: colors.lightParchment,
  },
  reportActionsRow: {
    flexDirection: 'row',
    gap: 10,
  },
  reportDownloadBtn: {
    flex: 1,
    height: rem(38),
    borderRadius: 19,
    backgroundColor: colors.antiqueGold,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  reportDownloadBtnText: {
    fontFamily: fontFamily.button,
    fontSize: rem(13),
    fontWeight: '700',
    color: colors.lightParchment,
  },
  reportShareBtn: {
    flex: 1,
    height: rem(38),
    borderRadius: 19,
    backgroundColor: 'rgba(248, 238, 222, 0.95)',
    borderWidth: 1,
    borderColor: colors.antiqueGold,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  reportShareBtnText: {
    fontFamily: fontFamily.button,
    fontSize: rem(13),
    fontWeight: '700',
    color: colors.deepTeal,
  },
});

export default NumerologyProfileScreen;
