/**
 * ReviewDetailsScreen Component
 * Step 4: "Review Your Details" Kundali confirmation screen
 * Uses background image image_6.png with sunrise river, temple, and parchment frame.
 */

import React, { useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ImageBackground,
  ScrollView,
  Dimensions,
  StatusBar,
  Modal,
  TextInput,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { images } from '../../assets/images';
import { fontFamily } from '../../theme/typography';
import colors from '../../theme/colors';
import { ROUTES } from '../../navigation/navigationTypes';
import { useAuthStore } from '../../store/authStore';
import { useProfileStore } from '../../store/profileStore';
import userApi from '../../api/managers/userApi';
import profileApi from '../../api/managers/profileApi';
import {
  formatBirthDate,
  formatBirthTime,
  formatDateForDisplay,
  formatTimeForDisplay,
  formatLocationForDisplay,
} from '../../utils/birthDetailsHelper';
import { vw, vh, rem } from '../../theme/responsive';
import {
  IconArrowLeft,
  IconArrowRight,
  IconUser,
  IconMale,
  IconFemale,
  IconOther,
  IconCalendar,
  IconClock,
  IconLocation,
  IconPencil,
  IconInfo,
  IconCloseCircle,
} from '../../components/common/VedicIcons';
import VedicDatePickerModal from '../../components/common/VedicDatePickerModal';
import VedicTimePickerModal from '../../components/common/VedicTimePickerModal';
import VedicLocationPickerModal from '../../components/common/VedicLocationPickerModal';
import {
  POPUP_COLORS,
  VedicOrnamentalDivider,
  VedicPopupButton,
  VedicPopupFrame,
} from '../../components/common/VedicPopupFrame';
import { useTranslation } from '../../i18n';

export const ReviewDetailsScreen = ({ navigation, route }) => {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const user = useAuthStore((state) => state.user);
  const updateUser = useAuthStore((state) => state.updateUser);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);

  const activeProfile = useProfileStore((state) => state.activeProfile);
  const birthSource = route?.params || activeProfile || user?.birthDetails || {};

  // Initial values from route params, active profile, or user store
  const [fullName, setFullName] = useState(
    route?.params?.fullName || activeProfile?.name || user?.fullName || user?.name || 'Mahesh Appasaheb Bajbale'
  );
  const [gender, setGender] = useState(
    route?.params?.gender || activeProfile?.gender || user?.gender || 'male'
  );
  const [dob, setDob] = useState(
    route?.params?.dob ||
      activeProfile?.dobFormatted ||
      formatDateForDisplay(birthSource.dob || user?.dob) ||
      '20 July 1998'
  );
  const [tob, setTob] = useState(
    route?.params?.tob ||
      activeProfile?.tobFormatted ||
      formatTimeForDisplay(birthSource.tob || birthSource.tobTime || user?.tob) ||
      '09:00 AM'
  );
  const [pob, setPob] = useState(
    formatLocationForDisplay(route?.params?.pob || activeProfile?.pob || user?.pob || user?.birthDetails?.pob) ||
      'Miraj, Maharashtra, India'
  );
  const [tobChoice] = useState(
    route?.params?.tobChoice || user?.tobChoice || 'exact'
  );

  const resolvedLat = Number(route?.params?.lat || activeProfile?.latitude || user?.latitude || 16.819031);
  const resolvedLon = Number(route?.params?.lon || activeProfile?.longitude || user?.longitude || 74.643238);
  const resolvedShort = formatLocationForDisplay(route?.params?.pob || activeProfile?.pob || user?.pob || 'Miraj').split(',')[0] || 'Miraj';

  const [coords, setCoords] = useState({
    lat: resolvedLat,
    lon: resolvedLon,
    shortName: resolvedShort,
  });
  const [timeZone, setTimeZone] = useState(
    route?.params?.timeZone || activeProfile?.timeZone || user?.timeZone || 'Asia/Kolkata'
  );

  const [loading, setLoading] = useState(false);
  const [errorMessage, setErrorMessage] = useState('');

  // Edit Modals
  const [datePickerVisible, setDatePickerVisible] = useState(false);
  const [timePickerVisible, setTimePickerVisible] = useState(false);
  const [locationPickerVisible, setLocationPickerVisible] = useState(false);
  const [nameEditModalVisible, setNameEditModalVisible] = useState(false);
  const [tempName, setTempName] = useState(fullName);

  // Localized gender for display
  const gLower = gender.toLowerCase();
  const displayGender =
    gLower === 'male'
      ? t('onboarding.male')
      : gLower === 'female'
      ? t('onboarding.female')
      : gLower === 'other'
      ? t('onboarding.other')
      : gender.charAt(0).toUpperCase() + gender.slice(1).toLowerCase();

  const renderGenderIcon = () => {
    const g = gender.toLowerCase();
    if (g === 'female') return <IconFemale size={20} color={colors.primaryText} />;
    if (g === 'other') return <IconOther size={20} color={colors.primaryText} />;
    return <IconMale size={20} color={colors.primaryText} />;
  };

  const handleGenerateKundali = async () => {
    setErrorMessage('');
    setLoading(true);
    try {
      const formattedDob = formatBirthDate(dob);
      const formattedTob = formatBirthTime(tob);
      const formattedPob = pob.trim() || 'Mumbai, Maharashtra, India';

      const birthDetails = {
        dob: formattedDob,
        tobChoice,
        tobTime: formattedTob,
        gender,
        pob: formattedPob,
        timeZone,
        lat: coords.lat,
        lon: coords.lon,
      };

      // Synchronize profile with official backend Profile API (Flow 2)
      if (isAuthenticated) {
        try {
          await userApi.updateProfile({
            fullName: fullName.trim(),
            gender,
            dob: formattedDob,
            tobChoice,
            tobTime: formattedTob,
            pob: formattedPob,
          });

          const profilePayload = {
            name: fullName.trim(),
            relationship: 'self',
            gender,
            dob: formattedDob,
            tobChoice,
            tob: formattedTob ? formattedTob.substring(0, 5) : '10:30',
            tobTime: formattedTob,
            pob: formattedPob,
            latitude: Number(coords.lat || 19.076),
            longitude: Number(coords.lon || 72.8777),
            timeZone,
          };

          const activeProfileId = useAuthStore.getState().activeProfileId;
          if (activeProfileId) {
            await profileApi.updateProfile(activeProfileId, profilePayload);
          } else {
            const createRes = await profileApi.createProfile(profilePayload);
            const newId = createRes?.data?.id || createRes?.data?._id;
            if (newId) {
              await useAuthStore.getState().setActiveProfileId(newId);
            }
          }
        } catch (apiErr) {
          console.log('[ReviewDetails] profileApi sync note:', apiErr.message);
        }
      }

      // Update Zustand store and persistence
      await updateUser({
        fullName: fullName.trim(),
        name: fullName.trim(),
        gender,
        dob,
        tob,
        pob,
        birthDetailsCompleted: true,
        birthDetails,
      });

      // Navigate to Home screen
      navigation.navigate(ROUTES.HOME, {
        dob,
        tob,
        pob,
        fullName,
        gender,
      });
    } catch (err) {
      setErrorMessage(err.message || t('onboarding.setupFailed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar translucent backgroundColor="transparent" barStyle="dark-content" />
      <ImageBackground
        source={images.image6}
        style={styles.backgroundImage}
        resizeMode="cover"
       imageStyle={{ opacity: 0.45 }}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingTop: Math.max(insets.top, 16) + 6,
              paddingBottom: Math.max(insets.bottom, 16) + 16,
            },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header Bar: Circular Back Button + 6-Segment Progress Bar (Step 4 active) */}
          <View style={styles.headerBar}>
            <TouchableOpacity
              style={styles.backButtonCircle}
              onPress={() => navigation.goBack()}
              activeOpacity={0.7}
              hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              accessibilityRole="button"
              accessibilityLabel={t('common.back')}
            >
              <IconArrowLeft size={20} color={colors.primaryText} />
            </TouchableOpacity>

            <View style={styles.progressContainer}>
              {/* Segments 1, 2, 3, 4: Active filled dark teal */}
              <View style={[styles.progressSegment, styles.progressSegmentActive]} />
              <View style={[styles.progressSegment, styles.progressSegmentActive]} />
              <View style={[styles.progressSegment, styles.progressSegmentActive]} />
              <View style={[styles.progressSegment, styles.progressSegmentActive]} />
              {/* Segments 5-6: Inactive muted parchment */}
              <View style={styles.progressSegment} />
              <View style={styles.progressSegment} />
            </View>

            <View style={styles.headerRightSpacer} />
          </View>

          {/* Heading Section */}
          <View style={styles.titleSection}>
            <Text style={styles.title}>{t('onboarding.reviewTitle')}</Text>
            <Text style={styles.subtitle}>
              {t('onboarding.reviewSubtitle')}
            </Text>
          </View>

          {/* Error Banner */}
          {errorMessage ? (
            <View style={styles.errorBanner}>
              <Text style={styles.errorText}>{errorMessage}</Text>
            </View>
          ) : null}

          {/* Review Details Unified Card */}
          <View style={styles.reviewCard}>
            {/* Row 1: Name */}
            <View style={styles.reviewRow}>
              <View style={styles.rowIconBox}>
                <IconUser size={20} color={colors.primaryText} />
              </View>
              <Text style={styles.rowLabel}>{t('onboarding.nameRow')}</Text>
              <Text style={styles.rowValue} numberOfLines={1}>
                {fullName}
              </Text>
              <TouchableOpacity
                style={styles.rowEditBtn}
                onPress={() => {
                  setTempName(fullName);
                  setNameEditModalVisible(true);
                }}
                activeOpacity={0.7}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <IconPencil size={15} color={colors.primaryText} />
              </TouchableOpacity>
            </View>

            {/* Row 2: Gender */}
            <View style={styles.reviewRow}>
              <View style={styles.rowIconBox}>
                {renderGenderIcon()}
              </View>
              <Text style={styles.rowLabel}>{t('onboarding.genderRow')}</Text>
              <Text style={styles.rowValue}>{displayGender}</Text>
              <TouchableOpacity
                style={styles.rowEditBtn}
                onPress={() => {
                  // Cycle gender or toggle
                  const order = ['male', 'female', 'other'];
                  const nextIndex = (order.indexOf(gender.toLowerCase()) + 1) % order.length;
                  setGender(order[nextIndex]);
                }}
                activeOpacity={0.7}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <IconPencil size={15} color={colors.primaryText} />
              </TouchableOpacity>
            </View>

            {/* Row 3: Date of Birth */}
            <View style={styles.reviewRow}>
              <View style={styles.rowIconBox}>
                <IconCalendar size={20} color={colors.primaryText} />
              </View>
              <Text style={styles.rowLabel}>{t('onboarding.dobRow')}</Text>
              <Text style={styles.rowValue}>{dob}</Text>
              <TouchableOpacity
                style={styles.rowEditBtn}
                onPress={() => setDatePickerVisible(true)}
                activeOpacity={0.7}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <IconPencil size={15} color={colors.primaryText} />
              </TouchableOpacity>
            </View>

            {/* Row 4: Time of Birth */}
            <View style={styles.reviewRow}>
              <View style={styles.rowIconBox}>
                <IconClock size={20} color={colors.primaryText} />
              </View>
              <Text style={styles.rowLabel}>{t('onboarding.tobRow')}</Text>
              <Text style={styles.rowValue}>{tob}</Text>
              <TouchableOpacity
                style={styles.rowEditBtn}
                onPress={() => setTimePickerVisible(true)}
                activeOpacity={0.7}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <IconPencil size={15} color={colors.primaryText} />
              </TouchableOpacity>
            </View>

            {/* Row 5: Place of Birth (Last Row, no bottom border) */}
            <View style={[styles.reviewRow, styles.reviewRowLast]}>
              <View style={styles.rowIconBox}>
                <IconLocation size={20} color={colors.primaryText} />
              </View>
              <Text style={styles.rowLabel}>{t('onboarding.pobRow')}</Text>
              <Text style={styles.rowValueMultiLine} numberOfLines={2}>
                {formatLocationForDisplay(pob)}
              </Text>
              <TouchableOpacity
                style={styles.rowEditBtn}
                onPress={() => setLocationPickerVisible(true)}
                activeOpacity={0.7}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
              >
                <IconPencil size={15} color={colors.primaryText} />
              </TouchableOpacity>
            </View>
          </View>

          {/* Why these details matter? Card */}
          <View style={styles.matterCard}>
            <View style={styles.matterIconBox}>
              <IconInfo size={20} color={colors.primaryText} />
            </View>
            <View style={styles.matterTextBox}>
              <Text style={styles.matterTitle}>{t('onboarding.whyMatterTitle')}</Text>
              <Text style={styles.matterDescription}>
                {t('onboarding.whyMatterDesc')}
              </Text>
            </View>
          </View>

          {/* Flexible Space to showcase Vedic river & temple scenery */}
          <View style={styles.scenerySpacer} />

          {/* Action Button: Generate My Kundali → */}
          <View style={styles.bottomContainer}>
            <TouchableOpacity
              style={styles.generateButton}
              onPress={handleGenerateKundali}
              activeOpacity={0.85}
              disabled={loading}
              accessibilityRole="button"
              accessibilityLabel={t('onboarding.generateKundali')}
            >
              <View style={styles.buttonContent}>
                <Text style={styles.generateButtonText}>
                  {loading ? t('onboarding.generatingKundali') : t('onboarding.generateKundali')}
                </Text>
                <IconArrowRight size={18} color={colors.lightParchment} />
              </View>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </ImageBackground>

      {/* Date Picker Modal */}
      <VedicDatePickerModal
        visible={datePickerVisible}
        currentDate={dob}
        onClose={() => setDatePickerVisible(false)}
        onSelect={(newDate) => setDob(newDate)}
      />

      {/* Time Picker Modal */}
      <VedicTimePickerModal
        visible={timePickerVisible}
        currentTime={tob}
        onClose={() => setTimePickerVisible(false)}
        onSelect={(newTime) => setTob(newTime)}
      />

      {/* Location Picker Modal */}
      <VedicLocationPickerModal
        visible={locationPickerVisible}
        currentLocation={pob}
        onClose={() => setLocationPickerVisible(false)}
        onSelect={({ placeName, shortName, lat, lon, timeZone: tz }) => {
          setPob(placeName);
          setCoords({
            lat,
            lon,
            shortName: shortName || placeName.split(',')[0],
          });
          if (tz) setTimeZone(tz);
        }}
      />

      {/* Name Edit Modal */}
      <Modal
        visible={nameEditModalVisible}
        transparent
        animationType="fade"
        statusBarTranslucent
        onRequestClose={() => setNameEditModalVisible(false)}
      >
        <View style={styles.nameModalOverlay}>
          <View style={styles.nameModalWrap}>
            <VedicPopupFrame>
              <View style={styles.nameModalHeader}>
                <Text style={styles.nameModalTitle}>{t('onboarding.editNameTitle')}</Text>
                <TouchableOpacity
                  onPress={() => setNameEditModalVisible(false)}
                  hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                >
                  <IconCloseCircle size={22} color={POPUP_COLORS.titleText} />
                </TouchableOpacity>
              </View>
              <VedicOrnamentalDivider />
              <View style={styles.nameInputBox}>
                <IconUser size={18} color={POPUP_COLORS.mutedText} />
                <TextInput
                  style={styles.nameTextInput}
                  value={tempName}
                  onChangeText={setTempName}
                  autoFocus
                  placeholder={t('onboarding.fullNamePlaceholder')}
                  placeholderTextColor={POPUP_COLORS.mutedText}
                />
              </View>
              <View style={styles.nameModalActions}>
                <VedicPopupButton
                  label={t('common.cancel')}
                  variant="secondary"
                  onPress={() => setNameEditModalVisible(false)}
                />
                <VedicPopupButton
                  label={t('common.save')}
                  variant="primary"
                  onPress={() => {
                    if (tempName.trim()) {
                      setFullName(tempName.trim());
                    }
                    setNameEditModalVisible(false);
                  }}
                />
              </View>
            </VedicPopupFrame>
          </View>
        </View>
      </Modal>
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
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: vw(5.5),
    flexGrow: 1,
  },
  headerBar: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: vh(1.2),
  },
  backButtonCircle: {
    width: vw(9.8),
    height: vw(9.8),
    borderRadius: vw(4.9),
    backgroundColor: 'rgba(255, 245, 230, 0.65)',
    borderWidth: 1,
    borderColor: 'rgba(220, 195, 168, 0.6)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: vw(3.5),
  },
  progressContainer: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: vw(1.5),
    paddingHorizontal: vw(2),
  },
  headerRightSpacer: {
    width: vw(9.8),
  },
  progressSegment: {
    flex: 1,
    height: vh(0.48),
    borderRadius: rem(2),
    backgroundColor: 'rgba(195, 175, 148, 0.45)',
  },
  progressSegmentActive: {
    backgroundColor: colors.darkTeal,
  },
  titleSection: {
    alignItems: 'center',
    marginTop: vh(2),
    marginBottom: vh(2),
  },
  title: {
    fontFamily: fontFamily.title,
    fontSize: rem(26),
    fontWeight: '700',
    color: colors.primaryText,
    textAlign: 'center',
    letterSpacing: 0.2,
  },
  subtitle: {
    fontFamily: fontFamily.subtitle,
    fontSize: rem(15),
    fontWeight: '600',
    color: colors.secondaryText,
    textAlign: 'center',
    lineHeight: rem(21),
    marginTop: vh(0.8),
    paddingHorizontal: vw(3),
  },
  errorBanner: {
    width: '100%',
    backgroundColor: 'rgba(217, 83, 79, 0.15)',
    borderWidth: 1,
    borderColor: colors.error,
    borderRadius: rem(8),
    padding: vw(2.5),
    marginBottom: vh(1.2),
  },
  errorText: {
    fontFamily: fontFamily.regular,
    color: colors.error,
    fontSize: rem(12.5),
    textAlign: 'center',
  },
  reviewCard: {
    width: '100%',
    borderRadius: rem(16),
    backgroundColor: 'rgba(255, 250, 240, 0.55)',
    borderWidth: 1.2,
    borderColor: colors.border,
    paddingHorizontal: vw(4),
    paddingVertical: vh(0.5),
  },
  reviewRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: vh(1.4),
    borderBottomWidth: 1,
    borderBottomColor: 'rgba(222, 202, 179, 0.6)',
  },
  reviewRowLast: {
    borderBottomWidth: 0,
  },
  rowIconBox: {
    width: vw(7),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: vw(2.5),
  },
  rowLabel: {
    fontFamily: fontFamily.bold,
    fontSize: rem(14.5),
    fontWeight: '600',
    color: colors.primaryText,
    width: vw(25),
  },
  rowValue: {
    flex: 1,
    fontFamily: fontFamily.regular,
    fontSize: rem(14.5),
    color: colors.primaryText,
    paddingRight: vw(1.5),
  },
  rowValueMultiLine: {
    flex: 1,
    fontFamily: fontFamily.regular,
    fontSize: rem(14),
    color: colors.primaryText,
    lineHeight: rem(18),
    paddingRight: vw(1.5),
  },
  rowEditBtn: {
    width: vw(7),
    height: vw(7),
    alignItems: 'center',
    justifyContent: 'center',
  },
  matterCard: {
    width: '100%',
    borderRadius: rem(14),
    backgroundColor: 'rgba(255, 248, 238, 0.45)',
    borderWidth: 1,
    borderColor: 'rgba(215, 190, 160, 0.55)',
    flexDirection: 'row',
    alignItems: 'flex-start',
    padding: vw(3.5),
    marginTop: vh(1.5),
  },
  matterIconBox: {
    marginRight: vw(2.5),
    marginTop: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  matterTextBox: {
    flex: 1,
  },
  matterTitle: {
    fontFamily: fontFamily.bold,
    fontSize: rem(15.5),
    fontWeight: '700',
    color: colors.primaryText,
    marginBottom: 4,
  },
  matterDescription: {
    fontFamily: fontFamily.regular,
    fontSize: rem(14),
    fontWeight: '600',
    color: colors.secondaryText,
    lineHeight: rem(20),
  },
  scenerySpacer: {
    flex: 1,
    minHeight: vh(5),
  },
  bottomContainer: {
    width: '100%',
    paddingTop: vh(0.6),
  },
  generateButton: {
    width: '100%',
    height: vh(6.2),
    minHeight: rem(48),
    borderRadius: rem(26),
    backgroundColor: colors.darkTeal,
    borderWidth: 1.5,
    borderColor: colors.antiqueGold,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.antiqueGold,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.35,
    shadowRadius: 8,
    elevation: 6,
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: vw(2),
  },
  generateButtonText: {
    fontFamily: fontFamily.bold,
    color: colors.lightParchment,
    fontSize: rem(16.5),
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  nameModalOverlay: {
    flex: 1,
    backgroundColor: POPUP_COLORS.backdrop,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: vw(6),
  },
  nameModalWrap: {
    width: '100%',
    maxWidth: rem(370),
  },
  nameModalHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: vh(0.2),
  },
  nameModalTitle: {
    flex: 1,
    marginRight: vw(2),
    fontFamily: fontFamily.title,
    fontSize: rem(20),
    fontWeight: '700',
    color: POPUP_COLORS.titleText,
    lineHeight: rem(26),
  },
  nameInputBox: {
    width: '100%',
    height: vh(5.8),
    minHeight: rem(46),
    borderRadius: rem(10),
    backgroundColor: 'rgba(255, 252, 245, 0.85)',
    borderWidth: 1.2,
    borderColor: POPUP_COLORS.outerBorder,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: vw(3),
    marginBottom: vh(1.6),
    gap: vw(2),
  },
  nameTextInput: {
    flex: 1,
    fontFamily: fontFamily.regular,
    fontSize: rem(15),
    color: POPUP_COLORS.bodyText,
    paddingVertical: 0,
  },
  nameModalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: vw(2.5),
  },
});

export default ReviewDetailsScreen;
