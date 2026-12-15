/** Calculates compatibility using the documented Numerology API inputs. */

import React, { useEffect, useState } from 'react';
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
  Modal,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { images } from '../../assets/images';
import { fontFamily } from '../../theme/typography';
import colors from '../../theme/colors';
import { vw, vh, rem } from '../../theme/responsive';
import { ROUTES } from '../../navigation/navigationTypes';
import { useNumerologyStore } from '../../store/numerologyStore';
import { useProfileStore } from '../../store/profileStore';
import VedicDatePickerModal from '../../components/common/VedicDatePickerModal';
import {
  POPUP_COLORS,
  VedicOrnamentalDivider,
  VedicPopupButton,
  VedicPopupFrame,
} from '../../components/common/VedicPopupFrame';
import { useTranslation } from '../../i18n';
import {
  OrnamentalHeaderDivider,
  CompatibilityScoreCard,
} from '../../components/numerology/NumerologyVisuals';
import {
  IconArrowLeft,
  IconSearch,
  IconCalendar,
} from '../../components/common/VedicIcons';
import VedicBottomNavBar from '../../components/common/VedicBottomNavBar';

export const NumerologyCompatibilityScreen = ({ navigation }) => {
  const { t } = useTranslation();
  const insets = useSafeAreaInsets();
  const profile = useNumerologyStore((state) => state.profile);
  const partnerNameStore = useNumerologyStore((state) => state.partnerName);
  const compatibilityResult = useNumerologyStore((state) => state.compatibility);
  const checkCompatibility = useNumerologyStore((state) => state.checkCompatibility);
  const isLoading = useNumerologyStore((state) => state.isLoading);
  const error = useNumerologyStore((state) => state.error);
  const activeProfile = useProfileStore((state) => state.activeProfile);

  const [yourName, setYourName] = useState(profile?.fullName || profile?.name || '');
  const [yourDob, setYourDob] = useState(profile?.dob || activeProfile?.dob || '');
  const [partnerName, setPartnerName] = useState(partnerNameStore || '');
  const [partnerDob, setPartnerDob] = useState('');
  const [relationshipType, setRelationshipType] = useState('romantic');
  const [detailsVisible, setDetailsVisible] = useState(false);
  const [datePickerVisible, setDatePickerVisible] = useState(false);
  const [datePickerTarget, setDatePickerTarget] = useState('your');
  const result = compatibilityResult;
  const resultData = result?.compatibility || result?.analysis || result?.result || result || {};
  const resultScore = resultData.score ?? resultData.overallScore ?? resultData.compatibilityScore;
  const resultScoreValue = resultScore && typeof resultScore === 'object'
    ? resultScore.percentage ?? resultScore.value ?? resultScore.total ?? resultScore.score
    : resultScore;
  const resultSummary = resultData.summary || resultData.recommendation || resultData.interpretation;

  useEffect(() => {
    setYourName(profile?.fullName || profile?.name || activeProfile?.name || '');
    setYourDob(profile?.dob || activeProfile?.dob || '');
  }, [activeProfile, profile]);

  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate(ROUTES.NUMEROLOGY_PROFILE);
    }
  };

  const openDatePicker = (target) => {
    setDatePickerTarget(target);
    setDetailsVisible(false);
    setDatePickerVisible(true);
  };

  const submitCompatibility = async () => {
    if (!yourName.trim()) {
      Alert.alert(t('common.required'), t('numerology.enterYourNameReq'));
      return;
    }
    if (!partnerName.trim()) {
      Alert.alert(t('common.required'), t('numerology.enterPartnerNameReq'));
      return;
    }
    if (!yourDob.trim() || !partnerDob.trim()) {
      Alert.alert(t('common.required'), t('numerology.enterBothDobReq'));
      return;
    }

    const response = await checkCompatibility({
      yourName: yourName.trim(),
      partnerName: partnerName.trim(),
      yourDob: yourDob.trim(),
      partnerDob: partnerDob.trim(),
      relationshipType,
    });
    if (!response.success) {
      Alert.alert(t('numerology.compatFailed'), response.error || t('common.retry'));
    } else {
      setDetailsVisible(false);
    }
  };

  const handleCheckCompatibility = () => {
    if (!yourName.trim() || !partnerName.trim()) {
      Alert.alert(t('common.required'), t('numerology.enterBothNamesReq'));
      return;
    }
    if (!yourDob.trim() || !partnerDob.trim()) {
      setDetailsVisible(true);
      return;
    }
    submitCompatibility();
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
              onPress={() => { }}
              accessibilityRole="button"
              accessibilityLabel="Search compatibility history"
            >
              <IconSearch size={rem(18)} color={colors.primaryText} />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Title & Subtitle */}
            <View style={styles.titleSection}>
              <Text style={styles.mainTitle}>{t('numerology.compatTitle')}</Text>
              <Text style={styles.subtitle}>
                {t('numerology.compatSubtitle')}
              </Text>
            </View>

            {/* Form Container */}
            <View style={styles.formContainer}>
              {/* Field 1: Your Name */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>{t('numerology.yourName')}</Text>
                <View style={styles.inputBox}>
                  <TextInput
                    style={styles.textInput}
                    value={yourName}
                    onChangeText={setYourName}
                    placeholder={t('numerology.enterYourName')}
                    placeholderTextColor={colors.mutedText}
                    autoCapitalize="words"
                  />
                </View>
              </View>

              {/* Field 2: Partner's Name */}
              <View style={styles.fieldGroup}>
                <Text style={styles.fieldLabel}>{t('numerology.partnerName')}</Text>
                <View style={styles.inputBox}>
                  <TextInput
                    style={styles.textInput}
                    value={partnerName}
                    onChangeText={setPartnerName}
                    placeholder={t('numerology.enterPartnerName')}
                    placeholderTextColor={colors.mutedText}
                    autoCapitalize="words"
                  />
                </View>
              </View>

              {/* Check Compatibility Button */}
              <TouchableOpacity
                style={styles.checkButton}
                activeOpacity={0.88}
                onPress={handleCheckCompatibility}
                disabled={isLoading}
              >
                {isLoading ? (
                  <ActivityIndicator color={colors.white} />
                ) : (
                  <Text style={styles.checkButtonText}>{t('numerology.checkCompatibility')}</Text>
                )}
              </TouchableOpacity>
            </View>

            {/* Result Card */}
            {result && (
              <View style={styles.resultWrapper}>
                {resultScoreValue !== undefined ? (
                  <CompatibilityScoreCard score={resultScoreValue} summary={resultSummary} />
                ) : <Text style={styles.subtitle}>{t('numerology.noScore')}</Text>}
              </View>
            )}
            {!result && error && <Text style={styles.subtitle}>{error}</Text>}
          </ScrollView>
          <Modal
            transparent
            animationType="fade"
            statusBarTranslucent
            visible={detailsVisible}
            onRequestClose={() => setDetailsVisible(false)}
          >
            <View style={styles.detailsBackdrop}>
              <View style={styles.detailsWrap}>
                <VedicPopupFrame>
                  <View style={styles.detailsHeader}>
                    <Text style={styles.detailsTitle}>{t('numerology.birthDetailsTitle')}</Text>
                    <TouchableOpacity
                      style={styles.closeButton}
                      onPress={() => setDetailsVisible(false)}
                      accessibilityRole="button"
                      accessibilityLabel={t('common.close')}
                    >
                      <Text style={styles.closeButtonText}>{t('common.close')}</Text>
                    </TouchableOpacity>
                  </View>
                  <VedicOrnamentalDivider />
                  <View style={styles.fieldGroup}>
                    <Text style={styles.fieldLabel}>{t('numerology.yourDob')}</Text>
                    <TouchableOpacity
                      style={[styles.inputBox, styles.dateInputBox]}
                      onPress={() => openDatePicker('your')}
                      accessibilityRole="button"
                      accessibilityLabel={t('numerology.yourDob')}
                    >
                      <Text style={[styles.textInput, !yourDob && styles.datePlaceholder]}>
                        {yourDob || t('numerology.selectDob')}
                      </Text>
                      <IconCalendar size={rem(18)} color={POPUP_COLORS.titleText} />
                    </TouchableOpacity>
                  </View>
                  <View style={styles.fieldGroup}>
                    <Text style={styles.fieldLabel}>{t('numerology.partnerDob')}</Text>
                    <TouchableOpacity
                      style={[styles.inputBox, styles.dateInputBox]}
                      onPress={() => openDatePicker('partner')}
                      accessibilityRole="button"
                      accessibilityLabel={t('numerology.partnerDob')}
                    >
                      <Text style={[styles.textInput, !partnerDob && styles.datePlaceholder]}>
                        {partnerDob || t('numerology.selectDob')}
                      </Text>
                      <IconCalendar size={rem(18)} color={POPUP_COLORS.titleText} />
                    </TouchableOpacity>
                  </View>
                  <View style={styles.fieldGroup}>
                    <Text style={styles.fieldLabel}>{t('numerology.relationshipType')}</Text>
                    <View style={styles.inputBox}>
                      <TextInput style={styles.textInput} value={relationshipType} onChangeText={setRelationshipType} autoCapitalize="none" />
                    </View>
                  </View>
                  <View style={styles.detailsActions}>
                    <VedicPopupButton
                      label={t('numerology.calculate')}
                      variant="primary"
                      onPress={submitCompatibility}
                      disabled={isLoading}
                    />
                  </View>
                </VedicPopupFrame>
              </View>
            </View>
          </Modal>
          <VedicDatePickerModal
            visible={datePickerVisible}
            currentDate={datePickerTarget === 'your' ? yourDob : partnerDob}
            onClose={() => {
              setDatePickerVisible(false);
              setDetailsVisible(true);
            }}
            onSelect={(displayDate) => {
              if (datePickerTarget === 'your') {
                setYourDob(displayDate);
              } else {
                setPartnerDob(displayDate);
              }
            }}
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
    marginTop: vh(1.2),
    marginBottom: vh(2.2),
  },
  mainTitle: {
    fontFamily: fontFamily.title,
    fontSize: rem(26),
    color: colors.primaryText,
    fontWeight: '700',
    textAlign: 'center',
  },
  subtitle: {
    fontFamily: fontFamily.body,
    fontSize: rem(15.5),
    fontWeight: '600',
    color: colors.secondaryText,
    textAlign: 'center',
    marginTop: 6,
    lineHeight: rem(22),
    paddingHorizontal: 8,
  },
  formContainer: {
    width: '100%',
    marginBottom: vh(2),
  },
  fieldGroup: {
    marginBottom: vh(1.8),
  },
  fieldLabel: {
    fontFamily: fontFamily.body,
    fontSize: rem(15),
    color: colors.primaryText,
    marginBottom: 6,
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
  textInput: {
    fontFamily: fontFamily.body,
    fontSize: rem(14.5),
    color: colors.primaryText,
    padding: 0,
  },
  checkButton: {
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
    marginTop: vh(1.2),
  },
  checkButtonText: {
    fontFamily: fontFamily.button,
    fontSize: rem(15),
    color: colors.white,
    fontWeight: '700',
    letterSpacing: 0.5,
  },
  resultWrapper: {
    width: '100%',
  },
  detailsBackdrop: {
    flex: 1,
    backgroundColor: POPUP_COLORS.backdrop,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: vw(6),
  },
  detailsWrap: {
    width: '100%',
    maxWidth: rem(370),
  },
  detailsTitle: {
    fontFamily: fontFamily.title,
    fontSize: rem(20),
    color: POPUP_COLORS.titleText,
    fontWeight: '700',
    flex: 1,
  },
  detailsHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: vh(0.2),
  },
  detailsActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: vh(1),
  },
  closeButton: {
    paddingVertical: 5,
    paddingHorizontal: 10,
    borderRadius: 10,
    borderWidth: 1.2,
    borderColor: POPUP_COLORS.secondaryBorder,
    backgroundColor: POPUP_COLORS.secondaryFill,
  },
  closeButtonText: {
    fontFamily: fontFamily.body,
    fontSize: rem(12.5),
    color: POPUP_COLORS.titleText,
    fontWeight: '700',
  },
  datePlaceholder: {
    color: colors.mutedText,
  },
  dateInputBox: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
  },
  breakdownBox: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: 'rgba(200, 157, 88, 0.4)',
    borderRadius: 12,
    padding: 14,
    gap: 6,
  },
  pillarRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginTop: 6,
  },
  pillarLabel: {
    fontFamily: fontFamily.body,
    fontSize: rem(12.5),
    color: colors.primaryText,
  },
  pillarScore: {
    fontFamily: fontFamily.title,
    fontSize: rem(13.5),
    color: colors.antiqueGold,
    fontWeight: '700',
  },
  pillarBarBg: {
    height: 6,
    backgroundColor: 'rgba(200, 157, 88, 0.25)',
    borderRadius: 3,
    overflow: 'hidden',
  },
  pillarBarFill: {
    height: '100%',
    backgroundColor: colors.antiqueGold,
    borderRadius: 3,
  },
});

export default NumerologyCompatibilityScreen;
