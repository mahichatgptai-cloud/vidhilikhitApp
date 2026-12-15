/**
 * Matchmaking Endpoints (Flow 5)
 */

export const MATCHMAKING_ENDPOINTS = {
  CALCULATE: '/matchmaking/calculate',
  DETAILS: (matchId) => `/matchmaking/${encodeURIComponent(matchId)}/details`,

  // Advanced 26-Section Matchmaking Report Endpoints
  REPORT_GENERATE: '/matchmaking/report/generate',
  REPORT_GET: (reportId) => `/matchmaking/report/${encodeURIComponent(reportId)}`,
  REPORT_KUNDALI_COMPARISON: (reportId) =>
    `/matchmaking/report/${encodeURIComponent(reportId)}/kundali-comparison`,
  REPORT_ASHTAKOOTA_DOSHAS: (reportId) =>
    `/matchmaking/report/${encodeURIComponent(reportId)}/ashtakoota-doshas`,
  REPORT_LIFE_COMPATIBILITY: (reportId) =>
    `/matchmaking/report/${encodeURIComponent(reportId)}/life-compatibility`,
  REPORT_VERDICT_REFERENCES: (reportId) =>
    `/matchmaking/report/${encodeURIComponent(reportId)}/verdict-references`,
  REPORT_PDF_STATUS: (reportId) =>
    `/matchmaking/report/${encodeURIComponent(reportId)}/pdf/status`,
  REPORT_PDF_DOWNLOAD: (reportId) =>
    `/matchmaking/report/${encodeURIComponent(reportId)}/pdf/download`,
  REPORTS_LIST: '/matchmaking/reports',
};

export default MATCHMAKING_ENDPOINTS;

