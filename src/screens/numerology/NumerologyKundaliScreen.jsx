/** Displays Numerology and Kundali alignment returned by the API. */

import React, { useEffect } from 'react';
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
import { useProfileStore } from '../../store/profileStore';
import { useTranslation } from '../../i18n';
import {
  OrnamentalHeaderDivider,
  OverlappingDiscsVisual,
} from '../../components/numerology/NumerologyVisuals';
import {
  IconArrowLeft,
  IconSearch,
  IconHeart,
} from '../../components/common/VedicIcons';
import VedicBottomNavBar from '../../components/common/VedicBottomNavBar';

const textValue = (value) => {
  if (value === null || value === undefined) return '';
  if (Array.isArray(value)) return value.map(textValue).filter(Boolean).join(', ');
  if (typeof value === 'object') return value.name || value.title || value.label || value.description || '';
  return String(value);
};

export const NumerologyKundaliScreen = ({ navigation }) => {
  const { t, td, language } = useTranslation();
  const insets = useSafeAreaInsets();
  const profile = useNumerologyStore((state) => state.profile);
  const kundaliAlignment = useNumerologyStore((state) => state.kundaliAlignment);
  const isLoading = useNumerologyStore((state) => state.isLoading);
  const error = useNumerologyStore((state) => state.error);
  const fetchKundaliAlignment = useNumerologyStore((state) => state.fetchKundaliAlignment);
  const profileId = useProfileStore((state) => state.activeProfileId);
  const destinyValue = profile?.destinyNumber;
  const destinyNum = typeof destinyValue === 'object'
    ? destinyValue?.root ?? destinyValue?.number ?? destinyValue?.value
    : destinyValue;
  const alignment = kundaliAlignment?.alignment || kundaliAlignment?.analysis || kundaliAlignment || {};
  const alignmentCards = Array.isArray(alignment.alignmentCards) ? alignment.alignmentCards : [];
  const findAlignmentCard = (id, title) => alignmentCards.find((card) =>
    String(card?.id || '').toLowerCase() === id ||
    String(card?.title || '').toLowerCase().includes(title)
  );
  const planetaryCard = findAlignmentCard('planetaryalignment', 'planetary alignment');
  const influenceCard = findAlignmentCard('combinedinfluence', 'combined influence');
  const synthesisCard = findAlignmentCard('bhavasynthesis', 'synthesis');
  const narrative = textValue(alignment.headline || alignment.kundaliSynergy || alignment.summary || alignment.narrative || alignment.description);
  const planetaryAlignment = textValue(alignment.planetaryAlignment || alignment.planetarySynergy || alignment.alignment || planetaryCard?.value);
  const planetaryDetail = textValue(planetaryCard?.relationship || planetaryCard?.description);
  const combinedInfluence = textValue(alignment.combinedInfluence || alignment.influence || alignment.interpretation || influenceCard?.value);
  const combinedDetail = textValue(influenceCard?.description || influenceCard?.relationship);
  const synthesis = textValue(alignment.synthesis || alignment.rashiBhavaSynthesis || alignment.astrologicalSynthesis || synthesisCard?.value);
  const synthesisDetail = textValue(synthesisCard?.description || synthesisCard?.relationship);
  const displayDestinyNumber = alignment.destinyNumber ?? destinyNum;

  useEffect(() => {
    fetchKundaliAlignment(profileId);
  }, [fetchKundaliAlignment, profileId, language]);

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
              onPress={() => {}}
              accessibilityRole="button"
              accessibilityLabel="Search Kundali integration"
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
              <Text style={styles.mainTitle}>{t('numerology.kundaliAlignmentTitle')}</Text>
            </View>

            {isLoading && !kundaliAlignment ? (
              <ActivityIndicator color={colors.primaryTeal} />
            ) : error && !kundaliAlignment ? (
              <Text style={styles.synergyNarrative}>{error}</Text>
            ) : (
              <>
                {displayDestinyNumber !== undefined && (
                  <View style={styles.visualWrapper}>
                    <OverlappingDiscsVisual number={displayDestinyNumber} size={vw(65)} />
                  </View>
                )}
                {!!narrative && <Text style={styles.synergyNarrative}>{td(narrative)}</Text>}
                <View style={styles.cardsContainer}>
                  {!!planetaryAlignment && (
                    <View style={styles.insightCard}>
                      <View style={styles.insightIconBox}><Text style={styles.insightEmoji}>☾</Text></View>
                      <View style={styles.insightTextBox}>
                        <Text style={styles.insightLabel}>{t('numerology.planetaryAlignment')}</Text>
                        <Text style={styles.insightValue}>{td(planetaryAlignment)}</Text>
                        {!!planetaryDetail && <Text style={styles.insightValue}>{td(planetaryDetail)}</Text>}
                      </View>
                    </View>
                  )}
                  {!!combinedInfluence && (
                    <View style={styles.insightCard}>
                      <View style={styles.insightIconBox}><IconHeart size={rem(20)} color={colors.relationship} filled /></View>
                      <View style={styles.insightTextBox}>
                        <Text style={styles.insightLabel}>{t('numerology.combinedInfluence')}</Text>
                        <Text style={styles.insightValue}>{td(combinedInfluence)}</Text>
                        {!!combinedDetail && <Text style={styles.insightValue}>{td(combinedDetail)}</Text>}
                      </View>
                    </View>
                  )}
                  {!!synthesis && (
                    <View style={styles.insightCard}>
                      <View style={styles.insightIconBox}><Text style={styles.insightEmoji}>☸</Text></View>
                      <View style={styles.insightTextBox}>
                        <Text style={styles.insightLabel}>{t('numerology.rashiBhavaSynthesis')}</Text>
                        <Text style={styles.insightValue}>{td(synthesis)}</Text>
                        {!!synthesisDetail && <Text style={styles.insightValue}>{td(synthesisDetail)}</Text>}
                      </View>
                    </View>
                  )}
                  {!narrative && !planetaryAlignment && !combinedInfluence && !synthesis && (
                    <Text style={styles.synergyNarrative}>{t('numerology.noAlignment')}</Text>
                  )}
                </View>
              </>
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
  visualWrapper: {
    marginVertical: vh(1.5),
  },
  synergyNarrative: {
    fontFamily: fontFamily.body,
    fontSize: rem(15),
    fontWeight: '500',
    color: colors.primaryText,
    textAlign: 'center',
    lineHeight: rem(22),
    paddingHorizontal: 12,
    marginBottom: vh(3),
  },
  cardsContainer: {
    width: '100%',
    gap: 12,
  },
  insightCard: {
    flexDirection: 'row',
    alignItems: 'flex-start',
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
  insightIconBox: {
    width: rem(30),
    height: rem(30),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: 12,
    marginTop: 2,
  },
  insightEmoji: {
    fontSize: rem(20),
  },
  insightTextBox: {
    flex: 1,
  },
  insightLabel: {
    fontFamily: fontFamily.body,
    fontSize: rem(14.5),
    color: colors.secondaryText,
    marginBottom: 4,
    fontWeight: '700',
  },
  insightValue: {
    fontFamily: fontFamily.body,
    fontSize: rem(15),
    color: colors.primaryText,
    lineHeight: rem(21),
    fontWeight: '500',
  },
});

export default NumerologyKundaliScreen;
