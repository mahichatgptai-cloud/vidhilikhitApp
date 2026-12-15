/**
 * VedicPopupFrame, VedicOrnamentalDivider, VedicPopupButton
 * Reusable antique parchment plaque container matching Vidhilikhit's
 * classic Vedic manuscript aesthetic without corner overlays:
 * - Warm aged parchment card with double bronze borders
 * - Ornamental divider with central celestial star
 * - Signature mahogany & gold-trimmed pill action buttons
 */

import React from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import { fontFamily } from '../../theme/typography';
import { vw, vh, rem } from '../../theme/responsive';

export const POPUP_COLORS = {
  parchmentBg: '#F7E7C8',
  parchmentInnerGlow: 'rgba(255, 251, 241, 0.72)',
  parchmentEdgeShade: 'rgba(181, 128, 66, 0.12)',
  outerBorder: '#75461E',
  innerBorder: 'rgba(138, 86, 40, 0.55)',
  cornerPrimary: '#6E3E18',
  cornerGold: '#C68F43',
  titleText: '#3B1206',
  bodyText: '#2D1308',
  mutedText: '#6A3D1D',
  mahoganyFill: '#5E200D',
  mahoganyBorder: '#3C1104',
  mahoganyGoldTrim: '#C99449',
  buttonCreamText: '#F8E3BD',
  destructiveFill: '#7D1E17',
  destructiveBorder: '#490F0A',
  secondaryFill: 'rgba(130, 82, 34, 0.11)',
  secondaryBorder: '#8B5628',
  backdrop: 'rgba(28, 15, 7, 0.66)',
};

export const VedicOrnamentalDivider = ({ style }) => (
  <View style={[styles.dividerRow, style]}>
    <View style={styles.dividerLine} />
    <Text style={styles.dividerStar}>{'\u2726'}</Text>
    <View style={styles.dividerLine} />
  </View>
);

export const VedicPopupButton = ({
  label,
  onPress,
  variant = 'primary',
  style,
  textStyle,
  disabled = false,
  accessibilityLabel,
}) => {
  if (variant === 'secondary') {
    return (
      <TouchableOpacity
        style={[
          styles.secondaryBtn,
          disabled && styles.btnDisabled,
          style,
        ]}
        onPress={onPress}
        disabled={disabled}
        activeOpacity={0.82}
        accessibilityRole="button"
        accessibilityLabel={accessibilityLabel || label}
      >
        <Text style={[styles.secondaryBtnText, textStyle]}>{label}</Text>
      </TouchableOpacity>
    );
  }

  const isDestructive = variant === 'destructive';

  return (
    <TouchableOpacity
      style={[
        styles.primaryBtnOuter,
        isDestructive && styles.destructiveBtnOuter,
        disabled && styles.btnDisabled,
        style,
      ]}
      onPress={onPress}
      disabled={disabled}
      activeOpacity={0.85}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel || label}
    >
      <View
        style={[
          styles.primaryBtnInner,
          isDestructive && styles.destructiveBtnInner,
        ]}
      >
        <Text style={[styles.primaryBtnText, textStyle]}>{label}</Text>
      </View>
    </TouchableOpacity>
  );
};

export const VedicPopupFrame = ({
  children,
  style,
  contentStyle,
}) => {
  return (
    <View style={[styles.frameCard, style]}>
      {/* Warm aged parchment inner wash & vignette */}
      <View style={styles.vignetteTop} pointerEvents="none" />
      <View style={styles.vignetteBottom} pointerEvents="none" />
      <View style={styles.parchmentInnerGlow} pointerEvents="none" />

      {/* Double Antique Frame */}
      <View style={styles.innerHairlineBorder} pointerEvents="none" />

      {/* Popup Content */}
      <View style={[styles.contentWrap, contentStyle]}>{children}</View>
    </View>
  );
};

const styles = StyleSheet.create({
  frameCard: {
    width: '100%',
    backgroundColor: POPUP_COLORS.parchmentBg,
    borderRadius: rem(14),
    borderWidth: 2,
    borderColor: POPUP_COLORS.outerBorder,
    overflow: 'hidden',
    shadowColor: '#1E0D04',
    shadowOffset: { width: 0, height: 8 },
    shadowOpacity: 0.34,
    shadowRadius: 16,
    elevation: 12,
  },
  vignetteTop: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    height: rem(20),
    backgroundColor: POPUP_COLORS.parchmentEdgeShade,
  },
  vignetteBottom: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    height: rem(20),
    backgroundColor: POPUP_COLORS.parchmentEdgeShade,
  },
  parchmentInnerGlow: {
    ...StyleSheet.absoluteFillObject,
    margin: rem(10),
    borderRadius: rem(8),
    backgroundColor: POPUP_COLORS.parchmentInnerGlow,
  },
  innerHairlineBorder: {
    ...StyleSheet.absoluteFillObject,
    margin: 4,
    borderRadius: rem(10),
    borderWidth: 1,
    borderColor: POPUP_COLORS.innerBorder,
    zIndex: 1,
  },
  contentWrap: {
    paddingHorizontal: vw(5.5),
    paddingTop: vh(2.2),
    paddingBottom: vh(2.2),
    zIndex: 2,
  },

  // Ornamental Divider
  dividerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginTop: vh(0.8),
    marginBottom: vh(1.2),
  },
  dividerLine: {
    flex: 1,
    height: 1.2,
    backgroundColor: 'rgba(117, 70, 30, 0.38)',
  },
  dividerStar: {
    fontSize: rem(10),
    color: POPUP_COLORS.cornerPrimary,
    marginHorizontal: vw(2),
  },

  // Buttons
  primaryBtnOuter: {
    backgroundColor: POPUP_COLORS.mahoganyFill,
    borderRadius: rem(20),
    borderWidth: 1.5,
    borderColor: POPUP_COLORS.mahoganyBorder,
    padding: 2,
    shadowColor: '#2A0D04',
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.32,
    shadowRadius: 5,
    elevation: 4,
  },
  destructiveBtnOuter: {
    backgroundColor: POPUP_COLORS.destructiveFill,
    borderColor: POPUP_COLORS.destructiveBorder,
  },
  primaryBtnInner: {
    borderRadius: rem(17),
    borderWidth: 1,
    borderColor: POPUP_COLORS.mahoganyGoldTrim,
    paddingHorizontal: vw(5.5),
    paddingVertical: vh(0.9),
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  destructiveBtnInner: {
    borderColor: '#E2B46A',
  },
  primaryBtnText: {
    fontFamily: fontFamily.title,
    fontSize: rem(15),
    fontWeight: '700',
    color: POPUP_COLORS.buttonCreamText,
    letterSpacing: 0.4,
    textAlign: 'center',
  },
  secondaryBtn: {
    backgroundColor: POPUP_COLORS.secondaryFill,
    borderRadius: rem(20),
    borderWidth: 1.3,
    borderColor: POPUP_COLORS.secondaryBorder,
    paddingHorizontal: vw(4.8),
    paddingVertical: vh(0.95),
    alignItems: 'center',
    justifyContent: 'center',
  },
  secondaryBtnText: {
    fontFamily: fontFamily.title,
    fontSize: rem(14.5),
    fontWeight: '700',
    color: POPUP_COLORS.titleText,
    textAlign: 'center',
  },
  btnDisabled: {
    opacity: 0.55,
  },
});

export default VedicPopupFrame;
