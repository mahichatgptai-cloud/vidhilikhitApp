/**
 * Authentication State Management with Zustand
 */

import { create } from 'zustand';
import tokenService from '../services/tokenService';
import storageService from '../services/storageService';
import authApi from '../api/managers/authApi';
import profileApi from '../api/managers/profileApi';
import { STORAGE_KEYS } from '../utils/constants';
import { formatBirthDate, formatBirthDetails, normalizeUser } from '../utils/birthDetailsHelper';

async function persistAuthenticatedSession(set, response, fallbackUser = {}) {
  const payload = response?.data || response || {};
  const user = normalizeUser(payload.user || fallbackUser);
  const token = payload.tokens?.accessToken || payload.token || payload.accessToken;
  const refreshToken = payload.tokens?.refreshToken || payload.refreshToken;
  const activeProfileId = payload.user?.activeProfileId || payload.activeProfileId || null;

  if (token) {
    await tokenService.setAccessToken(token);
  }
  if (refreshToken) {
    await tokenService.setRefreshToken(refreshToken);
  }
  if (activeProfileId) {
    await storageService.setItem(STORAGE_KEYS.ACTIVE_PROFILE_ID, activeProfileId);
  }
  await storageService.setItem(STORAGE_KEYS.USER_DATA, user);

  set({
    user,
    token,
    activeProfileId,
    isAuthenticated: Boolean(token),
    isLoading: false,
    error: null,
  });

  return { user, token, activeProfileId };
}

function buildLoginPayload(credentials = {}) {
  const payload = { password: credentials.password };
  if (credentials.email) payload.email = String(credentials.email).trim();
  if (credentials.mobileNumber) payload.mobileNumber = String(credentials.mobileNumber).trim();
  if (credentials.mobile) payload.mobile = String(credentials.mobile).trim();
  if (credentials.phone) payload.phone = String(credentials.phone).trim();
  if (credentials.identifier) payload.identifier = String(credentials.identifier).trim();
  return payload;
}

export const useAuthStore = create((set, get) => ({
  user: null,
  token: null,
  activeProfileId: null,
  isAuthenticated: false,
  isLoading: true,
  error: null,

  /**
   * Restore stored session on app startup
   */
  restoreSession: async () => {
    try {
      set({ isLoading: true, error: null });
      const [token, userData, activeProfileId] = await Promise.all([
        tokenService.getAccessToken(),
        storageService.getItem(STORAGE_KEYS.USER_DATA),
        storageService.getItem(STORAGE_KEYS.ACTIVE_PROFILE_ID),
      ]);

      if (token && userData) {
        const normalized = normalizeUser(userData);
        const storedActiveId = activeProfileId || normalized?.activeProfileId || null;
        set({
          user: normalized,
          token,
          activeProfileId: storedActiveId,
          isAuthenticated: true,
          isLoading: false,
        });

        // Silently fetch fresh profile from API in background
        get().fetchProfile().catch(() => {});
      } else {
        set({
          user: null,
          token: null,
          activeProfileId: null,
          isAuthenticated: false,
          isLoading: false,
        });
      }
    } catch (error) {
      console.error('[AuthStore] restoreSession failed:', error);
      set({
        user: null,
        token: null,
        activeProfileId: null,
        isAuthenticated: false,
        isLoading: false,
      });
    }
  },

  /**
   * Log in user with email or mobile number
   * POST /api/v1/auth/login
   */
  login: async (credentials) => {
    set({ isLoading: true, error: null });
    try {
      const primaryPayload = buildLoginPayload(credentials);
      let response;
      try {
        response = await authApi.login(primaryPayload);
      } catch (primaryErr) {
        // Fallback if backend stored mobileNumber with or without +91 prefix
        const rawMobile = primaryPayload.mobileNumber;
        if (rawMobile && primaryErr?.statusCode === 401) {
          const digits = rawMobile.replace(/\D/g, '');
          const altMobile = rawMobile.startsWith('+')
            ? (digits.length > 10 ? digits.slice(-10) : digits)
            : (digits.length === 10 ? `+91${digits}` : null);
          if (altMobile && altMobile !== rawMobile) {
            response = await authApi.login({
              ...primaryPayload,
              mobileNumber: altMobile,
            });
          } else {
            throw primaryErr;
          }
        } else {
          throw primaryErr;
        }
      }

      const session = await persistAuthenticatedSession(set, response, {
        email: primaryPayload.email,
        mobileNumber: primaryPayload.mobileNumber,
      });

      return { success: true, ...session };
    } catch (error) {
      const message = error.message || 'Login failed. Please try again.';
      set({ isLoading: false, error: message });
      return { success: false, error: message };
    }
  },

  /**
   * Log in / register user via Google OAuth token/profile
   * POST /api/v1/auth/oauth/google/token
   */
  loginWithGoogle: async (googlePayload) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authApi.loginWithGoogle(googlePayload);
      const session = await persistAuthenticatedSession(set, response, {
        email: googlePayload?.email,
        fullName: googlePayload?.name,
        provider: 'google',
      });
      return { success: true, ...session };
    } catch (error) {
      const message = error.message || 'Google sign-in failed. Please try again.';
      set({ isLoading: false, error: message });
      return {
        success: false,
        error: message,
        statusCode: error.statusCode,
      };
    }
  },

  /**
   * Complete OAuth session when redirected back to app via deep link
   */
  completeOAuthSession: async ({ token, accessToken, refreshToken, user: rawUser, activeProfileId }) => {
    set({ isLoading: true, error: null });
    try {
      const authToken = token || accessToken;
      if (!authToken) {
        throw new Error('Missing authentication token from OAuth redirect.');
      }
      await tokenService.setAccessToken(authToken);
      if (refreshToken) {
        await tokenService.setRefreshToken(refreshToken);
      }
      if (activeProfileId) {
        await storageService.setItem(STORAGE_KEYS.ACTIVE_PROFILE_ID, activeProfileId);
      }

      let resolvedUser = rawUser ? normalizeUser(rawUser) : null;
      let resolvedProfileId = activeProfileId || resolvedUser?.activeProfileId || null;

      try {
        const meRes = await authApi.getMe();
        const meData = meRes?.data?.user || meRes?.data || meRes;
        if (meData) {
          resolvedUser = normalizeUser(meData);
          resolvedProfileId = resolvedProfileId || resolvedUser?.activeProfileId || null;
        }
      } catch (_meErr) {
        // Keep session even if /me fetch is deferred
      }

      if (resolvedUser) {
        await storageService.setItem(STORAGE_KEYS.USER_DATA, resolvedUser);
      }
      if (resolvedProfileId) {
        await storageService.setItem(STORAGE_KEYS.ACTIVE_PROFILE_ID, resolvedProfileId);
      }

      set({
        user: resolvedUser || {},
        token: authToken,
        activeProfileId: resolvedProfileId,
        isAuthenticated: true,
        isLoading: false,
        error: null,
      });

      return { success: true, user: resolvedUser, activeProfileId: resolvedProfileId };
    } catch (error) {
      const message = error.message || 'Unable to complete Google OAuth sign-in.';
      set({ isLoading: false, error: message });
      return { success: false, error: message };
    }
  },

  /**
   * Register new user
   * POST /api/v1/auth/register
   */
  register: async (userData) => {
    set({ isLoading: true, error: null });
    try {
      const birth = userData.birthDetails || userData;
      const formattedBirth = formatBirthDetails(birth);

      const payload = {
        fullName: userData.fullName || userData.name || '',
        email: userData.email?.trim() || '',
        password: userData.password,
        termsAccepted: userData.termsAccepted !== undefined ? Boolean(userData.termsAccepted) : true,
        gender: formattedBirth.gender || userData.gender || 'male',
        dob: formattedBirth.dob || formatBirthDate(userData.dob) || '1995-03-15',
        tob: formattedBirth.tobTime ? formattedBirth.tobTime.substring(0, 5) : '14:30',
        tobChoice: formattedBirth.tobChoice || userData.tobChoice || 'exact',
        pob: formattedBirth.pob || userData.pob || 'Mumbai, Maharashtra, India',
        latitude: Number(userData.latitude || birth.latitude || birth.lat || 19.076),
        longitude: Number(userData.longitude || birth.longitude || birth.lon || 72.8777),
        timeZone: userData.timeZone || birth.timeZone || 'Asia/Kolkata',
      };
      if (userData.mobileNumber) {
        payload.mobileNumber = String(userData.mobileNumber).trim();
      }

      const response = await authApi.register(payload);
      const resData = response.data || response;
      const user = normalizeUser(resData.user || { name: payload.fullName, email: payload.email });
      const token = resData.tokens?.accessToken || resData.token || resData.accessToken;
      const activeProfileId = resData.user?.activeProfileId || resData.activeProfileId || null;

      if (token) {
        await tokenService.setAccessToken(token);
      }
      if (resData.tokens?.refreshToken) {
        await tokenService.setRefreshToken(resData.tokens.refreshToken);
      }
      if (activeProfileId) {
        await storageService.setItem(STORAGE_KEYS.ACTIVE_PROFILE_ID, activeProfileId);
      }
      await storageService.setItem(STORAGE_KEYS.USER_DATA, user);

      set({
        isLoading: false,
        error: null,
      });

      return {
        success: true,
        message: response.message || 'Account created successfully.',
        user,
        activeProfileId,
        email: payload.email,
      };
    } catch (error) {
      const message = error.message || 'Registration failed. Please try again.';
      set({ isLoading: false, error: message });
      return { success: false, error: message };
    }
  },

  /**
   * Fetch current user profile from server
   * GET /api/v1/auth/me
   */
  fetchProfile: async () => {
    try {
      const response = await authApi.getMe();
      const userData = response.data || response;
      if (userData) {
        const normalized = normalizeUser(userData);
        await storageService.setItem(STORAGE_KEYS.USER_DATA, normalized);
        set({ user: normalized });
        return { success: true, user: normalized };
      }
    } catch (error) {
      console.warn('[AuthStore] fetchProfile failed:', error.message);
      return { success: false, error: error.message };
    }
  },

  /**
   * Set active profile ID
   */
  setActiveProfileId: async (profileId) => {
    if (profileId) {
      await storageService.setItem(STORAGE_KEYS.ACTIVE_PROFILE_ID, profileId);
    }
    set({ activeProfileId: profileId });
  },

  /**
   * Request password reset link/token
   * POST /api/v1/auth/forgot-password
   */
  forgotPassword: async (email) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authApi.forgotPassword(email);
      set({ isLoading: false });
      return {
        success: true,
        message: response.message || 'Password reset link has been dispatched.',
        data: response.data,
      };
    } catch (error) {
      const message = error.message || 'Failed to dispatch password reset request.';
      set({ isLoading: false, error: message });
      return { success: false, error: message };
    }
  },

  /**
   * Reset password with single-use token
   * POST /api/v1/auth/reset-password
   */
  resetPassword: async ({ token, newPassword }) => {
    set({ isLoading: true, error: null });
    try {
      const response = await authApi.resetPassword(token, newPassword);
      set({ isLoading: false });
      return {
        success: true,
        message: response.message || 'Password has been reset successfully.',
      };
    } catch (error) {
      const message = error.message || 'Failed to reset password. Please verify the token.';
      set({ isLoading: false, error: message });
      return { success: false, error: message };
    }
  },

  /**
   * Log out user and clean up storage
   */
  logout: async () => {
    try {
      await tokenService.clearTokens();
      await storageService.removeItem(STORAGE_KEYS.ACTIVE_PROFILE_ID);
      await storageService.removeItem(STORAGE_KEYS.USER_DATA);
    } finally {
      set({
        user: null,
        token: null,
        activeProfileId: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
      });
    }
  },

  /**
   * Update active user in state and storage
   */
  updateUser: async (updatedFields) => {
    const currentUser = get().user || {};
    const updatedUser = normalizeUser({ ...currentUser, ...updatedFields });
    await storageService.setItem(STORAGE_KEYS.USER_DATA, updatedUser);
    set({ user: updatedUser });
  },

  /**
   * Clear error state
   */
  clearError: () => set({ error: null }),
}));

export default useAuthStore;
