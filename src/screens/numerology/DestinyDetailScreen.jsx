/** Displays the server-provided analysis for the active Destiny Number. */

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
import {
  DestinyNightSkyBanner,
  GoldenMedallion,
} from '../../components/numerology/NumerologyVisuals';
import {
  IconArrowLeft,
  IconBell,
} from '../../components/common/VedicIcons';
import VedicBottomNavBar from '../../components/common/VedicBottomNavBar';

const asText = (value) => {
  if (value === null || value === undefined || value === '') return '';
  if (Array.isArray(value)) return value.map(asText).filter(Boolean).join(', ');
  if (typeof value === 'object') {
    return value.name || value.title || value.label || value.description || '';
  }
  return String(value);
};

const asList = (value) => {
  if (Array.isArray(value)) return value;
  return value === null || value === undefined || value === '' ? [] : [value];
};

export const DestinyDetailScreen = ({ navigation }) => {
  const { t, td, language } = useTranslation();
  const insets = useSafeAreaInsets();
  const profile = useNumerologyStore((state) => state.profile);
  const destinyAnalysis = useNumerologyStore((state) => state.destinyAnalysis);
  const isLoading = useNumerologyStore((state) => state.isLoading);
  const error = useNumerologyStore((state) => state.error);
  const fetchDestinyAnalysis = useNumerologyStore((state) => state.fetchDestinyAnalysis);
  const destinyValue = profile?.destinyNumber;
  const destinyNum = typeof destinyValue === 'object'
    ? destinyValue?.root ?? destinyValue?.number ?? destinyValue?.value
    : destinyValue;
  const [activeTab, setActiveTab] = useState('Meaning');
  const details = destinyAnalysis?.analysis || destinyAnalysis?.details || destinyAnalysis?.attributes || destinyAnalysis || {};
  const meaningItems = [
    { label: t('numerology.coreMeaning'), value: details.coreMeaning || details.meaning || details.description, icon: '✿' },
    { label: t('numerology.planetaryRuler'), value: details.planetaryRuler || details.rulingPlanet || details.ruler, icon: '☾' },
    { label: t('numerology.favourableNumbers'), value: details.favourableNumbers || details.luckyNumbers, icon: '⌗' },
    { label: t('numerology.sacredGemstone'), value: details.gemstone || details.favourableGemstone, icon: '◇' },
  ].filter((item) => asText(item.value));
  const strengths = asList(details.strengths || details.positiveTraits);
  const challenges = asList(details.challenges || details.cautions);
  const summary = td(asText(details.summary || destinyAnalysis?.summary || details.description));

  useEffect(() => {
    if (destinyNum) {
      fetchDestinyAnalysis(destinyNum);
    }
  }, [destinyNum, fetchDestinyAnalysis, language]);

  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate(ROUTES.NUMEROLOGY_PROFILE);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar translucent backgroundColor="transparent" barStyle="light-content" />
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

            <View style={styles.headerTitleBox}>
              <Text style={styles.headerBarTitle}>{t('numerology.destinyTitle')}</Text>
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
            {/* Celestial Card Container with Night Sky Top Banner */}
            <View style={styles.cardContainer}>
              {/* Top Night Sky Illustration with Moon & Lotus */}
              <DestinyNightSkyBanner height={vh(16)} />

              {/* Parchment Body */}
              <View style={styles.cardBody}>
                {/* Title */}
                <Text style={styles.destinyTitle}>
                  {t('numerology.destinyTitle')}{'\n'}
                  <Text style={styles.destinySubTitle}>{t('numerology.lifePath')}</Text>
                </Text>

                {destinyNum !== undefined && (
                  <View style={styles.medallionBox}>
                    <GoldenMedallion number={destinyNum} size={vw(24)} isMain={true} />
                  </View>
                )}
                {isLoading && !destinyAnalysis ? (
                  <ActivityIndicator color={colors.primaryTeal} />
                ) : error && !destinyAnalysis ? (
                  <Text style={styles.summaryText}>{error}</Text>
                ) : (
                  <>
                    {!!summary && <Text style={styles.summaryText}>{summary}</Text>}
                    <View style={styles.segmentedTabBar}>
                      {[
                        { id: 'Meaning', label: t('numerology.meaningTab') },
                        { id: 'Strengths', label: t('numerology.strengthsTab') },
                        { id: 'Challenges', label: t('numerology.challengesTab') },
                      ].map((tab) => (
                        <TouchableOpacity
                          key={tab.id}
                          style={[styles.tabPill, activeTab === tab.id && styles.tabPillActive]}
                          activeOpacity={0.8}
                          onPress={() => setActiveTab(tab.id)}
                        >
                          <Text style={[styles.tabPillText, activeTab === tab.id && styles.tabPillTextActive]}>
                            {tab.label}
                          </Text>
                        </TouchableOpacity>
                      ))}
                    </View>
                    {activeTab === 'Meaning' ? (
                      <View style={styles.attributesList}>
                        {meaningItems.length ? meaningItems.map((item) => (
                          <View key={item.label} style={styles.attributeItem}>
                            <View style={styles.attributeIconBox}>
                              <Text style={styles.attributeEmoji}>{item.icon}</Text>
                            </View>
                            <View style={styles.attributeTextBox}>
                              <Text style={styles.attributeLabel}>{item.label}</Text>
                              <Text style={styles.attributeValue}>{td(asText(item.value))}</Text>
                            </View>
                          </View>
                        )) : <Text style={styles.summaryText}>{t('numerology.noMeaning')}</Text>}
                      </View>
                    ) : (
                      <View style={styles.bulletsList}>
                        {(activeTab === 'Strengths' ? strengths : challenges).length ?
                          (activeTab === 'Strengths' ? strengths : challenges).map((item, index) => (
                            <View key={`${activeTab}-${index}`} style={styles.bulletItem}>
                              <Text style={styles.bulletSymbol}>✦</Text>
                              <Text style={styles.bulletText}>{td(asText(item))}</Text>
                            </View>
                          )) : <NumerologyDataView data={destinyAnalysis} emptyText={t('numerology.noDetails')} />}
                      </View>
                    )}
                  </>
                )}
              </View>
            </View>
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
  headerTitleBox: {
    flex: 1,
    alignItems: 'center',
  },
  headerBarTitle: {
    fontFamily: fontFamily.title,
    fontSize: rem(16),
    color: colors.primaryText,
    fontWeight: '700',
  },
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: vh(4),
    paddingTop: vh(1),
  },
  cardContainer: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 20,
    overflow: 'hidden',
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.2,
    shadowRadius: 6,
    elevation: 4,
  },
  cardBody: {
    paddingHorizontal: 18,
    paddingTop: 16,
    paddingBottom: 24,
    alignItems: 'center',
  },
  destinyTitle: {
    fontFamily: fontFamily.title,
    fontSize: rem(22),
    color: colors.primaryText,
    fontWeight: '700',
    textAlign: 'center',
    lineHeight: rem(28),
  },
  destinySubTitle: {
    fontFamily: fontFamily.body,
    fontSize: rem(16),
    color: colors.secondaryText,
    fontWeight: '600',
  },
  medallionBox: {
    marginVertical: 14,
  },
  summaryText: {
    fontFamily: fontFamily.body,
    fontSize: rem(15),
    fontWeight: '500',
    color: colors.primaryText,
    textAlign: 'center',
    lineHeight: rem(22),
    paddingHorizontal: 8,
    marginBottom: 18,
  },
  segmentedTabBar: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(200, 157, 88, 0.25)',
    borderRadius: 24,
    padding: 3,
    marginBottom: 20,
    width: '100%',
    justifyContent: 'space-between',
  },
  tabPill: {
    flex: 1,
    paddingVertical: 8,
    borderRadius: 20,
    alignItems: 'center',
    justifyContent: 'center',
  },
  tabPillActive: {
    backgroundColor: colors.primaryTeal,
  },
  tabPillText: {
    fontFamily: fontFamily.body,
    fontSize: rem(14),
    color: colors.secondaryText,
    fontWeight: '700',
  },
  tabPillTextActive: {
    color: colors.white,
    fontWeight: '700',
  },
  attributesList: {
    width: '100%',
    gap: 14,
  },
  attributeItem: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: 'rgba(200, 157, 88, 0.35)',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  attributeIconBox: {
    width: rem(30),
    height: rem(30),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  attributeEmoji: {
    fontSize: rem(20),
  },
  attributeTextBox: {
    flex: 1,
  },
  attributeLabel: {
    fontFamily: fontFamily.body,
    fontSize: rem(13),
    fontWeight: '700',
    color: colors.secondaryText,
    marginBottom: 4,
  },
  attributeValue: {
    fontFamily: fontFamily.body,
    fontSize: rem(15),
    color: colors.primaryText,
    fontWeight: '600',
    lineHeight: rem(21),
  },
  bulletsList: {
    width: '100%',
    gap: 12,
  },
  bulletItem: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    backgroundColor: colors.surface,
    borderWidth: 1,
    borderColor: 'rgba(200, 157, 88, 0.35)',
    borderRadius: 12,
    paddingVertical: 12,
    paddingHorizontal: 14,
  },
  bulletSymbol: {
    fontSize: rem(13),
    color: colors.antiqueGold,
    marginRight: 10,
    marginTop: 2,
  },
  bulletText: {
    fontFamily: fontFamily.body,
    fontSize: rem(15),
    fontWeight: '500',
    color: colors.primaryText,
    lineHeight: rem(22),
    flex: 1,
  },
});

export default DestinyDetailScreen;
