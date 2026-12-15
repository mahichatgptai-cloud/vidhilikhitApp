/**
 * Multi-language (i18n) unit tests covering all 13 supported languages,
 * translation resolution, language store persistence/API sync, and Axios
 * Accept-Language + ?lang= request interception.
 */

import axios from 'axios';
import {
  SUPPORTED_LANGUAGES,
  SUPPORTED_LANGUAGE_CODES,
  normalizeLanguageCode,
  getLanguageMeta,
} from '../src/i18n/languages';
import { LOCALES, translateKey, translateDynamic } from '../src/i18n';
import { getCurrentLanguage, setCurrentLanguage } from '../src/i18n/languageState';
import { useLanguageStore } from '../src/store/languageStore';
import i18nApi from '../src/api/managers/i18nApi';
import apiClient from '../src/api/client/apiClient';
import { setupInterceptors } from '../src/api/client/interceptors';
import * as apiEncryptionService from '../src/services/apiEncryptionService';

jest.mock('@react-native-async-storage/async-storage', () => {
  const store = {};
  return {
    __esModule: true,
    default: {
      getItem: jest.fn(async (key) => (key in store ? store[key] : null)),
      setItem: jest.fn(async (key, value) => {
        store[key] = value;
      }),
      removeItem: jest.fn(async (key) => {
        delete store[key];
      }),
      multiRemove: jest.fn(async (keys) => {
        keys.forEach((k) => delete store[k]);
      }),
      clear: jest.fn(async () => {
        Object.keys(store).forEach((k) => delete store[k]);
      }),
    },
  };
});

const collectLeafKeys = (obj, prefix = '') => {
  const keys = [];
  Object.entries(obj || {}).forEach(([k, v]) => {
    const full = prefix ? `${prefix}.${k}` : k;
    if (v && typeof v === 'object' && !Array.isArray(v)) {
      keys.push(...collectLeafKeys(v, full));
    } else {
      keys.push(full);
    }
  });
  return keys;
};

describe('Vidhilikhit Multi-Language Support (i18n)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    setCurrentLanguage('en');
    useLanguageStore.setState({
      language: 'en',
      remoteTranslations: {},
      remoteTranslationsByLang: {},
      isHydrated: false,
      isChangingLanguage: false,
      error: null,
    });
  });

  test('supports all 13 required languages and has complete locale keys', () => {
    const expectedCodes = [
      'en', 'mr', 'hi', 'gu', 'bn', 'ta', 'te', 'kn', 'ml', 'pa', 'or', 'as', 'ur',
    ];
    expect(SUPPORTED_LANGUAGES).toHaveLength(13);
    expect(SUPPORTED_LANGUAGE_CODES).toEqual(expectedCodes);

    const englishKeys = collectLeafKeys(LOCALES.en).sort();
    expectedCodes.forEach((code) => {
      const locale = LOCALES[code];
      expect(locale).toBeDefined();
      expect(collectLeafKeys(locale).sort()).toEqual(englishKeys);
      expect(Array.isArray(locale.months)).toBe(true);
      expect(locale.months).toHaveLength(12);
      expect(Array.isArray(locale.weekdaysShort)).toBe(true);
      expect(locale.weekdaysShort).toHaveLength(7);
    });

    expect(getLanguageMeta('ur').isRTL).toBe(true);
    expect(getLanguageMeta('mr').nativeName).toBe('मराठी');
  });

  test('normalizes language variants and resolves static + remote + interpolated translations', () => {
    expect(normalizeLanguageCode('mr-IN')).toBe('mr');
    expect(normalizeLanguageCode('HI')).toBe('hi');
    expect(normalizeLanguageCode('xx-unknown')).toBe('en');

    expect(translateKey('nav.home', null, 'mr')).toBe('होम');
    expect(translateKey('nav.more', null, 'hi')).toBe('अधिक');
    expect(translateKey('nav.match', null, 'hi')).toBe('मिलान');

    // Interpolation
    expect(translateKey('more.welcome', { name: 'Riya' }, 'en')).toContain('Riya');

    // Remote backend translations override static frontend labels
    const remote = {
      nav: { home: 'माझे घर' },
      grahas: { Sun: 'सूर्य' },
    };
    expect(translateKey('nav.home', null, 'mr', remote)).toBe('माझे घर');
    expect(translateDynamic('Sun', 'grahas', remote)).toBe('सूर्य');
    expect(translateDynamic('UnmappedTerm', 'grahas', remote)).toBe('UnmappedTerm');
  });

  test('i18nApi calls GET /i18n/translations with ?lang= and Accept-Language header', async () => {
    const getSpy = jest.spyOn(apiClient, 'get').mockResolvedValue({
      data: { translations: { greeting: 'नमस्कार' } },
    });

    const res = await i18nApi.getTranslations('mr');

    expect(getSpy).toHaveBeenCalledWith(
      '/i18n/translations',
      expect.objectContaining({
        params: { lang: 'mr' },
        headers: { 'Accept-Language': 'mr' },
      })
    );
    expect(res.data.translations.greeting).toBe('नमस्कार');
    getSpy.mockRestore();
  });

  test('setLanguage updates active language, fetches translations, and configures Axios interceptor', async () => {
    const getSpy = jest.spyOn(apiClient, 'get').mockResolvedValue({
      data: { translations: { 'nav.kundali': 'कुंडली (API)' } },
    });

    const result = await useLanguageStore.getState().setLanguage('mr');

    expect(result.success).toBe(true);
    expect(useLanguageStore.getState().language).toBe('mr');
    expect(getCurrentLanguage()).toBe('mr');
    expect(translateKey('nav.kundali')).toBe('कुंडली (API)');

    // Verify Axios request interceptor adds Accept-Language, ?lang=, and X-Encrypted-Key
    const crypto = require('crypto');
    const { publicKey } = crypto.generateKeyPairSync('rsa', {
      modulusLength: 2048,
      publicKeyEncoding: { type: 'spki', format: 'pem' },
      privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
    });
    const pubKeySpy = jest
      .spyOn(apiEncryptionService, 'getApiPublicKey')
      .mockResolvedValue(publicKey);

    const testAxios = axios.create();
    setupInterceptors(testAxios);
    const reqHandler = testAxios.interceptors.request.handlers[0].fulfilled;

    const autoConfig = await reqHandler({
      method: 'get',
      url: '/kundali/grahas',
      headers: {},
    });
    expect(autoConfig.headers['Accept-Language']).toBe('mr');
    expect(autoConfig.params.lang).toBe('mr');
    expect(typeof autoConfig.headers['X-Encrypted-Key']).toBe('string');

    // Verify explicit ?lang=hi is respected
    const explicitConfig = await reqHandler({
      method: 'get',
      url: '/kundali/grahas?lang=hi',
      headers: {},
    });
    expect(explicitConfig.headers['Accept-Language']).toBe('mr');
    expect(explicitConfig.params?.lang).toBeUndefined();
    expect(typeof explicitConfig.headers['X-Encrypted-Key']).toBe('string');

    pubKeySpy.mockRestore();
    getSpy.mockRestore();
  });
});
