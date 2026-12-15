/**
 * Specialized Astrology Reports Endpoints (Flow 7)
 */

export const REPORT_ENDPOINTS = {
  CATALOG: '/reports/catalog',
  GENERATE: '/reports/generate',
  STATUS: (reportJobId) => `/reports/status/${encodeURIComponent(reportJobId)}`,
};

export default REPORT_ENDPOINTS;

