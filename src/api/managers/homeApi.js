/**
 * Home Dashboard API Manager (Flow 3)
 */

import apiClient from '../client/apiClient';
import { HOME_ENDPOINTS } from '../endpoints/homeEndpoints';

export const homeApi = {
  /**
   * 3.1 Get Home Dashboard Summary
   * @param {string} [profileId] - Optional family profile ID
   */
  async getDashboardSummary(profileId = null) {
    const params = profileId ? { profileId } : {};
    return await apiClient.get(HOME_ENDPOINTS.DASHBOARD, {
      params,
      apiName: '3.1 Get Home Dashboard Summary',
    });
  },
};

export default homeApi;

