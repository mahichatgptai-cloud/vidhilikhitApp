/**
 * VedicKundaliChartOverlay Component
 * Renders the authentic North Indian Kundali birth chart with all 12 houses dynamically filled:
 * - Zodiac Rashi number per house (1=Mesha ... 12=Meena)
 * - Planetary placements (Su, Mo, Ma, Me, Ju, Ve, Sa, Ra, Ke, Asc)
 * - Auto-infers from grahas if houses array is empty
 * - Sits seamlessly over the classical antique Kundali parchment frame
 */

import React from 'react';
import { View, Text, StyleSheet, ImageBackground } from 'react-native';
import { images } from '../../assets/images';
import { rem } from '../../theme/responsive';
import colors from '../../theme/colors';
import { fontFamilies } from '../../theme/typography';
import { useTranslation } from '../../i18n';
import {
  buildKundaliHouseMap,
  getLocalizedPlanetAbbr,
  resolveCanonicalPlanetAbbr,
} from '../../utils/kundaliChartHelper';

// Precise geometric coordinates for the 12 houses in North Indian Kundali
// Expressed in percentage coordinates [top, left]
const HOUSE_POSITIONS = {
  1: { top: '23%', left: '50%' }, // Tanu Bhava (Top Center Diamond)
  2: { top: '18%', left: '28%' }, // Dhana Bhava (Top-Left Triangle)
  3: { top: '28%', left: '17%' }, // Sahaja Bhava (Left-Top Triangle)
  4: { top: '50%', left: '24%' }, // Sukha Bhava (Left Center Diamond)
  5: { top: '72%', left: '17%' }, // Putra Bhava (Left-Bottom Triangle)
  6: { top: '82%', left: '28%' }, // Ari Bhava (Bottom-Left Triangle)
  7: { top: '77%', left: '50%' }, // Yuvati Bhava (Bottom Center Diamond)
  8: { top: '82%', left: '72%' }, // Randhra Bhava (Bottom-Right Triangle)
  9: { top: '72%', left: '83%' }, // Dharma Bhava (Right-Bottom Triangle)
  10: { top: '50%', left: '76%' }, // Karma Bhava (Right Center Diamond)
  11: { top: '28%', left: '83%' }, // Labha Bhava (Right-Top Triangle)
  12: { top: '18%', left: '72%' }, // Vyaya Bhava (Top-Right Triangle)
};

export const VedicKundaliChartOverlay = ({
  houses = [],
  ascendantSign = null,
  grahas = [],
  size = 260,
}) => {
  const { t, td, language } = useTranslation();
  const scaleRatio = size / 260;
  const cellW = Math.round(size * 0.22);
  const cellH = Math.round(size * 0.18);
  // Construct deduplicated dynamic house map across houses and grahas
  const houseMap = React.useMemo(
    () => buildKundaliHouseMap({ houses, ascendantSign, grahas }),
    [houses, ascendantSign, grahas]
  );

  return (
    <View style={[styles.container, { width: size, height: size }]}>
      <ImageBackground
        source={images.kundaliChart}
        style={styles.backgroundImage}
        resizeMode="contain"
       imageStyle={{ opacity: 0.45 }}>
        {/* Render content for all 12 houses */}
        {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12].map((houseNum) => {
          const houseData = houseMap[houseNum];
          const pos = HOUSE_POSITIONS[houseNum];
          if (!pos) return null;

          const signNum = houseData?.signNumber;
          const planets = houseData?.planets || [];
          const isHouse1 = houseNum === 1;

          return (
            <View
              key={houseNum}
              style={[
                styles.houseCell,
                {
                  top: pos.top,
                  left: pos.left,
                  width: cellW,
                  height: cellH,
                  marginLeft: -cellW / 2,
                  marginTop: -cellH / 2,
                },
              ]}
              pointerEvents="none"
            >
              {/* Rashi Sign Number */}
              {signNum !== undefined && signNum !== null && (
                <Text
                  style={[
                    styles.signNumberText,
                    { fontSize: Math.max(10, Math.round(rem(12) * scaleRatio)) },
                  ]}
                >
                  {signNum}
                </Text>
              )}

              {/* Ascendant Badge in House 1 */}
              {isHouse1 && (
                <View style={styles.ascBadge}>
                  <Text
                    style={[
                      styles.ascBadgeText,
                      { fontSize: Math.max(8, Math.round(rem(8.5) * Math.min(scaleRatio, 1.15))) },
                    ]}
                  >
                    {t('kundali.ascAbbr')}
                  </Text>
                </View>
              )}

              {/* Planets present in this house */}
              {planets.length > 0 && (
                <View style={[styles.planetsRow, { maxWidth: cellW }]}>
                  {planets.map((planetName) => {
                    const canonAbbr = resolveCanonicalPlanetAbbr(planetName);
                    const dynamicAbbr = td(canonAbbr, 'planetsAbbr');
                    const abbr =
                      dynamicAbbr && dynamicAbbr !== canonAbbr
                        ? dynamicAbbr
                        : getLocalizedPlanetAbbr(canonAbbr, language);
                    return (
                      <View key={canonAbbr} style={styles.planetPill}>
                        <Text
                          style={[
                            styles.planetPillText,
                            { fontSize: Math.max(8, Math.round(rem(8.5) * Math.min(scaleRatio, 1.15))) },
                          ]}
                        >
                          {abbr}
                        </Text>
                      </View>
                    );
                  })}
                </View>
              )}
            </View>
          );
        })}
      </ImageBackground>
    </View>
  );
};
const styles = StyleSheet.create({
  container: {
    alignSelf: 'center',
    alignItems: 'center',
    justifyContent: 'center',
  },
  backgroundImage: {
    width: '100%',
    height: '100%',
  },
  houseCell: {
    position: 'absolute',
    width: 54,
    height: 44,
    marginLeft: -27,
    marginTop: -22,
    alignItems: 'center',
    justifyContent: 'center',
  },
  signNumberText: {
    fontFamily: fontFamilies.lora.bold,
    fontSize: rem(12),
    fontWeight: '800',
    color: '#8A2500',
    lineHeight: rem(14),
    textShadowColor: 'rgba(255, 255, 255, 0.95)',
    textShadowOffset: { width: 0, height: 1 },
    textShadowRadius: 2.5,
  },
  ascBadge: {
    backgroundColor: '#7A1F05',
    paddingHorizontal: 4,
    paddingVertical: 1,
    borderRadius: 3,
    marginTop: 1,
    borderWidth: 0.5,
    borderColor: '#D4A853',
    elevation: 2,
  },
  ascBadgeText: {
    fontSize: rem(8.5),
    fontWeight: '800',
    color: '#FFF7ED',
    letterSpacing: 0.3,
  },
  planetsRow: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: 1,
    maxWidth: 52,
  },
  planetPill: {
    backgroundColor: '#0E2E2A',
    paddingHorizontal: 3.5,
    paddingVertical: 1,
    borderRadius: 3,
    marginHorizontal: 1,
    marginVertical: 0.5,
    borderWidth: 0.6,
    borderColor: '#D4A853',
    elevation: 2,
  },
  planetPillText: {
    fontSize: rem(8.5),
    fontWeight: '700',
    color: '#FBF8F1',
    letterSpacing: 0.2,
  },
});

export default VedicKundaliChartOverlay;
