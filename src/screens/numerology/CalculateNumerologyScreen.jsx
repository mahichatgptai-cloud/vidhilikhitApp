/**
 * CalculateNumerologyScreen Component (Screen 3 of 10)
 * Form screen to calculate numerology matching the attached UI design:
 * - Header: Back arrow, Ornamental divider, Notification bell
 * - Title: "Calculate Your Numerology"
 * - Full Name text input (prefilled with user profile name or editable)
 * - Date of Birth input with calendar icon
 * - Chaldean notice with sparkle icon
 * - Confirmation checkbox for spelling & transliteration
 * - "Calculate" dark teal button -> routes to Profile Screen
 */

import React, { useState } from 'react';
import {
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
import { images } from '../../assets/images';
import { fontFamily } from '../../theme/typography';
import colors from '../../theme/colors';
import { vw, vh, rem } from '../../theme/responsive';
import { ROUTES } from '../../navigation/navigationTypes';
import { useNumerologyStore } from '../../store/numerologyStore';
import { useProfileStore } from '../../store/profileStore';
import { useAuthStore } from '../../store/authStore';
import { useTranslation } from '../../i18n';
import VedicDatePickerModal from '../../components/common/VedicDatePickerModal';
import { OrnamentalHeaderDivider } from '../../components/numerology/NumerologyVisuals';
import {
  IconArrowLeft,
  IconBell,
  IconCalendar,
} from '../../components/common/VedicIcons';
import VedicBottomNavBar from '../../components/common/VedicBottomNavBar';

export const CalculateNumerologyScreen = ({ navigation }) => {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const storeProfile = useNumerologyStore((state) => state.profile);
  const user = useAuthStore((state) => state.user);
  const activeProfile = useProfileStore((state) => state.activeProfile);
  const calculate = useNumerologyStore((state) => state.calculate);
  const isCalculating = useNumerologyStore((state) => state.isCalculating);
  const isTransliterationConfirmed = useNumerologyStore(
    (state) => state.isTransliterationConfirmed
  );

  const initialName =
    storeProfile?.fullName ||
    activeProfile?.name ||
    user?.fullName ||
    '';

  const initialDob =
    storeProfile?.dob ||
    activeProfile?.dobFormatted ||
    user?.birthDetails?.dobFormatted ||
    '';

  const [fullName, setFullName] = useState(initialName);
  const [dob, setDob] = useState(initialDob);
  const [isConfirmed, setIsConfirmed] = useState(isTransliterationConfirmed);
  const [confirmError, setConfirmError] = useState(false);
  const [datePickerVisible, setDatePickerVisible] = useState(false);

  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate(ROUTES.NUMEROLOGY_INTRO);
    }
  };

  const handleCalculate = async () => {
    if (!fullName.trim()) {
      Alert.alert(t('common.required'), t('numerology.nameRequired'));
      return;
    }
    if (!dob.trim()) {
      Alert.alert(t('common.required'), t('numerology.dobRequired'));
      return;
    }
    if (!isConfirmed) {
      setConfirmError(true);
      Alert.alert(t('common.required'), t('numerology.confirmSpellingRequired'));
      return;
    }

    const result = await calculate(fullName.trim(), dob.trim(), isConfirmed);
    if (result.success) {
      navigation.navigate(ROUTES.NUMEROLOGY_PROFILE);
    } else {
      Alert.alert(t('numerology.calcFailed'), result.error || t('common.retry'));
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar translucent backgroundColor="transparent" barStyle="dark-content" />
      <ImageBackground
        source={images.kundaliBg}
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
            {/* Title */}
            <View style={styles.titleSection}>
              <Text style={styles.mainTitle}>{t('numerology.calcTitle')}</Text>
            </View>

            {/* Form Container */}
            <View style={styles.formContainer}>
              {/* Field 1: Full Name */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>{t('numerology.fullNameLabel')}</Text>
                <View style={styles.inputBox}>
                  <TextInput
                    style={styles.textInput}
                    value={fullName}
                    onChangeText={setFullName}
                    placeholder={t('numerology.enterFullName')}
                    placeholderTextColor={colors.mutedText}
                    autoCapitalize="words"
                  />
                </View>
              </View>

              {/* Field 2: Date of Birth */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>{t('numerology.dobLabel')}</Text>
                <TouchableOpacity
                  style={styles.inputBoxRow}
                  activeOpacity={0.8}
                  onPress={() => setDatePickerVisible(true)}
                  accessibilityRole="button"
                  accessibilityLabel={t('numerology.dobLabel')}
                >
                  <Text style={[styles.dateText, !dob && styles.datePlaceholder]}>
                    {dob || t('numerology.selectDob')}
                  </Text>
                  <View style={styles.calendarIconBtn}>
                    <IconCalendar size={rem(18)} color={colors.secondaryText} />
                  </View>
                </TouchableOpacity>
              </View>

              {/* Chaldean Explanatory Callout */}
              <View style={styles.infoCallout}>
                <View style={styles.infoSparkleBox}>
                  <Text style={styles.infoSparkleIcon}>✦</Text>
                </View>
                <Text style={styles.infoCalloutText}>
                  {t('numerology.chaldeanNotice')}
                </Text>
              </View>

              {/* Checkbox Confirmation */}
              <TouchableOpacity
                style={styles.checkboxRow}
                activeOpacity={0.8}
                onPress={() => {
                  const confirmed = !isConfirmed;
                  setIsConfirmed(confirmed);
                  if (confirmed) {
                    setConfirmError(false);
                  }
                }}
                accessibilityRole="checkbox"
                accessibilityState={{ checked: isConfirmed }}
              >
                <View
                  style={[
                    styles.checkbox,
                    isConfirmed && styles.checkboxActive,
                    confirmError && !isConfirmed && styles.checkboxError,
                  ]}
                >
                  {isConfirmed && <Text style={styles.checkmark}>✓</Text>}
                </View>
                <Text style={styles.checkboxLabel}>
                  {t('numerology.confirmSpelling')} <Text style={styles.requiredMark}>*</Text>
                </Text>
              </TouchableOpacity>
              {confirmError && !isConfirmed && (
                <Text style={styles.confirmErrorText}>
                  {t('numerology.confirmSpellingRequired')}
                </Text>
              )}
            </View>

            {/* Calculate Button */}
            <TouchableOpacity
              style={styles.calculateButton}
              activeOpacity={0.88}
              onPress={handleCalculate}
              disabled={isCalculating}
            >
              {isCalculating ? (
                <ActivityIndicator color={colors.white} />
              ) : (
                <Text style={styles.calculateButtonText}>{t('numerology.calculate')}</Text>
              )}
            </TouchableOpacity>
          </ScrollView>
          <VedicDatePickerModal
            visible={datePickerVisible}
            currentDate={dob}
            onClose={() => setDatePickerVisible(false)}
            onSelect={(displayDate) => setDob(displayDate)}
          />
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
    marginTop: vh(2.2),
    marginBottom: vh(2.5),
  },
  mainTitle: {
    fontFamily: fontFamily.title,
    fontSize: rem(28),
    color: colors.primaryText,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: rem(34),
  },
  formContainer: {
    width: '100%',
    marginBottom: vh(3),
  },
  fieldGroup: {
    marginBottom: vh(2.2),
  },
  fieldLabel: {
    fontFamily: fontFamily.body,
    fontSize: rem(15.5),
    color: colors.primaryText,
    marginBottom: 8,
    fontWeight: '700',
  },
  inputBox: {
    backgroundColor: colors.surface,
    borderWidth: 1.2,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === 'ios' ? 14 : 10,
  },
  inputBoxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderWidth: 1.2,
    borderColor: colors.border,
    borderRadius: 12,
    paddingHorizontal: 14,
    paddingVertical: Platform.OS === 'ios' ? 12 : 8,
  },
  textInput: {
    fontFamily: fontFamily.body,
    fontSize: rem(15.5),
    fontWeight: '500',
    color: colors.primaryText,
    padding: 0,
  },
  dateText: {
    flex: 1,
    fontFamily: fontFamily.body,
    fontSize: rem(15.5),
    fontWeight: '500',
    color: colors.primaryText,
  },
  datePlaceholder: {
    color: colors.mutedText,
  },
  calendarIconBtn: {
    padding: 6,
    marginLeft: 8,
  },
  infoCallout: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: 'rgba(200, 157, 88, 0.35)',
    borderRadius: 10,
    padding: 12,
    marginTop: 6,
    marginBottom: vh(2),
  },
  infoSparkleBox: {
    marginRight: 8,
    marginTop: 2,
  },
  infoSparkleIcon: {
    fontSize: rem(14),
    color: colors.antiqueGold,
  },
  infoCalloutText: {
    fontFamily: fontFamily.body,
    fontSize: rem(13.5),
    fontWeight: '500',
    color: colors.secondaryText,
    lineHeight: rem(20),
    flex: 1,
  },
  checkboxRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: 4,
  },
  checkbox: {
    width: rem(22),
    height: rem(22),
    borderRadius: 4,
    borderWidth: 1.8,
    borderColor: colors.antiqueGold,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 10,
  },
  checkboxActive: {
    backgroundColor: colors.antiqueGold,
  },
  checkboxError: {
    borderColor: colors.error,
  },
  checkmark: {
    color: colors.white,
    fontSize: rem(13),
    fontWeight: '800',
    marginTop: -1,
  },
  checkboxLabel: {
    fontFamily: fontFamily.body,
    fontSize: rem(14),
    fontWeight: '600',
    color: colors.primaryText,
    flex: 1,
    lineHeight: rem(20),
  },
  requiredMark: {
    color: colors.error,
    fontWeight: '700',
  },
  confirmErrorText: {
    fontFamily: fontFamily.body,
    fontSize: rem(13),
    fontWeight: '600',
    color: colors.error,
    marginTop: 6,
    marginLeft: rem(32),
  },
  calculateButton: {
    width: '100%',
    backgroundColor: colors.primaryTeal,
    paddingVertical: vh(1.8),
    borderRadius: 28,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.25,
    shadowRadius: 5,
    elevation: 4,
    marginTop: vh(1),
  },
  calculateButtonText: {
    fontFamily: fontFamily.button,
    fontSize: rem(15),
    color: colors.white,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
});

export default CalculateNumerologyScreen;
