/**
 * Typography System - Vidhilikhit Mobile
 * Standardized Classical/Editorial Serif Design System
 *
 * 1. Primary (Headings / Screen Titles / Section Titles):
 *    Cormorant Garamond (SemiBold 600 / Bold 700)
 *    Used for: Main headings, screen titles, section headings, branding headers.
 *
 * 2. Secondary (Body / Descriptions / Buttons / Labels / Navigation / Cards / Numbers):
 *    Lora (Regular 400 / Medium 500 / SemiBold 600)
 *    Used for: Body text, descriptions, buttons, form inputs, labels, navigation tabs,
 *    card titles, badges, Kundali numbers, planetary degrees and astronomical data.
 *
 * 3. Hindi / Marathi / Devanagari:
 *    Noto Serif Devanagari (Regular 400 / Medium 500 / SemiBold 600 / Bold 700)
 *    Used for: विधिलिखित branding, Hindi and Marathi content, and localized Vedic scriptures.
 */

// Core font families and their respective static weights
export const fontFamilies = {
  // Cormorant Garamond - Primary Editorial Display Serif (Titles & Headings)
  cormorant: {
    regular: 'CormorantGaramond-Regular',
    medium: 'CormorantGaramond-Medium',
    semiBold: 'CormorantGaramond-SemiBold',
    bold: 'CormorantGaramond-Bold',
    italic: 'CormorantGaramond-Italic',
  },

  // Lora - Secondary Editorial Text Serif (Body, Buttons, Labels, Cards, Data, Numbers)
  lora: {
    regular: 'Lora-Regular',
    medium: 'Lora-Medium',
    semiBold: 'Lora-SemiBold',
    bold: 'Lora-Bold',
    italic: 'Lora-Italic',
  },

  // Noto Serif Devanagari - Hindi, Marathi & Vedic Script (Regular 400 to Bold 700)
  devanagari: {
    regular: 'NotoSerifDevanagari-Regular',
    medium: 'NotoSerifDevanagari-Medium',
    semiBold: 'NotoSerifDevanagari-SemiBold',
    bold: 'NotoSerifDevanagari-Bold',
  },

  // Classical Display Serif alias (mapped to Cormorant Garamond)
  cinzel: {
    regular: 'CormorantGaramond-Regular',
    medium: 'CormorantGaramond-Medium',
    semiBold: 'CormorantGaramond-SemiBold',
    bold: 'CormorantGaramond-Bold',
    italic: 'CormorantGaramond-Italic',
  },
};

// Devanagari Unicode range detection (covers standard Devanagari and extended blocks)
export const DEVANAGARI_REGEX = /[\u0900-\u097F\uA8E0-\uA8FF]/;

/**
 * Checks whether a given string contains Devanagari (Hindi / Marathi / Sanskrit) glyphs.
 * @param {string} text
 * @returns {boolean}
 */
export const isDevanagari = (text) => {
  if (typeof text !== 'string') return false;
  return DEVANAGARI_REGEX.test(text);
};

/**
 * Automatically resolves the appropriate font family based on content script.
 * If Devanagari characters are detected, returns the corresponding Noto Serif Devanagari weight.
 * Otherwise returns the requested font family (Cormorant Garamond or Lora).
 *
 * @param {string} text - Content string to inspect
 * @param {string} requestedFamily - Target font family token
 * @returns {string} font family name for React Native
 */
export const getAutoFontFamily = (text, requestedFamily = fontFamilies.lora.regular) => {
  if (!isDevanagari(text)) {
    return requestedFamily;
  }

  // Map bold heading / display intents to Noto Serif Devanagari Bold (700)
  if (
    requestedFamily === fontFamilies.cormorant.bold ||
    requestedFamily === fontFamilies.lora.bold ||
    requestedFamily === 'CormorantGaramond-Bold' ||
    requestedFamily === 'Lora-Bold'
  ) {
    return fontFamilies.devanagari.bold;
  }

  // Map semiBold / button / heading intents to Noto Serif Devanagari SemiBold (600)
  if (
    requestedFamily === fontFamilies.cormorant.semiBold ||
    requestedFamily === fontFamilies.lora.semiBold ||
    requestedFamily === 'CormorantGaramond-SemiBold' ||
    requestedFamily === 'Lora-SemiBold'
  ) {
    return fontFamilies.devanagari.semiBold;
  }

  // Map medium intents to Noto Serif Devanagari Medium (500)
  if (
    requestedFamily === fontFamilies.cormorant.medium ||
    requestedFamily === fontFamilies.lora.medium ||
    requestedFamily === 'CormorantGaramond-Medium' ||
    requestedFamily === 'Lora-Medium'
  ) {
    return fontFamilies.devanagari.medium;
  }

  // Default to Noto Serif Devanagari Regular (400)
  return fontFamilies.devanagari.regular;
};

// Semantic font family tokens mapped across the application
export const fontFamily = {
  // 1. Primary: Main Headings, Screen Titles & Section Headings (Cormorant Garamond 600-700)
  title: fontFamilies.cormorant.bold,
  titleLarge: fontFamilies.cormorant.bold,
  titleSemiBold: fontFamilies.cormorant.semiBold,
  heading: fontFamilies.cormorant.semiBold,
  headingBold: fontFamilies.cormorant.bold,
  sectionHeading: fontFamilies.cormorant.semiBold,

  // 2. Secondary: Body Text, Descriptions & Explanatory Copy (Lora 400-500)
  body: fontFamilies.lora.regular,
  bodyMedium: fontFamilies.lora.medium,
  bodyBold: fontFamilies.lora.semiBold,
  regular: fontFamilies.lora.regular,
  medium: fontFamilies.lora.medium,
  subtitle: fontFamilies.lora.regular,
  subtitleMedium: fontFamilies.lora.medium,
  subtitleBold: fontFamilies.lora.semiBold,
  caption: fontFamilies.lora.regular,
  light: fontFamilies.lora.regular,
  italic: fontFamilies.lora.italic,

  // 3. Buttons, Form Inputs, Dropdowns & Labels (Lora 500-600)
  button: fontFamilies.lora.semiBold,
  buttonMedium: fontFamilies.lora.medium,
  label: fontFamilies.lora.medium,
  labelBold: fontFamilies.lora.semiBold,
  input: fontFamilies.lora.regular,
  inputMedium: fontFamilies.lora.medium,
  bold: fontFamilies.lora.semiBold,
  bold700: fontFamilies.lora.bold,

  // 4. Navigation, Cards & Kundali Numbers (Lora 500-600)
  navLabel: fontFamilies.lora.semiBold,
  cardTitle: fontFamilies.lora.semiBold,
  cardBody: fontFamilies.lora.regular,
  cardLabel: fontFamilies.lora.medium,
  numbers: fontFamilies.lora.semiBold,
  kundaliNumber: fontFamilies.lora.semiBold,
  data: fontFamilies.lora.medium,
  dataBold: fontFamilies.lora.semiBold,
  serif: fontFamilies.lora.regular,
  serifBold: fontFamilies.lora.bold,

  // 5. Hindi & Marathi Devanagari (Noto Serif Devanagari 400-700)
  devanagari: fontFamilies.devanagari.regular,
  devanagariMedium: fontFamilies.devanagari.medium,
  devanagariSemiBold: fontFamilies.devanagari.semiBold,
  devanagariBold: fontFamilies.devanagari.bold,
  hindi: fontFamilies.devanagari.regular,
  hindiMedium: fontFamilies.devanagari.medium,
  hindiSemiBold: fontFamilies.devanagari.semiBold,
  hindiBold: fontFamilies.devanagari.bold,
  marathi: fontFamilies.devanagari.regular,
  marathiMedium: fontFamilies.devanagari.medium,
  marathiSemiBold: fontFamilies.devanagari.semiBold,
  marathiBold: fontFamilies.devanagari.bold,

  // Direct font family access
  cormorant: fontFamilies.cormorant,
  lora: fontFamilies.lora,
};

export const fontSize = {
  xs: 12,
  sm: 14,
  base: 16,
  lg: 18,
  xl: 20,
  '2xl': 24,
  '3xl': 30,
  '4xl': 36,
};

export const fontWeight = {
  light: '300',
  regular: '400',
  medium: '500',
  semibold: '600',
  bold: '700',
  extrabold: '800',
};

export const lineHeight = {
  tight: 16,
  normal: 22,
  relaxed: 26,
  loose: 32,
  display: 40,
};

export const textStyles = {
  // Main Headings (Cormorant Garamond Bold)
  h1: {
    fontFamily: fontFamily.titleLarge,
    fontSize: fontSize['3xl'],
    fontWeight: fontWeight.bold,
    lineHeight: lineHeight.display,
    letterSpacing: 0.3,
  },
  h2: {
    fontFamily: fontFamily.title,
    fontSize: fontSize['2xl'],
    fontWeight: fontWeight.bold,
    lineHeight: lineHeight.loose,
    letterSpacing: 0.25,
  },
  h3: {
    fontFamily: fontFamily.heading,
    fontSize: fontSize.xl,
    fontWeight: fontWeight.semibold,
    lineHeight: lineHeight.relaxed,
  },
  title: {
    fontFamily: fontFamily.title,
    fontSize: fontSize.xl,
    fontWeight: fontWeight.bold,
    lineHeight: lineHeight.relaxed,
  },
  titleLarge: {
    fontFamily: fontFamily.titleLarge,
    fontSize: fontSize['2xl'],
    fontWeight: fontWeight.bold,
    lineHeight: lineHeight.loose,
  },

  // Subtitles & Descriptions (Lora Regular / SemiBold)
  subtitle: {
    fontFamily: fontFamily.subtitle,
    fontSize: fontSize.lg,
    fontWeight: fontWeight.regular,
    lineHeight: lineHeight.relaxed,
  },
  subtitleBold: {
    fontFamily: fontFamily.subtitleBold,
    fontSize: fontSize.lg,
    fontWeight: fontWeight.semibold,
    lineHeight: lineHeight.relaxed,
  },
  subtitleSmall: {
    fontFamily: fontFamily.subtitle,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.regular,
    lineHeight: lineHeight.normal,
  },

  // Body & General UI (Lora Regular)
  body: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.base,
    fontWeight: fontWeight.regular,
    lineHeight: lineHeight.normal,
  },
  bodySmall: {
    fontFamily: fontFamily.body,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.regular,
    lineHeight: lineHeight.tight,
  },
  caption: {
    fontFamily: fontFamily.caption,
    fontSize: fontSize.xs,
    fontWeight: fontWeight.regular,
    lineHeight: lineHeight.tight,
  },

  // Interactive UI: Buttons & Inputs (Lora SemiBold / Regular)
  button: {
    fontFamily: fontFamily.button,
    fontSize: fontSize.base,
    fontWeight: fontWeight.semibold,
    lineHeight: lineHeight.normal,
  },
  input: {
    fontFamily: fontFamily.input,
    fontSize: fontSize.base,
    fontWeight: fontWeight.regular,
    lineHeight: lineHeight.normal,
  },

  // Kundali & Numerical Data (Lora Medium / SemiBold)
  kundaliData: {
    fontFamily: fontFamily.data,
    fontSize: fontSize.sm,
    fontWeight: fontWeight.medium,
    lineHeight: lineHeight.normal,
  },
  kundaliNumber: {
    fontFamily: fontFamily.numbers,
    fontSize: fontSize.base,
    fontWeight: fontWeight.semibold,
    lineHeight: lineHeight.normal,
  },

  // Hindi & Devanagari Typography (Noto Serif Devanagari)
  hindiTitle: {
    fontFamily: fontFamily.hindiBold,
    fontSize: fontSize['2xl'],
    fontWeight: fontWeight.bold,
    lineHeight: lineHeight.loose,
  },
  hindiBody: {
    fontFamily: fontFamily.hindi,
    fontSize: fontSize.base,
    fontWeight: fontWeight.regular,
    lineHeight: lineHeight.normal,
  },
  devanagariTitle: {
    fontFamily: fontFamily.devanagariBold,
    fontSize: fontSize['2xl'],
    fontWeight: fontWeight.bold,
    lineHeight: lineHeight.loose,
  },
  devanagariBody: {
    fontFamily: fontFamily.devanagari,
    fontSize: fontSize.base,
    fontWeight: fontWeight.regular,
    lineHeight: lineHeight.normal,
  },
};

export default {
  fontFamilies,
  fontFamily,
  fontSize,
  fontWeight,
  lineHeight,
  textStyles,
  isDevanagari,
  getAutoFontFamily,
};
