/**
 * Utility API Manager (Flow 9)
 */

import apiClient from '../client/apiClient';
import { UTILITY_ENDPOINTS } from '../endpoints/utilityEndpoints';

export const utilityApi = {
  /**
   * 9.1 Location Autocomplete
   * @param {string} query - Search term (e.g. 'Mum')
   */
  async locationAutocomplete(query) {
    return await apiClient.get(UTILITY_ENDPOINTS.LOCATION_AUTOCOMPLETE, {
      params: { query },
      apiName: '9.1 Location Autocomplete',
    });
  },
};

export default utilityApi;

