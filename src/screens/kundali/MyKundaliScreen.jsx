/**
 * MyKundaliScreen Component
 * Classical / Editorial Vedic Astrology screens matching the design specifications:
 * - Sub-navigation tabs: Overview, Graha, Bhava, Varga, Yoga
 * - Graha Tab: Graha Positions with antique celestial medallions, sign, house, and chevron
 * - Bhava Tab: 12 Houses (Bhavas) with double-rimmed gold & teal medallions, titles, descriptions, and bottom riverfront landscape
 * - Yoga Tab: Important Yogas with classical miniature artwork thumbnails, Present/Moderate pill badges, and View Full Report CTA
 * - Overview Tab: Antique square Kundali Lagna chart, user identity, and 3-column summary
 * - Fixed Vedic bottom navigation bar
 */

import React, { useState, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
  View,
  Text,
  StyleSheet,
  ImageBackground,
  Image,
  TouchableOpacity,
  ScrollView,
  StatusBar,
  Alert,
  Linking,
  Share,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { images } from '../../assets/images';
import { fontFamily } from '../../theme/typography';
import colors from '../../theme/colors';
import { VedicKundaliChartOverlay } from '../../components/kundali/VedicKundaliChartOverlay';
import { POPUP_COLORS, VedicPopupFrame } from '../../components/common/VedicPopupFrame';
import { vw, vh, rem } from '../../theme/responsive';
import { ROUTES } from '../../navigation/navigationTypes';
import { useAuthStore } from '../../store/authStore';
import { useKundaliStore } from '../../store/kundaliStore';
import { useProfileStore } from '../../store/profileStore';
import { useReportsStore } from '../../store/reportsStore';
import { useTranslation } from '../../i18n';
import kundaliReportPdfService, { getReportFileName } from '../../services/kundaliReportPdfService';
import { formatLocationForDisplay } from '../../utils/birthDetailsHelper';
import { formatSummarySignLabel } from '../../utils/kundaliChartHelper';
import {
  IconPencil,
  IconSunSurya,
  IconZodiacAries,
  IconZodiacTaurus,
  IconStarSparkle,
  IconHomeFilled,
  IconChakra,
  IconHeart,
  IconNumerologyTab,
  IconMenuTab,
  IconShare,
  IconDownload,
  IconFilePdf,
} from '../../components/common/VedicIcons';


const GRAHA_IMAGE_MAP = {
  sun: images.grahaSun,
  moon: images.grahaMoon,
  mars: images.grahaMars,
  mercury: images.grahaMercury,
  jupiter: images.grahaJupiter,
  venus: images.grahaVenus,
  saturn: images.grahaSaturn,
  rahu: images.grahaRahu,
  ketu: images.grahaKetu,
  graha_sun: images.grahaSun,
  graha_moon: images.grahaMoon,
  graha_mars: images.grahaMars,
  graha_mercury: images.grahaMercury,
  graha_jupiter: images.grahaJupiter,
  graha_venus: images.grahaVenus,
  graha_saturn: images.grahaSaturn,
  graha_rahu: images.grahaRahu,
  graha_ketu: images.grahaKetu,
};

const TABS = [
  { id: 'Overview', key: 'kundali.tabs.overview' },
  { id: 'Graha', key: 'kundali.tabs.graha' },
  { id: 'Bhava', key: 'kundali.tabs.bhava' },
  { id: 'Varga', key: 'kundali.tabs.varga' },
  { id: 'Yoga', key: 'kundali.tabs.yoga' },
  { id: 'Dasha', key: 'kundali.tabs.dasha' },
];

// Map yoga identifiers / imageKeys to local illustrations
const YOGA_IMAGE_MAP = {
  'gaja-kesari': images.yogaGajakesari,
  yoga_gajakesari: images.yogaGajakesari,
  dhana: images.yogaDhana,
  yoga_dhana: images.yogaDhana,
  raja: images.yogaRaja,
  yoga_raja: images.yogaRaja,
  'chandra-mangal': images.yogaChandramangal,
  yoga_chandramangal: images.yogaChandramangal,
};

export const MyKundaliScreen = ({ navigation, route }) => {
  const insets = useSafeAreaInsets();
  const { t, td, language } = useTranslation();
  const user = useAuthStore((state) => state.user);
  const authActiveId = useAuthStore((state) => state.activeProfileId);
  const profileActiveId = useProfileStore((state) => state.activeProfileId);
  const activeProfileId = profileActiveId || authActiveId;

  const {
    overview,
    grahas,
    bhavas,
    vargas,
    yogas,
    dasha,
    chartStyle,
    fetchAllKundaliData,
    isLoading
  } = useKundaliStore();

  useFocusEffect(
    useCallback(() => {
      const targetId = activeProfileId || useProfileStore.getState().activeProfileId || useAuthStore.getState().activeProfileId;
      fetchAllKundaliData(targetId, chartStyle);
    }, [fetchAllKundaliData, activeProfileId, chartStyle])
  );

  const [activeSubTab, setActiveSubTab] = useState('Overview');
  const [activeBottomTab, setActiveBottomTab] = useState('Kundali');
  const [isGeneratingReport, setIsGeneratingReport] = useState(false);
  const generateAndFetchPdfUrl = useReportsStore((state) => state.generateAndFetchPdfUrl);

  // Dynamic user data from live API with graceful fallbacks
  const activeProf = useProfileStore.getState().activeProfile;
  const userBirth = user?.birthDetails || {};

  const fullName =
    overview?.profile?.fullName ||
    overview?.profile?.name ||
    activeProf?.name ||
    route?.params?.fullName ||
    user?.fullName ||
    user?.name ||
    '';

  const birthDate =
    overview?.profile?.birthDate ||
    overview?.profile?.dobFormatted ||
    activeProf?.dobFormatted ||
    activeProf?.dob ||
    userBirth?.dobFormatted ||
    userBirth?.dob ||
    userBirth?.date ||
    user?.dob ||
    '';

  const birthTime =
    overview?.profile?.birthTime ||
    overview?.profile?.tobFormatted ||
    activeProf?.tobFormatted ||
    activeProf?.tob ||
    userBirth?.tobFormatted ||
    userBirth?.tob ||
    userBirth?.time ||
    user?.tob ||
    '';

  const birthPlace = formatLocationForDisplay(
    overview?.profile?.birthPlace ||
    overview?.profile?.pob ||
    activeProf?.pob ||
    userBirth?.pob ||
    userBirth?.place ||
    user?.pob ||
    ''
  );

  // Live Summary from API (avoid duplicating identical Rashi/Lagna names across translations)
  const rashiDisplay = formatSummarySignLabel(
    overview?.summary?.rashi?.english || '',
    overview?.summary?.rashi?.sanskrit || '',
    td,
    language
  );

  const nakshatraName = overview?.summary?.nakshatra?.name || '';
  const nakshatraPada = overview?.summary?.nakshatra?.pada
    ? `\n(${t('kundali.pada')} ${overview.summary.nakshatra.pada})`
    : '';
  const nakshatraDisplay = nakshatraName ? `${td(nakshatraName)}${nakshatraPada}` : '—';

  const lagnaDisplay = formatSummarySignLabel(
    overview?.summary?.lagna?.english || '',
    overview?.summary?.lagna?.sanskrit || '',
    td,
    language
  );

  const handleEditDetails = () => {
    const activeProf = useProfileStore.getState().activeProfile;
    navigation.navigate(ROUTES.EDIT_PROFILE, {
      profile: {
        id: activeProfileId,
        name: fullName,
        relationship: activeProf?.relationship || 'self',
        gender: overview?.profile?.gender || user?.gender || 'male',
        dob: birthDate,
        tob: birthTime,
        pob: birthPlace,
      },
    });
  };

  const handleViewDetailedKundali = () => {
    setActiveSubTab('Graha');
  };

  const handleDownloadKundaliPdf = () => {
    const reportFileName = getReportFileName(fullName);
    Alert.alert(
      t('kundali.reportAlertTitle'),
      t('kundali.reportAlertMsg', { name: fullName, file: reportFileName }),
      [
        {
          text: t('common.downloadPdf'),
          onPress: async () => {
            await kundaliReportPdfService.downloadKundaliPdf(activeProfileId);
          },
        },
        {
          text: t('kundali.viewInApp'),
          onPress: () => navigation.navigate(ROUTES.KUNDALI_REPORT_VIEWER, { profileId: activeProfileId }),
        },
        { text: t('common.cancel'), style: 'cancel' },
      ]
    );
  };

  const handleShareKundali = async () => {
    try {
      await kundaliReportPdfService.shareKundaliReport(null, activeProfileId);
    } catch (err) {
      console.error('Share kundali error:', err);
    }
  };

  const handleBack = () => {
    if (navigation?.canGoBack?.()) {
      navigation.goBack();
    } else {
      navigation.navigate(ROUTES.HOME);
    }
  };

  const getBackgroundImage = () => {
    switch (activeSubTab) {
      case 'Bhava':
      case 'Dasha':
        return images.kundaliBg || images.kundaliBg;
      case 'Yoga':
        return images.kundaliBg || images.kundaliBg;
      default:
        return images.kundaliBg;
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar translucent backgroundColor="transparent" barStyle="dark-content" />

      <ImageBackground
        source={getBackgroundImage()}
        style={styles.backgroundImage}
        resizeMode="cover"
        imageStyle={{ opacity: 0.45 }}>
        {/* Soft Ambient Parchment Scrim */}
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
            <View style={styles.headerLeftGroup}>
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

              <Text style={styles.headerTitle}>{t('kundali.title')}</Text>
            </View>

            <View style={styles.headerActions}>
              <TouchableOpacity
                style={styles.headerButtonCircle}
                onPress={handleDownloadKundaliPdf}
                activeOpacity={0.75}
                hitSlop={{ top: 10, bottom: 10, left: 6, right: 6 }}
                accessibilityRole="button"
                accessibilityLabel={t('common.downloadPdf')}
              >
                <IconDownload size={rem(18)} color={colors.primaryText} />
              </TouchableOpacity>

              <TouchableOpacity
                style={[styles.headerButtonCircle, { marginLeft: rem(8) }]}
                onPress={handleShareKundali}
                activeOpacity={0.75}
                hitSlop={{ top: 10, bottom: 10, left: 6, right: 6 }}
                accessibilityRole="button"
                accessibilityLabel={t('kundali.shareKundali')}
              >
                <IconShare size={rem(18)} color={colors.primaryText} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Sub-Navigation Tabs: Overview | Graha | Bhava | Varga | Yoga */}
          <View style={styles.tabsRow}>
            {TABS.map((tab) => {
              const isActive = activeSubTab === tab.id;
              return (
                <TouchableOpacity
                  key={tab.id}
                  style={styles.tabItem}
                  onPress={() => setActiveSubTab(tab.id)}
                  activeOpacity={0.8}
                >
                  <Text style={[styles.tabLabel, isActive && styles.tabLabelActive]} numberOfLines={1}>
                    {t(tab.key)}
                  </Text>
                  {isActive ? (
                    <View style={styles.tabActiveIndicator} />
                  ) : (
                    <View style={styles.tabInactiveIndicator} />
                  )}
                </TouchableOpacity>
              );
            })}
          </View>

          {/* ==================== TAB 1: OVERVIEW (Non-scrolling viewport with bottom-aligned actions) ==================== */}
          {activeSubTab === 'Overview' && (
            <View style={styles.overviewViewport}>
              <View style={styles.overviewTopContent}>
                {/* Central Antique Kundali Chart Frame with Dynamic Houses & Planets */}
                <View style={styles.chartContainer}>
                  <VedicKundaliChartOverlay
                    houses={overview?.chart?.houses || []}
                    ascendantSign={overview?.chart?.ascendantSign || overview?.summary?.lagna?.signNumber}
                    grahas={grahas || []}
                    size={Math.min(vw(86), vh(36), rem(320))}
                  />
                </View>

                {/* User Identity Details */}
                <View style={styles.userDetailsBox}>
                  <TouchableOpacity
                    style={styles.nameRow}
                    onPress={handleEditDetails}
                    activeOpacity={0.8}
                  >
                    <Text style={styles.userName} numberOfLines={1}>
                      {fullName || t('kundali.title')}
                    </Text>
                    <View style={styles.pencilIconBox}>
                      <IconPencil size={rem(15)} color={colors.primaryText} />
                    </View>
                  </TouchableOpacity>

                  <Text style={styles.userDateText}>
                    {birthDate ? (birthTime ? `${birthDate}, ${birthTime}` : birthDate) : '—'}
                  </Text>
                  <Text style={styles.userPlaceText} numberOfLines={1}>
                    {formatLocationForDisplay(birthPlace) || '—'}
                  </Text>
                </View>

                {/* 3-Column Summary Card: Rashi | Nakshatra | Lagna (Dynamic from API) */}
                <View style={styles.summaryCard}>
                  {/* Column 1: Rashi */}
                  <View style={styles.summaryCol}>
                    <IconSunSurya size={rem(24)} color={colors.antiqueGold} />
                    <Text style={styles.summaryLabel}>{t('kundali.rashi')}</Text>
                    <Text style={styles.summaryValue}>{rashiDisplay}</Text>
                  </View>

                  {/* Vertical Divider 1 */}
                  <View style={styles.summaryDivider} />

                  {/* Column 2: Nakshatra */}
                  <View style={styles.summaryCol}>
                    <IconStarSparkle size={rem(22)} color={colors.antiqueGold} />
                    <Text style={styles.summaryLabel}>{t('kundali.nakshatra')}</Text>
                    <Text style={styles.summaryValue}>{nakshatraDisplay}</Text>
                  </View>

                  {/* Vertical Divider 2 */}
                  <View style={styles.summaryDivider} />

                  {/* Column 3: Lagna */}
                  <View style={styles.summaryCol}>
                    <IconZodiacTaurus size={rem(22)} color={colors.antiqueGold} />
                    <Text style={styles.summaryLabel}>{t('kundali.lagna')}</Text>
                    <Text style={styles.summaryValue}>{lagnaDisplay}</Text>
                  </View>
                </View>
              </View>

              {/* Bottom-Aligned Action Buttons */}
              <View style={styles.overviewActionsFooter}>
                <TouchableOpacity
                  style={styles.detailedCtaButton}
                  onPress={handleViewDetailedKundali}
                  activeOpacity={0.85}
                >
                  <Text style={styles.detailedCtaText}>{t('kundali.viewDetailedKundali')}</Text>
                  <Text style={styles.detailedCtaArrow}>→</Text>
                </TouchableOpacity>

                <View style={styles.reportActionsRow}>
                  <TouchableOpacity
                    style={styles.downloadPdfActionBtn}
                    onPress={handleDownloadKundaliPdf}
                    activeOpacity={0.85}
                  >
                    <IconDownload size={rem(16)} color={colors.lightParchment} />
                    <Text style={styles.downloadPdfActionText}>{t('common.downloadPdf')}</Text>
                  </TouchableOpacity>

                  <TouchableOpacity
                    style={styles.shareKundaliActionBtn}
                    onPress={handleShareKundali}
                    activeOpacity={0.85}
                  >
                    <IconShare size={rem(16)} color={colors.deepTeal} />
                    <Text style={styles.shareKundaliActionText}>{t('kundali.shareKundali')}</Text>
                  </TouchableOpacity>
                </View>
              </View>
            </View>
          )}

          {/* ==================== TAB 2: GRAHA (PLANETS) ==================== */}
          {activeSubTab === 'Graha' && (
            <ScrollView
              style={styles.tabScrollView}
              contentContainerStyle={styles.tabScrollContent}
              showsVerticalScrollIndicator={false}
            >
              {/* Section Heading */}
              <View style={styles.sectionHeaderBox}>
                <Text style={styles.sectionHeading}>{t('kundali.grahaPositions')}</Text>
                <Text style={styles.sectionSubheading}>
                  {t('kundali.grahaSub')}
                </Text>
              </View>

              {/* 9 Graha Items Container Card */}
              <View style={styles.listCardContainer}>
                {isLoading && (!grahas || grahas.length === 0) ? (
                  <View style={styles.emptyContainer}>
                    <Text style={styles.emptyText}>{t('kundali.loadingGrahas')}</Text>
                  </View>
                ) : Array.isArray(grahas) && grahas.length > 0 ? (
                  grahas.map((graha, idx) => {
                    const grahaImg =
                      GRAHA_IMAGE_MAP[graha.imageKey] ||
                      GRAHA_IMAGE_MAP[graha.id?.toLowerCase()] ||
                      GRAHA_IMAGE_MAP[graha.name?.toLowerCase().split(' ')[0]] ||
                      images.grahaSun;
                    const grahaSign = td(graha.sign || (graha.signSanskrit ? `${graha.signSanskrit}` : '—'), 'rashis');
                    const grahaHouse = graha.house ? td(graha.house) : (graha.houseNumber ? `${graha.houseNumber} ${t('kundali.houseSuffix')}` : '—');
                    const grahaName = td(graha.name, 'planets');
                    const grahaDignity = graha.dignity ? td(graha.dignity) : '';

                    return (
                      <TouchableOpacity
                        key={graha.id || idx}
                        style={[
                          styles.grahaItemRow,
                          idx < grahas.length - 1 && styles.itemDivider,
                        ]}
                        activeOpacity={0.7}
                        onPress={() =>
                          Alert.alert(
                            grahaName || t('kundali.grahaPositions'),
                            `${grahaName} — ${grahaSign}, ${grahaHouse}${graha.degree ? `\n${t('kundali.degree')}: ${graha.degree}` : ''}${grahaDignity ? `\n${t('kundali.dignity')}: ${grahaDignity}` : ''}${graha.nakshatra ? `\n${t('kundali.nakshatra')}: ${td(graha.nakshatra)}` : ''}`
                          )
                        }
                      >
                        {/* Planet Circular Medallion */}
                        <View style={styles.planetMedallion}>
                          <Image
                            source={grahaImg}
                            style={styles.planetMedallionImg}
                            resizeMode="cover"
                          />
                        </View>

                        {/* Planet Name */}
                        <View style={styles.grahaNameBox}>
                          <Text style={styles.grahaNameText}>{grahaName}</Text>
                          {grahaDignity ? (
                            <Text style={styles.grahaDignityText}>{grahaDignity}</Text>
                          ) : null}
                        </View>

                        {/* Sign & House Position */}
                        <View style={styles.grahaDetailsBox}>
                          <Text style={styles.grahaSignText}>{grahaSign}</Text>
                          <Text style={styles.grahaHouseText}>{grahaHouse}</Text>
                        </View>

                        {/* Trailing Chevron Arrow */}
                        <Text style={styles.chevronArrow}>›</Text>
                      </TouchableOpacity>
                    );
                  })
                ) : (
                  <View style={styles.emptyContainer}>
                    <Text style={styles.emptyText}>{t('kundali.noGrahas')}</Text>
                  </View>
                )}
              </View>
            </ScrollView>
          )}

          {/* ==================== TAB 3: BHAVA (12 HOUSES) ==================== */}
          {activeSubTab === 'Bhava' && (
            <ScrollView
              style={styles.tabScrollView}
              contentContainerStyle={styles.tabScrollContent}
              showsVerticalScrollIndicator={false}
            >
              {/* Section Heading */}
              <View style={styles.sectionHeaderBox}>
                <Text style={styles.sectionHeading}>{t('kundali.bhavasTitle')}</Text>
                <Text style={styles.sectionSubheading}>
                  {t('kundali.bhavasSub')}
                </Text>
              </View>

              {/* 12 House Items Container Card */}
              <View style={styles.listCardContainer}>
                {isLoading && (!bhavas || bhavas.length === 0) ? (
                  <View style={styles.emptyContainer}>
                    <Text style={styles.emptyText}>{t('kundali.loadingBhavas')}</Text>
                  </View>
                ) : Array.isArray(bhavas) && bhavas.length > 0 ? (
                  bhavas.map((bhava, idx) => {
                    const bNum = bhava.number || bhava.bhavaNumber || idx + 1;
                    const bTitle = td(bhava.title) || `${t('kundali.houseLabel')} ${bNum}`;
                    const bDesc = td(bhava.description) || '';
                    const bSign = bhava.sign ? `${td(bhava.sign, 'rashis')}${bhava.signLord ? ` (${td(bhava.signLord, 'planets')})` : ''}` : '';
                    const bPlanets = bhava.planetsPresent && bhava.planetsPresent.length > 0
                      ? ` • ${t('kundali.planetsLabel')}: ${bhava.planetsPresent.map((p) => td(p, 'planets')).join(', ')}`
                      : '';

                    return (
                      <TouchableOpacity
                        key={bhava.number || idx}
                        style={[
                          styles.bhavaItemRow,
                          idx < bhavas.length - 1 && styles.itemDivider,
                        ]}
                        activeOpacity={0.7}
                        onPress={() =>
                          Alert.alert(
                            `${t('kundali.houseLabel')} ${bNum} - ${bTitle}`,
                            `${bhava.sanskritName ? td(bhava.sanskritName) + '\n' : ''}${bDesc}${bSign ? `\n${t('kundali.signLabel')}: ${bSign}` : ''}${bPlanets}`
                          )
                        }
                      >
                        {/* Double-Rimmed Antique Medallion */}
                        <View style={styles.bhavaMedallionOuter}>
                          <View style={styles.bhavaMedallionBezel}>
                            <View style={styles.bhavaMedallionCore}>
                              <Text style={styles.bhavaNumberText}>{bNum}</Text>
                            </View>
                          </View>
                        </View>

                        {/* House Title & Description */}
                        <View style={styles.bhavaTextBox}>
                          <Text style={styles.bhavaTitleText}>{bTitle}</Text>
                          <Text style={styles.bhavaDescText}>{bDesc}</Text>
                        </View>

                        {/* Trailing Chevron Arrow */}
                        <Text style={styles.chevronArrow}>›</Text>
                      </TouchableOpacity>
                    );
                  })
                ) : (
                  <View style={styles.emptyContainer}>
                    <Text style={styles.emptyText}>{t('kundali.noBhavas')}</Text>
                  </View>
                )}
              </View>

            </ScrollView>
          )}

          {/* ==================== TAB 4: YOGA (IMPORTANT YOGAS) ==================== */}
          {activeSubTab === 'Yoga' && (
            <ScrollView
              style={styles.tabScrollView}
              contentContainerStyle={styles.tabScrollContent}
              showsVerticalScrollIndicator={false}
            >
              {/* Section Heading */}
              <View style={styles.sectionHeaderBox}>
                <Text style={styles.sectionHeading}>{t('kundali.yogasTitle')}</Text>
                <Text style={styles.sectionSubheading}>
                  {t('kundali.yogasSub')}
                </Text>
              </View>

              {/* Important Yogas Cards */}
              <View style={styles.yogaCardsContainer}>
                {isLoading && (!yogas || yogas.length === 0) ? (
                  <View style={styles.emptyContainer}>
                    <Text style={styles.emptyText}>{t('kundali.loadingYogas')}</Text>
                  </View>
                ) : Array.isArray(yogas) && yogas.length > 0 ? (
                  yogas.map((yoga, idx) => {
                    const yogaImg =
                      YOGA_IMAGE_MAP[yoga.imageKey] ||
                      YOGA_IMAGE_MAP[yoga.id] ||
                      images.yogaGajakesari;
                    const isPresent = (yoga.badgeType || yoga.badge || '').toLowerCase() === 'present';

                    return (
                      <View key={yoga.id || idx} style={styles.yogaCard}>
                        {/* Left Thumbnail Miniature Painting */}
                        <Image
                          source={yogaImg}
                          style={styles.yogaThumbnail}
                          resizeMode="cover"
                        />

                        {/* Right Content */}
                        <View style={styles.yogaContentCol}>
                          <View style={styles.yogaTopRow}>
                            <Text style={styles.yogaCardTitle}>{td(yoga.title)}</Text>
                            <View
                              style={[
                                styles.yogaBadge,
                                isPresent
                                  ? styles.yogaBadgePresent
                                  : styles.yogaBadgeModerate,
                              ]}
                            >
                              <Text
                                style={[
                                  styles.yogaBadgeText,
                                  isPresent
                                    ? styles.yogaBadgeTextPresent
                                    : styles.yogaBadgeTextModerate,
                                ]}
                              >
                                {yoga.badge ? td(yoga.badge) : (isPresent ? t('kundali.present') : t('kundali.moderate'))}
                              </Text>
                            </View>
                          </View>

                          <Text style={styles.yogaCardDesc}>{td(yoga.description)}</Text>
                          {yoga.planetsInvolved && yoga.planetsInvolved.length > 0 && (
                            <Text style={styles.yogaPlanetsText}>
                              {t('kundali.planetsLabel')}: {yoga.planetsInvolved.map((p) => td(p, 'planets')).join(', ')}
                            </Text>
                          )}
                        </View>
                      </View>
                    );
                  })
                ) : (
                  <View style={styles.emptyContainer}>
                    <Text style={styles.emptyText}>{t('kundali.noYogas')}</Text>
                  </View>
                )}
              </View>

              {/* Bottom Callout & CTA Button */}
              <View style={styles.yogaBottomBannerCard}>
                <ImageBackground
                  source={images.yogaBg}
                  style={styles.yogaBannerBg}
                  imageStyle={[styles.yogaBannerBgImg, { opacity: 0.45 }]}
                  resizeMode="cover"
                >
                  <View style={styles.yogaBannerScrim} />
                  <View style={styles.yogaBannerContent}>
                    <Text style={styles.yogaBannerTitle}>
                      {t('kundali.wantDetailed')}
                    </Text>
                    <Text style={styles.yogaBannerSubtitle}>
                      {t('kundali.wantDetailedSub')}
                    </Text>

                    <TouchableOpacity
                      style={styles.viewFullReportButton}
                      onPress={() =>
                        Alert.alert(
                          t('kundali.fullYogaReport'),
                          t('kundali.fullYogaGenerating')
                        )
                      }
                      activeOpacity={0.85}
                    >
                      <Text style={styles.viewFullReportText}>{t('kundali.viewFullReport')}</Text>
                      <Text style={styles.viewFullReportArrow}>→</Text>
                    </TouchableOpacity>
                  </View>
                </ImageBackground>
              </View>
            </ScrollView>
          )}

          {/* ==================== TAB 5: VARGA (DIVISIONAL CHARTS) ==================== */}
          {activeSubTab === 'Varga' && (
            <ScrollView
              style={styles.tabScrollView}
              contentContainerStyle={styles.tabScrollContent}
              showsVerticalScrollIndicator={false}
            >
              {/* Section Heading */}
              <View style={styles.sectionHeaderBox}>
                <Text style={styles.sectionHeading}>{t('kundali.vargasTitle')}</Text>
                <Text style={styles.sectionSubheading}>
                  {t('kundali.vargasSub')}
                </Text>
              </View>

              {/* Varga Divisional Charts List */}
              <View style={styles.listCardContainer}>
                {isLoading && (!vargas || vargas.length === 0) ? (
                  <View style={styles.emptyContainer}>
                    <Text style={styles.emptyText}>{t('kundali.loadingVargas')}</Text>
                  </View>
                ) : Array.isArray(vargas) && vargas.length > 0 ? (
                  vargas.map((varga, idx) => (
                    <TouchableOpacity
                      key={varga.code || idx}
                      style={[
                        styles.bhavaItemRow,
                        idx < vargas.length - 1 && styles.itemDivider,
                      ]}
                      activeOpacity={0.7}
                      onPress={() =>
                        Alert.alert(
                          `${varga.code} - ${td(varga.title)}`,
                          `${td(varga.description)}\n\n${t('kundali.divisionalHarmonic')}`
                        )
                      }
                    >
                      <View style={styles.bhavaMedallionOuter}>
                        <View style={styles.bhavaMedallionBezel}>
                          <View style={styles.bhavaMedallionCore}>
                            <Text style={[styles.bhavaNumberText, { fontSize: rem(13) }]}>
                              {varga.code}
                            </Text>
                          </View>
                        </View>
                      </View>

                      <View style={styles.bhavaTextBox}>
                        <Text style={styles.bhavaTitleText}>{td(varga.title)}</Text>
                        <Text style={styles.bhavaDescText}>{td(varga.description)}</Text>
                      </View>

                      <Text style={styles.chevronArrow}>›</Text>
                    </TouchableOpacity>
                  ))
                ) : (
                  <View style={styles.emptyContainer}>
                    <Text style={styles.emptyText}>{t('kundali.noVargas')}</Text>
                  </View>
                )}
              </View>
            </ScrollView>
          )}

          {/* ==================== TAB 6: DASHA (PLANETARY PERIODS) ==================== */}
          {activeSubTab === 'Dasha' && (
            <ScrollView
              style={styles.tabScrollView}
              contentContainerStyle={styles.tabScrollContent}
              showsVerticalScrollIndicator={false}
            >
              {/* Section Heading */}
              <View style={styles.sectionHeaderBox}>
                <Text style={styles.sectionHeading}>{t('kundali.dashaTitle')}</Text>
                <Text style={styles.sectionSubheading}>
                  {t('kundali.dashaSub')}
                </Text>
              </View>

              {/* Cosmic Celestial Solar System Orrery Banner */}
              <View style={styles.dashaBannerContainer}>
                <Image
                  source={images.dashaOrrery}
                  style={styles.dashaBannerImg}
                  resizeMode="cover"
                />
              </View>

              {isLoading && !dasha ? (
                <View style={styles.emptyContainer}>
                  <Text style={styles.emptyText}>{t('kundali.loadingDasha')}</Text>
                </View>
              ) : (
                <>
                  {/* Card 1: Current Mahadasha */}
                  {dasha?.currentMahadasha ? (() => {
                    const maha = dasha.currentMahadasha;
                    const mahaImg =
                      GRAHA_IMAGE_MAP[maha.imageKey] ||
                      GRAHA_IMAGE_MAP[maha.planet?.toLowerCase()] ||
                      images.grahaVenus;
                    const mahaTitle = td(maha.title) || `${td(maha.planet, 'planets')} Mahadasha`;
                    const mahaPeriod = maha.period ? td(maha.period) : t('kundali.activePeriod');
                    const mahaDesc = td(maha.description) || '';

                    return (
                      <TouchableOpacity
                        style={styles.dashaHighlightCard}
                        activeOpacity={0.75}
                        onPress={() =>
                          Alert.alert(
                            mahaTitle,
                            `${mahaTitle} (${mahaPeriod})\n\n${mahaDesc}`
                          )
                        }
                      >
                        <View style={styles.dashaMedallionOuter}>
                          <Image
                            source={mahaImg}
                            style={styles.dashaMedallionImg}
                            resizeMode="cover"
                          />
                        </View>

                        <View style={styles.dashaCardContent}>
                          <Text style={styles.dashaCardCategory}>{t('kundali.currentMahadasha')}</Text>
                          <Text style={styles.dashaCardTitle}>{mahaTitle}</Text>
                          <Text style={styles.dashaCardPeriod}>{mahaPeriod}</Text>
                        </View>

                        <Text style={styles.chevronArrow}>›</Text>
                      </TouchableOpacity>
                    );
                  })() : null}

                  {/* Card 2: Current Antardasha */}
                  {dasha?.currentAntardasha ? (() => {
                    const antar = dasha.currentAntardasha;
                    const antarImg =
                      GRAHA_IMAGE_MAP[antar.imageKey] ||
                      GRAHA_IMAGE_MAP[antar.planet?.toLowerCase()] ||
                      images.grahaMercury;
                    const antarTitle = td(antar.title) || `${td(antar.planet, 'planets')} Antardasha`;
                    const antarPeriod = antar.period ? td(antar.period) : t('kundali.activeSubPeriod');
                    const antarDesc = td(antar.description) || '';

                    return (
                      <TouchableOpacity
                        style={styles.dashaHighlightCard}
                        activeOpacity={0.75}
                        onPress={() =>
                          Alert.alert(
                            `${t('kundali.currentAntardasha')} - ${antarTitle}`,
                            `${antarTitle} (${antarPeriod})\n\n${antarDesc}`
                          )
                        }
                      >
                        <View style={styles.dashaMedallionOuter}>
                          <Image
                            source={antarImg}
                            style={styles.dashaMedallionImg}
                            resizeMode="cover"
                          />
                        </View>

                        <View style={styles.dashaCardContent}>
                          <Text style={styles.dashaCardCategory}>{t('kundali.currentAntardasha')}</Text>
                          <Text style={styles.dashaCardTitle}>{antarTitle}</Text>
                          <Text style={styles.dashaCardPeriod}>{antarPeriod}</Text>
                        </View>

                        <Text style={styles.chevronArrow}>›</Text>
                      </TouchableOpacity>
                    );
                  })() : null}

                  {/* Section: Upcoming Periods */}
                  {Array.isArray(dasha?.upcomingAntardashas) && dasha.upcomingAntardashas.length > 0 && (
                    <>
                      <View style={styles.upcomingHeaderBox}>
                        <Text style={styles.upcomingHeading}>{t('kundali.upcomingPeriods')}</Text>
                      </View>

                      <View style={styles.upcomingCardContainer}>
                        {dasha.upcomingAntardashas.map((period, idx) => {
                          const pImg =
                            GRAHA_IMAGE_MAP[period.imageKey] ||
                            GRAHA_IMAGE_MAP[period.planet?.toLowerCase()] ||
                            images.grahaKetu;
                          const pTitle = td(period.title) || `${td(period.planet, 'planets') || t('kundali.upcomingPeriod')} Antardasha`;
                          const pPeriod = period.period ? td(period.period) : t('kundali.upcomingPeriod');
                          const pDesc = period.description || '';
                          const isLast = idx === dasha.upcomingAntardashas.length - 1;

                          return (
                            <TouchableOpacity
                              key={period.id || idx}
                              style={[
                                styles.upcomingItemRow,
                                !isLast && styles.upcomingDivider,
                              ]}
                              activeOpacity={0.7}
                              onPress={() =>
                                Alert.alert(
                                  pTitle,
                                  `${pTitle} (${pPeriod})\n\n${pDesc}`
                                )
                              }
                            >
                              <View style={styles.upcomingMedallionOuter}>
                                <Image
                                  source={pImg}
                                  style={styles.upcomingMedallionImg}
                                  resizeMode="cover"
                                />
                              </View>

                              <View style={styles.upcomingContentCol}>
                                <Text style={styles.upcomingItemTitle}>{pTitle}</Text>
                                <Text style={styles.upcomingItemPeriod}>{pPeriod}</Text>
                              </View>

                              <Text style={styles.chevronArrow}>›</Text>
                            </TouchableOpacity>
                          );
                        })}
                      </View>
                    </>
                  )}
                </>
              )}
            </ScrollView>
          )}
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
            <IconHomeFilled
              size={rem(21)}
              color={activeBottomTab === 'Home' ? colors.primaryTeal : colors.secondaryText}
            />
            <Text
              style={[
                styles.navTabLabel,
                activeBottomTab === 'Home' && styles.navTabLabelActive,
              ]}
            >
              {t('nav.home')}
            </Text>
          </TouchableOpacity>

          {/* Tab 2: Kundali (Active Screen) */}
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => setActiveBottomTab('Kundali')}
            activeOpacity={0.7}
          >
            <IconChakra
              size={rem(21)}
              color={colors.primaryTeal}
            />
            <Text style={[styles.navTabLabel, styles.navTabLabelActive]}>
              {t('nav.kundali')}
            </Text>
          </TouchableOpacity>

          {/* Tab 3: Match */}
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => navigation.navigate(ROUTES.MATCHMAKING, {
              userDetails: {
                name: fullName,
                dob: birthDate,
                tob: birthTime,
                pob: birthPlace,
              },
            })}
            activeOpacity={0.7}
          >
            <IconHeart
              size={rem(21)}
              color={activeBottomTab === 'Match' ? colors.primaryTeal : colors.secondaryText}
            />
            <Text
              style={[
                styles.navTabLabel,
                activeBottomTab === 'Match' && styles.navTabLabelActive,
              ]}
            >
              {t('nav.match')}
            </Text>
          </TouchableOpacity>

          {/* Tab 4: Numerology */}
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => navigation.navigate(ROUTES.NUMEROLOGY_INTRO)}
            activeOpacity={0.7}
          >
            <IconNumerologyTab
              size={rem(21)}
              color={activeBottomTab === 'Numerology' ? colors.primaryTeal : colors.secondaryText}
            />
            <Text
              style={[
                styles.navTabLabel,
                activeBottomTab === 'Numerology' && styles.navTabLabelActive,
              ]}
              numberOfLines={1}
              adjustsFontSizeToFit
              minimumFontScale={0.72}
            >
              {t('nav.numerology')}
            </Text>
          </TouchableOpacity>

          {/* Tab 5: More */}
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => navigation.navigate(ROUTES.MORE)}
            activeOpacity={0.7}
          >
            <IconMenuTab
              size={rem(21)}
              color={activeBottomTab === 'More' ? colors.primaryTeal : colors.secondaryText}
            />
            <Text
              style={[
                styles.navTabLabel,
                activeBottomTab === 'More' && styles.navTabLabelActive,
              ]}
            >
              {t('nav.more')}
            </Text>
          </TouchableOpacity>
        </View>

        {/* Loading Overlay when generating PDF Report */}
        {isGeneratingReport && (
          <View style={styles.generatingModalOverlay}>
            <View style={styles.generatingModalWrap}>
              <VedicPopupFrame contentStyle={styles.generatingModalBox}>
                <ActivityIndicator size="large" color={POPUP_COLORS.mahoganyFill} />
                <Text style={styles.generatingTitle}>{t('kundali.generatingPdfTitle')}</Text>
                <Text style={styles.generatingSubtitle}>
                  {t('kundali.generatingPdfSub')}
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
    backgroundColor: 'rgba(255, 248, 235, 0.08)',
  },
  mainContent: {
    flex: 1,
    paddingHorizontal: vw(3),
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: vh(0.4),
    paddingHorizontal: vw(0.5),
  },
  headerLeftGroup: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerActions: {
    flexDirection: 'row',
    alignItems: 'center',
  },
  headerButtonCircle: {
    width: rem(38),
    height: rem(38),
    borderRadius: rem(19),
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
  backButtonCircle: {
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
    fontSize: rem(23),
    fontWeight: '700',
    color: colors.primaryText,
    marginLeft: vw(3.5),
    letterSpacing: 0.3,
  },
  tabsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(182, 147, 106, 0.35)',
    marginBottom: vh(0.5),
  },
  tabItem: {
    flex: 1,
    alignItems: 'center',
    paddingVertical: vh(0.8),
  },
  tabLabel: {
    fontFamily: fontFamily.subtitle,
    fontSize: rem(12.5),
    fontWeight: '600',
    color: colors.mutedText,
  },
  tabLabelActive: {
    fontFamily: fontFamily.navLabel,
    fontSize: rem(12.5),
    fontWeight: '700',
    color: colors.primaryTeal,
  },
  tabActiveIndicator: {
    position: 'absolute',
    bottom: -1,
    width: '85%',
    height: 2.8,
    backgroundColor: colors.primaryTeal,
    borderRadius: 1.5,
  },
  tabInactiveIndicator: {
    height: 2.8,
  },

  // ==================== OVERVIEW TAB STYLES ====================
  overviewViewport: {
    flex: 1,
    justifyContent: 'space-between',
    paddingTop: 0,
    paddingBottom: vh(0.8),
  },
  overviewTopContent: {
    flex: 1,
    justifyContent: 'center',
    gap: vh(0.7),
  },
  overviewActionsFooter: {
    paddingTop: vh(0.5),
    gap: vh(0.8),
  },
  chartContainer: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 0,
  },
  chartImage: {
    width: '100%',
    height: '100%',
  },
  userDetailsBox: {
    alignItems: 'center',
    marginVertical: 0,
  },
  nameRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: vw(2),
  },
  userName: {
    fontFamily: fontFamily.title,
    fontSize: rem(20),
    fontWeight: '700',
    color: colors.primaryText,
    letterSpacing: 0.2,
  },
  pencilIconBox: {
    width: rem(22),
    height: rem(22),
    alignItems: 'center',
    justifyContent: 'center',
  },
  userDateText: {
    fontFamily: fontFamily.body,
    fontSize: rem(14.5),
    fontWeight: '600',
    color: colors.relationship,
    marginTop: vh(0.25),
  },
  userPlaceText: {
    fontFamily: fontFamily.body,
    fontSize: rem(13.5),
    fontWeight: '600',
    color: colors.mutedText,
    marginTop: 2,
  },
  summaryCard: {
    width: '100%',
    backgroundColor: colors.lightParchment,
    borderRadius: rem(16),
    borderWidth: 1.2,
    borderColor: colors.antiqueGold,
    paddingVertical: vh(1),
    paddingHorizontal: vw(2.5),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 5,
    elevation: 3,
    marginVertical: 0,
  },
  summaryCol: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  summaryLabel: {
    fontFamily: fontFamily.subtitle,
    fontSize: rem(13),
    fontWeight: '600',
    color: colors.mutedText,
    marginTop: vh(0.4),
  },
  summaryValue: {
    fontFamily: fontFamily.dataBold,
    fontSize: rem(14.2),
    fontWeight: '700',
    color: colors.primaryText,
    textAlign: 'center',
    marginTop: 2,
    lineHeight: rem(18.5),
  },
  summaryDivider: {
    width: 1,
    height: '70%',
    backgroundColor: 'rgba(182, 147, 106, 0.35)',
  },
  detailedCtaButton: {
    width: '100%',
    height: vh(5.6),
    minHeight: rem(46),
    borderRadius: rem(25),
    backgroundColor: colors.darkTeal,
    borderWidth: 1.5,
    borderColor: colors.antiqueGold,
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
    gap: vw(2),
    shadowColor: colors.darkTeal,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.28,
    shadowRadius: 6,
    elevation: 5,
  },
  detailedCtaText: {
    fontFamily: fontFamily.button,
    fontSize: rem(16),
    fontWeight: '700',
    color: colors.lightParchment,
    letterSpacing: 0.3,
  },
  detailedCtaArrow: {
    fontFamily: fontFamily.button,
    fontSize: rem(18),
    fontWeight: '700',
    color: colors.lightParchment,
    marginTop: -1,
  },
  reportActionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: vw(2.5),
  },
  downloadPdfActionBtn: {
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
  downloadPdfActionText: {
    fontFamily: fontFamily.button,
    fontSize: rem(13.8),
    fontWeight: '700',
    color: colors.lightParchment,
    letterSpacing: 0.2,
  },
  shareKundaliActionBtn: {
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
  shareKundaliActionText: {
    fontFamily: fontFamily.button,
    fontSize: rem(13.8),
    fontWeight: '700',
    color: colors.deepTeal,
    letterSpacing: 0.2,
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

  // ==================== SHARED SCROLL & SECTION HEADERS ====================
  tabScrollView: {
    flex: 1,
  },
  tabScrollContent: {
    paddingBottom: rem(95),
  },
  sectionHeaderBox: {
    width: '100%',
    marginTop: vh(0.6),
    marginBottom: vh(1.5),
    paddingHorizontal: vw(1),
  },
  sectionHeading: {
    fontFamily: fontFamily.title,
    fontSize: rem(26),
    fontWeight: '700',
    color: colors.primaryText,
    letterSpacing: 0.3,
  },
  sectionSubheading: {
    fontFamily: fontFamily.subtitle,
    fontSize: rem(15),
    fontWeight: '600',
    color: colors.relationship,
    marginTop: vh(0.4),
    lineHeight: rem(21),
  },

  // ==================== GRAHA & BHAVA LIST CONTAINER ====================
  listCardContainer: {
    width: '100%',
    backgroundColor: colors.lightParchment,
    borderRadius: rem(16),
    borderWidth: 1.2,
    borderColor: colors.antiqueGold,
    paddingHorizontal: vw(3.5),
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 5,
    elevation: 3,
    marginBottom: vh(2.2),
  },
  itemDivider: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(216, 194, 168, 0.5)',
  },
  chevronArrow: {
    fontFamily: fontFamily.title,
    fontSize: rem(20),
    color: colors.mutedText,
    marginLeft: vw(1.5),
    fontWeight: '600',
  },

  // Graha Item Row
  grahaItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: vh(1.25),
  },
  planetMedallion: {
    width: rem(46),
    height: rem(46),
    borderRadius: rem(23),
    borderWidth: 1.5,
    borderColor: colors.antiqueGold,
    overflow: 'hidden',
    backgroundColor: colors.darkTeal,
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 1.5 },
    shadowOpacity: 0.22,
    shadowRadius: 2.5,
    elevation: 3,
  },
  planetMedallionImg: {
    width: '100%',
    height: '100%',
  },
  grahaNameBox: {
    flex: 1.15,
    paddingLeft: vw(3),
    justifyContent: 'center',
  },
  grahaNameText: {
    fontFamily: fontFamily.title,
    fontSize: rem(16.5),
    fontWeight: '700',
    color: colors.primaryText,
    letterSpacing: 0.2,
  },
  grahaDignityText: {
    fontFamily: fontFamily.body,
    fontSize: rem(12.5),
    fontWeight: '700',
    color: colors.antiqueGold,
    marginTop: 2,
  },
  grahaDetailsBox: {
    alignItems: 'flex-end',
    justifyContent: 'center',
    paddingRight: vw(1.5),
  },
  grahaSignText: {
    fontFamily: fontFamily.body,
    fontSize: rem(14.5),
    fontWeight: '600',
    color: colors.secondaryText,
  },
  grahaHouseText: {
    fontFamily: fontFamily.body,
    fontSize: rem(13),
    fontWeight: '600',
    color: colors.mutedText,
    marginTop: 2,
  },

  // Bhava Item Row
  bhavaItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: vh(1.3),
  },
  bhavaMedallionOuter: {
    width: rem(44),
    height: rem(44),
    borderRadius: rem(22),
    borderWidth: 1.5,
    borderColor: colors.antiqueGold,
    backgroundColor: colors.goldDark,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 1.5 },
    shadowOpacity: 0.25,
    shadowRadius: 2.5,
    elevation: 3,
  },
  bhavaMedallionBezel: {
    width: rem(38),
    height: rem(38),
    borderRadius: rem(19),
    borderWidth: 1,
    borderColor: colors.goldLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bhavaMedallionCore: {
    width: rem(32),
    height: rem(32),
    borderRadius: rem(16),
    backgroundColor: colors.darkTeal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  bhavaNumberText: {
    fontFamily: fontFamily.numbers,
    fontSize: rem(16),
    fontWeight: '700',
    color: colors.lightParchment,
  },
  bhavaTextBox: {
    flex: 1,
    paddingLeft: vw(3.5),
    paddingRight: vw(2),
    justifyContent: 'center',
  },
  bhavaTitleText: {
    fontFamily: fontFamily.title,
    fontSize: rem(16.5),
    fontWeight: '700',
    color: colors.primaryText,
    letterSpacing: 0.2,
  },
  bhavaDescText: {
    fontFamily: fontFamily.subtitle,
    fontSize: rem(14),
    fontWeight: '500',
    color: colors.secondaryText,
    marginTop: 3,
    lineHeight: rem(19.5),
  },
  bhavaLandscapeBanner: {
    width: '100%',
    height: vh(18),
    borderRadius: rem(16),
    overflow: 'hidden',
    borderWidth: 1.2,
    borderColor: 'rgba(212, 168, 83, 0.45)',
    marginBottom: vh(3),
  },
  bhavaLandscapeImg: {
    width: '100%',
    height: '100%',
  },

  // ==================== YOGA TAB STYLES ====================
  yogaCardsContainer: {
    width: '100%',
    marginBottom: vh(1.8),
  },
  yogaCard: {
    width: '100%',
    backgroundColor: colors.lightParchment,
    borderRadius: rem(14),
    borderWidth: 1.2,
    borderColor: colors.antiqueGold,
    padding: vw(3),
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: vh(1.4),
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 1.5 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  yogaThumbnail: {
    width: rem(66),
    height: rem(66),
    borderRadius: rem(10),
    borderWidth: 1,
    borderColor: 'rgba(200, 155, 72, 0.4)',
  },
  yogaContentCol: {
    flex: 1,
    paddingLeft: vw(3),
    justifyContent: 'center',
  },
  yogaTopRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: 4,
  },
  yogaCardTitle: {
    fontFamily: fontFamily.title,
    fontSize: rem(16.5),
    fontWeight: '700',
    color: colors.primaryText,
    letterSpacing: 0.2,
    flex: 1,
  },
  yogaBadge: {
    paddingHorizontal: vw(2.4),
    paddingVertical: vh(0.3),
    borderRadius: rem(10),
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  yogaBadgePresent: {
    backgroundColor: 'rgba(215, 235, 218, 0.88)',
    borderColor: 'rgba(168, 204, 175, 0.75)',
  },
  yogaBadgeModerate: {
    backgroundColor: 'rgba(252, 238, 208, 0.92)',
    borderColor: 'rgba(230, 200, 140, 0.75)',
  },
  yogaBadgeText: {
    fontFamily: fontFamily.button,
    fontSize: rem(11),
    fontWeight: '600',
  },
  yogaBadgeTextPresent: {
    color: colors.success,
  },
  yogaBadgeTextModerate: {
    color: colors.goldDark,
  },
  yogaCardDesc: {
    fontFamily: fontFamily.subtitle,
    fontSize: rem(14),
    fontWeight: '500',
    color: colors.secondaryText,
    lineHeight: rem(19.5),
  },
  yogaBottomBannerCard: {
    width: '100%',
    borderRadius: rem(16),
    overflow: 'hidden',
    borderWidth: 1.2,
    borderColor: 'rgba(212, 168, 83, 0.45)',
    marginBottom: vh(3),
  },
  yogaBannerBg: {
    width: '100%',
  },
  yogaBannerBgImg: {
    opacity: 0.55,
  },
  yogaBannerScrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 248, 236, 0.65)',
  },
  yogaBannerContent: {
    paddingHorizontal: vw(5),
    paddingVertical: vh(2.2),
    alignItems: 'center',
  },
  yogaBannerTitle: {
    fontFamily: fontFamily.title,
    fontSize: rem(16.5),
    fontWeight: '700',
    color: colors.primaryText,
    textAlign: 'center',
  },
  yogaBannerSubtitle: {
    fontFamily: fontFamily.subtitle,
    fontSize: rem(14),
    fontWeight: '600',
    color: colors.secondaryText,
    textAlign: 'center',
    marginTop: vh(0.5),
    lineHeight: rem(19),
  },
  viewFullReportButton: {
    width: '100%',
    height: rem(48),
    borderRadius: rem(24),
    backgroundColor: colors.darkTeal,
    borderWidth: 1.2,
    borderColor: colors.antiqueGold,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: vw(2),
    marginTop: vh(1.6),
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  viewFullReportText: {
    fontFamily: fontFamily.button,
    fontSize: rem(15),
    fontWeight: '700',
    color: colors.lightParchment,
    letterSpacing: 0.3,
  },
  viewFullReportArrow: {
    fontSize: rem(18),
    color: colors.lightParchment,
    fontWeight: '700',
    marginTop: -2,
  },

  // ==================== DASHA TAB STYLES ====================
  dashaBannerContainer: {
    width: '100%',
    height: rem(134),
    borderRadius: rem(16),
    overflow: 'hidden',
    borderWidth: 1.2,
    borderColor: 'rgba(212, 168, 83, 0.45)',
    marginBottom: vh(1.8),
    backgroundColor: colors.cosmicBlue,
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.18,
    shadowRadius: 5,
    elevation: 3,
  },
  dashaBannerImg: {
    width: '100%',
    height: '100%',
  },
  dashaHighlightCard: {
    backgroundColor: colors.lightParchment,
    borderRadius: rem(16),
    borderWidth: 1.2,
    borderColor: colors.antiqueGold,
    paddingHorizontal: vw(3.8),
    paddingVertical: vh(1.5),
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: vh(1.4),
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  dashaMedallionOuter: {
    width: rem(52),
    height: rem(52),
    borderRadius: rem(26),
    borderWidth: 1.5,
    borderColor: colors.antiqueGold,
    overflow: 'hidden',
    backgroundColor: colors.darkTeal,
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.22,
    shadowRadius: 3,
    elevation: 3,
  },
  dashaMedallionImg: {
    width: '100%',
    height: '100%',
  },
  dashaCardContent: {
    flex: 1,
    marginLeft: vw(3.5),
    justifyContent: 'center',
  },
  dashaCardCategory: {
    fontFamily: fontFamily.subtitle,
    fontSize: rem(13.5),
    fontWeight: '700',
    color: colors.primaryText,
    letterSpacing: 0.2,
  },
  dashaCardTitle: {
    fontFamily: fontFamily.title,
    fontSize: rem(18),
    fontWeight: '700',
    color: colors.primaryText,
    marginTop: 1,
    letterSpacing: 0.2,
  },
  dashaCardPeriod: {
    fontFamily: fontFamily.subtitle,
    fontSize: rem(14),
    fontWeight: '600',
    color: colors.secondaryText,
    marginTop: 2,
  },
  upcomingHeaderBox: {
    marginTop: vh(0.8),
    marginBottom: vh(1.2),
  },
  upcomingHeading: {
    fontFamily: fontFamily.title,
    fontSize: rem(18),
    fontWeight: '700',
    color: colors.primaryText,
    letterSpacing: 0.2,
  },
  upcomingCardContainer: {
    backgroundColor: colors.lightParchment,
    borderRadius: rem(16),
    borderWidth: 1.2,
    borderColor: colors.antiqueGold,
    overflow: 'hidden',
    marginBottom: vh(3),
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  upcomingItemRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: vw(3.8),
    paddingVertical: vh(1.5),
  },
  upcomingDivider: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(212, 168, 83, 0.28)',
  },
  upcomingMedallionOuter: {
    width: rem(46),
    height: rem(46),
    borderRadius: rem(23),
    borderWidth: 1.4,
    borderColor: colors.antiqueGold,
    overflow: 'hidden',
    backgroundColor: colors.darkTeal,
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 1.5 },
    shadowOpacity: 0.18,
    shadowRadius: 2.5,
    elevation: 2,
  },
  upcomingMedallionImg: {
    width: '100%',
    height: '100%',
  },
  upcomingContentCol: {
    flex: 1,
    marginLeft: vw(3.5),
    justifyContent: 'center',
  },
  upcomingItemTitle: {
    fontFamily: fontFamily.title,
    fontSize: rem(16.5),
    fontWeight: '700',
    color: colors.primaryText,
    letterSpacing: 0.2,
  },
  upcomingItemPeriod: {
    fontFamily: fontFamily.subtitle,
    fontSize: rem(14),
    fontWeight: '600',
    color: colors.secondaryText,
    marginTop: 2,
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
  emptyContainer: {
    paddingVertical: vh(3),
    alignItems: 'center',
    justifyContent: 'center',
  },
  emptyText: {
    fontFamily: fontFamily.subtitle,
    fontSize: rem(13.5),
    color: colors.secondaryText,
    textAlign: 'center',
    fontStyle: 'italic',
  },
  yogaPlanetsText: {
    fontFamily: fontFamily.subtitle,
    fontSize: rem(12),
    color: colors.primaryTeal,
    fontWeight: '600',
    marginTop: 3,
  },
});

export default MyKundaliScreen;
