/**
 * Ask Vidhilikhit Bot API Manager (Flow 8)
 */

import apiClient from '../client/apiClient';
import { BOT_ENDPOINTS } from '../endpoints/botEndpoints';

export const botApi = {
  /**
   * 8.1 Get Chat History & Context
   * @param {string} [profileId]
   */
  async getChatHistory(profileId = null) {
    const params = profileId ? { profileId } : {};
    return await apiClient.get(BOT_ENDPOINTS.HISTORY, {
      params,
      apiName: '8.1 Get Chat History & Context',
    });
  },

  /**
   * 8.2 Send Consultation Message
   * @param {string|Object} messageOrPayload - String or { message: string, profileId?: string }
   * @param {string} [profileId]
   */
  async sendMessage(messageOrPayload, profileId = null) {
    const payload =
      typeof messageOrPayload === 'object' && messageOrPayload !== null
        ? messageOrPayload
        : { message: messageOrPayload, ...(profileId ? { profileId } : {}) };

    return await apiClient.post(BOT_ENDPOINTS.SEND, payload, {
      apiName: '8.2 Send Consultation Message',
    });
  },
};

export default botApi;
