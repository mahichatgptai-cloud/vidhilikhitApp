/** Displays calculation details returned by the Numerology API. */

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
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { images } from '../../assets/images';
import { fontFamily } from '../../theme/typography';
import colors from '../../theme/colors';
import { vw, vh, rem } from '../../theme/responsive';
import { ROUTES } from '../../navigation/navigationTypes';
import { useNumerologyStore } from '../../store/numerologyStore';
import { NumerologyDataView } from '../../components/numerology/NumerologyDataView';
import { useTranslation } from '../../i18n';
import { OrnamentalHeaderDivider } from '../../components/numerology/NumerologyVisuals';
import {
  IconArrowLeft,
  IconSearch,
  IconInfo,
} from '../../components/common/VedicIcons';
import VedicBottomNavBar from '../../components/common/VedicBottomNavBar';

const textValue = (value) => {
  if (value === null || value === undefined) return '';
  if (Array.isArray(value)) return value.map(textValue).filter(Boolean).join(', ');
  if (typeof value === 'object') {
    return value.formula || value.display || value.name || value.label || value.value || '';
  }
  return String(value);
};

export const CalculationBreakdownScreen = ({ navigation }) => {
  const { t, td, language } = useTranslation();
  const insets = useSafeAreaInsets();
  const profile = useNumerologyStore((state) => state.profile);
  const fullName = profile?.fullName || profile?.name || '';
  const dob = profile?.dob || '';
  const calculationBreakdown = useNumerologyStore((state) => state.calculationBreakdown);
  const isLoading = useNumerologyStore((state) => state.isLoading);
  const error = useNumerologyStore((state) => state.error);
  const fetchCalculationBreakdown = useNumerologyStore(
    (state) => state.fetchCalculationBreakdown
  );
  const [activeTab, setActiveTab] = useState('Name Number');

  useEffect(() => {
    if (fullName && dob) {
      fetchCalculationBreakdown({ fullName, dob, system: 'chaldean' });
    }
  }, [dob, fetchCalculationBreakdown, fullName, language]);

  const data = calculationBreakdown?.breakdown || calculationBreakdown || {};
  const nameData = data.nameNumber || data.nameBreakdown || data.name || profile?.nameNumber || {};
  const destinyData = data.destinyNumber || data.destinyBreakdown || data.destiny || profile?.destinyNumber || {};
  const words = nameData.words || nameData.wordBreakdown || [];
  const flatLetters = nameData.letters || nameData.letterBreakdown || nameData.letterValues || nameData.letterDetails || nameData.characterBreakdown || [];
  const steps = destinyData.steps || destinyData.components || destinyData.breakdown || [];
  const nameCompound = nameData.compoundNumber ?? nameData.compound ?? nameData.total ?? '';
  const nameRoot = nameData.rootNumber ?? nameData.root ?? nameData.reducedNumber ?? '';
  const destinyCompound = destinyData.compoundNumber ?? destinyData.compound ?? destinyData.total ?? '';
  const destinyRoot = destinyData.rootNumber ?? destinyData.root ?? destinyData.reducedNumber ?? '';

  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate(ROUTES.NUMEROLOGY_PROFILE);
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
              onPress={() => {}}
              accessibilityRole="button"
              accessibilityLabel="Search calculation"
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
              <Text style={styles.mainTitle}>{t('numerology.breakdownTitle')}</Text>
            </View>

            <View style={styles.tabContainer}>
              {[
                { id: 'Name Number', label: t('numerology.nameNumberTab') },
                { id: 'Destiny Number', label: t('numerology.destinyNumberTab') },
              ].map((tab) => (
                <TouchableOpacity
                  key={tab.id}
                  style={[styles.tabButton, activeTab === tab.id && styles.tabButtonActive]}
                  activeOpacity={0.8}
                  onPress={() => setActiveTab(tab.id)}
                >
                  <Text style={[styles.tabButtonText, activeTab === tab.id && styles.tabButtonTextActive]}>
                    {tab.label}
                  </Text>
                </TouchableOpacity>
              ))}
            </View>
            {isLoading && !calculationBreakdown ? (
              <ActivityIndicator color={colors.primaryTeal} />
            ) : error && !calculationBreakdown ? (
              <Text style={styles.mainTitle}>{error}</Text>
            ) : (
              <View style={styles.breakdownCard}>
                {activeTab === 'Name Number' ? (
                  <>
                    <Text style={styles.cardHeaderName}>{fullName}</Text>
                    <View style={styles.lettersTableContainer}>
                      {(Array.isArray(words) && words.length ? words : flatLetters.length ? [{ word: fullName, letters: flatLetters }] : []).map((word, wordIndex) => {
                        const wordLetters = Array.isArray(word.letters) ? word.letters
                          : Array.isArray(word.characters) ? word.characters : [];
                        return (
                          <View key={`word-${wordIndex}`} style={styles.wordBlock}>
                            <View style={styles.letterRow}>
                              {wordLetters.map((letter, index) => (
                                <View key={`letter-${wordIndex}-${index}`} style={styles.letterCell}>
                                  <Text style={styles.letterChar}>{textValue(letter.char || letter.letter || letter.character)}</Text>
                                </View>
                              ))}
                            </View>
                            <View style={styles.valueRow}>
                              {wordLetters.map((letter, index) => (
                                <View key={`value-${wordIndex}-${index}`} style={styles.valueCell}>
                                  <Text style={styles.valueNumber}>{textValue(letter.value ?? letter.number ?? letter.numericValue)}</Text>
                                </View>
                              ))}
                            </View>
                          </View>
                        );
                      })}
                      {!words.length && !flatLetters.length && (
                        <NumerologyDataView data={nameData} emptyText={t('numerology.noLetters')} />
                      )}
                    </View>
                    <View style={styles.summaryTable}>
                      <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>{t('numerology.totalCompound')}</Text>
                        <Text style={styles.summaryValueBold}>{textValue(nameCompound) || '—'}</Text>
                      </View>
                      <View style={styles.dividerLine} />
                      <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>{t('numerology.rootNumber')}</Text>
                        <Text style={styles.summaryValueFormula}>{textValue(nameData.rootFormula || nameData.reductionFormula) || textValue(nameRoot) || '—'}</Text>
                      </View>
                    </View>
                    <View style={styles.infoBox}>
                      <View style={styles.infoIconBox}><IconInfo size={rem(16)} color={colors.antiqueGold} /></View>
                      <Text style={styles.infoBoxText}>{td(textValue(nameData.systemDescription || data.systemDescription)) || t('numerology.chaldeanDesc')}</Text>
                    </View>
                  </>
                ) : (
                  <>
                    <Text style={styles.cardHeaderName}>{dob ? `${t('numerology.dobLabel')}: ${dob}` : t('numerology.dobLabel')}</Text>
                    <View style={styles.destinyStepsList}>
                      {Array.isArray(steps) && steps.map((step, index) => (
                        <View key={`step-${index}`} style={styles.destinyStepItem}>
                          <Text style={styles.stepTitle}>{td(textValue(step.label || step.title || step.component))}</Text>
                          <Text style={styles.stepFormula}>{td(textValue(step.formula || step.calculation || step.value))}</Text>
                        </View>
                      ))}
                      {!Array.isArray(steps) || steps.length === 0 ? (
                        <NumerologyDataView data={destinyData} emptyText={t('numerology.noSteps')} />
                      ) : null}
                    </View>
                    <View style={styles.summaryTable}>
                      <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>{t('numerology.totalCompound')}</Text>
                        <Text style={styles.summaryValueBold}>{textValue(destinyCompound) || '—'}</Text>
                      </View>
                      <View style={styles.dividerLine} />
                      <View style={styles.summaryRow}>
                        <Text style={styles.summaryLabel}>{t('numerology.rootNumber')}</Text>
                        <Text style={styles.summaryValueFormula}>{textValue(destinyData.rootFormula || destinyData.reductionFormula) || textValue(destinyRoot) || '—'}</Text>
                      </View>
                    </View>
                    <View style={styles.infoBox}>
                      <View style={styles.infoIconBox}><IconInfo size={rem(16)} color={colors.antiqueGold} /></View>
                      <Text style={styles.infoBoxText}>{td(textValue(destinyData.description || destinyData.explanation)) || t('numerology.destinyDesc')}</Text>
                    </View>
                  </>
                )}
              </View>
            )}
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
    marginBottom: vh(1.8),
  },
  mainTitle: {
    fontFamily: fontFamily.title,
    fontSize: rem(25),
    color: colors.primaryText,
    fontWeight: '700',
    textAlign: 'center',
  },
  tabContainer: {
    flexDirection: 'row',
    backgroundColor: 'rgba(200, 157, 88, 0.25)',
    borderRadius: 24,
    padding: 3,
    marginBottom: vh(2.2),
    width: '100%',
  },
  tabButton: {
    flex: 1,
    paddingVertical: 9,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabButtonActive: {
    backgroundColor: colors.primaryTeal,
  },
  tabButtonText: {
    fontFamily: fontFamily.body,
    fontSize: rem(14.5),
    color: colors.secondaryText,
    fontWeight: '700',
  },
  tabButtonTextActive: {
    color: colors.white,
    fontWeight: '700',
  },
  breakdownCard: {
    backgroundColor: colors.surface,
    borderWidth: 1.2,
    borderColor: colors.border,
    borderRadius: 16,
    padding: 18,
    shadowColor: colors.goldDark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 3,
  },
  cardHeaderName: {
    fontFamily: fontFamily.title,
    fontSize: rem(20),
    color: colors.primaryText,
    fontWeight: '700',
    textAlign: 'center',
    marginBottom: 16,
  },
  lettersTableContainer: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'center',
    gap: 16,
    borderWidth: 1,
    borderColor: 'rgba(200, 157, 88, 0.45)',
    borderRadius: 10,
    paddingVertical: 14,
    paddingHorizontal: 12,
    backgroundColor: colors.surface,
    marginBottom: 18,
  },
  wordBlock: {
    alignItems: 'center',
  },
  letterRow: {
    flexDirection: 'row',
    gap: 10,
    marginBottom: 6,
  },
  letterCell: {
    width: rem(20),
    alignItems: 'center',
  },
  letterChar: {
    fontFamily: fontFamily.title,
    fontSize: rem(15),
    color: colors.primaryText,
    fontWeight: '700',
  },
  valueRow: {
    flexDirection: 'row',
    gap: 10,
  },
  valueCell: {
    width: rem(20),
    alignItems: 'center',
  },
  valueNumber: {
    fontFamily: fontFamily.body,
    fontSize: rem(13.5),
    color: colors.secondaryText,
    fontWeight: '600',
  },
  summaryTable: {
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: 'rgba(200, 157, 88, 0.4)',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
    marginBottom: 16,
  },
  summaryRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingVertical: 6,
  },
  summaryLabel: {
    fontFamily: fontFamily.body,
    fontSize: rem(14.5),
    fontWeight: '600',
    color: colors.primaryText,
  },
  summaryValueBold: {
    fontFamily: fontFamily.title,
    fontSize: rem(17),
    color: colors.primaryText,
    fontWeight: '700',
  },
  summaryValueFormula: {
    fontFamily: fontFamily.title,
    fontSize: rem(15),
    color: colors.secondaryText,
  },
  summaryValueRoot: {
    fontSize: rem(17),
    color: colors.antiqueGold,
    fontWeight: '700',
  },
  dividerLine: {
    height: 1,
    backgroundColor: 'rgba(200, 157, 88, 0.35)',
    marginVertical: 4,
  },
  infoBox: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: 'rgba(200, 157, 88, 0.35)',
    borderRadius: 10,
    padding: 12,
  },
  infoIconBox: {
    marginRight: 8,
    marginTop: 2,
  },
  infoBoxText: {
    fontFamily: fontFamily.body,
    fontSize: rem(13.5),
    fontWeight: '500',
    color: colors.secondaryText,
    lineHeight: rem(20),
    flex: 1,
  },
  destinyStepsList: {
    gap: 10,
    marginBottom: 16,
  },
  destinyStepItem: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: 'rgba(200, 157, 88, 0.35)',
    borderRadius: 10,
    paddingVertical: 10,
    paddingHorizontal: 12,
  },
  stepTitle: {
    fontFamily: fontFamily.body,
    fontSize: rem(14.5),
    fontWeight: '600',
    color: colors.primaryText,
  },
  stepFormula: {
    fontFamily: fontFamily.title,
    fontSize: rem(14),
    color: colors.antiqueGold,
    fontWeight: '700',
  },
});

export default CalculationBreakdownScreen;
