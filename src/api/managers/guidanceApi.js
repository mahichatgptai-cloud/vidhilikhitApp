/**
 * Daily Guidance & Panchang API Manager (Flow 6)
 */

import apiClient from '../client/apiClient';
import { GUIDANCE_ENDPOINTS } from '../endpoints/guidanceEndpoints';

export const guidanceApi = {
  /**
   * 6.1 - 6.4 Forecast
   * @param {Object} options
   * @param {'today'|'tomorrow'|'this_week'|'this_month'} [options.timeframe='today']
   * @param {string} [options.profileId]
   */
  async getForecast(optionsOrTimeframe = 'today', maybeProfileId = null) {
    let timeframe = 'today';
    let profileId = maybeProfileId;
    if (typeof optionsOrTimeframe === 'object' && optionsOrTimeframe !== null) {
      timeframe = optionsOrTimeframe.timeframe || 'today';
      profileId = optionsOrTimeframe.profileId ?? maybeProfileId;
    } else if (typeof optionsOrTimeframe === 'string') {
      timeframe = optionsOrTimeframe || 'today';
    }
    const params = { timeframe };
    if (profileId) {
      params.profileId = profileId;
    }
    const apiNameMap = {
      today: '6.1 Forecast - Today',
      tomorrow: '6.2 Forecast - Tomorrow',
      this_week: '6.3 Forecast - This Week',
      this_month: '6.4 Forecast - This Month',
    };
    return await apiClient.get(GUIDANCE_ENDPOINTS.FORECAST, {
      params,
      apiName: apiNameMap[timeframe] || '6.1 Daily Guidance Forecast',
    });
  },
};

export default guidanceApi;

