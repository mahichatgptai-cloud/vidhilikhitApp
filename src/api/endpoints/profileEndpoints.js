/**
 * Profiles & Family Member Endpoints (Flow 2)
 */

export const PROFILE_ENDPOINTS = {
  LIST: '/profiles',
  CREATE: '/profiles',
  ACTIVATE: (profileId) => `/profiles/${encodeURIComponent(profileId)}/activate`,
  UPDATE: (profileId) => `/profiles/${encodeURIComponent(profileId)}`,
  DELETE: (profileId) => `/profiles/${encodeURIComponent(profileId)}`,
};

export default PROFILE_ENDPOINTS;

