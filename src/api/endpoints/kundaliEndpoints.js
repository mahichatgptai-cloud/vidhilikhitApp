/**
 * Kundali Endpoints (Flow 4 & Flow 10)
 */

export const KUNDALI_ENDPOINTS = {
  // Flow 4: Calculations & Charts
  OVERVIEW: '/kundali/overview',
  GRAHAS: '/kundali/grahas',
  BHAVAS: '/kundali/bhavas',
  VARGAS: '/kundali/vargas',
  YOGAS: '/kundali/yogas',
  DASHA: '/kundali/dasha',
  CHART_RENDER: (chartId = 'd1') => `/kundali/chart-render/${chartId}.svg`,
  STRENGTHS: '/kundali/strengths',
  TRANSITS: '/kundali/transits',
  KP: '/kundali/kp',
  ASHTAKAVARGA: '/kundali/ashtakavarga',
  DOSHAS: '/kundali/doshas',
  RECOMMENDATIONS: '/kundali/recommendations',

  // Flow 10: Full Kundali PDF Reports
  REPORT_GENERATE: '/kundali/report/generate',
  REPORT_STATUS: (reportId) => `/kundali/report/${encodeURIComponent(reportId)}/status`,
  REPORT_HISTORY: '/kundali/reports',
};

export default KUNDALI_ENDPOINTS;
