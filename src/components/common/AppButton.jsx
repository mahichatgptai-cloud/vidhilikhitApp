/**
 * AppButton Component
 * Versatile button supporting multiple variants, sizes, and loading state
 * Aligned with official Vidhilikhit brand colors
 */

import React from 'react';
import {
  TouchableOpacity,
  Text,
  ActivityIndicator,
  StyleSheet,
  View,
} from 'react-native';
import colors from '../../theme/colors';
import { fontFamily } from '../../theme/typography';
import { vw, vh, rem } from '../../theme/responsive';

export const AppButton = ({
  title,
  onPress,
  variant = 'primary', // 'primary' | 'secondary' | 'outline' | 'ghost' | 'danger'
  size = 'md', // 'sm' | 'md' | 'lg'
  loading = false,
  disabled = false,
  icon = null,
  style,
  textStyle,
  accessibilityLabel,
}) => {
  const isInteractive = !loading && !disabled;

  const getContainerStyle = () => {
    const list = [styles.base, styles[`size_${size}`]];

    if (variant === 'primary') list.push(styles.variantPrimary);
    if (variant === 'secondary') list.push(styles.variantSecondary);
    if (variant === 'outline') list.push(styles.variantOutline);
    if (variant === 'ghost') list.push(styles.variantGhost);
    if (variant === 'danger') list.push(styles.variantDanger);

    if (disabled) list.push(styles.disabled);
    if (style) list.push(style);

    return list;
  };

  const getTextColor = () => {
    if (disabled) return colors.mutedText;
    if (variant === 'primary') return colors.lightParchment;
    if (variant === 'secondary') return colors.lightParchment;
    if (variant === 'outline') return colors.antiqueGold;
    if (variant === 'ghost') return colors.primaryTeal;
    if (variant === 'danger') return colors.lightParchment;
    return colors.lightParchment;
  };

  const getSpinnerColor = () => {
    if (variant === 'outline' || variant === 'ghost') return colors.primaryTeal;
    return colors.lightParchment;
  };

  return (
    <TouchableOpacity
      activeOpacity={0.75}
      onPress={isInteractive ? onPress : undefined}
      disabled={!isInteractive}
      style={getContainerStyle()}
      accessibilityLabel={accessibilityLabel || title}
      accessibilityRole="button"
    >
      {loading ? (
        <ActivityIndicator size="small" color={getSpinnerColor()} />
      ) : (
        <View style={styles.contentRow}>
          {icon ? <View style={styles.iconContainer}>{icon}</View> : null}
          <Text style={[styles.text, styles[`textSize_${size}`], { color: getTextColor() }, textStyle]}>
            {title}
          </Text>
        </View>
      )}
    </TouchableOpacity>
  );
};

const styles = StyleSheet.create({
  base: {
    borderRadius: rem(26),
    alignItems: 'center',
    justifyContent: 'center',
    flexDirection: 'row',
  },
  contentRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconContainer: {
    marginRight: vw(2),
  },
  // Sizes
  size_sm: {
    paddingVertical: vh(0.8),
    paddingHorizontal: vw(3.5),
  },
  size_md: {
    paddingVertical: vh(1.4),
    paddingHorizontal: vw(4.5),
  },
  size_lg: {
    paddingVertical: vh(1.8),
    paddingHorizontal: vw(6),
  },
  // Variants
  variantPrimary: {
    backgroundColor: colors.darkTeal,
    borderWidth: 1.5,
    borderColor: colors.antiqueGold,
    shadowColor: colors.antiqueGold,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.28,
    shadowRadius: 8,
    elevation: 4,
  },
  variantSecondary: {
    backgroundColor: colors.antiqueGold,
    borderWidth: 1,
    borderColor: colors.goldLight,
  },
  variantOutline: {
    backgroundColor: colors.transparent,
    borderWidth: 1.5,
    borderColor: colors.antiqueGold,
  },
  variantGhost: {
    backgroundColor: colors.transparent,
  },
  variantDanger: {
    backgroundColor: colors.error,
  },
  disabled: {
    backgroundColor: colors.border,
    borderColor: colors.border,
    shadowOpacity: 0,
    elevation: 0,
  },
  // Text
  text: {
    fontFamily: fontFamily.bold,
    fontWeight: '700',
    textAlign: 'center',
    letterSpacing: 0.3,
  },
  textSize_sm: {
    fontSize: rem(13),
  },
  textSize_md: {
    fontSize: rem(15),
  },
  textSize_lg: {
    fontSize: rem(17),
  },
});

export default AppButton;
