/**
 * Google OAuth Service for Vidhilikhit
 * Obtains a real Google ID Token via native GoogleSignIn (GoogleAuthModule.signIn)
 * and exchanges it via POST /api/v1/auth/oauth/google/token, with deep-link OAuth fallback.
 */

import { Linking, NativeModules } from 'react-native';
import { ENV } from '../config/env';
import authApi from '../api/managers/authApi';
import { useAuthStore } from '../store/authStore';

const getGoogleAuthModule = () => NativeModules?.GoogleAuthModule;

export function parseQueryParams(url) {
  if (!url || typeof url !== 'string') return {};
  const queryStart = url.indexOf('?');
  const hashStart = url.indexOf('#');
  const segments = [];
  if (queryStart !== -1) {
    const end = hashStart > queryStart ? hashStart : url.length;
    segments.push(url.slice(queryStart + 1, end));
  }
  if (hashStart !== -1) {
    segments.push(url.slice(hashStart + 1));
  }
  const params = {};
  segments.forEach((seg) => {
    seg.split('&').forEach((pair) => {
      if (!pair) return;
      const eqIdx = pair.indexOf('=');
      if (eqIdx === -1) return;
      const k = decodeURIComponent(pair.slice(0, eqIdx));
      const v = decodeURIComponent(pair.slice(eqIdx + 1).replace(/\+/g, ' '));
      params[k] = v;
    });
  });
  return params;
}

export async function handleGoogleOAuthCallbackUrl(url) {
  if (!url) return null;
  const params = parseQueryParams(url);
  if (params.error) {
    return { success: false, error: params.error_description || params.error };
  }
  if (params.token || params.accessToken) {
    return useAuthStore.getState().completeOAuthSession({
      token: params.token,
      accessToken: params.accessToken,
      refreshToken: params.refreshToken,
      activeProfileId: params.profileId || params.activeProfileId,
    });
  }
  return null;
}

async function resolveGoogleOAuthMetadata() {
  try {
    const oauthRes = await authApi.getGoogleOAuthUrl({
      redirectUri: 'vidhilikhit://oauth/callback',
    });
    const payload = oauthRes?.data || oauthRes || {};
    const authUrl = payload.url || payload.authUrl || payload.redirectUrl || '';
    const params = parseQueryParams(authUrl);
    return {
      authUrl,
      clientId: params.client_id || ENV.GOOGLE_WEB_CLIENT_ID || '',
    };
  } catch (_err) {
    return {
      authUrl: '',
      clientId: ENV.GOOGLE_WEB_CLIENT_ID || '',
    };
  }
}

export async function signInWithGoogle() {
  const nativeGoogle = getGoogleAuthModule();
  let prefetchedAuthUrl = '';

  if (nativeGoogle?.signIn) {
    let clientId = ENV.GOOGLE_WEB_CLIENT_ID || '';
    if (!clientId) {
      const meta = await resolveGoogleOAuthMetadata();
      clientId = meta.clientId;
      prefetchedAuthUrl = meta.authUrl;
    }

    try {
      const account = await nativeGoogle.signIn(clientId);
      if (account?.idToken) {
        return await useAuthStore.getState().loginWithGoogle({
          idToken: account.idToken,
        });
      }
      if (account?.providerId && account?.email) {
        return await useAuthStore.getState().loginWithGoogle({
          providerId: account.providerId,
          email: account.email,
          name: account.name,
        });
      }
    } catch (nativeErr) {
      if (nativeErr?.code === 'E_CANCELLED') {
        return { success: false, cancelled: true };
      }
      if (nativeErr?.code === 'E_DEVELOPER_ERROR') {
        return {
          success: false,
          error: nativeErr.message,
        };
      }
      // For other native errors, fall through to browser OAuth URL
    }
  }

  try {
    let authUrl = prefetchedAuthUrl;
    if (!authUrl) {
      const meta = await resolveGoogleOAuthMetadata();
      authUrl = meta.authUrl;
    }
    if (!authUrl) {
      throw new Error('Google OAuth authorization URL is unavailable.');
    }
    await Linking.openURL(authUrl);
    return { success: true, mode: 'browser_redirect', authUrl };
  } catch (err) {
    return {
      success: false,
      error: err?.message || 'Unable to sign in with Google right now.',
    };
  }
}

export default {
  signInWithGoogle,
  handleGoogleOAuthCallbackUrl,
  parseQueryParams,
};
