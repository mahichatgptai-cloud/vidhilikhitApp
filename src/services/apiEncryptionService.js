/* global Buffer, TextDecoder, TextEncoder */
/**
 * Vidhilikhit API Payload Encryption Service
 *
 * Implements the API Payload Encryption protocol:
 * - Handshake: GET /api/v1/encryption/public-key (RSA SPKI PEM)
 * - Per-request 32-byte AES key wrapped with RSA-OAEP / SHA-256 -> X-Encrypted-Key header
 * - Request/Response JSON encrypted with AES-256-GCM (12-byte IV, 16-byte tag)
 *
 * Uses NativeModules.ApiEncryptionModule on Android (Conscrypt/javax.crypto),
 * with a WebCrypto (globalThis.crypto.subtle) fallback for Node/Jest/browsers.
 */

import { NativeModules } from 'react-native';
import { ENCRYPTION_ENDPOINTS } from '../api/endpoints/encryptionEndpoints';

const getNativeCrypto = () => NativeModules?.ApiEncryptionModule;

const publicKeyCache = new Map();
const inFlightKeyRequests = new Map();

function getSubtleCrypto() {
  return typeof global !== 'undefined' ? global.crypto?.subtle : null;
}

function getRandomBytes(length) {
  if (typeof global !== 'undefined' && global.crypto?.getRandomValues) {
    return global.crypto.getRandomValues(new Uint8Array(length));
  }
  throw new Error('Secure random generator is unavailable in this runtime.');
}

function toBase64(bytes) {
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(bytes).toString('base64');
  }
  let binary = '';
  for (let offset = 0; offset < bytes.length; offset += 0x8000) {
    binary += String.fromCharCode(...bytes.subarray(offset, offset + 0x8000));
  }
  return global.btoa(binary);
}

function fromBase64(value) {
  if (typeof Buffer !== 'undefined') {
    return new Uint8Array(Buffer.from(value, 'base64'));
  }
  return Uint8Array.from(global.atob(value), (char) => char.charCodeAt(0));
}

function pemToBytes(pem) {
  return fromBase64(
    String(pem || '')
      .replace(/-----[^-]+-----/g, '')
      .replace(/\s+/g, '')
  );
}

function utf8Encode(str) {
  if (typeof TextEncoder !== 'undefined') {
    return new TextEncoder().encode(str);
  }
  if (typeof Buffer !== 'undefined') {
    return new Uint8Array(Buffer.from(str, 'utf8'));
  }
  throw new Error('UTF-8 encoder unavailable.');
}

function utf8Decode(bytes) {
  if (typeof TextDecoder !== 'undefined') {
    return new TextDecoder().decode(bytes);
  }
  if (typeof Buffer !== 'undefined') {
    return Buffer.from(bytes).toString('utf8');
  }
  throw new Error('UTF-8 decoder unavailable.');
}

export function isEncryptedEnvelope(value) {
  return Boolean(
    value &&
      typeof value === 'object' &&
      !Array.isArray(value) &&
      typeof value.iv === 'string' &&
      typeof value.ciphertext === 'string' &&
      typeof value.tag === 'string'
  );
}

export function isKeyRotationProtocolError(error) {
  const status = error?.response?.status;
  if (!status || status < 400) return false;
  const data = error.response?.data;
  if (isEncryptedEnvelope(data)) return false;

  const rawText = [
    typeof data === 'string' ? data : '',
    data?.message,
    data?.error?.message,
    data?.error,
    data?.code,
  ]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  return (
    rawText.includes('x-encrypted-key') ||
    rawText.includes('encrypted key') ||
    rawText.includes('public key') ||
    rawText.includes('unwrap') ||
    rawText.includes('oaep') ||
    rawText.includes('decrypt')
  );
}

export function clearPublicKeyCache(baseURL = null) {
  if (baseURL) {
    publicKeyCache.delete(baseURL);
    return;
  }
  publicKeyCache.clear();
}

export async function getApiPublicKey(axiosInstance, config = {}) {
  const cacheKey = config.baseURL || axiosInstance?.defaults?.baseURL || 'default';
  if (publicKeyCache.has(cacheKey)) {
    return publicKeyCache.get(cacheKey);
  }

  if (inFlightKeyRequests.has(cacheKey)) {
    return inFlightKeyRequests.get(cacheKey);
  }

  const fetchPromise = (async () => {
    try {
      const response = await axiosInstance.get(ENCRYPTION_ENDPOINTS.PUBLIC_KEY, {
        baseURL: config.baseURL,
        headers: config.headers?.Host ? { Host: config.headers.Host } : undefined,
        _skipEncryption: true,
        apiName: 'Encryption Public Key Handshake',
      });

      const payload = response?.data ?? response;
      const publicKeyPem = payload?.publicKey || payload?.data?.publicKey;
      if (!publicKeyPem || typeof publicKeyPem !== 'string') {
        throw new Error('Backend encryption public key was missing from handshake response.');
      }

      publicKeyCache.set(cacheKey, publicKeyPem);
      return publicKeyPem;
    } finally {
      inFlightKeyRequests.delete(cacheKey);
    }
  })();

  inFlightKeyRequests.set(cacheKey, fetchPromise);
  return fetchPromise;
}

async function prepareWithWebCrypto(publicKeyPem, plaintextJson) {
  const subtle = getSubtleCrypto();
  if (!subtle) {
    throw new Error(
      'Native ApiEncryptionModule is not loaded in this app binary (rebuild native app) and WebCrypto subtle is unavailable.'
    );
  }

  const publicKey = await subtle.importKey(
    'spki',
    pemToBytes(publicKeyPem),
    { name: 'RSA-OAEP', hash: 'SHA-256' },
    false,
    ['encrypt']
  );

  const rawAesKey = getRandomBytes(32);
  const wrappedKey = await subtle.encrypt({ name: 'RSA-OAEP' }, publicKey, rawAesKey);
  const encryptedKey = toBase64(new Uint8Array(wrappedKey));
  const aesKeyBase64 = toBase64(rawAesKey);

  if (plaintextJson === null || plaintextJson === undefined) {
    return { encryptedKey, aesKeyBase64, envelope: null };
  }

  const aesKey = await subtle.importKey(
    'raw',
    rawAesKey,
    { name: 'AES-GCM' },
    false,
    ['encrypt', 'decrypt']
  );
  const iv = getRandomBytes(12);
  const encrypted = new Uint8Array(
    await subtle.encrypt(
      { name: 'AES-GCM', iv, tagLength: 128 },
      aesKey,
      utf8Encode(plaintextJson)
    )
  );

  return {
    encryptedKey,
    aesKeyBase64,
    envelope: {
      iv: toBase64(iv),
      ciphertext: toBase64(encrypted.subarray(0, encrypted.length - 16)),
      tag: toBase64(encrypted.subarray(encrypted.length - 16)),
    },
  };
}

async function decryptWithWebCrypto(aesKeyBase64, envelope) {
  const subtle = getSubtleCrypto();
  if (!subtle) {
    throw new Error(
      'Native ApiEncryptionModule is not loaded in this app binary (rebuild native app) and WebCrypto subtle is unavailable.'
    );
  }

  const rawAesKey = fromBase64(aesKeyBase64);
  const aesKey = await subtle.importKey(
    'raw',
    rawAesKey,
    { name: 'AES-GCM' },
    false,
    ['decrypt']
  );
  const ciphertext = fromBase64(envelope.ciphertext);
  const tag = fromBase64(envelope.tag);
  const combined = new Uint8Array(ciphertext.length + tag.length);
  combined.set(ciphertext);
  combined.set(tag, ciphertext.length);

  const plaintext = await subtle.decrypt(
    { name: 'AES-GCM', iv: fromBase64(envelope.iv), tagLength: 128 },
    aesKey,
    combined
  );
  return utf8Decode(new Uint8Array(plaintext));
}

export async function prepareEncryptedRequest(publicKeyPem, plaintextJson = null) {
  const nativeCrypto = getNativeCrypto();
  if (nativeCrypto?.prepareEncryptedRequest) {
    return nativeCrypto.prepareEncryptedRequest(publicKeyPem, plaintextJson);
  }
  return prepareWithWebCrypto(publicKeyPem, plaintextJson);
}

export async function decryptEnvelope(aesKeyBase64, envelope) {
  if (!isEncryptedEnvelope(envelope)) {
    return envelope;
  }
  if (!aesKeyBase64) {
    throw new Error('Missing per-request AES key to decrypt API response.');
  }

  const nativeCrypto = getNativeCrypto();
  const plaintext = nativeCrypto?.decryptResponseEnvelope
    ? await nativeCrypto.decryptResponseEnvelope(
        aesKeyBase64,
        envelope.iv,
        envelope.ciphertext,
        envelope.tag
      )
    : await decryptWithWebCrypto(aesKeyBase64, envelope);

  return JSON.parse(plaintext);
}

export default {
  getApiPublicKey,
  clearPublicKeyCache,
  prepareEncryptedRequest,
  decryptEnvelope,
  isEncryptedEnvelope,
  isKeyRotationProtocolError,
};
