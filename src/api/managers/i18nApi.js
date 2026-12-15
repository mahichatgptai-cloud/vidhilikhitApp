/**
 * Internationalization (i18n) API Manager
 * Fetches dynamic translation bundles from /api/v1/i18n/translations?lang=<code>
 */

import apiClient from '../client/apiClient';
import { I18N_ENDPOINTS } from '../endpoints/i18nEndpoints';
import { normalizeLanguageCode } from '../../i18n/languages';

export const i18nApi = {
  /**
   * Fetch dynamic translations for a selected language
   * GET /api/v1/i18n/translations?lang=mr
   * @param {string} lang
   */
  async getTranslations(lang = 'en') {
    const code = normalizeLanguageCode(lang);
    return await apiClient.get(I18N_ENDPOINTS.TRANSLATIONS, {
      params: { lang: code },
      headers: {
        'Accept-Language': code,
      },
      apiName: `Fetch i18n Translations (${code})`,
    });
  },
};

export default i18nApi;
