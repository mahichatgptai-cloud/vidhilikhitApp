/**
 * Zero-dependency active language holder.
 * Shared across Axios interceptors, services, and Zustand stores without circular imports.
 */

import { DEFAULT_LANGUAGE, normalizeLanguageCode } from './languages';

let activeLanguage = DEFAULT_LANGUAGE;

export const getCurrentLanguage = () => activeLanguage;

export const setCurrentLanguage = (langCode) => {
  activeLanguage = normalizeLanguageCode(langCode);
  return activeLanguage;
};

export default {
  getCurrentLanguage,
  setCurrentLanguage,
};
