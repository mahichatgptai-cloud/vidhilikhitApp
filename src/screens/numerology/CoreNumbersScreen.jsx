/**
 * CoreNumbersScreen Component (Screen 6 of 10)
 * Detailed view of all 6 foundational numerology numbers matching the attached UI design:
 * - Header: Back arrow, Ornamental divider, Search icon
 * - Title: "Your Core Numbers"
 * - Subtitle: "A detailed view of all your key numerology numbers and their influence."
 * - List of cards:
 *   1. Birth Number: 29 -> 2
 *   2. Destiny Number (Life Path): 38 -> 2
 *   3. Name Number: 33 -> 6
 *   4. Personal Year: 6
 *   5. Personal Month: 9
 *   6. Personal Day: 3
 * - Interactive detail modal on item click
 */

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
  Modal,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { images } from '../../assets/images';
import {
  POPUP_COLORS,
  VedicOrnamentalDivider,
  VedicPopupButton,
  VedicPopupFrame,
} from '../../components/common/VedicPopupFrame';
import { fontFamily } from '../../theme/typography';
import colors from '../../theme/colors';
import { vw, vh, rem } from '../../theme/responsive';
import { ROUTES } from '../../navigation/navigationTypes';
import { useNumerologyStore } from '../../store/numerologyStore';
import { useProfileStore } from '../../store/profileStore';
import { useTranslation } from '../../i18n';
import { OrnamentalHeaderDivider } from '../../components/numerology/NumerologyVisuals';
import {
  IconArrowLeft,
  IconSearch,
  IconChevronRight,
} from '../../components/common/VedicIcons';
import VedicBottomNavBar from '../../components/common/VedicBottomNavBar';

const textValue = (value) => {
  if (value === null || value === undefined) return '';
  if (Array.isArray(value)) return value.map(textValue).filter(Boolean).join(', ');
  if (typeof value === 'object') {
    return value.name || value.title || value.label || value.description || '';
  }
  return String(value);
};

const getNumberParts = (value) => {
  if (value === null || value === undefined) return { compound: '', root: '' };
  if (typeof value !== 'object') return { compound: value, root: value };
  const root = value.root ?? value.rootNumber ?? value.reducedNumber ?? value.number ?? value.value ?? '';
  const compound = value.compound ?? value.compoundNumber ?? value.total ?? root;
  return { compound, root };
};

export const CoreNumbersScreen = ({ navigation }) => {
  const { t, td, language } = useTranslation();
  const insets = useSafeAreaInsets();
  const coreNumbers = useNumerologyStore((state) => state.coreNumbers);
  const isLoading = useNumerologyStore((state) => state.isLoading);
  const error = useNumerologyStore((state) => state.error);
  const fetchCoreNumbers = useNumerologyStore((state) => state.fetchCoreNumbers);
  const profile = useNumerologyStore((state) => state.profile);
  const profileId = useProfileStore((state) => state.activeProfileId);
  const [selectedItem, setSelectedItem] = useState(null);

  useEffect(() => {
    fetchCoreNumbers(profileId);
  }, [fetchCoreNumbers, profileId, language]);

  const payload = coreNumbers?.coreNumbers || coreNumbers?.numbers || coreNumbers || {};
  const profileCycles = profile?.cycles || profile?.personalCycles || {};
  const items = [
    { id: 'birth', title: t('numerology.birthNumber'), key: 'birthNumber', aliases: ['mulank', 'birth'], icon: '☼' },
    { id: 'destiny', title: t('numerology.destinyNumberFull'), key: 'destinyNumber', aliases: ['bhagyank', 'destiny'], icon: '☸', route: ROUTES.NUMEROLOGY_DESTINY_DETAIL },
    { id: 'name', title: t('numerology.nameNumber'), key: 'nameNumber', aliases: ['namank'], icon: '▤', route: ROUTES.NUMEROLOGY_CALCULATION_BREAKDOWN },
    { id: 'year', title: t('numerology.personalYear'), key: 'personalYear', aliases: ['year'], icon: '▣', route: ROUTES.NUMEROLOGY_PERSONAL_CYCLES },
    { id: 'month', title: t('numerology.personalMonth'), key: 'personalMonth', aliases: ['month'], icon: '☾', route: ROUTES.NUMEROLOGY_PERSONAL_CYCLES },
    { id: 'day', title: t('numerology.personalDay'), key: 'personalDay', aliases: ['day'], icon: '✦', route: ROUTES.NUMEROLOGY_PERSONAL_CYCLES },
  ].map((item) => {
    const fromApi = payload[item.key] ?? item.aliases.map((key) => payload[key]).find((value) => value !== undefined);
    const fromProfile = profile?.[item.key] ?? item.aliases.map((key) => profile?.[key]).find((value) => value !== undefined);
    const cycleValue = item.id === 'year' ? profileCycles.year ?? profileCycles.personalYear
      : item.id === 'month' ? profileCycles.month ?? profileCycles.personalMonth
        : item.id === 'day' ? profileCycles.day ?? profileCycles.personalDay : undefined;
    const source = fromApi ?? fromProfile ?? cycleValue;
    const { compound, root } = getNumberParts(source);
    const displayValue = source === null || source === undefined ? '—'
      : ['year', 'month', 'day'].includes(item.id) ? textValue(root)
        : compound === root ? textValue(root) : `${textValue(compound)} → ${textValue(root)}`;
    return { ...item, source, displayValue, summary: td(textValue(source?.description || source?.meaning || source?.theme)) };
  });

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
              accessibilityLabel="Search numbers"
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
              <Text style={styles.mainTitle}>{t('numerology.coreTitle')}</Text>
              <Text style={styles.subtitle}>
                {t('numerology.coreSubtitle')}
              </Text>
            </View>

            {isLoading && !coreNumbers && <ActivityIndicator color={colors.primaryTeal} />}
            {!isLoading && error && !coreNumbers && <Text style={styles.subtitle}>{error}</Text>}
            <View style={styles.cardList}>
              {items.map((item) => (
                <TouchableOpacity
                  key={item.id}
                  style={styles.coreCard}
                  activeOpacity={0.82}
                  onPress={() => item.route ? navigation.navigate(item.route) : setSelectedItem(item)}
                >
                  <View style={styles.coreCardLeft}>
                    <View style={styles.coreIconBox}><Text style={styles.coreEmoji}>{item.icon}</Text></View>
                    <Text style={styles.coreTitle}>{item.title}</Text>
                  </View>
                  <View style={styles.coreCardRight}>
                    <Text style={styles.coreValue}>{item.displayValue}</Text>
                    <IconChevronRight size={rem(16)} color={colors.antiqueGold} />
                  </View>
                </TouchableOpacity>
              ))}
            </View>
          </ScrollView>
          {selectedItem && (
            <Modal transparent animationType="fade" statusBarTranslucent visible onRequestClose={() => setSelectedItem(null)}>
              <View style={styles.modalBackdrop}>
                <TouchableOpacity
                  style={StyleSheet.absoluteFill}
                  activeOpacity={1}
                  onPress={() => setSelectedItem(null)}
                />
                <View style={styles.modalWrap}>
                  <VedicPopupFrame>
                    <View style={styles.modalHeader}>
                      <Text style={styles.modalTitle}>{selectedItem.title}</Text>
                      <Text style={styles.modalValue}>{selectedItem.displayValue}</Text>
                    </View>
                    <VedicOrnamentalDivider />
                    <Text style={styles.modalDescription}>{selectedItem.summary || t('numerology.noDetails')}</Text>
                    <View style={styles.modalActions}>
                      <VedicPopupButton
                        label={t('common.close')}
                        variant="primary"
                        onPress={() => setSelectedItem(null)}
                      />
                    </View>
                  </VedicPopupFrame>
                </View>
              </View>
            </Modal>
          )}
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
    paddingHorizontal: 12,
  },
  cardList: {
    gap: 12,
  },
  coreCard: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.surface,
    borderWidth: 1.2,
    borderColor: colors.border,
    borderRadius: 14,
    paddingVertical: 14,
    paddingHorizontal: 16,
    shadowColor: colors.goldDark,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.12,
    shadowRadius: 3,
    elevation: 2,
  },
  coreCardLeft: {
    flexDirection: 'row',
    alignItems: 'center',
    flex: 1,
  },
  coreIconBox: {
    width: rem(32),
    height: rem(32),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
  },
  coreEmoji: {
    fontSize: rem(18),
  },
  coreTitle: {
    fontFamily: fontFamily.body,
    fontSize: rem(16),
    color: colors.primaryText,
    fontWeight: '700',
    lineHeight: rem(22),
  },
  coreCardRight: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  coreValue: {
    fontFamily: fontFamily.title,
    fontSize: rem(16.5),
    color: colors.primaryText,
    fontWeight: '700',
  },
  modalBackdrop: {
    flex: 1,
    backgroundColor: POPUP_COLORS.backdrop,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: vw(6),
  },
  modalWrap: {
    width: '100%',
    maxWidth: rem(370),
  },
  modalHeader: {
    alignItems: 'center',
  },
  modalTitle: {
    fontFamily: fontFamily.title,
    fontSize: rem(20),
    color: POPUP_COLORS.titleText,
    fontWeight: '700',
    textAlign: 'center',
  },
  modalValue: {
    fontFamily: fontFamily.title,
    fontSize: rem(24),
    color: POPUP_COLORS.mahoganyFill,
    fontWeight: '700',
    marginTop: 4,
  },
  modalDescription: {
    fontFamily: fontFamily.body,
    fontSize: rem(15.5),
    fontWeight: '500',
    color: POPUP_COLORS.bodyText,
    lineHeight: rem(23),
    marginBottom: vh(1.6),
  },
  modalActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
  },
});

export default CoreNumbersScreen;
