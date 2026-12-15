/**
 * Specialized Astrology Reports API Manager (Flow 7)
 */

import apiClient from '../client/apiClient';
import { REPORT_ENDPOINTS } from '../endpoints/reportEndpoints';

export const reportsApi = {
  /**
   * 7.1 Report Catalog with INR Pricing
   */
  async getCatalog() {
    return await apiClient.get(REPORT_ENDPOINTS.CATALOG, {
      apiName: '7.1 Report Catalog with INR Pricing',
    });
  },

  /**
   * 7.2 Generate Report (Asynchronous Job)
   * @param {Object} payload - { reportType: string, profileId: string }
   */
  async generateReport(payload) {
    return await apiClient.post(REPORT_ENDPOINTS.GENERATE, payload, {
      apiName: '7.2 Generate Report (Async Job)',
    });
  },

  /**
   * 7.3 Check Report Status & Download URL
   * @param {string} reportJobId
   */
  async checkReportStatus(reportJobId) {
    return await apiClient.get(REPORT_ENDPOINTS.STATUS(reportJobId), {
      apiName: '7.3 Check Report Status & Download URL',
    });
  },
};

export default reportsApi;

