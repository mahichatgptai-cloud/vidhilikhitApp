/**
 * Axios Request and Response Interceptors
 * Handles auth tokens, localization headers, network failover, and
 * mandatory per-request RSA-OAEP + AES-256-GCM payload encryption.
 */

import tokenService from '../../services/tokenService';
import ApiError from './apiError';
import { ENV } from '../../config/env';
import { getCurrentLanguage } from '../../i18n/languageState';
import { ENCRYPTION_ENDPOINTS } from '../endpoints/encryptionEndpoints';
import {
  clearPublicKeyCache,
  decryptEnvelope,
  getApiPublicKey,
  isEncryptedEnvelope,
  isKeyRotationProtocolError,
  prepareEncryptedRequest,
} from '../../services/apiEncryptionService';

const shouldSkipEncryption = (config) => {
  if (!config) return true;
  if (config._skipEncryption) return true;
  const url = String(config.url || '');
  return url.includes(ENCRYPTION_ENDPOINTS.PUBLIC_KEY);
};

const isMultipartFormData = (data) =>
  typeof FormData !== 'undefined' && data instanceof FormData;

const restorePlaintextForRetry = (requestConfig) => {
  if (!requestConfig) return;
  if (Object.prototype.hasOwnProperty.call(requestConfig, '_rawBody')) {
    if (requestConfig._rawBody !== undefined) {
      requestConfig.data = requestConfig._rawBody;
    } else {
      delete requestConfig.data;
    }
  }
  if (requestConfig.headers) {
    delete requestConfig.headers['X-Encrypted-Key'];
  }
  delete requestConfig._aesKeyBase64;
};

/**
 * Configure request and response interceptors for an Axios instance
 * @param {import('axios').AxiosInstance} axiosInstance
 */
export const setupInterceptors = (axiosInstance) => {
  // Request Interceptor: Attach Auth Token, Language, Logs & Payload Encryption
  axiosInstance.interceptors.request.use(
    async (config) => {
      try {
        const token = await tokenService.getAccessToken();
        if (token) {
          config.headers.Authorization = `Bearer ${token}`;
        }
      } catch (err) {
        console.warn('[Interceptors] Error retrieving token:', err);
      }

      // Ensure valid Host header for EC2 proxy
      if (!config.headers.Host) {
        config.headers.Host = 'ec2-3-25-116-172.ap-southeast-2.compute.amazonaws.com';
      }

      // Attach selected application language header & query parameter
      const activeLang = getCurrentLanguage() || 'en';
      if (!config.headers['Accept-Language']) {
        config.headers['Accept-Language'] = activeLang;
      }
      if (
        (config.method || 'get').toLowerCase() === 'get' &&
        !(config.url && config.url.includes('lang=')) &&
        !config.params?.lang
      ) {
        config.params = { ...(config.params || {}), lang: activeLang };
      }

      // Preserve original plaintext body before encryption so retries never double-encrypt
      if (!Object.prototype.hasOwnProperty.call(config, '_rawBody')) {
        config._rawBody = config.data;
      }

      const apiName = config.apiName || config.url || 'API Request';
      if (ENV.ENABLE_LOGS) {
        console.log(`\n======================================================`);
        console.log(`🚀 [API Request: ${apiName}] [${config.method?.toUpperCase()}] ${config.url}`);
        if (config.params && Object.keys(config.params).length > 0) {
          console.log(`Query Params:`, JSON.stringify(config.params, null, 2));
        }
        if (config._rawBody !== undefined && !isMultipartFormData(config._rawBody)) {
          console.log(`Request Body:`, JSON.stringify(config._rawBody, null, 2));
        }
        console.log(`======================================================\n`);
      }

      // Apply per-request RSA-OAEP + AES-256-GCM encryption for all /api/v1 endpoints
      if (!shouldSkipEncryption(config)) {
        const method = (config.method || 'get').toLowerCase();
        const rawBody = config._rawBody;
        const hasJsonBody =
          method !== 'get' &&
          method !== 'head' &&
          rawBody !== undefined &&
          !isMultipartFormData(rawBody);

        const plaintextJson = hasJsonBody
          ? (typeof rawBody === 'string' ? rawBody : JSON.stringify(rawBody))
          : null;

        const publicKeyPem = await getApiPublicKey(axiosInstance, config);
        const encrypted = await prepareEncryptedRequest(publicKeyPem, plaintextJson);

        config.headers['X-Encrypted-Key'] = encrypted.encryptedKey;
        config._aesKeyBase64 = encrypted.aesKeyBase64;

        if (hasJsonBody && encrypted.envelope) {
          config.headers['Content-Type'] = 'application/json';
          config.data = encrypted.envelope;
        } else if (method === 'get' || method === 'head') {
          delete config.data;
        }
      }

      return config;
    },
    (error) => {
      return Promise.reject(ApiError.fromAxiosError(error));
    }
  );

  // Response Interceptor: Decrypt Encrypted Envelopes, Unwrap Data & Handle Errors/Retries
  axiosInstance.interceptors.response.use(
    async (response) => {
      if (!shouldSkipEncryption(response.config) && isEncryptedEnvelope(response.data)) {
        response.data = await decryptEnvelope(response.config?._aesKeyBase64, response.data);
      }

      const apiName = response.config?.apiName || response.config?.url || 'API Response';
      if (ENV.ENABLE_LOGS) {
        console.log(`\n======================================================`);
        console.log(`✅ [API Response: ${apiName}] Status: ${response.status} | URL: ${response.config?.url}`);
        console.log(`Response Data:`, JSON.stringify(response.data, null, 2));
        console.log(`======================================================\n`);
      }
      return response.data;
    },
    async (error) => {
      const originalRequest = error.config;
      const apiName = originalRequest?.apiName || originalRequest?.url || 'API Error';

      if (
        error.response &&
        !shouldSkipEncryption(originalRequest) &&
        isEncryptedEnvelope(error.response.data) &&
        originalRequest?._aesKeyBase64
      ) {
        try {
          error.response.data = await decryptEnvelope(
            originalRequest._aesKeyBase64,
            error.response.data
          );
        } catch (decryptErr) {
          console.warn('[Interceptors] Failed to decrypt error response:', decryptErr.message);
        }
      }

      if (ENV.ENABLE_LOGS) {
        const fullUrl = `${originalRequest?.baseURL || ''}${originalRequest?.url || ''}`;
        console.error(`\n======================================================`);
        console.error(`❌ [API Error: ${apiName}] Status: ${error.response?.status || 'NETWORK_ERROR'} | URL: ${fullUrl}`);
        console.error(`Error Code:`, error.code || 'UNKNOWN');
        console.error(`Error Details:`, JSON.stringify(error.response?.data || error.message, null, 2));
        if (error.request?._response) {
          console.error(`Native Network Response:`, error.request._response);
        }
        console.error(`======================================================\n`);
      }

      // Automatic failover between EC2 domain and direct IP on Network Error
      if (
        (error.message === 'Network Error' || error.code === 'ERR_NETWORK') &&
        !originalRequest?._retryNetwork &&
        originalRequest
      ) {
        originalRequest._retryNetwork = true;
        restorePlaintextForRetry(originalRequest);
        const currentBase = originalRequest.baseURL || '';
        if (currentBase.includes('ec2-3-25-116-172.ap-southeast-2.compute.amazonaws.com')) {
          originalRequest.baseURL = currentBase.replace(
            'ec2-3-25-116-172.ap-southeast-2.compute.amazonaws.com',
            '3.25.116.172'
          );
          originalRequest.headers.Host = 'ec2-3-25-116-172.ap-southeast-2.compute.amazonaws.com';
          if (ENV.ENABLE_LOGS) {
            console.log(`[Interceptors] Retrying request with direct IP: ${originalRequest.baseURL}${originalRequest.url}`);
          }
          return axiosInstance(originalRequest);
        } else if (currentBase.includes('3.25.116.172')) {
          originalRequest.baseURL = currentBase.replace(
            '3.25.116.172',
            'ec2-3-25-116-172.ap-southeast-2.compute.amazonaws.com'
          );
          originalRequest.headers.Host = 'ec2-3-25-116-172.ap-southeast-2.compute.amazonaws.com';
          if (ENV.ENABLE_LOGS) {
            console.log(`[Interceptors] Retrying request with domain: ${originalRequest.baseURL}${originalRequest.url}`);
          }
          return axiosInstance(originalRequest);
        }
      }

      // Refresh public key cache once if backend rotated its RSA keypair
      if (
        originalRequest &&
        !originalRequest._retryEncryptionKey &&
        !shouldSkipEncryption(originalRequest) &&
        isKeyRotationProtocolError(error)
      ) {
        originalRequest._retryEncryptionKey = true;
        clearPublicKeyCache(originalRequest.baseURL);
        restorePlaintextForRetry(originalRequest);
        return axiosInstance(originalRequest);
      }

      const url = originalRequest?.url || '';
      const isAuthEndpoint =
        url.includes('/auth/login') ||
        url.includes('/auth/register') ||
        url.includes('/auth/forgot-password') ||
        url.includes('/auth/reset-password');

      // Handle 401 Unauthorized - Attempt Token Refresh
      if (error.response?.status === 401 && !originalRequest?._retry && !isAuthEndpoint) {
        originalRequest._retry = true;
        try {
          const refreshToken = await tokenService.getRefreshToken();
          if (refreshToken) {
            const refreshResponse = await axiosInstance.post(
              '/auth/refresh',
              { refreshToken },
              { apiName: 'Token Refresh' }
            );
            const newAccessToken =
              refreshResponse?.data?.tokens?.accessToken || refreshResponse?.data?.accessToken;
            if (newAccessToken) {
              await tokenService.setAccessToken(newAccessToken);
              originalRequest.headers.Authorization = `Bearer ${newAccessToken}`;
              restorePlaintextForRetry(originalRequest);
              return axiosInstance(originalRequest);
            }
          }
        } catch {
          await tokenService.clearTokens();
        }
      }

      return Promise.reject(ApiError.fromAxiosError(error));
    }
  );
};

export default setupInterceptors;
