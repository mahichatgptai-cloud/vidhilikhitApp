/**
 * Vidhilikhit Complete Numerology Report PDF & API Service
 * Orchestrates POST /numerology/report/generate + GET /numerology/report/:reportId
 * and executes native PDF download & FileProvider share matching Kundali format.
 */

import numerologyApi from '../api/managers/numerologyApi';
import { useNumerologyStore } from '../store/numerologyStore';
import { useProfileStore } from '../store/profileStore';
import { useAuthStore } from '../store/authStore';
import { getCurrentLanguage } from '../i18n/languageState';
import { generateNumerologyReportHtml } from './numerologyReportHtmlGenerator';
import {
  executeReportPdfDownload,
  executeReportPdfShare,
  sanitizeReportFileName,
} from './reportHtmlShared';

export function buildNumerologyReportFileName(fullName) {
  return sanitizeReportFileName(fullName || 'user', 'numerologyReport');
}

export const numerologyReportPdfService = {
  /**
   * Generate (if needed) and retrieve the complete 22-section Chaldean Numerology report JSON.
   */
  async getOrGenerateReport(options = {}) {
    const lang = options.language || getCurrentLanguage() || 'en';
    const store = useNumerologyStore.getState();

    if (options.reportId && !options.forceRegenerate) {
      const res = await store.fetchReport(options.reportId, { lang });
      if (res?.success && res?.data?.sections) {
        return res.data;
      }
      if (!res?.success) {
        throw new Error(res?.error || 'Could not load numerology report');
      }
    }

    if (
      !options.forceRegenerate &&
      store.reportData?.sections &&
      store.reportData.language === lang
    ) {
      return store.reportData;
    }

    if (!options.forceRegenerate && store.reportData?.reportId) {
      const res = await store.fetchReport(store.reportData.reportId, { lang });
      if (res?.success && res?.data?.sections) {
        return res.data;
      }
    }

    const activeProfile = useProfileStore.getState().activeProfile;
    const authUser = useAuthStore.getState().user;
    const numProfile = store.profile || {};

    const fullName =
      options.fullName ||
      numProfile.fullName ||
      store.fullNameInput ||
      activeProfile?.fullName ||
      activeProfile?.name ||
      authUser?.fullName ||
      '';

    const dob =
      options.dob ||
      numProfile.dob ||
      store.dobInput ||
      activeProfile?.dob ||
      authUser?.birthDetails?.dob ||
      authUser?.dob ||
      '';

    if (!fullName || !dob) {
      throw new Error('Full English name and complete Date of Birth are required to generate your Numerology report.');
    }

    const nameUsedForCalculation =
      options.nameUsedForCalculation ||
      String(fullName).trim().toUpperCase();

    const payload = {
      profileId: options.profileId || useProfileStore.getState().activeProfileId || useAuthStore.getState().activeProfileId || undefined,
      fullName: String(fullName).trim(),
      nameUsedForCalculation,
      dob: String(dob).trim(),
      gender: options.gender || activeProfile?.gender || authUser?.gender || undefined,
      targetDate: new Date().toISOString().slice(0, 10),
      system: 'chaldean',
      language: lang,
      includeNameOptimization: true,
      includePdf: true,
    };

    const result = await store.generateAndFetchReport(payload, { lang });
    if (!result?.success || !result?.data) {
      throw new Error(result?.error || 'Failed to generate numerology report');
    }
    return result.data;
  },

  async downloadReportPdf(options = {}) {
    const activeLang = options.reportData?.language || options.language || getCurrentLanguage() || 'en';
    const data = options.reportData || (await this.getOrGenerateReport({ ...options, language: activeLang }));
    const s1 = data?.sections?.['1_personalDetails'] || {};
    const fullName = s1.fullName || options.fullName || data.fullName || 'User';
    const fileName = buildNumerologyReportFileName(fullName);
    const html = generateNumerologyReportHtml(data, { language: activeLang });

    return executeReportPdfDownload({
      html,
      fileName,
      reportLabel: 'Numerology Report',
      activeLang,
      backendPdfStatusFn: data?.reportId
        ? () => numerologyApi.getReportPdfStatus(data.reportId, { lang: activeLang })
        : null,
    });
  },

  async shareReportPdf(options = {}) {
    const activeLang = options.reportData?.language || options.language || getCurrentLanguage() || 'en';
    const data = options.reportData || (await this.getOrGenerateReport({ ...options, language: activeLang }));
    const s1 = data?.sections?.['1_personalDetails'] || {};
    const s3 = data?.sections?.['3_psychicNumberAnalysis'] || {};
    const s4 = data?.sections?.['4_destinyNumberAnalysis'] || {};
    const s5 = data?.sections?.['5_nameNumerology'] || {};
    const fullName = s1.fullName || options.fullName || data.fullName || 'User';
    const fileName = buildNumerologyReportFileName(fullName);
    const html = generateNumerologyReportHtml(data, { language: activeLang });

    return executeReportPdfShare({
      html,
      fileName,
      shareTitle: `${fullName} — Complete Numerology Report`,
      shareMessage: `Vidhilikhit Chaldean Numerology Report for ${fullName} (Mulank ${s3.number ?? '—'}, Destiny ${s4.number ?? '—'}, Name ${s5.finalNameNumber ?? '—'})\nwww.vidhilikhit.net`,
      shareUrl: `https://www.vidhilikhit.net`,
    });
  },
};

export default numerologyReportPdfService;
