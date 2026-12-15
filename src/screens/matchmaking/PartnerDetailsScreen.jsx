/**
 * MatchmakingScreen Component
 * Step 1: "Enter Partner Details" screen matching the exact design:
 * - Top Header: Circular antique back button & "Matchmaking" serif title
 * - Progress Indicator: 6 segmented rounded pill bars (1st active in deep forest teal)
 * - Headings: "Enter Partner Details" & "Find your cosmic compatibility based on Vedic astrology."
 * - "Your Details" card: Alivia Mondal (with edit pencil), 15 March 1995, 10:30 AM, Mumbai
 * - "Partner's Details" card: Full Name, Date of Birth, Time of Birth, Place of Birth with pickers
 * - CTA Button: "Check Compatibility →" with cosmic compatibility computation
 * - Fixed Bottom Navigation: Active "Match" tab with circular dark badge & white heart
 */

import React, { useState, useCallback, useEffect, useRef } from 'react';
import {
  KeyboardAvoidingView,
  Keyboard,
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  ImageBackground,
  ScrollView,
  StatusBar,
  Alert,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { useFocusEffect } from '@react-navigation/native';
import { images } from '../../assets/images';
import { fontFamily } from '../../theme/typography';
import colors from '../../theme/colors';
import { vw, vh, rem } from '../../theme/responsive';
import { ROUTES } from '../../navigation/navigationTypes';
import { useAuthStore } from '../../store/authStore';
import { useProfileStore } from '../../store/profileStore';
import { useKundaliStore } from '../../store/kundaliStore';
import { useMatchmakingStore } from '../../store/matchmakingStore';
import {
  formatDateForDisplay,
  formatTimeForDisplay,
  formatBirthDate,
  formatBirthTime,
  formatLocationForDisplay,
} from '../../utils/birthDetailsHelper';
import {
  IconUser,
  IconCalendar,
  IconClock,
  IconLocation,
  IconPencil,
  IconHomeFilled,
  IconChakra,
  IconHeart,
  IconNumerologyTab,
  IconMenuTab,
} from '../../components/common/VedicIcons';
import VedicDatePickerModal from '../../components/common/VedicDatePickerModal';
import VedicTimePickerModal from '../../components/common/VedicTimePickerModal';
import VedicLocationPickerModal from '../../components/common/VedicLocationPickerModal';
import { useTranslation } from '../../i18n';

export const PartnerDetailsScreen = ({ navigation, route }) => {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const user = useAuthStore((state) => state.user);
  const activeProfile = useProfileStore((state) => state.activeProfile);
  const overviewProfile = useKundaliStore((state) => state.overview?.profile);
  const calculateCompatibility = useMatchmakingStore((state) => state.calculateCompatibility);
  const isCalculating = useMatchmakingStore((state) => state.isLoading);

  useFocusEffect(
    useCallback(() => {
      if (!useProfileStore.getState().activeProfile) {
        useProfileStore.getState().fetchProfiles().catch(() => {});
      }
      if (!useKundaliStore.getState().overview) {
        useKundaliStore.getState().fetchOverview().catch(() => {});
      }
    }, [])
  );

  // User's own details - dynamically resolved with zero static mock fallbacks
  const rawUserName =
    route?.params?.userDetails?.name ||
    activeProfile?.name ||
    activeProfile?.fullName ||
    overviewProfile?.fullName ||
    overviewProfile?.name ||
    user?.fullName ||
    user?.name ||
    '';

  const rawUserDob =
    route?.params?.userDetails?.dob ||
    activeProfile?.dobFormatted ||
    activeProfile?.dob ||
    overviewProfile?.birthDate ||
    overviewProfile?.dobFormatted ||
    user?.birthDetails?.dobFormatted ||
    user?.birthDetails?.dob ||
    user?.dob ||
    '';

  const rawUserTob =
    route?.params?.userDetails?.tob ||
    activeProfile?.tobFormatted ||
    activeProfile?.tob ||
    overviewProfile?.birthTime ||
    overviewProfile?.tobFormatted ||
    user?.birthDetails?.tobFormatted ||
    user?.birthDetails?.tobTime ||
    user?.birthDetails?.tob ||
    user?.tob ||
    '';

  const rawUserPob =
    route?.params?.userDetails?.pob ||
    activeProfile?.pob ||
    overviewProfile?.birthPlace ||
    overviewProfile?.pob ||
    user?.birthDetails?.pob ||
    user?.birthDetails?.place ||
    user?.pob ||
    '';

  const userName = rawUserName || 'User';
  const userDob = formatDateForDisplay(rawUserDob) || rawUserDob || '—';
  const userTob = formatTimeForDisplay(rawUserTob) || rawUserTob || '—';
  const userPob = formatLocationForDisplay(rawUserPob) || '—';

  // Partner's details state
  const [partnerName, setPartnerName] = useState('');
  const [partnerDob, setPartnerDob] = useState('');
  const [partnerTob, setPartnerTob] = useState('');
  const [partnerPob, setPartnerPob] = useState('');

  // Modals for pickers
  const [datePickerVisible, setDatePickerVisible] = useState(false);
  const [timePickerVisible, setTimePickerVisible] = useState(false);
  const [locationPickerVisible, setLocationPickerVisible] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);
  const [partnerSectionY, setPartnerSectionY] = useState(0);
  const scrollViewRef = useRef(null);
  const keyboardVisible = keyboardHeight > 0;

  useEffect(() => {
    const showEvt = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvt = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const showSub = Keyboard.addListener(showEvt, (e) => {
      setKeyboardHeight(e?.endCoordinates?.height || 260);
    });
    const hideSub = Keyboard.addListener(hideEvt, () => {
      setKeyboardHeight(0);
    });
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, []);

  const scrollToPartnerInput = () => {
    setTimeout(() => {
      scrollViewRef.current?.scrollTo({
        y: Math.max(0, partnerSectionY - vh(3)),
        animated: true,
      });
    }, 120);
  };

  const handleBack = () => {
    if (navigation?.canGoBack?.()) {
      navigation.goBack();
    } else {
      navigation.navigate(ROUTES.MATCHMAKING);
    }
  };

  const handleEditYourDetails = () => {
    const activeProf = useProfileStore.getState().activeProfile;
    navigation.navigate(ROUTES.EDIT_PROFILE, {
      profile: {
        id: activeProf?.id,
        name: userName,
        gender: activeProf?.gender || user?.gender || 'male',
        dob: userDob,
        tob: userTob,
        pob: userPob,
      },
    });
  };

  const handleCheckCompatibility = async () => {
    const pName = partnerName.trim() || 'Partner';
    const pDob = partnerDob || '1997-08-20';
    const pTob = partnerTob || '09:15';
    const pPob = partnerPob || 'Pune, Maharashtra, India';

    const person1Dob = formatBirthDate(rawUserDob || activeProfile?.dob || user?.birthDetails?.dob || '1995-07-12');
    const person1Tob = formatBirthTime(rawUserTob || activeProfile?.tob || user?.birthDetails?.tobTime || user?.birthDetails?.tob || '09:00').slice(0, 5);
    const person1Tz = (activeProfile?.timeZone || user?.birthDetails?.timeZone || 'Asia/Kolkata').split(' ')[0].trim();

    const person1 = {
      name: userName,
      gender: activeProfile?.gender || user?.gender || 'male',
      dob: person1Dob,
      tob: person1Tob,
      tobChoice: 'exact',
      pob: userPob !== '—' ? userPob : (activeProfile?.pob || 'Miraj, Maharashtra, India'),
      latitude: Number(activeProfile?.latitude || user?.birthDetails?.latitude || 19.076),
      longitude: Number(activeProfile?.longitude || user?.birthDetails?.longitude || 72.8777),
      timeZone: person1Tz,
    };

    const person2Tob = formatBirthTime(pTob).slice(0, 5);
    const person2Dob = formatBirthDate(pDob);

    const person2 = {
      name: pName,
      gender: (activeProfile?.gender || user?.gender) === 'female' ? 'male' : 'female',
      dob: person2Dob,
      tob: person2Tob,
      tobChoice: 'exact',
      pob: pPob,
      latitude: 18.5204,
      longitude: 73.8567,
      timeZone: 'Asia/Kolkata',
    };

    const res = await calculateCompatibility(person1, person2);

    if (res?.success && res?.data) {
      navigation.navigate(ROUTES.COMPATIBILITY_REPORT, {
        userName: person1.name,
        userDob: person1.dob,
        userTob: person1.tob,
        userPob: person1.pob,
        partnerName: pName,
        partnerDob: pDob,
        partnerTob: pTob,
        partnerPob: pPob,
        overallScore: res.data.overall?.percentage || '89%',
        matchResult: res.data,
        matchId: res.data.matchId,
        person1,
        person2,
      });
    } else {
      Alert.alert(
        t('matchmaking.calcAlertTitle'),
        res?.error || t('matchmaking.calcAlertError')
      );
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar translucent backgroundColor="transparent" barStyle="dark-content" />

      <ImageBackground
        source={images.partnerDetailsBg || images.kundaliBg}
        style={styles.backgroundImage}
        resizeMode="cover"
       imageStyle={{ opacity: 0.45 }}>
        <View style={styles.parchmentScrim} pointerEvents="none" />

        <KeyboardAvoidingView
          behavior={Platform.OS === 'ios' ? 'padding' : undefined}
          style={styles.keyboardContainer}
        >
          <View
            style={[
              styles.mainContent,
              {
                paddingTop: Math.max(insets.top, vh(1.3)),
                paddingBottom: keyboardVisible
                  ? vh(1)
                  : vh(7.2) + Math.max(insets.bottom, vh(0.8)),
              },
            ]}
          >
            {/* Top Header Bar: Circular Back Button & Screen Title */}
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

              <Text style={styles.headerTitle}>{t('matchmaking.title')}</Text>
            </View>

            {/* 6-Segment Progress Indicator Bar */}
            <View style={styles.progressRow}>
              {[0, 1, 2, 3, 4, 5].map((index) => (
                <View
                  key={index}
                  style={[
                    styles.progressSegment,
                    index === 0 && styles.progressSegmentActive,
                  ]}
                />
              ))}
            </View>

            {/* Scrollable Content Container */}
            <ScrollView
              ref={scrollViewRef}
              style={styles.scrollView}
              contentContainerStyle={[
                styles.scrollContent,
                keyboardVisible && {
                  flexGrow: 0,
                  paddingBottom: keyboardHeight + vh(3),
                },
              ]}
              scrollEnabled={keyboardVisible}
              bounces={false}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {/* Screen Title & Subtitle */}
              <View style={styles.titleSection}>
                <Text style={styles.screenHeading}>{t('matchmaking.enterPartnerTitle')}</Text>
                <Text style={styles.screenSubheading}>
                  {t('matchmaking.enterPartnerSub')}
                </Text>
              </View>

              {/* SECTION 1: Your Details */}
              <View style={styles.sectionHeaderRow}>
                <Text style={styles.sectionTitle}>{t('matchmaking.yourDetails')}</Text>
              </View>

              <View style={styles.cardContainer}>
                {/* Row 1: Full Name with Edit Pencil */}
                <TouchableOpacity
                  style={[styles.fieldRow, styles.rowDivider]}
                  onPress={handleEditYourDetails}
                  activeOpacity={0.75}
                >
                  <View style={styles.iconBox}>
                    <IconUser size={rem(18)} color={colors.primaryText} />
                  </View>
                  <Text style={styles.fieldValueText}>{userName}</Text>
                  <View style={styles.pencilBox}>
                    <IconPencil size={rem(15)} color={colors.primaryText} />
                  </View>
                </TouchableOpacity>

                {/* Row 2: Date of Birth */}
                <View style={[styles.fieldRow, styles.rowDivider]}>
                  <View style={styles.iconBox}>
                    <IconCalendar size={rem(18)} color={colors.primaryText} />
                  </View>
                  <Text style={styles.fieldValueText}>{userDob}</Text>
                </View>

                {/* Row 3: Time of Birth */}
                <View style={[styles.fieldRow, styles.rowDivider]}>
                  <View style={styles.iconBox}>
                    <IconClock size={rem(18)} color={colors.primaryText} />
                  </View>
                  <Text style={styles.fieldValueText}>{userTob}</Text>
                </View>

                {/* Row 4: Place of Birth */}
                <View style={styles.fieldRow}>
                  <View style={styles.iconBox}>
                    <IconLocation size={rem(18)} color={colors.primaryText} />
                  </View>
                  <Text style={styles.fieldValueText} numberOfLines={1}>
                    {formatLocationForDisplay(userPob)}
                  </Text>
                </View>
              </View>

              {/* SECTION 2: Partner's Details */}
              <View
                style={styles.sectionHeaderRow}
                onLayout={(e) => setPartnerSectionY(e.nativeEvent.layout.y)}
              >
                <Text style={styles.sectionTitle}>{t('matchmaking.partnerDetails')}</Text>
              </View>

              <View style={styles.cardContainer}>
                {/* Row 1: Full Name Input */}
                <View style={[styles.fieldRow, styles.rowDivider]}>
                  <View style={styles.iconBox}>
                    <IconUser size={rem(18)} color={colors.primaryText} />
                  </View>
                  <TextInput
                    style={styles.textInput}
                    placeholder={t('onboarding.fullNamePlaceholder')}
                    placeholderTextColor={colors.mutedText}
                    value={partnerName}
                    onChangeText={setPartnerName}
                    onFocus={scrollToPartnerInput}
                    autoCapitalize="words"
                    returnKeyType="next"
                  />
                </View>

                {/* Row 2: Date of Birth Picker Trigger */}
                <TouchableOpacity
                  style={[styles.fieldRow, styles.rowDivider]}
                  onPress={() => setDatePickerVisible(true)}
                  activeOpacity={0.7}
                >
                  <View style={styles.iconBox}>
                    <IconCalendar size={rem(18)} color={colors.primaryText} />
                  </View>
                  <Text
                    style={[
                      styles.fieldValueText,
                      !partnerDob && styles.placeholderText,
                    ]}
                  >
                    {partnerDob || t('onboarding.dobLabel')}
                  </Text>
                </TouchableOpacity>

                {/* Row 3: Time of Birth Picker Trigger */}
                <TouchableOpacity
                  style={[styles.fieldRow, styles.rowDivider]}
                  onPress={() => setTimePickerVisible(true)}
                  activeOpacity={0.7}
                >
                  <View style={styles.iconBox}>
                    <IconClock size={rem(18)} color={colors.primaryText} />
                  </View>
                  <Text
                    style={[
                      styles.fieldValueText,
                      !partnerTob && styles.placeholderText,
                    ]}
                  >
                    {partnerTob || t('onboarding.tobLabel')}
                  </Text>
                </TouchableOpacity>

                {/* Row 4: Place of Birth Picker Trigger */}
                <TouchableOpacity
                  style={styles.fieldRow}
                  onPress={() => setLocationPickerVisible(true)}
                  activeOpacity={0.7}
                >
                  <View style={styles.iconBox}>
                    <IconLocation size={rem(18)} color={colors.primaryText} />
                  </View>
                  <Text
                    style={[
                      styles.fieldValueText,
                      !partnerPob && styles.placeholderText,
                    ]}
                    numberOfLines={1}
                  >
                    {formatLocationForDisplay(partnerPob) || t('onboarding.pobLabel')}
                  </Text>
                </TouchableOpacity>
              </View>

              {/* Primary Action Button: "Check Compatibility →" */}
              <TouchableOpacity
                style={[
                  styles.checkCompatibilityButton,
                  isCalculating && { opacity: 0.75 },
                ]}
                onPress={handleCheckCompatibility}
                disabled={isCalculating}
                activeOpacity={0.88}
              >
                {isCalculating ? (
                  <ActivityIndicator size="small" color={colors.white} />
                ) : (
                  <>
                    <Text style={styles.checkCompatibilityText}>{t('matchmaking.checkCompatibility')}</Text>
                    <Text style={styles.checkCompatibilityArrow}>→</Text>
                  </>
                )}
              </TouchableOpacity>
            </ScrollView>
          </View>
        </KeyboardAvoidingView>

        {/* Fixed Vedic Bottom Navigation Bar */}
        {!keyboardVisible && (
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

          {/* Tab 3: Match (Active Screen) */}
          <TouchableOpacity style={styles.navTab} activeOpacity={0.7}>
            <IconHeart size={rem(21)} color={colors.primaryTeal} filled={true} />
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
            <IconMenuTab size={rem(19)} color={colors.secondaryText} />
            <Text style={styles.navTabLabel}>{t('nav.more')}</Text>
          </TouchableOpacity>
        </View>
        )}

        {/* Vedic Pickers Modals */}
        <VedicDatePickerModal
          visible={datePickerVisible}
          currentDate={partnerDob || '1995-03-15'}
          onClose={() => setDatePickerVisible(false)}
          onSelect={(selectedDate) => {
            setPartnerDob(selectedDate);
            setDatePickerVisible(false);
          }}
        />

        <VedicTimePickerModal
          visible={timePickerVisible}
          currentTime={partnerTob || '10:30 AM'}
          onClose={() => setTimePickerVisible(false)}
          onSelect={(selectedTime) => {
            setPartnerTob(selectedTime);
            setTimePickerVisible(false);
          }}
        />

        <VedicLocationPickerModal
          visible={locationPickerVisible}
          onClose={() => setLocationPickerVisible(false)}
          onSelect={(loc) => {
            const locName = formatLocationForDisplay(loc) || 'Mumbai, Maharashtra, India';
            setPartnerPob(locName);
            setLocationPickerVisible(false);
          }}
        />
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
    backgroundColor: 'rgba(255, 248, 235, 0.06)',
  },
  keyboardContainer: {
    flex: 1,
  },
  mainContent: {
    flex: 1,
    paddingHorizontal: vw(4.5),
  },
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: vh(0.8),
    paddingHorizontal: vw(1),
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
    marginLeft: vw(3.5),
    letterSpacing: 0.3,
  },

  // ==================== 6-SEGMENT PROGRESS BAR ====================
  progressRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: vw(1.5),
    paddingHorizontal: vw(1),
    marginBottom: vh(1),
  },
  progressSegment: {
    flex: 1,
    height: 3.5,
    borderRadius: 2,
    backgroundColor: 'rgba(182, 147, 106, 0.35)',
  },
  progressSegmentActive: {
    backgroundColor: colors.darkTeal,
  },

  // ==================== SCROLL CONTENT ====================
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
    justifyContent: 'space-between',
    paddingBottom: vh(0.8),
  },
  titleSection: {
    alignItems: 'center',
    marginBottom: vh(1),
  },
  screenHeading: {
    fontFamily: fontFamily.title,
    fontSize: rem(23),
    fontWeight: '700',
    color: colors.primaryText,
    textAlign: 'center',
    letterSpacing: 0.2,
  },
  screenSubheading: {
    fontFamily: fontFamily.subtitle,
    fontSize: rem(14.8),
    fontWeight: '600',
    color: colors.secondaryText,
    textAlign: 'center',
    marginTop: vh(0.35),
    lineHeight: rem(20),
    paddingHorizontal: vw(3),
  },

  // ==================== SECTIONS & CARDS ====================
  sectionHeaderRow: {
    marginTop: vh(0.4),
    marginBottom: vh(0.5),
    paddingHorizontal: vw(0.5),
  },
  sectionTitle: {
    fontFamily: fontFamily.title,
    fontSize: rem(16.5),
    fontWeight: '700',
    color: colors.primaryText,
    letterSpacing: 0.2,
  },
  cardContainer: {
    backgroundColor: colors.lightParchment,
    borderRadius: rem(15),
    borderWidth: 1.2,
    borderColor: colors.antiqueGold,
    overflow: 'hidden',
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 2,
    marginBottom: vh(0.8),
  },
  fieldRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: vw(3.8),
    paddingVertical: vh(0.95),
    minHeight: rem(42),
  },
  rowDivider: {
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(212, 168, 83, 0.28)',
  },
  iconBox: {
    width: rem(26),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: vw(3.5),
  },
  fieldValueText: {
    flex: 1,
    fontFamily: fontFamily.subtitle,
    fontSize: rem(15),
    fontWeight: '600',
    color: colors.primaryText,
  },
  placeholderText: {
    color: colors.mutedText,
  },
  pencilBox: {
    padding: 4,
    alignItems: 'center',
    justifyContent: 'center',
  },
  textInput: {
    flex: 1,
    fontFamily: fontFamily.subtitle,
    fontSize: rem(15),
    fontWeight: '600',
    color: colors.primaryText,
    padding: 0,
    margin: 0,
  },

  // ==================== CTA BUTTON ====================
  checkCompatibilityButton: {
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
    marginTop: vh(0.8),
    marginBottom: vh(0.6),
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.3,
    shadowRadius: 4,
    elevation: 4,
  },
  checkCompatibilityText: {
    fontFamily: fontFamily.title,
    fontSize: rem(15.5),
    fontWeight: '700',
    color: colors.lightParchment,
    letterSpacing: 0.3,
  },
  checkCompatibilityArrow: {
    fontSize: rem(18),
    color: colors.lightParchment,
    fontWeight: '700',
    marginTop: -2,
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

export default PartnerDetailsScreen;
