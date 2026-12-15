/**
 * HomeScreen Component
 * Main Vedic Astrology Dashboard matching the attached UI design
 * Features personalized Namaste greeting, Kundali status card, 2x2 service grid,
 * Vidhilikhit Bot card, and Vedic bottom navigation bar.
 * Built with fully responsive units (vh, vw, rem, and %) for seamless scaling across all screen sizes.
 */

import React, { useState, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  ImageBackground,
  StatusBar,
  Alert,
} from 'react-native';
import { images } from '../../assets/images';
import { fontFamily } from '../../theme/typography';
import colors from '../../theme/colors';
import { useAuthStore } from '../../store/authStore';
import { useHomeStore } from '../../store/homeStore';
import { useProfileStore } from '../../store/profileStore';
import { useKundaliStore } from '../../store/kundaliStore';
import { vw, vh, rem } from '../../theme/responsive';
import { ROUTES } from '../../navigation/navigationTypes';
import { formatLocationForDisplay } from '../../utils/birthDetailsHelper';
import { IconNumerology } from '../../components/numerology/NumerologyVisuals';
import { useTranslation } from '../../i18n';
import {
  IconBell,
  IconChakra,
  IconSunSurya,
  IconMatchRings,
  IconOpenBook,
  IconChevronRight,
  IconHomeFilled,
  IconHeart,
  IconNumerologyTab,
  IconMenuTab,
} from '../../components/common/VedicIcons';

export const HomeScreen = ({ navigation, route }) => {
  const insets = useSafeAreaInsets();
  const { t, td } = useTranslation();
  const user = useAuthStore((state) => state.user);
  const dashboard = useHomeStore((state) => state.dashboard);
  const fetchDashboard = useHomeStore((state) => state.fetchDashboard);
  const fetchProfiles = useProfileStore((state) => state.fetchProfiles);

  useFocusEffect(
    useCallback(() => {
      setActiveTab('Home');
      fetchDashboard();
      fetchProfiles();
    }, [fetchDashboard, fetchProfiles])
  );

  // Extract user first name
  const activeProf = useProfileStore((state) => state.activeProfile);
  const liveUser = dashboard?.user || activeProf || user;
  const rawName =
    dashboard?.user?.fullName ||
    activeProf?.name ||
    route?.params?.fullName ||
    liveUser?.fullName ||
    liveUser?.name ||
    '';
  const firstName = liveUser?.firstName || (rawName ? rawName.split(' ')[0] : t('home.namaste').replace(',', ''));

  const [activeTab, setActiveTab] = useState('Home');

  const handleCardPress = (serviceName) => {
    if (serviceName === 'My Kundali') {
      navigation.navigate(ROUTES.MY_KUNDALI, {
        fullName: rawName,
      });
      return;
    }
    if (serviceName === 'Matchmaking') {
      const activeProf = useProfileStore.getState().activeProfile;
      const userBirth = user?.birthDetails || {};
      const kundaliProf = useKundaliStore.getState().overview?.profile || {};
      navigation.navigate(ROUTES.MATCHMAKING, {
        userDetails: {
          name: rawName || activeProf?.name || kundaliProf.fullName || '',
          dob: activeProf?.dobFormatted || activeProf?.dob || userBirth.dobFormatted || userBirth.dob || kundaliProf.birthDate || '',
          tob: activeProf?.tobFormatted || activeProf?.tob || userBirth.tobFormatted || userBirth.tobTime || userBirth.tob || kundaliProf.birthTime || '',
          pob: formatLocationForDisplay(activeProf?.pob || userBirth.pob || userBirth.place || kundaliProf.birthPlace) || '',
        },
      });
      return;
    }
    if (serviceName === 'Numerology') {
      navigation.navigate(ROUTES.NUMEROLOGY_INTRO);
      return;
    }
    if (serviceName === 'Personalized Guidance' || serviceName === 'Daily Guidance') {
      navigation.navigate(ROUTES.DAILY_GUIDANCE);
      return;
    }
    if (serviceName === 'Reports') {
      navigation.navigate(ROUTES.REPORTS);
      return;
    }
    Alert.alert(
      serviceName,
      t('home.openingFeature', { name: serviceName }),
      [{ text: t('common.ok') }]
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
        {/* Soft Ambient Parchment Scrim to ease high-contrast background leaves while keeping artwork vibrant */}
        <View style={styles.parchmentScrim} pointerEvents="none" />

        {/* Fully Responsive Non-scrolling Viewport Container */}
        <View
          style={[
            styles.mainContent,
            {
              paddingTop: Math.max(insets.top, vh(1.8)),
              paddingBottom: vh(7.8) + Math.max(insets.bottom, vh(1.2)),
            },
          ]}
        >
          {/* Top Header Bar: Logo on left, Profile & Notification on right */}
          <View style={styles.headerBar}>
            <View style={styles.brandRow}>
              <Image
                source={images.appLogo}
                style={styles.brandLogo}
                resizeMode="contain"
              />
              <Text style={styles.brandTitle}>{t('common.appName')}</Text>
            </View>

            <View style={styles.headerRightActions}>
              {/* Profile Section Button (Near notification icon) */}
              <TouchableOpacity
                style={styles.profileHeaderButton}
                activeOpacity={0.8}
                onPress={() => navigation.navigate(ROUTES.PROFILE)}
                accessibilityRole="button"
                accessibilityLabel={t('more.switchProfileTitle')}
              >
                <Image
                  source={
                    activeProf?.photoUri
                      ? { uri: activeProf.photoUri }
                      : ((activeProf?.gender || user?.gender) === 'female'
                        ? images.avatarRiya
                        : images.avatarAarav)
                  }
                  style={styles.headerProfileAvatar}
                />
                <View style={styles.profileActiveDot} />
              </TouchableOpacity>

              {/* Notification Bell */}
              <TouchableOpacity
                style={styles.bellButton}
                activeOpacity={0.8}
                onPress={() => navigation.navigate(ROUTES.NOTIFICATIONS)}
                accessibilityRole="button"
                accessibilityLabel={t('notifications.title')}
              >
                <IconBell
                  size={rem(19)}
                  color={colors.primaryText}
                  hasBadge={Boolean(dashboard?.unreadNotificationsCount > 0)}
                />
              </TouchableOpacity>
            </View>
          </View>

          {/* Hero Greeting Section with protective parchment backing */}
          <View style={styles.greetingSection}>
            <View style={styles.greetingBackdrop}>
              <Text style={styles.greetingNamaste}>{t('home.namaste')}</Text>
              <Text style={styles.greetingName}>{firstName}</Text>
              <Text style={styles.greetingSubtitle}>
                {t('home.subtitle')}
              </Text>
            </View>
          </View>

          {/* "Your Kundali is Ready" Hero Card */}
          <TouchableOpacity
            style={styles.kundaliCard}
            activeOpacity={0.88}
            onPress={() => handleCardPress('My Kundali')}
          >
            <View style={styles.kundaliSunBox}>
              <IconSunSurya size={rem(40)} color={colors.antiqueGold} />
            </View>

            <View style={styles.kundaliTextBox}>
              <Text style={styles.kundaliTitle}>
                {dashboard?.kundaliCard?.title ? td(dashboard.kundaliCard.title) : t('home.kundaliReady')}
              </Text>
              <Text style={styles.kundaliSubtitle}>
                {dashboard?.kundaliCard?.rashi
                  ? `${td(dashboard.kundaliCard.rashi, 'rashis')} • ${t('home.lagnaPrefix')} ${td(dashboard.kundaliCard.lagna || '', 'rashis')}`
                  : t('home.kundaliReadySub')}
              </Text>
            </View>

            <View style={styles.kundaliChevronBox}>
              <IconChevronRight size={rem(18)} color={colors.goldDark} strokeWidth={2.5} />
            </View>
          </TouchableOpacity>

          {/* Section Heading: "Explore Vidhilikhit" */}
          <Text style={styles.sectionHeading}>{t('home.exploreHeading')}</Text>

          {/* 2x2 Feature Grid */}
          <View style={styles.gridContainer}>
            {/* Card 1: My Kundali */}
            <TouchableOpacity
              style={styles.gridCard}
              activeOpacity={0.85}
              onPress={() => handleCardPress('My Kundali')}
            >
              <View style={styles.gridIconBox}>
                <IconChakra size={rem(33)} color={colors.antiqueGold} />
              </View>
              <Text style={styles.gridCardTitle}>{t('home.myKundali')}</Text>
              <Text style={styles.gridCardSub}>{t('home.myKundaliSub')}</Text>
            </TouchableOpacity>

            {/* Card 2: Matchmaking */}
            <TouchableOpacity
              style={styles.gridCard}
              activeOpacity={0.85}
              onPress={() => handleCardPress('Matchmaking')}
            >
              <View style={styles.gridIconBox}>
                <IconMatchRings size={rem(33)} color={colors.antiqueGold} />
              </View>
              <Text style={styles.gridCardTitle}>{t('home.matchmaking')}</Text>
              <Text style={styles.gridCardSub}>{t('home.matchmakingSub')}</Text>
            </TouchableOpacity>

            {/* Card 3: Numerology */}
            <TouchableOpacity
              style={styles.gridCard}
              activeOpacity={0.85}
              onPress={() => handleCardPress('Numerology')}
            >


              <View style={styles.gridIconBox}>
                <IconNumerology size={rem(33)} />
              </View>
              <Text style={styles.gridCardTitle}>{t('home.numerology')}</Text>
              <Text style={styles.gridCardSub}>{t('home.numerologySub')}</Text>
            </TouchableOpacity>

            {/* Card 4: Reports */}
            <TouchableOpacity
              style={styles.gridCard}
              activeOpacity={0.85}
              onPress={() => handleCardPress('Reports')}
            >
              <View style={styles.gridIconBox}>
                <IconOpenBook size={rem(31)} color={colors.antiqueGold} />
              </View>
              <Text style={styles.gridCardTitle}>{t('home.reports')}</Text>
              <Text style={styles.gridCardSub}>{t('home.reportsSub')}</Text>
            </TouchableOpacity>
          </View>

          {/* "Ask Our Vidhilikhit Bot" Banner Card (Disabled / Coming Soon) */}
          <TouchableOpacity
            style={[styles.botBannerCard, styles.botBannerCardDisabled]}
            disabled={true}
            accessibilityState={{ disabled: true }}
          >
            {/* Ancient Sage Artwork */}
            <View style={styles.botSageBox}>
              <Image
                source={images.sageReadingBg}
                style={styles.botSageImage}
                resizeMode="cover"
              />
              <View style={styles.botSageOverlay} />
            </View>

            {/* Middle Texts */}
            <View style={styles.botTextBox}>
              <Text style={[styles.botTitle, styles.botTitleDisabled]}>{t('home.botTitle')}</Text>
              <Text style={[styles.botSubtitle, styles.botSubtitleDisabled]}>
                {t('home.botSubtitle')}
              </Text>
            </View>

            {/* Coming Soon Status Pill */}
            <View style={styles.botComingSoonBadge}>
              <Text style={styles.botComingSoonText}>{t('more.comingSoon')}</Text>
            </View>
          </TouchableOpacity>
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
            onPress={() => setActiveTab('Home')}
            activeOpacity={0.7}
          >
            <IconHomeFilled size={rem(21)} color={activeTab === 'Home' ? colors.primaryTeal : colors.secondaryText} />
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
              navigation.navigate(ROUTES.MY_KUNDALI, { fullName: rawName });
            }}
            activeOpacity={0.7}
          >
            <IconChakra size={rem(21)} color={activeTab === 'Kundali' ? colors.primaryTeal : colors.secondaryText} />
            <Text
              style={[
                styles.navTabLabel,
                activeTab === 'Kundali' && styles.navTabLabelActive,
              ]}
            >
              {t('nav.kundali')}
            </Text>
          </TouchableOpacity>

          {/* Tab 3: Match */}
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => {
              setActiveTab('Match');
              const activeProf = useProfileStore.getState().activeProfile;
              const userBirth = user?.birthDetails || {};
              const kundaliProf = useKundaliStore.getState().overview?.profile || {};
              navigation.navigate(ROUTES.MATCHMAKING, {
                userDetails: {
                  name: rawName || activeProf?.name || kundaliProf.fullName || '',
                  dob: activeProf?.dobFormatted || activeProf?.dob || userBirth.dobFormatted || userBirth.dob || kundaliProf.birthDate || '',
                  tob: activeProf?.tobFormatted || activeProf?.tob || userBirth.tobFormatted || userBirth.tobTime || userBirth.tob || kundaliProf.birthTime || '',
                  pob: activeProf?.pob || userBirth.pob || userBirth.place || kundaliProf.birthPlace || '',
                },
              });
            }}
            activeOpacity={0.7}
          >
            <IconHeart size={rem(19)} color={activeTab === 'Match' ? colors.primaryTeal : colors.secondaryText} />
            <Text
              style={[
                styles.navTabLabel,
                activeTab === 'Match' && styles.navTabLabelActive,
              ]}
            >
              {t('nav.match')}
            </Text>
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
            <IconNumerologyTab size={rem(21)} color={activeTab === 'Numerology' ? colors.primaryTeal : colors.secondaryText} />
            <Text
              style={[
                styles.navTabLabel,
                activeTab === 'Numerology' && styles.navTabLabelActive,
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
            onPress={() => {
              setActiveTab('More');
              navigation.navigate(ROUTES.MORE);
            }}
            activeOpacity={0.7}
          >
            <IconMenuTab size={rem(19)} color={activeTab === 'More' ? colors.primaryTeal : colors.secondaryText} />
            <Text
              style={[
                styles.navTabLabel,
                activeTab === 'More' && styles.navTabLabelActive,
              ]}
            >
              {t('nav.more')}
            </Text>
          </TouchableOpacity>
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
    width: '100%',
    height: '100%',
  },
  parchmentScrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 248, 236, 0.22)',
  },
  mainContent: {
    flex: 1,
    width: '100%',
    paddingHorizontal: vw(4.6),
    justifyContent: 'space-between',
  },
  headerBar: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: vh(0.6),
  },
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: vw(2),
    backgroundColor: 'rgba(255, 250, 242, 0.88)',
    paddingHorizontal: vw(2.5),
    paddingVertical: vh(0.4),
    borderRadius: rem(20),
    borderWidth: 1,
    borderColor: 'rgba(223, 201, 177, 0.65)',
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.05,
    shadowRadius: 2,
    elevation: 1,
  },
  brandLogo: {
    width: rem(30),
    height: rem(30),
    borderRadius: rem(6),
  },
  brandTitle: {
    fontFamily: fontFamily.title,
    fontSize: rem(20.5),
    fontWeight: '700',
    color: colors.primaryText,
    letterSpacing: 0.2,
  },
  headerRightActions: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: vw(2.2),
  },
  profileHeaderButton: {
    width: rem(38),
    height: rem(38),
    borderRadius: rem(19),
    backgroundColor: 'rgba(255, 250, 242, 0.95)',
    borderWidth: 1.5,
    borderColor: colors.antiqueGold,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12,
    shadowRadius: 2,
    elevation: 2,
    position: 'relative',
  },
  headerProfileAvatar: {
    width: rem(32),
    height: rem(32),
    borderRadius: rem(16),
  },
  profileActiveDot: {
    position: 'absolute',
    bottom: -1,
    right: -1,
    width: rem(9),
    height: rem(9),
    borderRadius: rem(4.5),
    backgroundColor: '#27AE60',
    borderWidth: 1.5,
    borderColor: colors.white,
  },
  bellButton: {
    width: vw(9.8),
    height: vw(9.8),
    borderRadius: vw(4.9),
    backgroundColor: 'rgba(255, 250, 242, 0.92)',
    borderWidth: 1,
    borderColor: 'rgba(220, 195, 168, 0.7)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 2,
  },
  greetingSection: {
    marginVertical: vh(0.3),
  },
  greetingBackdrop: {
    borderRadius: rem(14),
    paddingHorizontal: vw(3),
    paddingVertical: vh(0.6),
    borderWidth: 1,
    borderColor: 'rgba(223, 201, 177, 0.55)',
    alignSelf: 'flex-start',
    maxWidth: '80%',
  },
  greetingNamaste: {
    fontFamily: fontFamily.title,
    fontSize: rem(20.5),
    fontWeight: '600',
    color: colors.primaryText,
    textShadowColor: 'rgba(255, 255, 255, 0.9)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  greetingName: {
    fontFamily: fontFamily.title,
    fontSize: rem(30),
    fontWeight: '800',
    color: colors.primaryText,
    letterSpacing: 0.2,
    marginTop: -2,
    textShadowColor: 'rgba(255, 255, 255, 0.9)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2,
  },
  greetingSubtitle: {
    fontFamily: fontFamily.subtitle,
    fontSize: rem(12.5),
    fontWeight: '600',
    color: colors.secondaryText,
    lineHeight: rem(19),
    marginTop: 2,
  },
  kundaliCard: {
    width: '100%',
    minHeight: vh(9.2),
    borderRadius: rem(14),
    backgroundColor: colors.lightParchment,
    borderWidth: 1.5,
    borderColor: colors.antiqueGold,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: vw(3.5),
    paddingVertical: vh(1),
    marginVertical: vh(0.4),
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.14,
    shadowRadius: 4,
    elevation: 3.5,
  },
  kundaliSunBox: {
    width: vw(12),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: vw(2.5),
  },
  kundaliTextBox: {
    flex: 1,
  },
  kundaliTitle: {
    fontFamily: fontFamily.title,
    fontSize: rem(16.5),
    fontWeight: '700',
    color: colors.primaryText,
    letterSpacing: 0.2,
  },
  kundaliSubtitle: {
    fontFamily: fontFamily.regular,
    fontSize: rem(13.5),
    fontWeight: '600',
    color: colors.secondaryText,
    lineHeight: rem(18.5),
    marginTop: 3,
  },
  kundaliChevronBox: {
    width: vw(6),
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionHeading: {
    fontFamily: fontFamily.title,
    fontSize: rem(18),
    fontWeight: '700',
    color: colors.primaryText,
    marginVertical: vh(0.4),
    textShadowColor: 'rgba(246, 246, 202, 0.95)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 3,
  },
  gridContainer: {
    width: '100%',
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: vh(1),
  },
  gridCard: {
    width: '48.5%',
    minHeight: vh(11.2),
    borderRadius: rem(14),
    backgroundColor: colors.surface,
    borderWidth: 1.2,
    borderColor: colors.border,
    alignItems: 'center',
    justifyContent: 'center',
    paddingHorizontal: vw(2),
    paddingVertical: vh(0.9),
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 1.5 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2.5,
    position: 'relative',
  },

  newBadge: {
    position: 'absolute',
    top: 5,
    right: 6,
    backgroundColor: '#9E2A2B',
    paddingHorizontal: 6,
    paddingVertical: 1.5,
    borderRadius: 6,
    zIndex: 2,
  },
  newBadgeText: {
    fontFamily: fontFamily.bold,
    fontSize: rem(9),
    color: colors.white,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
  gridIconBox: {
    height: vh(4.2),
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: vh(0.4),
  },
  gridCardTitle: {
    fontFamily: fontFamily.title,
    fontSize: rem(15.5),
    fontWeight: '700',
    color: colors.primaryText,
    textAlign: 'center',
  },
  gridCardSub: {
    fontFamily: fontFamily.regular,
    fontSize: rem(12.5),
    fontWeight: '600',
    color: colors.secondaryText,
    textAlign: 'center',
    marginTop: 2,
    lineHeight: rem(16),
  },
  botBannerCard: {
    width: '100%',
    height: vh(10.2),
    borderRadius: rem(14),
    backgroundColor: colors.lightParchment,
    borderWidth: 1.5,
    borderColor: colors.antiqueGold,
    flexDirection: 'row',
    alignItems: 'center',
    overflow: 'hidden',
    marginTop: vh(0.6),
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.14,
    shadowRadius: 4,
    elevation: 3.5,
  },
  botBannerCardDisabled: {
    opacity: 0.68,
    borderColor: colors.border,
  },
  botSageBox: {
    width: vw(22),
    height: '100%',
    position: 'relative',
  },
  botSageImage: {
    width: '100%',
    height: '100%',
  },
  botSageOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(251, 232, 185, 0.12)',
  },
  botTextBox: {
    flex: 1,
    paddingLeft: vw(2),
    paddingRight: vw(1.5),
    justifyContent: 'center',
  },
  botTitle: {
    fontFamily: fontFamily.title,
    fontSize: rem(15.5),
    fontWeight: '700',
    color: colors.primaryText,
    lineHeight: rem(19),
  },
  botSubtitle: {
    fontFamily: fontFamily.regular,
    fontSize: rem(12.2),
    fontWeight: '600',
    color: colors.secondaryText,
    lineHeight: rem(16),
    marginTop: 2,
  },
  botTitleDisabled: {
    color: colors.secondaryText,
  },
  botSubtitleDisabled: {
    color: colors.mutedText,
  },
  botComingSoonBadge: {
    backgroundColor: 'rgba(200, 138, 36, 0.14)',
    borderWidth: 1,
    borderColor: colors.antiqueGold,
    borderRadius: rem(10),
    paddingHorizontal: vw(2.4),
    paddingVertical: vh(0.45),
    marginRight: vw(3),
    alignItems: 'center',
    justifyContent: 'center',
  },
  botComingSoonText: {
    fontFamily: fontFamily.bold,
    fontSize: rem(10.5),
    fontWeight: '700',
    color: colors.antiqueGold,
  },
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

export default HomeScreen;
