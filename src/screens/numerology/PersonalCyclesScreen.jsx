/** Displays the personal-cycle forecast returned for the selected year. */

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ImageBackground,
  ScrollView,
  StatusBar,
  Modal,
  TextInput,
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
import { NumerologyDataView } from '../../components/numerology/NumerologyDataView';
import { OrnamentalHeaderDivider, GoldenMedallion } from '../../components/numerology/NumerologyVisuals';
import {
  POPUP_COLORS,
  VedicOrnamentalDivider,
  VedicPopupButton,
  VedicPopupFrame,
} from '../../components/common/VedicPopupFrame';
import { useTranslation } from '../../i18n';
import {
  IconArrowLeft,
  IconSearch,
  IconChevronDown,
} from '../../components/common/VedicIcons';
import VedicBottomNavBar from '../../components/common/VedicBottomNavBar';

const textValue = (value) => {
  if (value === null || value === undefined) return '';
  if (Array.isArray(value)) return value.map(textValue).filter(Boolean).join(', ');
  if (typeof value === 'object') return value.number ?? value.value ?? value.name ?? value.label ?? value.theme ?? value.description ?? '';
  return String(value);
};

export const PersonalCyclesScreen = ({ navigation }) => {
  const { t, td, language } = useTranslation();
  const insets = useSafeAreaInsets();
  const profile = useNumerologyStore((state) => state.profile);
  const dobInput = useNumerologyStore((state) => state.dobInput);
  const personalCycles = useNumerologyStore((state) => state.personalCycles);
  const isLoading = useNumerologyStore((state) => state.isLoading);
  const error = useNumerologyStore((state) => state.error);
  const fetchPersonalCycles = useNumerologyStore((state) => state.fetchPersonalCycles);
  const selectedYear = useNumerologyStore((state) => state.selectedYear);
  const setSelectedYear = useNumerologyStore((state) => state.setSelectedYear);
  const activeProfile = useProfileStore((state) => state.activeProfile);

  const [yearModalVisible, setYearModalVisible] = useState(false);
  const [yearDraft, setYearDraft] = useState(String(selectedYear));
  const dob = profile?.dob || dobInput || activeProfile?.dob;
  const cycleData = personalCycles?.cycles || personalCycles?.personalCycles || personalCycles || {};
  const yearCycle = cycleData.year || cycleData.personalYear || {};
  const monthCycle = cycleData.month || cycleData.personalMonth || {};
  const dayCycle = cycleData.day || cycleData.personalDay || {};
  const yearNumber = textValue(yearCycle.number ?? yearCycle.value ?? yearCycle);
  const monthNumber = textValue(monthCycle.number ?? monthCycle.value ?? monthCycle);
  const dayNumber = textValue(dayCycle.number ?? dayCycle.value ?? dayCycle);

  useEffect(() => {
    if (dob) {
      fetchPersonalCycles(dob, selectedYear);
    }
  }, [dob, fetchPersonalCycles, selectedYear, language]);

  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate(ROUTES.NUMEROLOGY_PROFILE);
    }
  };

  const handleSelectYear = () => {
    const year = Number.parseInt(yearDraft, 10);
    if (!Number.isInteger(year)) {
      return;
    }
    setSelectedYear(year);
    setYearModalVisible(false);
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
              onPress={() => {}}
              accessibilityRole="button"
              accessibilityLabel="Search cycles"
            >
              <IconSearch size={rem(18)} color={colors.primaryText} />
            </TouchableOpacity>
          </View>

          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
          >
            {/* Title */}
            <View style={styles.titleSection}>
              <Text style={styles.mainTitle}>{t('numerology.cyclesTitle')}</Text>
            </View>

            {/* Personal Year Header with Year Selector */}
            <View style={styles.yearHeaderRow}>
              <View style={styles.dividerWing} />
              <Text style={styles.yearSectionLabel}>{t('numerology.yourPersonalYear')}</Text>
              <View style={styles.dividerWing} />
            </View>

            <TouchableOpacity
              style={styles.yearDropdownPill}
              activeOpacity={0.8}
              onPress={() => {
                setYearDraft(String(selectedYear));
                setYearModalVisible(true);
              }}
            >
              <Text style={styles.yearDropdownText}>{selectedYear}</Text>
              <IconChevronDown size={rem(12)} color={colors.secondaryText} />
            </TouchableOpacity>

            {isLoading && !personalCycles ? (
              <ActivityIndicator color={colors.primaryTeal} />
            ) : error && !personalCycles ? (
              <Text style={styles.yearThemeText}>{error}</Text>
            ) : (
              <>
                <View style={styles.medallionWrapper}>
                  <GoldenMedallion number={yearNumber || '—'} size={vw(25)} isMain />
                </View>
                {!!textValue(yearCycle.theme || yearCycle.description) && (
                  <Text style={styles.yearThemeText}>{td(textValue(yearCycle.theme || yearCycle.description))}</Text>
                )}
                <View style={styles.subCyclesContainer}>
                  <View style={styles.subCycleCard}>
                    <Text style={styles.subCycleLabel}>{t('numerology.personalMonth')}</Text>
                    <Text style={styles.subCycleValue}>
                      {monthNumber || '—'}
                      {!!textValue(monthCycle.label) && <Text style={styles.subCycleValueParen}> ({td(textValue(monthCycle.label))})</Text>}
                    </Text>
                    {!!textValue(monthCycle.theme || monthCycle.description) && (
                      <Text style={styles.subCycleDescription}>{td(textValue(monthCycle.theme || monthCycle.description))}</Text>
                    )}
                  </View>
                  <View style={styles.subCycleCard}>
                    <Text style={styles.subCycleLabel}>{t('numerology.personalDay')}</Text>
                    <Text style={styles.subCycleValue}>
                      {dayNumber || '—'}
                      {!!textValue(dayCycle.label) && <Text style={styles.subCycleValueParen}> ({td(textValue(dayCycle.label))})</Text>}
                    </Text>
                    {!!textValue(dayCycle.theme || dayCycle.description) && (
                      <Text style={styles.subCycleDescription}>{td(textValue(dayCycle.theme || dayCycle.description))}</Text>
                    )}
                  </View>
                </View>
                {(cycleData.forecast || cycleData.multiYearForecast) && (
                  <NumerologyDataView data={cycleData.forecast || cycleData.multiYearForecast} />
                )}
              </>
            )}
          </ScrollView>

          {/* Year Selection Modal */}
          <Modal
            transparent
            animationType="fade"
            statusBarTranslucent
            visible={yearModalVisible}
            onRequestClose={() => setYearModalVisible(false)}
          >
            <View style={styles.modalBackdrop}>
              <TouchableOpacity
                style={StyleSheet.absoluteFill}
                activeOpacity={1}
                onPress={() => setYearModalVisible(false)}
              />
              <View style={styles.modalWrap}>
                <VedicPopupFrame>
                  <Text style={styles.modalTitle}>{t('numerology.selectTargetYear')}</Text>
                  <VedicOrnamentalDivider />
                  <TextInput
                    style={[styles.yearDropdownText, styles.yearInputBox]}
                    value={yearDraft}
                    onChangeText={setYearDraft}
                    keyboardType="number-pad"
                    accessibilityLabel={t('numerology.selectTargetYear')}
                  />
                  <View style={styles.modalActions}>
                    <VedicPopupButton
                      label={t('common.cancel')}
                      variant="secondary"
                      onPress={() => setYearModalVisible(false)}
                    />
                    <VedicPopupButton
                      label={t('numerology.loadYear')}
                      variant="primary"
                      onPress={handleSelectYear}
                      disabled={isLoading}
                    />
                  </View>
                </VedicPopupFrame>
              </View>
            </View>
          </Modal>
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
    alignItems: 'center',
  },
  titleSection: {
    alignItems: 'center',
    marginTop: vh(1.2),
    marginBottom: vh(1.5),
  },
  mainTitle: {
    fontFamily: fontFamily.title,
    fontSize: rem(26),
    color: colors.primaryText,
    fontWeight: '700',
    textAlign: 'center',
  },
  yearHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: '90%',
    marginVertical: 6,
    gap: 10,
  },
  dividerWing: {
    flex: 1,
    height: 1,
    backgroundColor: 'rgba(200, 157, 88, 0.45)',
  },
  yearSectionLabel: {
    fontFamily: fontFamily.body,
    fontSize: rem(15.5),
    color: colors.secondaryText,
    fontWeight: '700',
  },
  yearDropdownPill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 6,
    borderWidth: 1,
    borderColor: colors.border,
    borderRadius: 14,
    paddingVertical: 4,
    paddingHorizontal: 12,
    backgroundColor: colors.surface,
    marginVertical: 10,
  },
  yearDropdownText: {
    fontFamily: fontFamily.title,
    fontSize: rem(14),
    color: colors.primaryText,
    fontWeight: '600',
  },
  medallionWrapper: {
    marginVertical: vh(2),
  },
  yearThemeText: {
    fontFamily: fontFamily.body,
    fontSize: rem(15),
    fontWeight: '500',
    color: colors.primaryText,
    textAlign: 'center',
    lineHeight: rem(22),
    paddingHorizontal: 18,
    marginBottom: vh(3),
  },
  subCyclesContainer: {
    flexDirection: 'row',
    width: '100%',
    gap: 12,
  },
  subCycleCard: {
    flex: 1,
    backgroundColor: colors.surface,
    borderWidth: 1.2,
    borderColor: colors.border,
    borderRadius: 14,
    paddingVertical: 16,
    paddingHorizontal: 12,
    alignItems: 'center',
    justifyContent: 'flex-start',
    shadowColor: colors.goldDark,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12,
    shadowRadius: 3,
    elevation: 2,
    minHeight: vh(18),
  },
  subCycleLabel: {
    fontFamily: fontFamily.body,
    fontSize: rem(14),
    fontWeight: '700',
    color: colors.secondaryText,
    marginBottom: 6,
  },
  subCycleValue: {
    fontFamily: fontFamily.title,
    fontSize: rem(23),
    color: colors.primaryText,
    fontWeight: '700',
    marginBottom: 6,
  },
  subCycleValueParen: {
    fontSize: rem(13.5),
    color: colors.secondaryText,
    fontWeight: '600',
  },
  subCycleDescription: {
    fontFamily: fontFamily.body,
    fontSize: rem(13.5),
    fontWeight: '500',
    color: colors.primaryText,
    textAlign: 'center',
    lineHeight: rem(19),
    marginTop: 2,
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: POPUP_COLORS.backdrop,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: vw(7),
  },
  modalWrap: {
    width: '100%',
    maxWidth: rem(360),
  },
  modalTitle: {
    fontFamily: fontFamily.title,
    fontSize: rem(19.5),
    color: POPUP_COLORS.titleText,
    fontWeight: '700',
  },
  yearInputBox: {
    width: '100%',
    borderWidth: 1.2,
    borderColor: POPUP_COLORS.outerBorder,
    borderRadius: rem(10),
    backgroundColor: 'rgba(255, 250, 238, 0.86)',
    paddingHorizontal: vw(3.5),
    paddingVertical: vh(1.1),
    marginBottom: vh(1.6),
    color: POPUP_COLORS.bodyText,
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    gap: vw(2.5),
  },
  yearOptionsList: {
    width: '100%',
    gap: 8,
  },
  yearOptionItem: {
    paddingVertical: 10,
    paddingHorizontal: 14,
    borderRadius: 10,
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: 'rgba(200, 157, 88, 0.3)',
  },
  yearOptionActive: {
    backgroundColor: colors.primaryTeal,
    borderColor: colors.primaryTeal,
  },
  yearOptionText: {
    fontFamily: fontFamily.body,
    fontSize: rem(14),
    color: colors.primaryText,
    fontWeight: '600',
  },
  yearOptionTextActive: {
    color: colors.white,
    fontWeight: '700',
  },
});

export default PersonalCyclesScreen;
