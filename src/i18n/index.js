/**
 * Vidhilikhit i18n Engine
 * Resolves translations with priority:
 * 1. Dynamic backend translations (GET /api/v1/i18n/translations?lang=<code>)
 * 2. Frontend static locale bundle for selected language
 * 3. Frontend English fallback
 * 4. Explicit fallback string or key
 */

import { useCallback } from 'react';
import { useLanguageStore } from '../store/languageStore';
import {
  DEFAULT_LANGUAGE,
  SUPPORTED_LANGUAGES,
  getLanguageMeta,
  normalizeLanguageCode,
} from './languages';

import en from './locales/en';
import mr from './locales/mr';
import hi from './locales/hi';
import gu from './locales/gu';
import bn from './locales/bn';
import ta from './locales/ta';
import te from './locales/te';
import kn from './locales/kn';
import ml from './locales/ml';
import pa from './locales/pa';
import or from './locales/or';
import as from './locales/as';
import ur from './locales/ur';

export const LOCALES = {
  en,
  mr,
  hi,
  gu,
  bn,
  ta,
  te,
  kn,
  ml,
  pa,
  or,
  as,
  ur,
};

const getByPath = (obj, path) => {
  if (!obj || typeof obj !== 'object' || !path) return undefined;
  if (Object.prototype.hasOwnProperty.call(obj, path)) {
    return obj[path];
  }
  const parts = String(path).split('.');
  let current = obj;
  for (let i = 0; i < parts.length; i += 1) {
    if (current === null || current === undefined || typeof current !== 'object') {
      return undefined;
    }
    current = current[parts[i]];
  }
  return current;
};

const interpolate = (template, params) => {
  if (typeof template !== 'string' || !params || typeof params !== 'object') {
    return template;
  }
  return template.replace(/\{\{\s*(\w+)\s*\}\}|\{\s*(\w+)\s*\}/g, (match, k1, k2) => {
    const key = k1 || k2;
    return params[key] !== undefined && params[key] !== null ? String(params[key]) : match;
  });
};

/**
 * Resolve a translation key synchronously using current store state (or explicit language).
 */
export const translateKey = (
  key,
  paramsOrFallback = null,
  explicitLang = null,
  explicitRemote = null
) => {
  const storeState = useLanguageStore.getState();
  const lang = normalizeLanguageCode(explicitLang || storeState.language || DEFAULT_LANGUAGE);
  const remote = explicitRemote || storeState.remoteTranslations || {};

  let params = null;
  let fallback = null;
  if (typeof paramsOrFallback === 'string') {
    fallback = paramsOrFallback;
  } else if (paramsOrFallback && typeof paramsOrFallback === 'object') {
    params = paramsOrFallback;
    if (typeof paramsOrFallback.defaultValue === 'string') {
      fallback = paramsOrFallback.defaultValue;
    }
  }

  // 1. Check backend dynamic i18n translations (supports flat key, nested path, or sub-namespaces)
  const remoteCandidates = [
    getByPath(remote, key),
    getByPath(remote?.ui, key),
    getByPath(remote?.labels, key),
    getByPath(remote?.static, key),
  ];
  for (const candidate of remoteCandidates) {
    if (typeof candidate === 'string' && candidate.trim().length > 0) {
      return interpolate(candidate, params);
    }
    if (Array.isArray(candidate) && candidate.length > 0) {
      return candidate;
    }
  }

  // 2. Check frontend static locale
  const localBundle = LOCALES[lang] || LOCALES.en;
  const localVal = getByPath(localBundle, key);
  if (typeof localVal === 'string' && localVal.length > 0) {
    return interpolate(localVal, params);
  }
  if (Array.isArray(localVal)) {
    return localVal;
  }

  // 3. Fallback to English locale
  const enVal = getByPath(LOCALES.en, key);
  if (typeof enVal === 'string' && enVal.length > 0) {
    return interpolate(enVal, params);
  }
  if (Array.isArray(enVal)) {
    return enVal;
  }

  return interpolate(fallback || key, params);
};

/**
 * Translate a dynamic term/string returned from backend APIs if present in
 * remoteTranslations (from GET /api/v1/i18n/translations?lang=<code>).
 */
export const translateDynamic = (text, namespace = null, explicitRemote = null) => {
  if (text === null || text === undefined || text === '') return text;
  const str = String(text);
  const remote = explicitRemote || useLanguageStore.getState().remoteTranslations || {};

  if (namespace && remote[namespace] && typeof remote[namespace] === 'object') {
    const direct = remote[namespace][str] || remote[namespace][str.toLowerCase()];
    if (typeof direct === 'string' && direct.trim()) return direct;
  }

  const directFlat = remote[str] || remote[str.toLowerCase()];
  if (typeof directFlat === 'string' && directFlat.trim()) return directFlat;

  const sections = ['terms', 'astrology', 'grahas', 'rashis', 'nakshatras', 'dynamic', 'labels'];
  for (const sec of sections) {
    if (remote[sec] && typeof remote[sec] === 'object') {
      const val = remote[sec][str] || remote[sec][str.toLowerCase()];
      if (typeof val === 'string' && val.trim()) return val;
    }
  }

  return str;
};

/**
 * React hook for reactive translations across components and screens.
 */
export const useTranslation = () => {
  const language = useLanguageStore((state) => state.language);
  const remoteTranslations = useLanguageStore((state) => state.remoteTranslations);
  const isChangingLanguage = useLanguageStore((state) => state.isChangingLanguage);
  const setLanguage = useLanguageStore((state) => state.setLanguage);

  const t = useCallback(
    (key, paramsOrFallback = null) =>
      translateKey(key, paramsOrFallback, language, remoteTranslations),
    [language, remoteTranslations]
  );

  const td = useCallback(
    (text, namespace = null) => translateDynamic(text, namespace, remoteTranslations),
    [remoteTranslations]
  );

  const currentLanguageMeta = getLanguageMeta(language);

  return {
    t,
    td,
    language,
    setLanguage,
    isChangingLanguage,
    isRTL: Boolean(currentLanguageMeta.isRTL),
    currentLanguageMeta,
    supportedLanguages: SUPPORTED_LANGUAGES,
  };
};

export {
  DEFAULT_LANGUAGE,
  SUPPORTED_LANGUAGES,
  getLanguageMeta,
  normalizeLanguageCode,
};

export default {
  t: translateKey,
  td: translateDynamic,
  useTranslation,
  SUPPORTED_LANGUAGES,
  LOCALES,
};
