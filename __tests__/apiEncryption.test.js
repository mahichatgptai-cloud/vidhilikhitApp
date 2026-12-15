/* eslint-env node */
/**
 * End-to-end API Payload Encryption tests verifying wire compatibility between
 * frontend RSA-OAEP/SHA-256 + AES-256-GCM encryption and Node.js crypto backend.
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
    },
  };
});

import crypto from 'crypto';
import axios from 'axios';
import { setupInterceptors } from '../src/api/client/interceptors';
import { clearPublicKeyCache } from '../src/services/apiEncryptionService';

function generateBackendKeyPair() {
  return crypto.generateKeyPairSync('rsa', {
    modulusLength: 3072,
    publicKeyEncoding: { type: 'spki', format: 'pem' },
    privateKeyEncoding: { type: 'pkcs8', format: 'pem' },
  });
}

function unwrapAesKeyFromHeader(privateKeyPem, encryptedKeyBase64) {
  return crypto.privateDecrypt(
    {
      key: privateKeyPem,
      padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
      oaepHash: 'sha256',
    },
    Buffer.from(encryptedKeyBase64, 'base64')
  );
}

function decryptBackendRequestBody(aesKey, envelope) {
  const decipher = crypto.createDecipheriv(
    'aes-256-gcm',
    aesKey,
    Buffer.from(envelope.iv, 'base64')
  );
  decipher.setAuthTag(Buffer.from(envelope.tag, 'base64'));
  const plain = Buffer.concat([
    decipher.update(Buffer.from(envelope.ciphertext, 'base64')),
    decipher.final(),
  ]);
  return JSON.parse(plain.toString('utf8'));
}

function encryptBackendResponse(aesKey, payload) {
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', aesKey, iv);
  const ciphertext = Buffer.concat([
    cipher.update(JSON.stringify(payload), 'utf8'),
    cipher.final(),
  ]);
  const tag = cipher.getAuthTag();
  return {
    iv: iv.toString('base64'),
    ciphertext: ciphertext.toString('base64'),
    tag: tag.toString('base64'),
  };
}

describe('API Payload Encryption (RSA-OAEP + AES-256-GCM)', () => {
  beforeEach(() => {
    clearPublicKeyCache();
    jest.clearAllMocks();
  });

  test('encrypts POST body, omits GET body, sends fresh X-Encrypted-Key, and decrypts responses', async () => {
    let activeKeyPair = generateBackendKeyPair();
    const seenEncryptedKeys = [];
    let handshakeCount = 0;

    const adapter = jest.fn(async (config) => {
      if (config.url.includes('/encryption/public-key')) {
        handshakeCount += 1;
        expect(config.headers['X-Encrypted-Key']).toBeUndefined();
        return {
          status: 200,
          statusText: 'OK',
          headers: {},
          config,
          data: {
            success: true,
            data: {
              algorithm: 'AES-256-GCM',
              keyWrapping: 'RSA-OAEP-SHA256',
              publicKey: activeKeyPair.publicKey,
            },
          },
        };
      }

      const wrappedKeyHeader = config.headers['X-Encrypted-Key'];
      expect(typeof wrappedKeyHeader).toBe('string');
      seenEncryptedKeys.push(wrappedKeyHeader);

      const aesKey = unwrapAesKeyFromHeader(activeKeyPair.privateKey, wrappedKeyHeader);
      expect(aesKey.length).toBe(32);

      if (config.method === 'get') {
        expect(config.data).toBeUndefined();
        return {
          status: 200,
          statusText: 'OK',
          headers: {},
          config,
          data: encryptBackendResponse(aesKey, {
            success: true,
            data: { sign: 'Cancer', nakshatra: 'Pushya' },
          }),
        };
      }

      const envelope = typeof config.data === 'string' ? JSON.parse(config.data) : config.data;
      expect(typeof envelope.iv).toBe('string');
      expect(typeof envelope.ciphertext).toBe('string');
      expect(typeof envelope.tag).toBe('string');

      const decryptedReq = decryptBackendRequestBody(aesKey, envelope);
      expect(decryptedReq).toEqual({ fullName: 'Aarav Kulkarni', dob: '1995-03-15' });

      return {
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
        data: encryptBackendResponse(aesKey, {
          success: true,
          data: { reportId: 'num_rep_99', receivedName: decryptedReq.fullName },
        }),
      };
    });

    const client = axios.create({ baseURL: 'https://vidhilikhit.net/api/v1', adapter });
    setupInterceptors(client);

    const [getRes, postRes] = await Promise.all([
      client.get('/kundali/overview'),
      client.post('/numerology/report/generate', {
        fullName: 'Aarav Kulkarni',
        dob: '1995-03-15',
      }),
    ]);

    expect(handshakeCount).toBe(1);
    expect(seenEncryptedKeys.length).toBe(2);
    expect(seenEncryptedKeys[0]).not.toBe(seenEncryptedKeys[1]);
    expect(getRes).toEqual({
      success: true,
      data: { sign: 'Cancer', nakshatra: 'Pushya' },
    });
    expect(postRes).toEqual({
      success: true,
      data: { reportId: 'num_rep_99', receivedName: 'Aarav Kulkarni' },
    });
  });

  test('decrypts encrypted error payloads and refreshes rotated backend public keys once', async () => {
    let activeKeyPair = generateBackendKeyPair();
    let rotatedOnce = false;

    const adapter = jest.fn(async (config) => {
      if (config.url.includes('/encryption/public-key')) {
        return {
          status: 200,
          statusText: 'OK',
          headers: {},
          config,
          data: {
            success: true,
            data: { publicKey: activeKeyPair.publicKey },
          },
        };
      }

      // First POST triggers simulated backend keypair rotation before unwrapping
      if (config.url === '/auth/login' && !rotatedOnce) {
        rotatedOnce = true;
        activeKeyPair = generateBackendKeyPair();
        const err = new Error('Request failed with status code 400');
        err.config = config;
        err.response = {
          status: 400,
          headers: {},
          config,
          data: {
            success: false,
            message: 'Invalid X-Encrypted-Key: unable to unwrap key',
          },
        };
        throw err;
      }

      const aesKey = unwrapAesKeyFromHeader(
        activeKeyPair.privateKey,
        config.headers['X-Encrypted-Key']
      );

      if (config.url === '/encrypted-error') {
        const err = new Error('Request failed with status code 422');
        err.config = config;
        err.response = {
          status: 422,
          headers: {},
          config,
          data: encryptBackendResponse(aesKey, {
            success: false,
            message: 'Invalid birth date format',
            code: 'VALIDATION_ERROR',
          }),
        };
        throw err;
      }

      const envelope = typeof config.data === 'string' ? JSON.parse(config.data) : config.data;
      const body = decryptBackendRequestBody(aesKey, envelope);
      return {
        status: 200,
        statusText: 'OK',
        headers: {},
        config,
        data: encryptBackendResponse(aesKey, {
          success: true,
          data: { loggedInUser: body.email },
        }),
      };
    });

    const client = axios.create({ baseURL: 'https://vidhilikhit.net/api/v1', adapter });
    setupInterceptors(client);

    const loginRes = await client.post('/auth/login', {
      email: 'official@vidhilikhit.net',
    });
    expect(loginRes).toEqual({
      success: true,
      data: { loggedInUser: 'official@vidhilikhit.net' },
    });

    await expect(client.get('/encrypted-error')).rejects.toMatchObject({
      name: 'ApiError',
      statusCode: 422,
      message: 'Invalid birth date format',
      code: 'VALIDATION_ERROR',
    });
  });
});
