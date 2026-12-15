/**
 * Matchmaking API Manager (Flow 5)
 */

import apiClient from '../client/apiClient';
import { MATCHMAKING_ENDPOINTS } from '../endpoints/matchmakingEndpoints';
import { formatBirthTime, formatBirthDate } from '../../utils/birthDetailsHelper';

const sanitizePerson = (person) => {
  if (!person) return person;
  const timeZone = person.timeZone
    ? person.timeZone.split(' ')[0].trim()
    : 'Asia/Kolkata';
  const rawTob = person.tob || person.tobTime || '09:00';
  const tob = formatBirthTime(rawTob).slice(0, 5);
  const dob = formatBirthDate(person.dob || '1995-03-15');
  return {
    ...person,
    dob,
    tob,
    timeZone,
  };
};

export const matchmakingApi = {
  /**
   * 5.1 Calculate Compatibility & 36 Gunas
   * Accepts either:
   *   calculateCompatibility({ person1, person2 })
   * or
   *   calculateCompatibility(person1, person2)
   */
  async calculateCompatibility(person1OrPayload, maybePerson2 = null) {
    let payload;
    if (maybePerson2) {
      payload = {
        person1: sanitizePerson(person1OrPayload),
        person2: sanitizePerson(maybePerson2),
      };
    } else if (person1OrPayload?.person1 && person1OrPayload?.person2) {
      payload = {
        person1: sanitizePerson(person1OrPayload.person1),
        person2: sanitizePerson(person1OrPayload.person2),
      };
    } else {
      payload = person1OrPayload;
    }

    return await apiClient.post(MATCHMAKING_ENDPOINTS.CALCULATE, payload, {
      apiName: '5.1 Calculate Compatibility & 36 Gunas',
    });
  },

  /**
   * 5.2 Get Matchmaking Detailed Analysis
   * @param {string} matchId
   */
  async getDetailedAnalysis(matchId) {
    return await apiClient.get(MATCHMAKING_ENDPOINTS.DETAILS(matchId), {
      apiName: '5.2 Get Matchmaking Detailed Analysis',
    });
  },

  /**
   * Generate Complete 26-Section Advanced Matchmaking Report
   */
  async generateReport(payload) {
    const normalized = { ...payload };
    if (normalized.personA) {
      normalized.personA = sanitizePerson(normalized.personA);
    }
    if (normalized.personB) {
      normalized.personB = sanitizePerson(normalized.personB);
    }
    return await apiClient.post(MATCHMAKING_ENDPOINTS.REPORT_GENERATE, normalized, {
      apiName: 'Generate Advanced Matchmaking Report',
    });
  },

  /**
   * Get Complete 26-Section Matchmaking Report JSON
   */
  async getReport(reportId, params = {}) {
    return await apiClient.get(MATCHMAKING_ENDPOINTS.REPORT_GET(reportId), {
      params,
      apiName: 'Get Advanced Matchmaking Report',
    });
  },

  async getReportKundaliComparison(reportId, params = {}) {
    return await apiClient.get(MATCHMAKING_ENDPOINTS.REPORT_KUNDALI_COMPARISON(reportId), {
      params,
      apiName: 'Get Matchmaking Report Kundali Comparison',
    });
  },

  async getReportAshtakootaDoshas(reportId, params = {}) {
    return await apiClient.get(MATCHMAKING_ENDPOINTS.REPORT_ASHTAKOOTA_DOSHAS(reportId), {
      params,
      apiName: 'Get Matchmaking Report Ashtakoota & Doshas',
    });
  },

  async getReportLifeCompatibility(reportId, params = {}) {
    return await apiClient.get(MATCHMAKING_ENDPOINTS.REPORT_LIFE_COMPATIBILITY(reportId), {
      params,
      apiName: 'Get Matchmaking Report Life Compatibility',
    });
  },

  async getReportVerdictReferences(reportId, params = {}) {
    return await apiClient.get(MATCHMAKING_ENDPOINTS.REPORT_VERDICT_REFERENCES(reportId), {
      params,
      apiName: 'Get Matchmaking Report Verdict & References',
    });
  },

  async getReportPdfStatus(reportId, params = {}) {
    return await apiClient.get(MATCHMAKING_ENDPOINTS.REPORT_PDF_STATUS(reportId), {
      params,
      apiName: 'Get Matchmaking Report PDF Status',
    });
  },

  async listReports(params = {}) {
    return await apiClient.get(MATCHMAKING_ENDPOINTS.REPORTS_LIST, {
      params,
      apiName: 'List Saved Matchmaking Reports',
    });
  },
};

export default matchmakingApi;
