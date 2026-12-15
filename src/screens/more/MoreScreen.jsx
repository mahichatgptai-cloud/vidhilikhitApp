/**
 * MoreScreen Component
 * Dedicated "More" section for the 5th bottom navigation tab.
 * Gives user quick access to all Vedic modules, Chart Preferences, App Information, and Logout.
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
  Modal,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { images } from '../../assets/images';
import { fontFamily } from '../../theme/typography';
import colors from '../../theme/colors';
import { vw, vh, rem } from '../../theme/responsive';
import { ROUTES } from '../../navigation/navigationTypes';
import { useAuthStore } from '../../store/authStore';
import { useProfileStore } from '../../store/profileStore';
import { useTranslation } from '../../i18n';
import { IconNumerology } from '../../components/numerology/NumerologyVisuals';
import {
  IconHomeFilled,
  IconChakra,
  IconHeart,
  IconBotTab,
  IconNumerologyTab,
  IconMenuTab,
  IconUser,
  IconSunSurya,
  IconOpenBook,
  IconChevronRight,
  IconInfo,
  IconGlobe,
  IconCheck,
  IconCloseCircle,
} from '../../components/common/VedicIcons';
import {
  POPUP_COLORS,
  VedicOrnamentalDivider,
  VedicPopupFrame,
} from '../../components/common/VedicPopupFrame';

export const MoreScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const logout = useAuthStore((state) => state.logout);
  const user = useAuthStore((state) => state.user);
  const activeProfile = useProfileStore((state) => state.activeProfile);
  const {
    t,
    language,
    setLanguage,
    isChangingLanguage,
    currentLanguageMeta,
    supportedLanguages,
  } = useTranslation();
  const [languageModalVisible, setLanguageModalVisible] = useState(false);

  const handleLogout = () => {
    Alert.alert(t('more.logoutConfirmTitle'), t('more.logoutConfirmMsg'), [
      { text: t('common.cancel'), style: 'cancel' },
      {
        text: t('more.logout'),
        style: 'destructive',
        onPress: async () => {
          await logout();
        },
      },
    ]);
  };

  const handleSelectLanguage = async (langCode) => {
    await setLanguage(langCode);
    setLanguageModalVisible(false);
  };

  const currentUserName = activeProfile?.name || user?.fullName || user?.name || 'Vedic Seeker';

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
          {/* Header Bar */}
          <View style={styles.headerBar}>
            <View style={styles.brandRow}>
              <IconChakra size={rem(28)} color={colors.antiqueGold} />
              <Text style={styles.headerTitle}>{t('more.title')}</Text>
            </View>

            <TouchableOpacity
              style={styles.profileBadgeBtn}
              activeOpacity={0.8}
              onPress={() => navigation.navigate(ROUTES.PROFILE)}
            >
              <IconUser size={rem(16)} color={colors.primaryText} />
              <Text style={styles.profileBadgeText}>{t('more.profilesBadge')}</Text>
            </TouchableOpacity>
          </View>

          <Text style={styles.headerSubtitle}>
            {t('more.welcome', { name: currentUserName })}
          </Text>

          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Section 1: Astrological Modules */}
            <Text style={styles.sectionHeader}>{t('more.vedicModules')}</Text>

            <TouchableOpacity
              style={styles.menuItemCard}
              activeOpacity={0.8}
              onPress={() => navigation.navigate(ROUTES.MY_KUNDALI)}
            >
              <View style={styles.menuIconBox}>
                <IconChakra size={rem(22)} color={colors.antiqueGold} />
              </View>
              <View style={styles.menuTextBox}>
                <Text style={styles.menuTitle}>{t('more.myKundaliTitle')}</Text>
                <Text style={styles.menuSub}>{t('more.myKundaliSub')}</Text>
              </View>
              <IconChevronRight size={rem(18)} color={colors.antiqueGold} />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuItemCard}
              activeOpacity={0.8}
              onPress={() => navigation.navigate(ROUTES.MATCHMAKING)}
            >
              <View style={styles.menuIconBox}>
                <IconHeart size={rem(22)} color={colors.antiqueGold} />
              </View>
              <View style={styles.menuTextBox}>
                <Text style={styles.menuTitle}>{t('more.matchmakingTitle')}</Text>
                <Text style={styles.menuSub}>{t('more.matchmakingSub')}</Text>
              </View>
              <IconChevronRight size={rem(18)} color={colors.antiqueGold} />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuItemCard}
              activeOpacity={0.8}
              onPress={() => navigation.navigate(ROUTES.DAILY_GUIDANCE)}
            >
              <View style={styles.menuIconBox}>
                <IconSunSurya size={rem(22)} color={colors.antiqueGold} />
              </View>
              <View style={styles.menuTextBox}>
                <Text style={styles.menuTitle}>{t('more.guidanceTitle')}</Text>
                <Text style={styles.menuSub}>{t('more.guidanceSub')}</Text>
              </View>
              <IconChevronRight size={rem(18)} color={colors.antiqueGold} />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuItemCard}
              activeOpacity={0.8}
              onPress={() => navigation.navigate(ROUTES.NUMEROLOGY_INTRO)}
            >
              <View style={styles.menuIconBox}>
                <IconNumerology size={rem(22)} />
              </View>
              <View style={styles.menuTextBox}>
                <Text style={styles.menuTitle}>{t('more.numerologyTitle')}</Text>
                <Text style={styles.menuSub}>{t('more.numerologySub')}</Text>
              </View>
              <IconChevronRight size={rem(18)} color={colors.antiqueGold} />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuItemCard}
              activeOpacity={0.8}
              onPress={() => navigation.navigate(ROUTES.REPORTS)}
            >
              <View style={styles.menuIconBox}>
                <IconOpenBook size={rem(22)} color={colors.antiqueGold} />
              </View>
              <View style={styles.menuTextBox}>
                <Text style={styles.menuTitle}>{t('more.reportsTitle')}</Text>
                <Text style={styles.menuSub}>{t('more.reportsSub')}</Text>
              </View>
              <IconChevronRight size={rem(18)} color={colors.antiqueGold} />
            </TouchableOpacity>

            <TouchableOpacity
              style={[styles.menuItemCard, styles.menuItemCardDisabled]}
              disabled={true}
              accessibilityState={{ disabled: true }}
            >
              <View style={[styles.menuIconBox, styles.menuIconBoxDisabled]}>
                <IconBotTab size={rem(22)} color={colors.mutedText} />
              </View>
              <View style={styles.menuTextBox}>
                <View style={styles.menuTitleRow}>
                  <Text style={[styles.menuTitle, styles.menuTitleDisabled]}>
                    {t('more.botTitle')}
                  </Text>
                  <View style={styles.comingSoonBadge}>
                    <Text style={styles.comingSoonBadgeText}>{t('more.comingSoon')}</Text>
                  </View>
                </View>
                <Text style={[styles.menuSub, styles.menuSubDisabled]}>
                  {t('more.botSub')}
                </Text>
              </View>
            </TouchableOpacity>

            {/* Section 2: Profiles & Preferences */}
            <Text style={styles.sectionHeader}>{t('more.profilesAccount')}</Text>

            <TouchableOpacity
              style={styles.menuItemCard}
              activeOpacity={0.8}
              onPress={() => navigation.navigate(ROUTES.PROFILE)}
            >
              <View style={styles.menuIconBox}>
                <IconUser size={rem(22)} color={colors.primaryTeal} />
              </View>
              <View style={styles.menuTextBox}>
                <Text style={styles.menuTitle}>{t('more.switchProfileTitle')}</Text>
                <Text style={styles.menuSub}>{t('more.switchProfileSub')}</Text>
              </View>
              <IconChevronRight size={rem(18)} color={colors.antiqueGold} />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuItemCard}
              activeOpacity={0.8}
              onPress={() => navigation.navigate(ROUTES.NOTIFICATIONS)}
            >
              <View style={styles.menuIconBox}>
                <IconSunSurya size={rem(22)} color={colors.primaryTeal} />
              </View>
              <View style={styles.menuTextBox}>
                <Text style={styles.menuTitle}>{t('more.notificationsTitle')}</Text>
                <Text style={styles.menuSub}>{t('more.notificationsSub')}</Text>
              </View>
              <IconChevronRight size={rem(18)} color={colors.antiqueGold} />
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.menuItemCard}
              activeOpacity={0.8}
              onPress={() => setLanguageModalVisible(true)}
            >
              <View style={styles.menuIconBox}>
                <IconGlobe size={rem(22)} color={colors.primaryTeal} />
              </View>
              <View style={styles.menuTextBox}>
                <Text style={styles.menuTitle}>{t('more.languageTitle')}</Text>
                <Text style={styles.menuSub}>
                  {t('more.languageSub', {
                    language: currentLanguageMeta?.nativeName || currentLanguageMeta?.name || 'English',
                  })}
                </Text>
              </View>
              <View style={styles.languagePill}>
                <Text style={styles.languagePillText}>
                  {currentLanguageMeta?.code?.toUpperCase()}
                </Text>
              </View>
              <IconChevronRight size={rem(18)} color={colors.antiqueGold} />
            </TouchableOpacity>

            {/* Section 3: App Info & Log Out */}
            <Text style={styles.sectionHeader}>{t('more.appAuthenticity')}</Text>

            <TouchableOpacity
              style={styles.menuItemCard}
              activeOpacity={0.8}
              onPress={() =>
                Alert.alert(t('more.aboutAlertTitle'), t('more.aboutAlertMsg'))
              }
            >
              <View style={styles.menuIconBox}>
                <IconInfo size={rem(22)} color={colors.primaryTeal} />
              </View>
              <View style={styles.menuTextBox}>
                <Text style={styles.menuTitle}>{t('more.aboutTitle')}</Text>
                <Text style={styles.menuSub}>{t('more.aboutSub')}</Text>
              </View>
              <IconChevronRight size={rem(18)} color={colors.antiqueGold} />
            </TouchableOpacity>

            {/* Log Out Button */}
            <TouchableOpacity
              style={styles.logoutButton}
              activeOpacity={0.85}
              onPress={handleLogout}
            >
              <Text style={styles.logoutText}>{t('more.logout')}</Text>
            </TouchableOpacity>
          </ScrollView>
        </View>

        {/* Language Selection Modal */}
        <Modal
          visible={languageModalVisible}
          transparent
          animationType="fade"
          statusBarTranslucent
          onRequestClose={() => !isChangingLanguage && setLanguageModalVisible(false)}
        >
          <View style={styles.modalBackdrop}>
            <View style={styles.modalContainer}>
              <VedicPopupFrame contentStyle={styles.modalFrameContent}>
                <View style={styles.modalHeader}>
                  <View style={styles.modalTitleGroup}>
                    <IconGlobe size={rem(22)} color={POPUP_COLORS.titleText} />
                    <Text style={styles.modalTitle}>{t('more.selectLanguageTitle')}</Text>
                  </View>
                  <TouchableOpacity
                    onPress={() => !isChangingLanguage && setLanguageModalVisible(false)}
                    hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                  >
                    <IconCloseCircle size={rem(22)} color={POPUP_COLORS.titleText} />
                  </TouchableOpacity>
                </View>

                <VedicOrnamentalDivider />

                <Text style={styles.modalSubtitle}>{t('more.selectLanguageSub')}</Text>

                {isChangingLanguage ? (
                  <View style={styles.loadingBanner}>
                    <ActivityIndicator size="small" color={POPUP_COLORS.mahoganyFill} />
                    <Text style={styles.loadingText}>{t('more.updatingLanguage')}</Text>
                  </View>
                ) : null}

                <ScrollView
                  style={styles.languageList}
                  showsVerticalScrollIndicator={false}
                >
                  {supportedLanguages.map((lang) => {
                    const isSelected = lang.code === language;
                    return (
                      <TouchableOpacity
                        key={lang.code}
                        style={[
                          styles.languageOption,
                          isSelected && styles.languageOptionActive,
                        ]}
                        activeOpacity={0.8}
                        disabled={isChangingLanguage}
                        onPress={() => handleSelectLanguage(lang.code)}
                      >
                        <View style={styles.languageOptionTextWrap}>
                          <Text
                            style={[
                              styles.languageNativeName,
                              isSelected && styles.languageNameActive,
                            ]}
                          >
                            {lang.nativeName}
                          </Text>
                          <Text style={styles.languageEnglishName}>
                            {lang.name} ({lang.code.toUpperCase()})
                          </Text>
                        </View>
                        {isSelected ? (
                          <View style={styles.checkBadge}>
                            <IconCheck size={rem(14)} color={POPUP_COLORS.buttonCreamText} />
                          </View>
                        ) : null}
                      </TouchableOpacity>
                    );
                  })}
                </ScrollView>
              </VedicPopupFrame>
            </View>
          </View>
        </Modal>

        {/* Fixed Vedic Bottom Navigation Bar with More active */}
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

          {/* Tab 5: More (Active) */}
          <TouchableOpacity style={styles.navTab} activeOpacity={0.7}>
            <IconMenuTab size={rem(19)} color={colors.primaryTeal} />
            <Text style={[styles.navTabLabel, styles.navTabLabelActive]}>{t('nav.more')}</Text>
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
  brandRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: vw(2.2),
  },
  headerTitle: {
    fontFamily: fontFamily.title,
    fontSize: rem(23),
    fontWeight: '700',
    color: colors.primaryText,
    letterSpacing: 0.2,
  },
  profileBadgeBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: vw(1.5),
    backgroundColor: 'rgba(212, 168, 83, 0.15)',
    borderWidth: 1,
    borderColor: 'rgba(212, 168, 83, 0.5)',
    borderRadius: rem(14),
    paddingHorizontal: vw(3),
    paddingVertical: vh(0.6),
  },
  profileBadgeText: {
    fontFamily: fontFamily.bold,
    fontSize: rem(12),
    color: colors.primaryText,
    fontWeight: '700',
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

  // ==================== SCROLL CONTENT ====================
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: vh(4),
  },
  sectionHeader: {
    fontFamily: fontFamily.title,
    fontSize: rem(16),
    fontWeight: '700',
    color: colors.primaryTeal,
    marginTop: vh(1.2),
    marginBottom: vh(1),
    paddingHorizontal: vw(1),
  },
  menuItemCard: {
    flexDirection: 'row',
    alignItems: 'center',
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
  menuIconBox: {
    width: rem(40),
    height: rem(40),
    borderRadius: rem(20),
    backgroundColor: 'rgba(38, 70, 83, 0.08)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: vw(3.2),
  },
  menuTextBox: {
    flex: 1,
    justifyContent: 'center',
  },
  menuTitle: {
    fontFamily: fontFamily.title,
    fontSize: rem(16),
    fontWeight: '700',
    color: colors.primaryText,
  },
  menuSub: {
    fontFamily: fontFamily.subtitle,
    fontSize: rem(13),
    fontWeight: '600',
    color: colors.secondaryText,
    lineHeight: rem(17.5),
    marginTop: 3,
  },
  menuItemCardDisabled: {
    opacity: 0.65,
    borderColor: colors.border,
  },
  menuIconBoxDisabled: {
    backgroundColor: 'rgba(139, 126, 116, 0.1)',
  },
  menuTitleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    flexWrap: 'wrap',
    gap: vw(2),
  },
  menuTitleDisabled: {
    color: colors.secondaryText,
  },
  menuSubDisabled: {
    color: colors.mutedText,
  },
  comingSoonBadge: {
    backgroundColor: 'rgba(200, 138, 36, 0.14)',
    borderWidth: 1,
    borderColor: colors.antiqueGold,
    borderRadius: rem(8),
    paddingHorizontal: vw(2),
    paddingVertical: vh(0.2),
  },
  comingSoonBadgeText: {
    fontFamily: fontFamily.bold,
    fontSize: rem(10),
    fontWeight: '700',
    color: colors.antiqueGold,
  },
  logoutButton: {
    backgroundColor: 'rgba(192, 57, 43, 0.1)',
    borderWidth: 1.2,
    borderColor: '#C0392B',
    borderRadius: rem(14),
    paddingVertical: vh(1.4),
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: vh(2),
    marginBottom: vh(2),
  },
  logoutText: {
    fontFamily: fontFamily.bold,
    fontSize: rem(14),
    fontWeight: '700',
    color: '#C0392B',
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
  languagePill: {
    backgroundColor: 'rgba(38, 70, 83, 0.1)',
    borderRadius: rem(10),
    paddingHorizontal: vw(2.2),
    paddingVertical: vh(0.35),
    marginRight: vw(2),
  },
  languagePillText: {
    fontFamily: fontFamily.bold,
    fontSize: rem(10.5),
    fontWeight: '700',
    color: colors.primaryTeal,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: POPUP_COLORS.backdrop,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: vw(5),
  },
  modalContainer: {
    width: '100%',
    maxWidth: rem(380),
    maxHeight: vh(78),
  },
  modalFrameContent: {
    paddingHorizontal: vw(4.5),
    paddingTop: vh(2),
    paddingBottom: vh(2),
  },
  modalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: vh(0.2),
  },
  modalTitleGroup: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    gap: vw(2.2),
    marginRight: vw(2),
  },
  modalTitle: {
    flexShrink: 1,
    fontFamily: fontFamily.title,
    fontSize: rem(20),
    fontWeight: '700',
    color: POPUP_COLORS.titleText,
    lineHeight: rem(26),
  },
  modalSubtitle: {
    fontFamily: fontFamily.subtitle,
    fontSize: rem(14),
    fontWeight: '600',
    color: POPUP_COLORS.bodyText,
    lineHeight: rem(19),
    marginBottom: vh(1.4),
  },
  loadingBanner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: vw(2),
    backgroundColor: 'rgba(130, 82, 34, 0.1)',
    borderRadius: rem(10),
    paddingHorizontal: vw(3),
    paddingVertical: vh(0.9),
    marginBottom: vh(1),
  },
  loadingText: {
    fontFamily: fontFamily.subtitle,
    fontSize: rem(13),
    color: POPUP_COLORS.titleText,
    fontWeight: '600',
  },
  languageList: {
    maxHeight: vh(54),
  },
  languageOption: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: 'rgba(255, 250, 238, 0.72)',
    borderRadius: rem(10),
    borderWidth: 1,
    borderColor: 'rgba(138, 86, 40, 0.42)',
    paddingHorizontal: vw(3.6),
    paddingVertical: vh(1.2),
    marginBottom: vh(0.85),
  },
  languageOptionActive: {
    borderColor: POPUP_COLORS.mahoganyFill,
    borderWidth: 1.6,
    backgroundColor: 'rgba(201, 148, 73, 0.22)',
  },
  languageOptionTextWrap: {
    flex: 1,
  },
  languageNativeName: {
    fontFamily: fontFamily.title,
    fontSize: rem(16),
    fontWeight: '700',
    color: POPUP_COLORS.titleText,
  },
  languageNameActive: {
    color: POPUP_COLORS.mahoganyFill,
  },
  languageEnglishName: {
    fontFamily: fontFamily.subtitle,
    fontSize: rem(13),
    fontWeight: '600',
    color: POPUP_COLORS.mutedText,
    marginTop: 2,
  },
  checkBadge: {
    width: rem(24),
    height: rem(24),
    borderRadius: rem(12),
    backgroundColor: POPUP_COLORS.mahoganyFill,
    borderWidth: 1,
    borderColor: POPUP_COLORS.mahoganyGoldTrim,
    alignItems: 'center',
    justifyContent: 'center',
  },
});

export default MoreScreen;

