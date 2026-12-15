/**
 * AppText Component
 * Standard typography component using official Vidhilikhit fonts:
 * - Cormorant Garamond for Headings & Titles
 * - Lora for Body, Subtitles, Buttons, Numbers & Data
 * - Noto Serif Devanagari automatically for Hindi/Marathi/Devanagari text
 *
 * Supports variants: 'h1', 'h2', 'h3', 'title', 'titleLarge',
 * 'subtitle', 'subtitleBold', 'subtitleSmall', 'body', 'bodySmall',
 * 'caption', 'button', 'input', 'kundaliData', 'kundaliNumber',
 * 'hindiTitle', 'hindiBody', 'devanagariTitle', 'devanagariBody'
 */

import React from 'react';
import { Text as RNText, StyleSheet } from 'react-native';
import {
  fontFamily,
  fontFamilies,
  textStyles,
  getAutoFontFamily,
} from '../../theme/typography';
import colors from '../../theme/colors';

export const AppText = ({
  variant = 'body',
  weight,
  color,
  style,
  children,
  ...props
}) => {
  const baseStyle = textStyles[variant] || textStyles.body;

  let familyOverride;
  if (weight === 'bold' || weight === '700') {
    familyOverride = variant.startsWith('h') || variant.includes('title')
      ? fontFamilies.cormorant.bold
      : fontFamilies.lora.bold;
  } else if (weight === 'semiBold' || weight === '600') {
    familyOverride = variant.startsWith('h') || variant.includes('title')
      ? fontFamilies.cormorant.semiBold
      : fontFamilies.lora.semiBold;
  } else if (weight === 'medium' || weight === '500') {
    familyOverride = fontFamilies.lora.medium;
  } else if (weight === 'regular' || weight === '400') {
    familyOverride = fontFamilies.lora.regular;
  } else if (weight === 'italic') {
    familyOverride = fontFamilies.lora.italic;
  }

  const selectedFamily = familyOverride || baseStyle.fontFamily || fontFamily.body;

  // Automatically detect Hindi/Marathi Devanagari content and switch font family
  const resolvedFamily = typeof children === 'string'
    ? getAutoFontFamily(children, selectedFamily)
    : selectedFamily;

  return (
    <RNText
      style={[
        styles.defaultText,
        baseStyle,
        { fontFamily: resolvedFamily },
        color ? { color } : null,
        style,
      ]}
      {...props}
    >
      {children}
    </RNText>
  );
};

const styles = StyleSheet.create({
  defaultText: {
    fontFamily: fontFamily.regular,
    color: colors.primaryText,
  },
});

export default AppText;
