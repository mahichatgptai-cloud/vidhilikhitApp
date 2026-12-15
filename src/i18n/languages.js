/**
 * Supported Application Languages
 * Matches the 13 supported regional & international languages for Vidhilikhit.
 */

export const DEFAULT_LANGUAGE = 'en';

export const SUPPORTED_LANGUAGES = [
  { code: 'en', name: 'English', nativeName: 'English', isRTL: false },
  { code: 'mr', name: 'Marathi', nativeName: 'मराठी', isRTL: false },
  { code: 'hi', name: 'Hindi', nativeName: 'हिन्दी', isRTL: false },
  { code: 'gu', name: 'Gujarati', nativeName: 'ગુજરાતી', isRTL: false },
  { code: 'bn', name: 'Bengali', nativeName: 'বাংলা', isRTL: false },
  { code: 'ta', name: 'Tamil', nativeName: 'தமிழ்', isRTL: false },
  { code: 'te', name: 'Telugu', nativeName: 'తెలుగు', isRTL: false },
  { code: 'kn', name: 'Kannada', nativeName: 'ಕನ್ನಡ', isRTL: false },
  { code: 'ml', name: 'Malayalam', nativeName: 'മലയാളം', isRTL: false },
  { code: 'pa', name: 'Punjabi', nativeName: 'ਪੰਜਾਬੀ', isRTL: false },
  { code: 'or', name: 'Odia', nativeName: 'ଓଡ଼ିଆ', isRTL: false },
  { code: 'as', name: 'Assamese', nativeName: 'অসমীয়া', isRTL: false },
  { code: 'ur', name: 'Urdu', nativeName: 'اردو', isRTL: true },
];

export const SUPPORTED_LANGUAGE_CODES = SUPPORTED_LANGUAGES.map((lang) => lang.code);

export const normalizeLanguageCode = (code) => {
  if (!code || typeof code !== 'string') return DEFAULT_LANGUAGE;
  const normalized = code.trim().toLowerCase().split('-')[0].split('_')[0];
  return SUPPORTED_LANGUAGE_CODES.includes(normalized) ? normalized : DEFAULT_LANGUAGE;
};

export const getLanguageMeta = (code) => {
  const normalized = normalizeLanguageCode(code);
  return (
    SUPPORTED_LANGUAGES.find((lang) => lang.code === normalized) ||
    SUPPORTED_LANGUAGES[0]
  );
};

export default SUPPORTED_LANGUAGES;
