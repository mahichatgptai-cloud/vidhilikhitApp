/**
 * User API Service Methods
 */

import apiClient from '../client/apiClient';
import { USER_ENDPOINTS } from '../endpoints/userEndpoints';

export const userApi = {
  /**
   * Fetch current authenticated user's profile
   */
  async getProfile() {
    return await apiClient.get(USER_ENDPOINTS.GET_PROFILE, {
      apiName: '1.5 Get Current User (Me)',
    });
  },

  /**
   * Update profile information (including dob and birthDetails)
   * @param {Object} profileData
   */
  async updateProfile(profileData) {
    return await apiClient.put(USER_ENDPOINTS.UPDATE_PROFILE, profileData, {
      apiName: '1.6 Update User Profile (dob & birthDetails)',
    });
  },

  /**
   * Change user password
   * @param {Object} payload
   * @param {string} payload.currentPassword
   * @param {string} payload.newPassword
   */
  async changePassword(payload) {
    return await apiClient.post(USER_ENDPOINTS.CHANGE_PASSWORD, payload, {
      apiName: '1.7 Change User Password',
    });
  },

  /**
   * Delete account
   */
  async deleteAccount() {
    return await apiClient.delete(USER_ENDPOINTS.DELETE_ACCOUNT, {
      apiName: '1.8 Delete User Account',
    });
  },
};

export default userApi;
