/**
 * Language & Localization State Store
 * Manages selected application language, persistence, and dynamic backend translations
 * fetched from GET /api/v1/i18n/translations?lang=<code>.
 */

import { create } from 'zustand';
import i18nApi from '../api/managers/i18nApi';
import storageService from '../services/storageService';
import { STORAGE_KEYS } from '../utils/constants';
import { DEFAULT_LANGUAGE, normalizeLanguageCode } from '../i18n/languages';
import { setCurrentLanguage } from '../i18n/languageState';

const REMOTE_CACHE_PREFIX = '@vidhilikhit/i18n_remote_';

const unwrapTranslationsPayload = (response) => {
  if (!response || typeof response !== 'object') return {};
  const level1 = response.data !== undefined ? response.data : response;
  if (!level1 || typeof level1 !== 'object') return {};
  if (level1.translations && typeof level1.translations === 'object') {
    return level1.translations;
  }
  if (level1.messages && typeof level1.messages === 'object') {
    return level1.messages;
  }
  if (level1.data && typeof level1.data === 'object') {
    return level1.data.translations || level1.data;
  }
  return level1;
};

const refreshDynamicStores = async () => {
  try {
    const { useAuthStore } = require('./authStore');
    if (!useAuthStore.getState().isAuthenticated) return;

    const { useHomeStore } = require('./homeStore');
    const { useProfileStore } = require('./profileStore');
    const { useKundaliStore } = require('./kundaliStore');
    const { useReportsStore } = require('./reportsStore');
    const { useGuidanceStore } = require('./guidanceStore');
    const { useNumerologyStore } = require('./numerologyStore');

    useGuidanceStore.getState().clearForecasts?.();

    const activeProfileId =
      useProfileStore.getState().activeProfileId ||
      useAuthStore.getState().activeProfileId ||
      null;

    await Promise.allSettled([
      useHomeStore.getState().fetchDashboard?.(),
      useProfileStore.getState().fetchProfiles?.(),
      useKundaliStore.getState().fetchAllKundaliData?.(activeProfileId),
      useReportsStore.getState().fetchCatalog?.(),
      useGuidanceStore.getState().fetchForecast?.('today', activeProfileId),
      useNumerologyStore.getState().fetchProfile?.(activeProfileId),
    ]);
  } catch (err) {
    console.warn('[LanguageStore] Dynamic store refresh warning:', err?.message);
  }
};

export const useLanguageStore = create((set, get) => ({
  language: DEFAULT_LANGUAGE,
  remoteTranslations: {},
  remoteTranslationsByLang: {},
  isHydrated: false,
  isChangingLanguage: false,
  error: null,

  /**
   * Initialize language from AsyncStorage on app launch and sync backend translations.
   */
  initLanguage: async () => {
    try {
      const savedLang = await storageService.getItem(STORAGE_KEYS.APP_LANGUAGE);
      const code = normalizeLanguageCode(savedLang || DEFAULT_LANGUAGE);
      setCurrentLanguage(code);

      let cachedRemote = {};
      try {
        const storedRemote = await storageService.getItem(`${REMOTE_CACHE_PREFIX}${code}`);
        if (storedRemote && typeof storedRemote === 'object') {
          cachedRemote = storedRemote;
        }
      } catch {}

      set((state) => ({
        language: code,
        remoteTranslations: cachedRemote,
        remoteTranslationsByLang: {
          ...state.remoteTranslationsByLang,
          [code]: cachedRemote,
        },
        isHydrated: true,
      }));

      // Fetch latest remote translations in background
      get().fetchTranslations(code).catch(() => {});
      return code;
    } catch (err) {
      console.warn('[LanguageStore] initLanguage warning:', err?.message);
      setCurrentLanguage(DEFAULT_LANGUAGE);
      set({ language: DEFAULT_LANGUAGE, isHydrated: true });
      return DEFAULT_LANGUAGE;
    }
  },

  /**
   * Fetch dynamic translation bundle from GET /api/v1/i18n/translations?lang=<code>
   */
  fetchTranslations: async (langCode) => {
    const code = normalizeLanguageCode(langCode || get().language);
    try {
      const response = await i18nApi.getTranslations(code);
      const bundle = unwrapTranslationsPayload(response);

      if (bundle && typeof bundle === 'object' && Object.keys(bundle).length > 0) {
        await storageService.setItem(`${REMOTE_CACHE_PREFIX}${code}`, bundle);
        set((state) => ({
          remoteTranslations: state.language === code ? bundle : state.remoteTranslations,
          remoteTranslationsByLang: {
            ...state.remoteTranslationsByLang,
            [code]: bundle,
          },
          error: null,
        }));
      }
      return { success: true, data: bundle };
    } catch (err) {
      console.warn(`[LanguageStore] fetchTranslations (${code}) warning:`, err?.message);
      return { success: false, error: err?.message };
    }
  },

  /**
   * Change application language:
   * - Updates active language state immediately
   * - Persists selection in AsyncStorage
   * - Fetches /i18n/translations?lang=<code>
   * - Refreshes dynamic backend data in the newly selected language
   */
  setLanguage: async (langCode) => {
    const code = normalizeLanguageCode(langCode);
    setCurrentLanguage(code);

    const cached = get().remoteTranslationsByLang[code] || {};
    set({
      language: code,
      remoteTranslations: cached,
      isChangingLanguage: true,
      error: null,
    });

    try {
      await storageService.setItem(STORAGE_KEYS.APP_LANGUAGE, code);

      if (!cached || Object.keys(cached).length === 0) {
        const storedRemote = await storageService.getItem(`${REMOTE_CACHE_PREFIX}${code}`);
        if (storedRemote && typeof storedRemote === 'object') {
          set((state) => ({
            remoteTranslations: state.language === code ? storedRemote : state.remoteTranslations,
            remoteTranslationsByLang: {
              ...state.remoteTranslationsByLang,
              [code]: storedRemote,
            },
          }));
        }
      }

      await Promise.allSettled([
        get().fetchTranslations(code),
        refreshDynamicStores(),
      ]);

      set({ isChangingLanguage: false });
      return { success: true, language: code };
    } catch (err) {
      console.warn('[LanguageStore] setLanguage warning:', err?.message);
      set({ isChangingLanguage: false, error: err?.message || null });
      return { success: false, language: code, error: err?.message };
    }
  },
}));

export default useLanguageStore;
