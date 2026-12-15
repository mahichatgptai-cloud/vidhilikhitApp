/**
 * NotificationScreen Component
 * Flow 3: Home Dashboard & Notifications
 * - Top Header: Circular antique back button, serif "Notifications" title & "Mark all read" action
 * - Dynamic notifications driven by GET /home/dashboard API:
 *   1. Panchang Muhurat Alert (Abhijit timing, Tithi, Nakshatra)
 *   2. Janam Kundali Ready Notice (Rashi & Lagna)
 *   3. Vidhilikhit AI Astrologer Insight Prompt
 *   4. Planetary Transit Update
 * - Direct navigation shortcuts into respective app features
 * - Fixed Vedic Bottom Navigation Bar
 */

import React, { useEffect, useState, useCallback } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ImageBackground,
  ScrollView,
  StatusBar,
  Alert,
  RefreshControl,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { images } from '../../assets/images';
import { fontFamily } from '../../theme/typography';
import colors from '../../theme/colors';
import { vw, vh, rem } from '../../theme/responsive';
import { ROUTES } from '../../navigation/navigationTypes';
import { useHomeStore } from '../../store/homeStore';
import { useAuthStore } from '../../store/authStore';
import { useProfileStore } from '../../store/profileStore';
import { useTranslation } from '../../i18n';
import {
  IconHomeFilled,
  IconChakra,
  IconHeart,
  IconBotTab,
  IconNumerologyTab,
  IconMenuTab,
  IconSunSurya,
  IconBell,
  IconLotusGold,
  IconChevronRight,
  IconCheck,
} from '../../components/common/VedicIcons';

export const NotificationScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { t, td } = useTranslation();
  const dashboard = useHomeStore((state) => state.dashboard);
  const fetchDashboard = useHomeStore((state) => state.fetchDashboard);
  const isLoading = useHomeStore((state) => state.isLoading);
  const user = useAuthStore((state) => state.user);
  const activeProfile = useProfileStore((state) => state.activeProfile);

  const [refreshing, setRefreshing] = useState(false);
  const [allRead, setAllRead] = useState(false);

  useFocusEffect(
    useCallback(() => {
      fetchDashboard().catch(() => {});
    }, [fetchDashboard])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchDashboard().catch(() => {});
    setRefreshing(false);
  };

  const handleMarkAllRead = () => {
    setAllRead(true);
    Alert.alert(t('notifications.title'), t('notifications.markedReadMsg'));
  };

  const handleBack = () => {
    if (navigation?.canGoBack?.()) {
      navigation.goBack();
    } else {
      navigation.navigate(ROUTES.HOME);
    }
  };

  const userName = activeProfile?.name || user?.fullName || user?.name || 'Aarav';
  const panchang = dashboard?.dailyPanchangSnippet;
  const kundali = dashboard?.kundaliCard;
  const botBanner = dashboard?.vidhilikhitBotBanner;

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
            styles.mainContent,
            {
              paddingTop: Math.max(insets.top, vh(1.8)),
              paddingBottom: vh(7.8) + Math.max(insets.bottom, vh(1.2)),
            },
          ]}
        >
          {/* Top Header Bar */}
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

            <Text style={styles.headerTitle}>{t('notifications.title')}</Text>

            <TouchableOpacity
              style={styles.markReadBtn}
              onPress={handleMarkAllRead}
              activeOpacity={0.75}
            >
              <Text style={styles.markReadText}>{t('notifications.markRead')}</Text>
            </TouchableOpacity>
          </View>

          {/* Subtitle */}
          <Text style={styles.headerSubtitle}>
            {t('notifications.subtitle')}
          </Text>

          {/* Notifications Scroll List */}
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={[colors.antiqueGold, colors.primaryTeal]}
                tintColor={colors.antiqueGold}
              />
            }
          >
            {/* Notification 1: Auspicious Panchang Timing */}
            <TouchableOpacity
              style={[
                styles.notificationCard,
                !allRead && styles.notificationCardUnread,
              ]}
              activeOpacity={0.85}
              onPress={() => navigation.navigate(ROUTES.DAILY_GUIDANCE)}
            >
              <View style={styles.cardIconBoxGold}>
                <IconSunSurya size={rem(24)} color={colors.goldLight} />
              </View>

              <View style={styles.cardContent}>
                <View style={styles.cardTitleRow}>
                  <Text style={styles.cardTitle}>{t('notifications.auspiciousMuhuratTitle')}</Text>
                  <View style={styles.unreadDot} />
                </View>
                <Text style={styles.cardBody}>
                  {panchang?.auspiciousTime
                    ? t('notifications.muhuratActive', { time: td(panchang.auspiciousTime) })
                    : t('notifications.muhuratDefault')}
                </Text>
                {panchang?.tithi ? (
                  <View style={styles.tagBadge}>
                    <Text style={styles.tagText}>
                      {td(panchang.tithi)} • {td(panchang.nakshatra || 'Shravana')}
                    </Text>
                  </View>
                ) : null}
                <View style={styles.cardFooter}>
                  <Text style={styles.cardActionLink}>{t('notifications.viewDailyGuidance')}</Text>
                  <Text style={styles.cardTimestamp}>{t('notifications.todayLive')}</Text>
                </View>
              </View>
            </TouchableOpacity>

            {/* Notification 2: Janam Kundali Ready Notice */}
            <TouchableOpacity
              style={styles.notificationCard}
              activeOpacity={0.85}
              onPress={() => navigation.navigate(ROUTES.MY_KUNDALI)}
            >
              <View style={styles.cardIconBoxTeal}>
                <IconChakra size={rem(24)} color={colors.antiqueGold} />
              </View>

              <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>
                  {kundali?.title ? td(kundali.title) : t('notifications.kundaliReadyTitle')}
                </Text>
                <Text style={styles.cardBody}>
                  {kundali?.subtitle
                    ? td(kundali.subtitle)
                    : t('notifications.kundaliReadyDefault', { name: userName })}
                </Text>
                {kundali?.rashi ? (
                  <View style={styles.tagBadge}>
                    <Text style={styles.tagText}>
                      {td(kundali.rashi, 'rashis')} • {t('home.lagnaPrefix')} {td(kundali.lagna || '', 'rashis')}
                    </Text>
                  </View>
                ) : null}
                <View style={styles.cardFooter}>
                  <Text style={styles.cardActionLink}>{t('notifications.exploreBirthChart')}</Text>
                  <Text style={styles.cardTimestamp}>{t('notifications.calculated')}</Text>
                </View>
              </View>
            </TouchableOpacity>

            {/* Notification 3: AI Vedic Astrologer Prompt */}
            <TouchableOpacity
              style={styles.notificationCard}
              activeOpacity={0.85}
              onPress={() => navigation.navigate(ROUTES.BOT)}
            >
              <View style={styles.cardIconBoxAmber}>
                <IconBotTab size={rem(23)} color={colors.primaryText} />
              </View>

              <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>{t('notifications.dailyConsultTitle')}</Text>
                <Text style={styles.cardBody}>
                  {botBanner?.promptSuggestion
                    ? t('notifications.suggestedQuestion', { prompt: td(botBanner.promptSuggestion) })
                    : t('notifications.dailyConsultDefault')}
                </Text>
                <View style={styles.cardFooter}>
                  <Text style={styles.cardActionLink}>{t('notifications.chatAstrologer')}</Text>
                  <Text style={styles.cardTimestamp}>{t('notifications.oneHourAgo')}</Text>
                </View>
              </View>
            </TouchableOpacity>

            {/* Notification 4: Celestial Transit Update */}
            <TouchableOpacity
              style={styles.notificationCard}
              activeOpacity={0.85}
              onPress={() => navigation.navigate(ROUTES.DAILY_GUIDANCE)}
            >
              <View style={styles.cardIconBoxGreen}>
                <IconLotusGold size={rem(23)} color={colors.antiqueGold} />
              </View>

              <View style={styles.cardContent}>
                <Text style={styles.cardTitle}>{t('notifications.transitTitle')}</Text>
                <Text style={styles.cardBody}>
                  {t('notifications.transitBody')}
                </Text>
                <View style={styles.cardFooter}>
                  <Text style={styles.cardActionLink}>{t('notifications.checkTransit')}</Text>
                  <Text style={styles.cardTimestamp}>{t('notifications.earlierToday')}</Text>
                </View>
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
            <IconHeart size={rem(21)} color={colors.secondaryText} />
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
            <IconMenuTab size={rem(19)} color={colors.secondaryText} />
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
  markReadBtn: {
    backgroundColor: 'rgba(38, 70, 83, 0.08)',
    borderWidth: 1,
    borderColor: 'rgba(38, 70, 83, 0.25)',
    borderRadius: rem(12),
    paddingHorizontal: vw(3),
    paddingVertical: vh(0.6),
  },
  markReadText: {
    fontFamily: fontFamily.body,
    fontSize: rem(12),
    fontWeight: '700',
    color: colors.primaryTeal,
  },

  headerSubtitle: {
    fontFamily: fontFamily.subtitle,
    fontSize: rem(14),
    fontWeight: '600',
    color: colors.secondaryText,
    lineHeight: rem(19),
    marginBottom: vh(1.6),
    paddingHorizontal: vw(1),
  },

  // ==================== SCROLL VIEW ====================
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: vh(3),
    gap: vh(1.2),
  },

  // ==================== NOTIFICATION CARDS ====================
  notificationCard: {
    flexDirection: 'row',
    backgroundColor: colors.lightParchment,
    borderRadius: rem(16),
    borderWidth: 1.2,
    borderColor: colors.antiqueGold,
    paddingHorizontal: vw(3.8),
    paddingVertical: vh(1.6),
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 1.5 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
  },
  notificationCardUnread: {
    borderColor: colors.antiqueGold,
    backgroundColor: colors.surface,
    borderLeftWidth: 3.5,
    borderLeftColor: colors.primaryTeal,
  },
  cardIconBoxGold: {
    width: rem(42),
    height: rem(42),
    borderRadius: rem(21),
    backgroundColor: colors.darkTeal,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: vw(3.2),
  },
  cardIconBoxTeal: {
    width: rem(42),
    height: rem(42),
    borderRadius: rem(21),
    backgroundColor: 'rgba(38, 70, 83, 0.12)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: vw(3.2),
  },
  cardIconBoxAmber: {
    width: rem(42),
    height: rem(42),
    borderRadius: rem(21),
    backgroundColor: 'rgba(212, 168, 83, 0.18)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: vw(3.2),
  },
  cardIconBoxGreen: {
    width: rem(42),
    height: rem(42),
    borderRadius: rem(21),
    backgroundColor: 'rgba(42, 157, 143, 0.14)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: vw(3.2),
  },
  cardContent: {
    flex: 1,
    justifyContent: 'center',
  },
  cardTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  cardTitle: {
    fontFamily: fontFamily.title,
    fontSize: rem(16.5),
    fontWeight: '700',
    color: colors.primaryText,
    letterSpacing: 0.2,
  },
  unreadDot: {
    width: rem(8),
    height: rem(8),
    borderRadius: rem(4),
    backgroundColor: colors.primaryTeal,
  },
  cardBody: {
    fontFamily: fontFamily.subtitle,
    fontSize: rem(13.5),
    fontWeight: '600',
    color: colors.secondaryText,
    marginTop: vh(0.45),
    lineHeight: rem(19),
  },
  tagBadge: {
    alignSelf: 'flex-start',
    backgroundColor: 'rgba(38, 70, 83, 0.08)',
    borderRadius: rem(8),
    paddingHorizontal: vw(2.2),
    paddingVertical: vh(0.3),
    marginTop: vh(0.6),
  },
  tagText: {
    fontFamily: fontFamily.body,
    fontSize: rem(12),
    fontWeight: '700',
    color: colors.primaryTeal,
  },
  cardFooter: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginTop: vh(0.9),
  },
  cardActionLink: {
    fontFamily: fontFamily.bold,
    fontSize: rem(12),
    fontWeight: '700',
    color: colors.primaryTeal,
  },
  cardTimestamp: {
    fontFamily: fontFamily.body,
    fontSize: rem(11),
    color: colors.mutedText,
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

export default NotificationScreen;

