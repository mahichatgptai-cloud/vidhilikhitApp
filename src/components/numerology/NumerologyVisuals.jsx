/**
 * NumerologyVisuals - High-Fidelity Vedic & Chaldean Numerology Visual Components
 * Tailored to match the attached UI designs:
 * - OrnamentalHeaderDivider
 * - NumerologyMandalaWheel
 * - DestinyNightSkyBanner
 * - GoldenMedallion
 * - OverlappingDiscsVisual
 * - CompatibilityScoreCard
 * - IconNumerology
 */

import React from 'react';
import { View, Text, StyleSheet } from 'react-native';
import { fontFamily } from '../../theme/typography';
import colors from '../../theme/colors';
import { useTranslation } from '../../i18n';
import { rem } from '../../theme/responsive';

/**
 * Ornamental Vedic header divider (centered star/diamond with floral flourishes)
 */
export const OrnamentalHeaderDivider = ({ size = 20, color = colors.antiqueGold }) => {
  return (
    <View style={styles.ornamentContainer}>
      <View style={[styles.ornamentLine, { backgroundColor: color }]} />
      <View style={styles.ornamentDiamond}>
        <View style={[styles.diamondShape, { borderColor: color }]}>
          <View style={[styles.diamondDot, { backgroundColor: color }]} />
        </View>
        {/* Subtle cross rays */}
        <View style={[styles.crossRayV, { backgroundColor: color }]} />
        <View style={[styles.crossRayH, { backgroundColor: color }]} />
      </View>
      <View style={[styles.ornamentLine, { backgroundColor: color }]} />
    </View>
  );
};

/**
 * Screen 2: Sacred Numerology Mandala Wheel
 * Central deep blue disc with golden numeral 7, surrounded by golden rays,
 * concentric rings, and outer numerals 1 to 9 arranged along the perimeter.
 */
export const NumerologyMandalaWheel = ({ size = 210, activeNumber = 7 }) => {
  const radius = size * 0.42;
  const numbers = [1, 2, 3, 4, 5, 6, 7, 8, 9];
  const centerDiscSize = size * 0.44;

  return (
    <View style={[styles.wheelContainer, { width: size, height: size }]}>
      {/* Outer subtle concentric guide rings */}
      <View
        style={[
          styles.outerGuideRing,
          {
            width: size * 0.94,
            height: size * 0.94,
            borderRadius: (size * 0.94) / 2,
            borderColor: 'rgba(200, 138, 36, 0.35)',
          },
        ]}
      />
      <View
        style={[
          styles.outerGuideRing,
          {
            width: size * 0.72,
            height: size * 0.72,
            borderRadius: (size * 0.72) / 2,
            borderColor: 'rgba(200, 138, 36, 0.45)',
          },
        ]}
      />

      {/* Sunburst Rays behind center disc */}
      {[0, 22.5, 45, 67.5, 90, 112.5, 135, 157.5].map((deg) => (
        <View
          key={deg}
          style={[
            styles.sunRay,
            {
              width: size * 0.62,
              height: 1.2,
              backgroundColor: 'rgba(224, 168, 62, 0.6)',
              transform: [{ rotate: `${deg}deg` }],
            },
          ]}
        />
      ))}

      {/* Perimeter Numbers 1 through 9 */}
      {numbers.map((num, idx) => {
        // Angle in radians: start near top right and distribute evenly
        const angle = (idx * (360 / numbers.length) - 75) * (Math.PI / 180);
        const x = Math.round(Math.cos(angle) * radius);
        const y = Math.round(Math.sin(angle) * radius);

        return (
          <View
            key={num}
            style={[
              styles.perimeterNumBox,
              {
                transform: [{ translateX: x }, { translateY: y }],
              },
            ]}
          >
            <Text style={styles.perimeterNumText}>{num}</Text>
          </View>
        );
      })}

      {/* Ornate Golden Petal Ring framing Center Disc */}
      <View
        style={[
          styles.petalRing,
          {
            width: centerDiscSize + 16,
            height: centerDiscSize + 16,
            borderRadius: (centerDiscSize + 16) / 2,
            borderColor: colors.antiqueGold,
          },
        ]}
      >
        {[0, 30, 60, 90, 120, 150].map((deg) => (
          <View
            key={deg}
            style={[
              styles.petalNode,
              {
                width: centerDiscSize + 14,
                height: centerDiscSize + 14,
                borderRadius: (centerDiscSize + 14) / 2,
                borderColor: 'rgba(224, 168, 62, 0.4)',
                transform: [{ rotate: `${deg}deg` }],
              },
            ]}
          />
        ))}
      </View>

      {/* Central Deep Indigo/Navy Blue Disc */}
      <View
        style={[
          styles.centerIndigoDisc,
          {
            width: centerDiscSize,
            height: centerDiscSize,
            borderRadius: centerDiscSize / 2,
            borderColor: colors.goldLight,
          },
        ]}
      >
        {/* Subtle inner golden halo */}
        <View
          style={[
            styles.innerHalo,
            {
              width: centerDiscSize * 0.86,
              height: centerDiscSize * 0.86,
              borderRadius: (centerDiscSize * 0.86) / 2,
            },
          ]}
        >
          <Text style={styles.mandalaCenterNumber}>{activeNumber}</Text>
        </View>
      </View>
    </View>
  );
};

/**
 * Screen 5: Destiny Detail Night Sky Header
 * Cosmic indigo starry banner with crescent moon, golden lotus flower, and twinkling stars.
 */
export const DestinyNightSkyBanner = ({ height = 140 }) => {
  return (
    <View style={[styles.nightSkyContainer, { height }]}>
      {/* Scattered Star Glyphs */}
      <Text style={[styles.starGlyph, { top: 18, left: 32, fontSize: 13 }]}>✦</Text>
      <Text style={[styles.starGlyph, { top: 38, left: 95, fontSize: 9 }]}>✧</Text>
      <Text style={[styles.starGlyph, { top: 22, left: 160, fontSize: 11 }]}>✦</Text>
      <Text style={[styles.starGlyph, { top: 52, left: 210, fontSize: 8 }]}>✧</Text>
      <Text style={[styles.starGlyph, { top: 16, right: 90, fontSize: 12 }]}>✦</Text>
      <Text style={[styles.starGlyph, { top: 60, right: 140, fontSize: 10 }]}>✧</Text>

      {/* Golden Moon & Lotus Composition at top right */}
      <View style={styles.moonLotusGroup}>
        {/* Crescent Moon */}
        <View style={styles.crescentMoonBox}>
          <Text style={styles.moonEmoji}>🌙</Text>
        </View>

        {/* Sacred Golden Lotus */}
        <View style={styles.lotusBox}>
          <Text style={styles.lotusEmoji}>🪷</Text>
        </View>
      </View>

      {/* Atmospheric Starburst ornament */}
      <View style={styles.bannerCenterStar}>
        <Text style={styles.bannerStarIcon}>✧</Text>
      </View>
    </View>
  );
};

/**
 * Golden Medallion Component
 * Used for Destiny Number, Birth Number, Name Number, Personal Year, etc.
 */
export const GoldenMedallion = ({
  number = 2,
  size = 90,
  label,
  subLabel,
  isMain = false,
  variant = 'gold', // 'gold' | 'light' | 'indigo'
}) => {
  const isIndigo = variant === 'indigo';
  const strokeWidth = isMain ? 3 : 2;

  return (
    <View style={styles.medallionWrapper}>
      {/* Outer scalloped ring */}
      <View
        style={[
          styles.medallionOuterRing,
          {
            width: size,
            height: size,
            borderRadius: size / 2,
            borderWidth: strokeWidth,
            borderColor: isMain ? colors.goldLight : colors.antiqueGold,
            backgroundColor: isIndigo ? colors.cosmicBlue : colors.surface,
          },
        ]}
      >
        {/* Inner concentric ring */}
        <View
          style={[
            styles.medallionInnerRing,
            {
              width: size * 0.84,
              height: size * 0.84,
              borderRadius: (size * 0.84) / 2,
              borderWidth: 1.2,
              borderColor: isIndigo ? 'rgba(224, 168, 62, 0.6)' : colors.antiqueGold,
              backgroundColor: isIndigo ? '#052A33' : colors.surface,
            },
          ]}
        >
          <Text
            style={[
              styles.medallionNumber,
              {
                fontSize: isMain ? rem(38) : rem(24),
                color: isIndigo ? colors.goldLight : colors.primaryText,
              },
            ]}
          >
            {number}
          </Text>
        </View>
      </View>

      {/* Label under medallion */}
      {label && <Text style={styles.medallionLabel}>{label}</Text>}
      {subLabel && <Text style={styles.medallionSubLabel}>{subLabel}</Text>}
    </View>
  );
};

/**
 * Screen 9: Overlapping Discs Visual (Numerology & Kundali)
 * Displays left Destiny Number disc interlocking with right Zodiac / Kundali chart disc.
 */
export const OverlappingDiscsVisual = ({ number = 2, size = 150 }) => {
  const discSize = size * 0.68;

  return (
    <View style={[styles.overlappingContainer, { height: discSize + 20 }]}>
      {/* Left Disc: Numerology Destiny Number */}
      <View
        style={[
          styles.interlockingDisc,
          styles.discLeft,
          {
            width: discSize,
            height: discSize,
            borderRadius: discSize / 2,
          },
        ]}
      >
        <View
          style={[
            styles.discInnerRing,
            {
              width: discSize * 0.86,
              height: discSize * 0.86,
              borderRadius: (discSize * 0.86) / 2,
            },
          ]}
        >
          <Text style={styles.interlockingNumber}>{number}</Text>
        </View>
      </View>

      {/* Right Disc: Kundali & Zodiac Wheel */}
      <View
        style={[
          styles.interlockingDisc,
          styles.discRight,
          {
            width: discSize,
            height: discSize,
            borderRadius: discSize / 2,
          },
        ]}
      >
        {/* Wheel Spokes */}
        {[0, 30, 60, 90, 120, 150].map((deg) => (
          <View
            key={deg}
            style={[
              styles.wheelSpokeLine,
              {
                width: discSize * 0.88,
                transform: [{ rotate: `${deg}deg` }],
              },
            ]}
          />
        ))}

        {/* Center Zodiac Hub */}
        <View
          style={[
            styles.zodiacHub,
            {
              width: discSize * 0.36,
              height: discSize * 0.36,
              borderRadius: (discSize * 0.36) / 2,
            },
          ]}
        >
          <Text style={styles.zodiacHubIcon}>☸</Text>
        </View>
      </View>
    </View>
  );
};

/**
 * Screen 10: Compatibility Ornate Score Card
 * Golden framed card with filigree corners, large score percentage, and summary.
 */
export const CompatibilityScoreCard = ({
  score,
  summary,
}) => {
  const { t, td } = useTranslation();
  return (
    <View style={styles.scoreCardContainer}>
      {/* Golden Corner Accents */}
      <View style={[styles.cornerAccent, styles.cornerTL]} />
      <View style={[styles.cornerAccent, styles.cornerTR]} />
      <View style={[styles.cornerAccent, styles.cornerBL]} />
      <View style={[styles.cornerAccent, styles.cornerBR]} />

      <Text style={styles.scoreTitle}>{t('numerology.compatScore')}</Text>
      <Text style={styles.scoreValue}>{score}{typeof score === 'number' ? '%' : ''}</Text>
      {!!summary && <Text style={styles.scoreSummary}>{td(summary)}</Text>}
    </View>
  );
};

/**
 * Screen 1: Home Card Icon for Numerology
 * Distinct golden badge featuring numeral 7 for the 2x2 grid card
 */
export const IconNumerology = ({ size = 34 }) => {
  return (
    <View
      style={[
        styles.iconNumCard,
        {
          width: size,
          height: size,
          borderRadius: size / 2,
        },
      ]}
    >
      <View
        style={[
          styles.iconNumInner,
          {
            width: size * 0.82,
            height: size * 0.82,
            borderRadius: (size * 0.82) / 2,
          },
        ]}
      >
        <Text style={[styles.iconNumText, { fontSize: size * 0.52 }]}>7</Text>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  // Ornamental Divider
  ornamentContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 4,
    gap: 8,
  },
  ornamentLine: {
    width: 28,
    height: 1,
    opacity: 0.6,
  },
  ornamentDiamond: {
    width: 14,
    height: 14,
    alignItems: 'center',
    justifyContent: 'center',
  },
  diamondShape: {
    width: 8,
    height: 8,
    borderWidth: 1.2,
    transform: [{ rotate: '45deg' }],
    alignItems: 'center',
    justifyContent: 'center',
  },
  diamondDot: {
    width: 2.5,
    height: 2.5,
    borderRadius: 1.25,
  },
  crossRayV: {
    position: 'absolute',
    width: 1,
    height: 14,
    opacity: 0.7,
  },
  crossRayH: {
    position: 'absolute',
    width: 14,
    height: 1,
    opacity: 0.7,
  },

  // Mandala Wheel
  wheelContainer: {
    alignItems: 'center',
    justifyContent: 'center',
    alignSelf: 'center',
    marginVertical: 12,
  },
  outerGuideRing: {
    position: 'absolute',
    borderWidth: 1,
    borderStyle: 'dashed',
  },
  sunRay: {
    position: 'absolute',
  },
  perimeterNumBox: {
    position: 'absolute',
    width: 24,
    height: 24,
    alignItems: 'center',
    justifyContent: 'center',
  },
  perimeterNumText: {
    fontFamily: fontFamily.title,
    fontSize: rem(15),
    color: colors.primaryText,
    fontWeight: '600',
  },
  petalRing: {
    position: 'absolute',
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  petalNode: {
    position: 'absolute',
    borderWidth: 1,
  },
  centerIndigoDisc: {
    backgroundColor: '#092B38',
    borderWidth: 2.5,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.35,
    shadowRadius: 6,
    elevation: 6,
  },
  innerHalo: {
    borderWidth: 1.2,
    borderColor: 'rgba(224, 168, 62, 0.45)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  mandalaCenterNumber: {
    fontFamily: fontFamily.title,
    fontSize: rem(42),
    color: colors.goldLight,
    fontWeight: '700',
    marginTop: -2,
  },

  // Night Sky Header
  nightSkyContainer: {
    backgroundColor: '#06202B',
    borderTopLeftRadius: 18,
    borderTopRightRadius: 18,
    overflow: 'hidden',
    position: 'relative',
    justifyContent: 'center',
  },
  starGlyph: {
    position: 'absolute',
    color: 'rgba(251, 232, 185, 0.75)',
  },
  moonLotusGroup: {
    position: 'absolute',
    right: 18,
    top: 14,
    alignItems: 'center',
  },
  crescentMoonBox: {
    marginBottom: -6,
  },
  moonEmoji: {
    fontSize: rem(26),
  },
  lotusBox: {
    marginTop: 2,
  },
  lotusEmoji: {
    fontSize: rem(30),
  },
  bannerCenterStar: {
    alignSelf: 'center',
    top: -24,
  },
  bannerStarIcon: {
    color: colors.goldLight,
    fontSize: rem(18),
  },

  // Medallion
  medallionWrapper: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  medallionOuterRing: {
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.goldDark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.25,
    shadowRadius: 4,
    elevation: 3,
  },
  medallionInnerRing: {
    alignItems: 'center',
    justifyContent: 'center',
  },
  medallionNumber: {
    fontFamily: fontFamily.title,
    fontWeight: '700',
    marginTop: -1,
  },
  medallionLabel: {
    fontFamily: fontFamily.body,
    fontSize: rem(14.5),
    fontWeight: '700',
    color: colors.secondaryText,
    marginTop: 6,
    textAlign: 'center',
  },
  medallionSubLabel: {
    fontFamily: fontFamily.body,
    fontSize: rem(12.5),
    fontWeight: '600',
    color: colors.mutedText,
    marginTop: 2,
    textAlign: 'center',
  },

  // Overlapping Discs
  overlappingContainer: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 12,
  },
  interlockingDisc: {
    borderWidth: 2.2,
    borderColor: colors.antiqueGold,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.22,
    shadowRadius: 5,
    elevation: 4,
  },
  discLeft: {
    marginRight: -26,
    zIndex: 2,
  },
  discRight: {
    zIndex: 1,
    backgroundColor: colors.surface,
    overflow: 'hidden',
  },
  discInnerRing: {
    borderWidth: 1.5,
    borderColor: colors.goldDark,
    alignItems: 'center',
    justifyContent: 'center',
  },
  interlockingNumber: {
    fontFamily: fontFamily.title,
    fontSize: rem(38),
    color: colors.primaryText,
    fontWeight: '700',
  },
  wheelSpokeLine: {
    position: 'absolute',
    height: 1,
    backgroundColor: colors.antiqueGold,
    opacity: 0.5,
  },
  zodiacHub: {
    borderWidth: 1.5,
    borderColor: colors.antiqueGold,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  zodiacHubIcon: {
    fontSize: rem(16),
    color: colors.antiqueGold,
  },

  // Compatibility Score Card
  scoreCardContainer: {
    backgroundColor: colors.surface,
    borderWidth: 1.5,
    borderColor: colors.border,
    borderRadius: 14,
    paddingVertical: 20,
    paddingHorizontal: 18,
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: 16,
    position: 'relative',
    shadowColor: colors.goldDark,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.15,
    shadowRadius: 4,
    elevation: 2,
  },
  cornerAccent: {
    position: 'absolute',
    width: 12,
    height: 12,
    borderColor: colors.antiqueGold,
  },
  cornerTL: {
    top: 4,
    left: 4,
    borderTopWidth: 2,
    borderLeftWidth: 2,
  },
  cornerTR: {
    top: 4,
    right: 4,
    borderTopWidth: 2,
    borderRightWidth: 2,
  },
  cornerBL: {
    bottom: 4,
    left: 4,
    borderBottomWidth: 2,
    borderLeftWidth: 2,
  },
  cornerBR: {
    bottom: 4,
    right: 4,
    borderBottomWidth: 2,
    borderRightWidth: 2,
  },
  scoreTitle: {
    fontFamily: fontFamily.body,
    fontSize: rem(16),
    fontWeight: '700',
    color: colors.secondaryText,
    letterSpacing: 0.5,
  },
  scoreValue: {
    fontFamily: fontFamily.title,
    fontSize: rem(44),
    color: colors.antiqueGold,
    fontWeight: '700',
    marginVertical: 4,
  },
  scoreSummary: {
    fontFamily: fontFamily.body,
    fontSize: rem(15),
    fontWeight: '500',
    color: colors.primaryText,
    textAlign: 'center',
    lineHeight: rem(22),
    paddingHorizontal: 8,
  },

  // Icon Numerology Card
  iconNumCard: {
    borderWidth: 1.6,
    borderColor: colors.antiqueGold,
    backgroundColor: colors.surface,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconNumInner: {
    borderWidth: 1,
    borderColor: colors.goldLight,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconNumText: {
    fontFamily: fontFamily.title,
    color: colors.antiqueGold,
    fontWeight: '700',
    marginTop: -1,
  },
});

export default {
  OrnamentalHeaderDivider,
  NumerologyMandalaWheel,
  DestinyNightSkyBanner,
  GoldenMedallion,
  OverlappingDiscsVisual,
  CompatibilityScoreCard,
  IconNumerology,
};
