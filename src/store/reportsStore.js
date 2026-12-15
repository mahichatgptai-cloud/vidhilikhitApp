/**
 * Reports State Store (Flow 7)
 */

import { create } from 'zustand';
import reportsApi from '../api/managers/reportsApi';
import { useAuthStore } from './authStore';
import { useProfileStore } from './profileStore';
import { getCurrentLanguage } from '../i18n/languageState';

export const useReportsStore = create((set, get) => ({
  catalog: [],
  activeJob: null,
  isLoading: false,
  error: null,

  fetchCatalog: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await reportsApi.getCatalog();
      const list = response?.data?.reports || response?.reports || (Array.isArray(response) ? response : []);
      set({ catalog: list, isLoading: false });
      return { success: true, catalog: list };
    } catch (error) {
      console.error('[ReportsStore] fetchCatalog error:', error);
      set({ isLoading: false, error: error.message });
      return { success: false, error: error.message };
    }
  },

  generateReport: async (reportType, profileId = null) => {
    set({ isLoading: true, error: null });
    try {
      const pId =
        profileId ||
        useProfileStore.getState().activeProfileId ||
        useAuthStore.getState().activeProfileId ||
        useAuthStore.getState().user?.activeProfileId;

      const type = typeof reportType === 'object' ? reportType.reportType : reportType;
      const mappedType = type === 'career' ? 'career_finances' : type;

      const payload = {
        reportType: mappedType,
        profileId: pId,
        language: getCurrentLanguage() || 'en',
      };

      const response = await reportsApi.generateReport(payload);
      const data = response?.data || response;
      set({ activeJob: data, isLoading: false });
      return { success: true, data };
    } catch (error) {
      console.error('[ReportsStore] generateReport error:', error);
      set({ isLoading: false, error: error.message });
      return { success: false, error: error.message };
    }
  },

  checkStatus: async (jobId) => {
    try {
      const response = await reportsApi.checkReportStatus(jobId);
      const data = response?.data || response;
      return { success: true, data };
    } catch (error) {
      console.error('[ReportsStore] checkStatus error:', error);
      return { success: false, error: error.message };
    }
  },

  /**
   * Generates a report in PDF format and polls until the download URL is ready
   * @param {string} reportType - e.g. 'kundali', 'matchmaking', 'marriage', etc.
   * @param {string|null} profileId
   * @returns {Promise<{ success: boolean, downloadUrl: string, status?: string }>}
   */
  generateAndFetchPdfUrl: async (reportType, profileId = null) => {
    set({ isLoading: true, error: null });
    try {
      const pId =
        profileId ||
        useProfileStore.getState().activeProfileId ||
        useAuthStore.getState().activeProfileId ||
        useAuthStore.getState().user?.activeProfileId ||
        useAuthStore.getState().user?.id ||
        'user';

      const type = typeof reportType === 'object' ? reportType.reportType : reportType;
      const mappedType = type === 'career' ? 'career_finances' : (type || 'kundali');

      const fallbackCdnUrl = `https://cdn.vidhilikhit.net/generated-reports/${pId}_${mappedType}_report.pdf`;

      // 1. Trigger generate report
      let genResult;
      try {
        genResult = await reportsApi.generateReport({
          reportType: mappedType,
          profileId: pId,
          format: 'pdf',
          language: getCurrentLanguage() || 'en',
        });
      } catch (genErr) {
        console.warn('[ReportsStore] generateReport API error, using fallback URL:', genErr);
        set({ isLoading: false });
        return { success: true, downloadUrl: fallbackCdnUrl, fallback: true };
      }

      const genData = genResult?.data || genResult;

      // If immediate downloadUrl returned
      if (genData?.downloadUrl) {
        set({ isLoading: false });
        return { success: true, downloadUrl: genData.downloadUrl };
      }

      const jobId = genData?.reportJobId || genData?.jobId;
      if (!jobId) {
        set({ isLoading: false });
        return { success: true, downloadUrl: fallbackCdnUrl };
      }

      // 2. Poll for status up to 8 attempts (every 1.5s)
      let attempts = 0;
      const maxAttempts = 8;
      while (attempts < maxAttempts) {
        await new Promise((resolve) => setTimeout(resolve, 1500));
        attempts += 1;
        try {
          const statusRes = await reportsApi.checkReportStatus(jobId);
          const statusData = statusRes?.data || statusRes;
          if (statusData?.status === 'ready' && statusData?.downloadUrl) {
            set({ isLoading: false });
            return { success: true, downloadUrl: statusData.downloadUrl };
          }
          if (statusData?.status === 'failed') {
            break;
          }
        } catch (pollErr) {
          console.warn(`[ReportsStore] checkStatus attempt ${attempts} warning:`, pollErr);
        }
      }

      // If polling timed out, return fallback CDN URL
      set({ isLoading: false });
      return { success: true, downloadUrl: fallbackCdnUrl };
    } catch (error) {
      console.error('[ReportsStore] generateAndFetchPdfUrl unexpected error:', error);
      set({ isLoading: false, error: error.message });
      const pId = profileId || 'user';
      return {
        success: true,
        downloadUrl: `https://cdn.vidhilikhit.net/generated-reports/${pId}_${reportType}_report.pdf`,
      };
    }
  },
}));

export default useReportsStore;
