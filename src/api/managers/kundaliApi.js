/**
 * Kundali API Manager (Flow 4 & Flow 10)
 * Supports both object params and positional params
 */

import apiClient from '../client/apiClient';
import { KUNDALI_ENDPOINTS } from '../endpoints/kundaliEndpoints';

export const kundaliApi = {
  /**
   * 4.1 Kundali Overview & Chart
   */
  async getOverview(optionsOrStyle = 'north', maybeProfileId = null) {
    let chartStyle = 'north_indian';
    let profileId = null;

    if (typeof optionsOrStyle === 'object' && optionsOrStyle !== null) {
      chartStyle = optionsOrStyle.chartStyle || 'north_indian';
      profileId = optionsOrStyle.profileId || null;
    } else if (typeof optionsOrStyle === 'string') {
      chartStyle = optionsOrStyle.includes('south') ? 'south_indian' : 'north_indian';
      profileId = maybeProfileId;
    }

    const params = { chartStyle, nodeCalculationMode: 'MEAN' };
    if (profileId) {
      params.profileId = profileId;
    }

    return await apiClient.get(KUNDALI_ENDPOINTS.OVERVIEW, {
      params,
      apiName: '4.1 Kundali Overview & Chart',
    });
  },

  /**
   * 4.2 Graha Positions (9 Planets with Speeds, Lords & Dignity Booleans)
   */
  async getGrahas(profileId = null) {
    const pId = typeof profileId === 'object' && profileId !== null ? profileId.profileId : profileId;
    const params = { nodeCalculationMode: 'MEAN' };
    if (pId) params.profileId = pId;
    return await apiClient.get(KUNDALI_ENDPOINTS.GRAHAS, {
      params,
      apiName: '4.2 Graha Positions (9 Planets)',
    });
  },

  /**
   * 4.3 Bhavas (12 Houses Analysis with Cusps & Aspects)
   */
  async getBhavas(profileId = null) {
    const pId = typeof profileId === 'object' && profileId !== null ? profileId.profileId : profileId;
    const params = { nodeCalculationMode: 'MEAN' };
    if (pId) params.profileId = pId;
    return await apiClient.get(KUNDALI_ENDPOINTS.BHAVAS, {
      params,
      apiName: '4.3 Bhavas (12 Houses Analysis)',
    });
  },

  /**
   * 4.4 Vargas (Complete 18 Shodashavarga Charts D1-D60)
   */
  async getVargas(profileId = null) {
    const pId = typeof profileId === 'object' && profileId !== null ? profileId.profileId : profileId;
    const params = pId ? { profileId: pId } : {};
    return await apiClient.get(KUNDALI_ENDPOINTS.VARGAS, {
      params,
      apiName: '4.4 Vargas (Complete 18 Shodashavarga Charts D1-D60)',
    });
  },

  /**
   * 4.5 Yogas (Planetary Combinations with Conditions & Evidence)
   */
  async getYogas(profileId = null) {
    const pId = typeof profileId === 'object' && profileId !== null ? profileId.profileId : profileId;
    const params = { nodeCalculationMode: 'MEAN' };
    if (pId) params.profileId = pId;
    return await apiClient.get(KUNDALI_ENDPOINTS.YOGAS, {
      params,
      apiName: '4.5 Yogas (Planetary Combinations)',
    });
  },

  /**
   * 4.6 Dasha (Vimshottari Timeline & 120-Year Mahadasha Tree)
   */
  async getDasha(profileId = null) {
    const pId = typeof profileId === 'object' && profileId !== null ? profileId.profileId : profileId;
    const params = pId ? { profileId: pId } : {};
    return await apiClient.get(KUNDALI_ENDPOINTS.DASHA, {
      params,
      apiName: '4.6 Dasha (Vimshottari Timeline)',
    });
  },

  /**
   * 4.7 Render Chart SVG
   */
  async getChartSvg(chartIdOrOptions = 'd1', maybeChartStyle = 'north', maybeProfileId = null) {
    let chartId = 'd1';
    let chartStyle = 'north_indian';
    let profileId = null;

    if (typeof chartIdOrOptions === 'object' && chartIdOrOptions !== null) {
      chartId = chartIdOrOptions.chartId || 'd1';
      chartStyle = chartIdOrOptions.chartStyle || 'north_indian';
      profileId = chartIdOrOptions.profileId || null;
    } else {
      chartId = chartIdOrOptions || 'd1';
      chartStyle = maybeChartStyle?.includes('south') ? 'south_indian' : 'north_indian';
      profileId = maybeProfileId;
    }

    const params = { chartStyle, nodeCalculationMode: 'MEAN' };
    if (profileId) {
      params.profileId = profileId;
    }

    return await apiClient.get(KUNDALI_ENDPOINTS.CHART_RENDER(chartId), {
      params,
      apiName: '4.7 Render Chart SVG',
    });
  },

  /**
   * 4.8 Strengths (Shadbala & Bhavbala)
   */
  async getStrengths(profileId = null) {
    const pId = typeof profileId === 'object' && profileId !== null ? profileId.profileId : profileId;
    const params = pId ? { profileId: pId } : {};
    return await apiClient.get(KUNDALI_ENDPOINTS.STRENGTHS, {
      params,
      apiName: '4.8 Strengths (Shadbala & Bhavbala)',
    });
  },

  /**
   * 4.9 Transits (Lagna & Moon Transits)
   */
  async getTransits(profileId = null, asOf = null) {
    let pId = profileId;
    let targetDate = asOf;

    if (typeof profileId === 'object' && profileId !== null) {
      pId = profileId.profileId;
      targetDate = profileId.asOf || asOf;
    }

    const params = {};
    if (pId) params.profileId = pId;
    if (targetDate) params.asOf = targetDate;

    return await apiClient.get(KUNDALI_ENDPOINTS.TRANSITS, {
      params,
      apiName: '4.9 Transits (Lagna & Moon Transits)',
    });
  },

  /**
   * 4.10 KP Astrology (Bhav Chalit, Sub-Lords & Ruling Planets)
   */
  async getKp(profileId = null) {
    const pId = typeof profileId === 'object' && profileId !== null ? profileId.profileId : profileId;
    const params = pId ? { profileId: pId } : {};
    return await apiClient.get(KUNDALI_ENDPOINTS.KP, {
      params,
      apiName: '4.10 KP Astrology (Bhav Chalit, Sub-Lords & Ruling Planets)',
    });
  },

  /**
   * 4.11 Ashtakavarga (Sarvashtakavarga & Bhinna Ashtakavarga)
   */
  async getAshtakavarga(profileId = null) {
    const pId = typeof profileId === 'object' && profileId !== null ? profileId.profileId : profileId;
    const params = pId ? { profileId: pId } : {};
    return await apiClient.get(KUNDALI_ENDPOINTS.ASHTAKAVARGA, {
      params,
      apiName: '4.11 Ashtakavarga (Sarvashtakavarga & BAV)',
    });
  },

  /**
   * 4.12 Doshas (Manglik, Kalsarpa & Sade Sati)
   */
  async getDoshas(profileId = null, asOf = null) {
    let pId = profileId;
    let targetDate = asOf;

    if (typeof profileId === 'object' && profileId !== null) {
      pId = profileId.profileId;
      targetDate = profileId.asOf || asOf;
    }

    const params = {};
    if (pId) params.profileId = pId;
    if (targetDate) params.asOf = targetDate;

    return await apiClient.get(KUNDALI_ENDPOINTS.DOSHAS, {
      params,
      apiName: '4.12 Doshas (Manglik, Kalsarpa & Sade Sati)',
    });
  },

  /**
   * 4.13 Recommendations (Rudraksha & Vedic Gemstones)
   */
  async getRecommendations(profileId = null) {
    const pId = typeof profileId === 'object' && profileId !== null ? profileId.profileId : profileId;
    const params = pId ? { profileId: pId } : {};
    return await apiClient.get(KUNDALI_ENDPOINTS.RECOMMENDATIONS, {
      params,
      apiName: '4.13 Recommendations (Rudraksha & Vedic Gemstones)',
    });
  },

  // ==================== FLOW 10: FULL KUNDALI PDF REPORTS ====================

  /**
   * 10.1 Generate Full Kundali PDF Report (202 Accepted)
   * @param {Object} payload
   */
  async generateFullReport(payload = {}) {
    return await apiClient.post(KUNDALI_ENDPOINTS.REPORT_GENERATE, payload, {
      apiName: '10.1 Generate Full Kundali PDF Report',
    });
  },

  /**
   * 10.2 Get Report Status & Download URL
   * @param {string} reportId
   */
  async getReportStatus(reportId) {
    return await apiClient.get(KUNDALI_ENDPOINTS.REPORT_STATUS(reportId), {
      apiName: '10.2 Get Kundali Report Status',
    });
  },

  /**
   * 10.3 List Report History
   * @param {string} profileId
   * @param {number} page
   * @param {number} limit
   */
  async getReportHistory(profileId = null, page = 1, limit = 10) {
    const params = { page, limit };
    if (profileId) params.profileId = profileId;
    return await apiClient.get(KUNDALI_ENDPOINTS.REPORT_HISTORY, {
      params,
      apiName: '10.3 List Kundali Report History',
    });
  },
};

export default kundaliApi;
