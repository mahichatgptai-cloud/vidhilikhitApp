/**
 * Unit tests for Google OAuth, Mobile Number Login, Registration mobile preservation,
 * and Forgot/Reset Password API & store flows.
 */

jest.mock('@react-native-async-storage/async-storage', () => {
  const store = {};
  return {
    __esModule: true,
    default: {
      getItem: jest.fn(async (key) => (key in store ? store[key] : null)),
      setItem: jest.fn(async (key, value) => {
        store[key] = value;
      }),
      removeItem: jest.fn(async (key) => {
        delete store[key];
      }),
      multiRemove: jest.fn(async (keys) => {
        keys.forEach((k) => delete store[k]);
      }),
    },
  };
});

import { Linking, NativeModules } from 'react-native';
import apiClient from '../src/api/client/apiClient';
import { AUTH_ENDPOINTS } from '../src/api/endpoints/authEndpoints';
import authApi from '../src/api/managers/authApi';
import { useAuthStore } from '../src/store/authStore';
import tokenService from '../src/services/tokenService';
import {
  handleGoogleOAuthCallbackUrl,
  signInWithGoogle,
} from '../src/services/googleAuthService';

describe('Authentication flows (Google OAuth, Mobile Login, Forgot & Reset Password)', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    NativeModules.GoogleAuthModule = undefined;
    useAuthStore.setState({
      user: null,
      token: null,
      activeProfileId: null,
      isAuthenticated: false,
      isLoading: false,
      error: null,
    });
    jest.spyOn(tokenService, 'setAccessToken').mockResolvedValue();
    jest.spyOn(tokenService, 'setRefreshToken').mockResolvedValue();
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('login with mobileNumber sends mobileNumber (with +91 fallback on 401)', async () => {
    const postSpy = jest
      .spyOn(apiClient, 'post')
      .mockRejectedValueOnce({ statusCode: 401, message: 'Invalid credentials' })
      .mockResolvedValueOnce({
        success: true,
        data: {
          user: { id: 'u1', mobileNumber: '+919876543210', activeProfileId: 'prof_1' },
          tokens: { accessToken: 'jwt_mobile_123', refreshToken: 'ref_1' },
        },
      });

    const res = await useAuthStore.getState().login({
      mobileNumber: '9876543210',
      password: 'Password@123',
    });

    expect(postSpy).toHaveBeenNthCalledWith(
      1,
      AUTH_ENDPOINTS.LOGIN,
      { mobileNumber: '9876543210', password: 'Password@123' },
      expect.any(Object)
    );
    expect(postSpy).toHaveBeenNthCalledWith(
      2,
      AUTH_ENDPOINTS.LOGIN,
      { mobileNumber: '+919876543210', password: 'Password@123' },
      expect.any(Object)
    );
    expect(res.success).toBe(true);
    expect(useAuthStore.getState().isAuthenticated).toBe(true);
    expect(useAuthStore.getState().activeProfileId).toBe('prof_1');
  });

  test('register preserves mobileNumber and termsAccepted in API payload', async () => {
    const postSpy = jest.spyOn(apiClient, 'post').mockResolvedValue({
      success: true,
      data: { user: { id: 'u2', email: 'a@b.com', activeProfileId: 'prof_2' } },
    });

    await useAuthStore.getState().register({
      fullName: 'Aarav Mehta',
      email: 'a@b.com',
      mobileNumber: '+919876543210',
      termsAccepted: true,
      password: 'Password@123',
      dob: '1995-03-15',
      tob: '10:30',
      pob: 'Mumbai',
    });

    expect(postSpy).toHaveBeenCalledWith(
      AUTH_ENDPOINTS.REGISTER,
      expect.objectContaining({
        email: 'a@b.com',
        mobileNumber: '+919876543210',
        termsAccepted: true,
      }),
      expect.any(Object)
    );
  });

  test('resetPassword sends { token, newPassword } for both object and positional calls', async () => {
    const postSpy = jest.spyOn(apiClient, 'post').mockResolvedValue({
      success: true,
      message: 'Password reset',
    });

    await authApi.resetPassword({ token: 'tok_obj', newPassword: 'NewPass@123' });
    await authApi.resetPassword('tok_pos', 'NewPass@456');

    expect(postSpy).toHaveBeenNthCalledWith(
      1,
      AUTH_ENDPOINTS.RESET_PASSWORD,
      { token: 'tok_obj', newPassword: 'NewPass@123' },
      expect.any(Object)
    );
    expect(postSpy).toHaveBeenNthCalledWith(
      2,
      AUTH_ENDPOINTS.RESET_PASSWORD,
      { token: 'tok_pos', newPassword: 'NewPass@456' },
      expect.any(Object)
    );
  });

  test('Google OAuth signs in via native ID token + /auth/oauth/google/token and supports browser redirect + callback', async () => {
    NativeModules.GoogleAuthModule = {
      signIn: jest.fn().mockResolvedValue({
        idToken: 'google_id_token_jwt',
        providerId: 'google_1029384756',
        email: 'developer.test@gmail.com',
        name: 'Google Test User',
      }),
    };

    const postSpy = jest.spyOn(apiClient, 'post').mockResolvedValue({
      success: true,
      data: {
        token: 'google_jwt_token',
        user: { email: 'developer.test@gmail.com', provider: 'google', activeProfileId: 'g_prof' },
      },
    });

    const nativeRes = await signInWithGoogle();
    expect(NativeModules.GoogleAuthModule.signIn).toHaveBeenCalledWith(
      '831901723672-vs38v6lll5vrr0hnsgndeljoe0vi6kil.apps.googleusercontent.com'
    );
    expect(postSpy).toHaveBeenCalledWith(
      AUTH_ENDPOINTS.GOOGLE_OAUTH_TOKEN,
      { idToken: 'google_id_token_jwt' },
      expect.any(Object)
    );
    expect(nativeRes.success).toBe(true);
    expect(useAuthStore.getState().isAuthenticated).toBe(true);

    // Verify browser redirect fallback + deep-link callback
    useAuthStore.setState({ isAuthenticated: false, token: null, user: null });
    NativeModules.GoogleAuthModule = undefined;
    const getSpy = jest.spyOn(apiClient, 'get').mockImplementation(async (url) => {
      if (url === AUTH_ENDPOINTS.GOOGLE_OAUTH_URL) {
        return { success: true, data: { authUrl: 'https://accounts.google.com/o/oauth2/v2/auth?state=1' } };
      }
      if (url === AUTH_ENDPOINTS.ME) {
        return { success: true, data: { user: { email: 'oauth@gmail.com', activeProfileId: 'p99' } } };
      }
      return {};
    });
    const openUrlSpy = jest.spyOn(Linking, 'openURL').mockResolvedValue(true);

    const browserRes = await signInWithGoogle();
    expect(getSpy).toHaveBeenCalledWith(AUTH_ENDPOINTS.GOOGLE_OAUTH_URL, expect.any(Object));
    expect(openUrlSpy).toHaveBeenCalledWith('https://accounts.google.com/o/oauth2/v2/auth?state=1');
    expect(browserRes.mode).toBe('browser_redirect');

    const cbRes = await handleGoogleOAuthCallbackUrl(
      'vidhilikhit://oauth/callback?token=cb_token_1&profileId=p99'
    );
    expect(cbRes.success).toBe(true);
    expect(useAuthStore.getState().isAuthenticated).toBe(true);
    expect(useAuthStore.getState().activeProfileId).toBe('p99');
  });
});
