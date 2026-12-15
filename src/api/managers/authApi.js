/**
 * Authentication API Manager (Flow 1)
 */

import apiClient from '../client/apiClient';
import { AUTH_ENDPOINTS } from '../endpoints/authEndpoints';

export const authApi = {
  /**
   * 1.1 Register User
   * @param {Object} userData - Registration payload with birth details
   */
  async register(userData) {
    return await apiClient.post(AUTH_ENDPOINTS.REGISTER, userData, {
      apiName: '1.1 Register User',
    });
  },

  /**
   * 1.2 Login User
   * @param {string|Object} emailOrCredentials - Email string or { email, password }
   * @param {string} [password]
   */
  async login(emailOrCredentials, password) {
    const payload =
      typeof emailOrCredentials === 'object' && emailOrCredentials !== null
        ? emailOrCredentials
        : { email: emailOrCredentials, password };

    return await apiClient.post(
      AUTH_ENDPOINTS.LOGIN,
      payload,
      { apiName: '1.2 Login User' }
    );
  },

  /**
   * 1.3 Forgot Password
   * @param {string} email
   */
  async forgotPassword(email) {
    return await apiClient.post(
      AUTH_ENDPOINTS.FORGOT_PASSWORD,
      { email },
      { apiName: '1.3 Forgot Password' }
    );
  },

  /**
   * 1.4 Reset Password
   * @param {string|Object} tokenOrPayload
   * @param {string} [newPassword]
   */
  async resetPassword(tokenOrPayload, newPassword) {
    const payload =
      typeof tokenOrPayload === 'object' && tokenOrPayload !== null
        ? {
            token: String(tokenOrPayload.token || '').trim(),
            newPassword: tokenOrPayload.newPassword ?? tokenOrPayload.password,
          }
        : {
            token: String(tokenOrPayload || '').trim(),
            newPassword,
          };

    return await apiClient.post(
      AUTH_ENDPOINTS.RESET_PASSWORD,
      payload,
      { apiName: '1.4 Reset Password' }
    );
  },

  /**
   * 1.5 Get Current User (Me)
   */
  async getMe() {
    return await apiClient.get(AUTH_ENDPOINTS.ME, {
      apiName: '1.5 Get Current User (Me)',
    });
  },

  /**
   * 1.8 Google OAuth Authorization URL
   */
  async getGoogleOAuthUrl(params = {}) {
    return await apiClient.get(AUTH_ENDPOINTS.GOOGLE_OAUTH_URL, {
      params,
      apiName: '1.8 Google OAuth URL',
    });
  },

  /**
   * 1.7 Google OAuth Token / Profile Login
   * Accepts { idToken } or { providerId, email, name }
   */
  async loginWithGoogle(payload) {
    return await apiClient.post(AUTH_ENDPOINTS.GOOGLE_OAUTH_TOKEN, payload, {
      apiName: '1.7 Google OAuth Login',
    });
  },
};

export default authApi;
