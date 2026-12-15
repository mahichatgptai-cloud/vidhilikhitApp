/**
 * Tests for localized profile photo & home subtitle strings across all 13 locales,
 * profilePhotoService native camera/gallery & AsyncStorage persistence,
 * and profileApi/useProfileStore photoUri handling.
 */

import { NativeModules, Platform } from 'react-native';
import { LOCALES } from '../src/i18n';
import { SUPPORTED_LANGUAGE_CODES } from '../src/i18n/languages';
import apiClient from '../src/api/client/apiClient';
import profileApi from '../src/api/managers/profileApi';

const mockPickFromGallery = jest.fn(async () => ({
  uri: 'file:///data/user/0/com.vidhilikhit/files/profile_photos/gallery_1.jpg',
}));
const mockCaptureFromCamera = jest.fn(async () => ({
  uri: 'file:///data/user/0/com.vidhilikhit/files/profile_photos/camera_1.jpg',
}));

Platform.OS = 'android';
NativeModules.ProfilePhotoModule = {
  pickFromGallery: mockPickFromGallery,
  captureFromCamera: mockCaptureFromCamera,
};

const profilePhotoService = require('../src/services/profilePhotoService').default;
const { useProfileStore } = require('../src/store/profileStore');

const mockAsyncStore = {};

jest.mock('@react-native-async-storage/async-storage', () => ({
  __esModule: true,
  default: {
    getItem: jest.fn(async (key) => (key in mockAsyncStore ? mockAsyncStore[key] : null)),
    setItem: jest.fn(async (key, value) => {
      mockAsyncStore[key] = value;
    }),
    removeItem: jest.fn(async (key) => {
      delete mockAsyncStore[key];
    }),
    multiRemove: jest.fn(async (keys) => {
      keys.forEach((k) => delete mockAsyncStore[k]);
    }),
    clear: jest.fn(async () => {
      Object.keys(mockAsyncStore).forEach((k) => delete mockAsyncStore[k]);
    }),
  },
}));

describe('Home Reports Subtitle & Profile Photo Locales', () => {
  test('English home.reportsSub removes In-depth and uses Astrology Report', () => {
    expect(LOCALES.en.home.reportsSub).toBe('Astrology Report');
    expect(LOCALES.en.home.reportsSub).not.toMatch(/in-depth/i);
    expect(LOCALES.en.onboarding.unknownTimeTitle).toBe("Don't know exact time");
  });

  test('All 13 locales define reportsSub and profile photo picker strings', () => {
    const requiredProfileKeys = [
      'choosePhotoOption',
      'takePhoto',
      'chooseGallery',
      'removePhoto',
      'photoError',
    ];

    SUPPORTED_LANGUAGE_CODES.forEach((code) => {
      const locale = LOCALES[code];
      expect(locale).toBeDefined();
      expect(typeof locale.home?.reportsSub).toBe('string');
      expect(locale.home.reportsSub.trim().length).toBeGreaterThan(0);

      expect(typeof locale.onboarding?.unknownTimeTitle).toBe('string');
      expect(locale.onboarding.unknownTimeTitle.trim().length).toBeGreaterThan(0);
      expect(typeof locale.onboarding?.unknownTimeDesc).toBe('string');
      expect(locale.onboarding.unknownTimeDesc.trim().length).toBeGreaterThan(0);

      requiredProfileKeys.forEach((key) => {
        expect(typeof locale.profile?.[key]).toBe('string');
        expect(locale.profile[key].trim().length).toBeGreaterThan(0);
      });
    });
  });
});

describe('profilePhotoService & useProfileStore photoUri handling', () => {
  const originalOS = Platform.OS;

  beforeEach(() => {
    jest.clearAllMocks();
    Object.keys(mockAsyncStore).forEach((k) => delete mockAsyncStore[k]);
    Platform.OS = 'android';
    NativeModules.ProfilePhotoModule = {
      pickFromGallery: mockPickFromGallery,
      captureFromCamera: mockCaptureFromCamera,
    };
    useProfileStore.setState({
      profiles: [
        { id: 'p-1', fullName: 'Aarav Sharma', birthDate: '1995-05-12' },
      ],
      activeProfileId: 'p-1',
      activeProfile: { id: 'p-1', fullName: 'Aarav Sharma', birthDate: '1995-05-12' },
      isLoading: false,
      error: null,
    });
  });

  afterAll(() => {
    Platform.OS = originalOS;
    delete NativeModules.ProfilePhotoModule;
  });

  test('detects native support and delegates gallery and camera capture', async () => {
    expect(profilePhotoService.isNativeSupported()).toBe(true);

    const galleryUri = await profilePhotoService.pickFromGallery();
    expect(mockPickFromGallery).toHaveBeenCalledTimes(1);
    expect(galleryUri).toContain('gallery_1.jpg');

    const cameraUri = await profilePhotoService.captureFromCamera();
    expect(mockCaptureFromCamera).toHaveBeenCalledTimes(1);
    expect(cameraUri).toContain('camera_1.jpg');
  });

  test('saves, reads, and removes profile photo URIs per profileId', async () => {
    const uri = 'file:///profile_photos/avatar_p1.jpg';
    await profilePhotoService.saveProfilePhoto('p-1', uri);

    let map = await profilePhotoService.getSavedPhotoMap();
    expect(map['p-1']).toBe(uri);

    await profilePhotoService.saveProfilePhoto('p-1', null);
    map = await profilePhotoService.getSavedPhotoMap();
    expect(map['p-1']).toBeUndefined();
  });

  test('useProfileStore.setProfilePhoto updates activeProfile and profiles list', async () => {
    const uri = 'file:///profile_photos/live_shot.jpg';
    await useProfileStore.getState().setProfilePhoto('p-1', uri);

    const state = useProfileStore.getState();
    expect(state.profiles[0].photoUri).toBe(uri);
    expect(state.activeProfile.photoUri).toBe(uri);

    const saved = await profilePhotoService.getSavedPhotoMap();
    expect(saved['p-1']).toBe(uri);
  });

  test('profileApi strips photoUri before sending createProfile and updateProfile payloads', async () => {
    const postSpy = jest.spyOn(apiClient, 'post').mockResolvedValue({ data: { data: { id: 'p-2' } } });
    const putSpy = jest.spyOn(apiClient, 'put').mockResolvedValue({ data: { data: { id: 'p-2' } } });

    await profileApi.createProfile({
      fullName: 'Meera Joshi',
      photoUri: 'file:///local/photo.jpg',
    });
    expect(postSpy).toHaveBeenCalled();
    expect(postSpy.mock.calls[0][1]).not.toHaveProperty('photoUri');

    await profileApi.updateProfile('p-2', {
      fullName: 'Meera Joshi',
      photoUri: 'file:///local/photo.jpg',
    });
    expect(putSpy).toHaveBeenCalled();
    expect(putSpy.mock.calls[0][1]).not.toHaveProperty('photoUri');

    postSpy.mockRestore();
    putSpy.mockRestore();
  });
});
