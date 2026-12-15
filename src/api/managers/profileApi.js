/**
 * Profiles API Manager (Flow 2)
 */

import apiClient from '../client/apiClient';
import { PROFILE_ENDPOINTS } from '../endpoints/profileEndpoints';
import {
  formatBirthTime,
  formatBirthDate,
  formatLocationForDisplay,
} from '../../utils/birthDetailsHelper';

const VALID_RELATIONSHIPS = ['self', 'spouse', 'father', 'mother', 'child', 'other'];

export const normalizeRelationship = (rel) => {
  if (!rel) return 'other';
  const lower = String(rel).trim().toLowerCase();
  if (VALID_RELATIONSHIPS.includes(lower)) {
    return lower;
  }
  if (lower === 'parent' || lower === 'dad') return 'father';
  if (lower === 'mom' || lower === 'mummy') return 'mother';
  if (lower === 'partner' || lower === 'husband' || lower === 'wife') return 'spouse';
  if (lower === 'son' || lower === 'daughter' || lower === 'kid') return 'child';
  return 'other';
};

export const profileApi = {
  /**
   * 2.1 List All Profiles
   */
  async listProfiles() {
    return await apiClient.get(PROFILE_ENDPOINTS.LIST, {
      apiName: '2.1 List All Profiles',
    });
  },

  /**
   * 2.2 Create Family Profile
   * @param {Object} profileData
   */
  async createProfile(profileData) {
    const sanitized = { ...profileData };
    delete sanitized.photoUri;
    sanitized.relationship = normalizeRelationship(sanitized.relationship);

    if (sanitized.gender) {
      sanitized.gender = sanitized.gender.toLowerCase();
    }
    if (!sanitized.tobChoice) {
      sanitized.tobChoice = 'exact';
    }
    if (sanitized.tob) {
      sanitized.tob = formatBirthTime(sanitized.tob).substring(0, 5);
    }
    if (sanitized.dob) {
      sanitized.dob = formatBirthDate(sanitized.dob);
    }
    if (sanitized.pob) {
      sanitized.pob = formatLocationForDisplay(sanitized.pob);
    }
    if (sanitized.latitude !== undefined) {
      sanitized.latitude = Number(sanitized.latitude);
    }
    if (sanitized.longitude !== undefined) {
      sanitized.longitude = Number(sanitized.longitude);
    }
    if (sanitized.timeZone) {
      sanitized.timeZone = sanitized.timeZone.split(' ')[0].trim();
    }

    return await apiClient.post(PROFILE_ENDPOINTS.CREATE, sanitized, {
      apiName: '2.2 Create Family Profile',
    });
  },

  /**
   * 2.3 Switch Active Profile
   * @param {string} profileId
   */
  async switchActiveProfile(profileId) {
    return await apiClient.post(
      PROFILE_ENDPOINTS.ACTIVATE(profileId),
      {},
      { apiName: '2.3 Switch Active Profile' }
    );
  },

  /**
   * 2.4 Update Profile Details
   * @param {string} profileId
   * @param {Object} updates
   */
  async updateProfile(profileId, updates) {
    // The backend's PUT /profiles/:id updates mutable profile details (name, pob, gender, tob, coords).
    // The backend crashes with 500 if `dob` is included in PUT /profiles/:id because birth date
    // is immutable once the birth chart has been calculated.
    const sanitized = { ...updates };
    delete sanitized.dob;
    delete sanitized.tobTime;
    delete sanitized.photoUri;

    if (sanitized.relationship) {
      sanitized.relationship = normalizeRelationship(sanitized.relationship);
    }

    // Ensure tob strictly matches /^([01]\d|2[0-3]):([0-5]\d)(:([0-5]\d))?$/
    if (sanitized.tob) {
      sanitized.tob = formatBirthTime(sanitized.tob).substring(0, 5);
    }
    if (sanitized.pob) {
      sanitized.pob = formatLocationForDisplay(sanitized.pob);
    }
    if (sanitized.timeZone) {
      sanitized.timeZone = sanitized.timeZone.split(' ')[0].trim();
    }

    return await apiClient.put(PROFILE_ENDPOINTS.UPDATE(profileId), sanitized, {
      apiName: '2.4 Update Profile Details',
    });
  },

  /**
   * 2.5 Delete Profile
   * @param {string} profileId
   */
  async deleteProfile(profileId) {
    return await apiClient.delete(PROFILE_ENDPOINTS.DELETE(profileId), {
      apiName: '2.5 Delete Profile',
    });
  },
};

export default profileApi;
