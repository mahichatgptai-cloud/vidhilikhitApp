/**
 * Kundali State Store (Flow 4 & Flow 10 Enhanced)
 */

import { create } from 'zustand';
import kundaliApi from '../api/managers/kundaliApi';
import { useAuthStore } from './authStore';
import { useProfileStore } from './profileStore';
import { getCurrentLanguage } from '../i18n/languageState';

export const useKundaliStore = create((set, get) => ({
  overview: null,
  grahas: [],
  bhavas: [],
  vargas: [],
  yogas: [],
  dasha: null,
  strengths: null,
  transits: null,
  kp: null,
  ashtakavarga: null,
  doshas: null,
  recommendations: null,
  reportJob: null,
  reportHistory: [],
  chartStyle: 'north', // 'north' | 'south'
  fetchedLanguage: null,
  fetchedProfileId: null,
  isLoading: false,
  error: null,

  setChartStyle: (style) => set({ chartStyle: style }),

  /**
   * Fetch complete Kundali data for active profile across all 12 endpoints in parallel
   */
  fetchAllKundaliData: async (profileId = null, chartStyle = null) => {
    const style = chartStyle || get().chartStyle || 'north';
    const requestLanguage = getCurrentLanguage() || 'en';
    const activeProfileId =
      profileId ||
      useProfileStore.getState().activeProfileId ||
      useAuthStore.getState().activeProfileId ||
      useAuthStore.getState().user?.activeProfileId ||
      null;

    set({ isLoading: true, error: null });

    try {
      const [
        overviewRes,
        grahasRes,
        bhavasRes,
        vargasRes,
        yogasRes,
        dashaRes,
        strengthsRes,
        transitsRes,
        kpRes,
        ashtakavargaRes,
        doshasRes,
        recommendationsRes,
      ] = await Promise.allSettled([
        kundaliApi.getOverview(style, activeProfileId),
        kundaliApi.getGrahas(activeProfileId),
        kundaliApi.getBhavas(activeProfileId),
        kundaliApi.getVargas(activeProfileId),
        kundaliApi.getYogas(activeProfileId),
        kundaliApi.getDasha(activeProfileId),
        kundaliApi.getStrengths(activeProfileId),
        kundaliApi.getTransits(activeProfileId),
        kundaliApi.getKp(activeProfileId),
        kundaliApi.getAshtakavarga(activeProfileId),
        kundaliApi.getDoshas(activeProfileId),
        kundaliApi.getRecommendations(activeProfileId),
      ]);

      const overview =
        overviewRes.status === 'fulfilled'
          ? overviewRes.value?.data || overviewRes.value
          : null;

      const grahas =
        grahasRes.status === 'fulfilled'
          ? grahasRes.value?.data?.grahas || grahasRes.value?.grahas || []
          : [];

      const bhavas =
        bhavasRes.status === 'fulfilled'
          ? bhavasRes.value?.data?.bhavas || bhavasRes.value?.bhavas || []
          : [];

      const vargas =
        vargasRes.status === 'fulfilled'
          ? vargasRes.value?.data?.vargas || vargasRes.value?.vargas || []
          : [];

      const yogas =
        yogasRes.status === 'fulfilled'
          ? yogasRes.value?.data?.yogas || yogasRes.value?.yogas || []
          : [];

      const dasha =
        dashaRes.status === 'fulfilled'
          ? dashaRes.value?.data || dashaRes.value
          : null;

      const strengths =
        strengthsRes.status === 'fulfilled'
          ? strengthsRes.value?.data || strengthsRes.value
          : null;

      const transits =
        transitsRes.status === 'fulfilled'
          ? transitsRes.value?.data || transitsRes.value
          : null;

      const kp =
        kpRes.status === 'fulfilled'
          ? kpRes.value?.data || kpRes.value
          : null;

      const ashtakavarga =
        ashtakavargaRes.status === 'fulfilled'
          ? ashtakavargaRes.value?.data || ashtakavargaRes.value
          : null;

      const doshas =
        doshasRes.status === 'fulfilled'
          ? doshasRes.value?.data || doshasRes.value
          : null;

      const recommendations =
        recommendationsRes.status === 'fulfilled'
          ? recommendationsRes.value?.data || recommendationsRes.value
          : null;

      set({
        overview,
        grahas,
        bhavas,
        vargas,
        yogas,
        dasha,
        strengths,
        transits,
        kp,
        ashtakavarga,
        doshas,
        recommendations,
        chartStyle: style,
        fetchedLanguage: requestLanguage,
        fetchedProfileId: activeProfileId || null,
        isLoading: false,
      });

      return {
        success: true,
        overview,
        grahas,
        bhavas,
        vargas,
        yogas,
        dasha,
        strengths,
        transits,
        kp,
        ashtakavarga,
        doshas,
        recommendations,
      };
    } catch (error) {
      console.error('[KundaliStore] fetchAllKundaliData error:', error);
      set({ isLoading: false, error: error.message });
      return { success: false, error: error.message };
    }
  },

  fetchOverview: async (style = 'north', profileId = null) => {
    try {
      const pId = profileId || useProfileStore.getState().activeProfileId || useAuthStore.getState().activeProfileId;
      const res = await kundaliApi.getOverview(style, pId);
      const data = res?.data || res;
      set({ overview: data, chartStyle: style });
      return data;
    } catch (err) {
      console.warn('[KundaliStore] fetchOverview error:', err.message);
    }
  },

  fetchGrahas: async (profileId = null) => {
    try {
      const pId = profileId || useProfileStore.getState().activeProfileId || useAuthStore.getState().activeProfileId;
      const res = await kundaliApi.getGrahas(pId);
      const list = res?.data?.grahas || res?.grahas || [];
      set({ grahas: list });
      return list;
    } catch (err) {
      console.warn('[KundaliStore] fetchGrahas error:', err.message);
    }
  },

  fetchBhavas: async (profileId = null) => {
    try {
      const pId = profileId || useProfileStore.getState().activeProfileId || useAuthStore.getState().activeProfileId;
      const res = await kundaliApi.getBhavas(pId);
      const list = res?.data?.bhavas || res?.bhavas || [];
      set({ bhavas: list });
      return list;
    } catch (err) {
      console.warn('[KundaliStore] fetchBhavas error:', err.message);
    }
  },

  fetchVargas: async (profileId = null) => {
    try {
      const pId = profileId || useProfileStore.getState().activeProfileId || useAuthStore.getState().activeProfileId;
      const res = await kundaliApi.getVargas(pId);
      const list = res?.data?.vargas || res?.vargas || [];
      set({ vargas: list });
      return list;
    } catch (err) {
      console.warn('[KundaliStore] fetchVargas error:', err.message);
    }
  },

  fetchYogas: async (profileId = null) => {
    try {
      const pId = profileId || useProfileStore.getState().activeProfileId || useAuthStore.getState().activeProfileId;
      const res = await kundaliApi.getYogas(pId);
      const list = res?.data?.yogas || res?.yogas || [];
      set({ yogas: list });
      return list;
    } catch (err) {
      console.warn('[KundaliStore] fetchYogas error:', err.message);
    }
  },

  fetchDasha: async (profileId = null) => {
    try {
      const pId = profileId || useProfileStore.getState().activeProfileId || useAuthStore.getState().activeProfileId;
      const res = await kundaliApi.getDasha(pId);
      const data = res?.data || res;
      set({ dasha: data });
      return data;
    } catch (err) {
      console.warn('[KundaliStore] fetchDasha error:', err.message);
    }
  },

  fetchStrengths: async (profileId = null) => {
    try {
      const pId = profileId || useProfileStore.getState().activeProfileId || useAuthStore.getState().activeProfileId;
      const res = await kundaliApi.getStrengths(pId);
      const data = res?.data || res;
      set({ strengths: data });
      return data;
    } catch (err) {
      console.warn('[KundaliStore] fetchStrengths error:', err.message);
    }
  },

  fetchTransits: async (profileId = null, asOf = null) => {
    try {
      const pId = profileId || useProfileStore.getState().activeProfileId || useAuthStore.getState().activeProfileId;
      const res = await kundaliApi.getTransits(pId, asOf);
      const data = res?.data || res;
      set({ transits: data });
      return data;
    } catch (err) {
      console.warn('[KundaliStore] fetchTransits error:', err.message);
    }
  },

  fetchKp: async (profileId = null) => {
    try {
      const pId = profileId || useProfileStore.getState().activeProfileId || useAuthStore.getState().activeProfileId;
      const res = await kundaliApi.getKp(pId);
      const data = res?.data || res;
      set({ kp: data });
      return data;
    } catch (err) {
      console.warn('[KundaliStore] fetchKp error:', err.message);
    }
  },

  fetchAshtakavarga: async (profileId = null) => {
    try {
      const pId = profileId || useProfileStore.getState().activeProfileId || useAuthStore.getState().activeProfileId;
      const res = await kundaliApi.getAshtakavarga(pId);
      const data = res?.data || res;
      set({ ashtakavarga: data });
      return data;
    } catch (err) {
      console.warn('[KundaliStore] fetchAshtakavarga error:', err.message);
    }
  },

  fetchDoshas: async (profileId = null, asOf = null) => {
    try {
      const pId = profileId || useProfileStore.getState().activeProfileId || useAuthStore.getState().activeProfileId;
      const res = await kundaliApi.getDoshas(pId, asOf);
      const data = res?.data || res;
      set({ doshas: data });
      return data;
    } catch (err) {
      console.warn('[KundaliStore] fetchDoshas error:', err.message);
    }
  },

  fetchRecommendations: async (profileId = null) => {
    try {
      const pId = profileId || useProfileStore.getState().activeProfileId || useAuthStore.getState().activeProfileId;
      const res = await kundaliApi.getRecommendations(pId);
      const data = res?.data || res;
      set({ recommendations: data });
      return data;
    } catch (err) {
      console.warn('[KundaliStore] fetchRecommendations error:', err.message);
    }
  },

  /**
   * Flow 10: Generate Full Kundali PDF Report via Backend Async Job
   */
  generateFullPdfReport: async (options = {}) => {
    const activeProfileId =
      options.profileId ||
      useProfileStore.getState().activeProfileId ||
      useAuthStore.getState().activeProfileId ||
      null;

    const payload = {
      profileId: activeProfileId,
      chartStyle: options.chartStyle || 'north_indian',
      language: options.language || getCurrentLanguage() || 'en',
      format: 'pdf',
      asOfDate: options.asOfDate || new Date().toISOString().slice(0, 10),
      includeSections: options.includeSections || [
        'basic_details',
        'panchang',
        'avakhada',
        'birth_charts',
        'planetary_positions',
        'vimshottari_dasha',
        'transit_charts',
        'shadbala_bhavbala',
        'kp_astrology',
        'ashtakavarga',
        'divisional_charts',
        'yoga_combinations',
        'rudraksha',
        'gemstones',
        'dosha_analysis',
      ],
      options: {
        includeOuterPlanets: true,
        includeInterpretations: true,
        includeCharts: true,
        ...options.options,
      },
    };

    try {
      const res = await kundaliApi.generateFullReport(payload);
      const jobData = res?.data || res;
      set({ reportJob: jobData });
      return jobData;
    } catch (err) {
      console.error('[KundaliStore] generateFullPdfReport error:', err);
      throw err;
    }
  },

  checkReportStatus: async (reportId) => {
    try {
      const res = await kundaliApi.getReportStatus(reportId);
      return res?.data || res;
    } catch (err) {
      console.warn('[KundaliStore] checkReportStatus error:', err.message);
      throw err;
    }
  },
}));

export default useKundaliStore;
