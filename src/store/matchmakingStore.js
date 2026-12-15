/**
 * Matchmaking State Store (Flow 5)
 */

import { create } from 'zustand';
import matchmakingApi from '../api/managers/matchmakingApi';

export const useMatchmakingStore = create((set, get) => ({
  lastMatchResult: null,
  lastCoupleInputs: null,
  matchDetails: null,
  reportData: null,
  reportMeta: null,
  savedReports: [],
  isReportLoading: false,
  reportError: null,
  isLoading: false,
  error: null,

  /**
   * Calculate compatibility between 2 persons
   * Accepts (person1, person2) or single payload { person1, person2 }
   */
  calculateCompatibility: async (person1OrPayload, maybePerson2 = null) => {
    set({ isLoading: true, error: null });
    try {
      const coupleInputs = maybePerson2
        ? { person1: person1OrPayload, person2: maybePerson2 }
        : (person1OrPayload?.person1 && person1OrPayload?.person2
          ? { person1: person1OrPayload.person1, person2: person1OrPayload.person2 }
          : get().lastCoupleInputs);
      const response = await matchmakingApi.calculateCompatibility(person1OrPayload, maybePerson2);
      const data = response?.data || response;
      set({ lastMatchResult: data, lastCoupleInputs: coupleInputs, isLoading: false });
      return { success: true, data };
    } catch (error) {
      console.error('[MatchmakingStore] calculateCompatibility error:', error);
      set({ isLoading: false, error: error.message });
      return { success: false, error: error.message };
    }
  },

  /**
   * Fetch detailed Ashtakoota analysis for a matchId
   * @param {string} matchId
   */
  fetchMatchDetails: async (matchId) => {
    set({ isLoading: true, error: null });
    try {
      const response = await matchmakingApi.getDetailedAnalysis(matchId);
      const data = response?.data || response;
      set({ matchDetails: data, isLoading: false });
      return { success: true, data };
    } catch (error) {
      console.error('[MatchmakingStore] fetchMatchDetails error:', error);
      set({ isLoading: false, error: error.message });
      return { success: false, error: error.message };
    }
  },

  /**
   * Generate and retrieve the complete 26-section Advanced Matchmaking Report
   */
  generateAndFetchReport: async (payload = {}, params = {}) => {
    set({ isReportLoading: true, reportError: null });
    try {
      const genRes = await matchmakingApi.generateReport(payload);
      const genData = genRes?.data?.data ?? genRes?.data ?? genRes;

      let fullReport = genData?.sections ? genData : null;
      const reportId = genData?.reportId || payload?.reportId;

      if (!fullReport && reportId) {
        const repRes = await matchmakingApi.getReport(reportId, params);
        fullReport = repRes?.data?.data ?? repRes?.data ?? repRes;
      }

      set({
        reportMeta: genData,
        reportData: fullReport,
        isReportLoading: false,
      });
      return { success: true, data: fullReport, meta: genData };
    } catch (error) {
      console.error('[MatchmakingStore] generateAndFetchReport error:', error);
      const message = error.message || 'Could not generate matchmaking report.';
      set({ isReportLoading: false, reportError: message });
      return { success: false, error: message };
    }
  },

  fetchReport: async (reportId, params = {}) => {
    set({ isReportLoading: true, reportError: null });
    try {
      const repRes = await matchmakingApi.getReport(reportId, params);
      const data = repRes?.data?.data ?? repRes?.data ?? repRes;
      set({ reportData: data, isReportLoading: false });
      return { success: true, data };
    } catch (error) {
      console.error('[MatchmakingStore] fetchReport error:', error);
      const message = error.message || 'Could not fetch matchmaking report.';
      set({ isReportLoading: false, reportError: message });
      return { success: false, error: message };
    }
  },

  fetchSavedReports: async (params = {}) => {
    try {
      const res = await matchmakingApi.listReports(params);
      const data = res?.data?.data ?? res?.data ?? res;
      const reports = Array.isArray(data?.reports) ? data.reports : (Array.isArray(data) ? data : []);
      set({ savedReports: reports });
      return { success: true, data: reports };
    } catch (error) {
      console.warn('[MatchmakingStore] fetchSavedReports error:', error.message);
      return { success: false, error: error.message };
    }
  },
}));

export default useMatchmakingStore;
