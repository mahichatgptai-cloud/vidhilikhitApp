/**
 * Profile Photo Service
 * Handles picking from local device gallery, capturing live camera photos,
 * and persisting per-profile local photo URIs.
 */

import { NativeModules, Platform } from 'react-native';
import storageService from './storageService';
import { STORAGE_KEYS } from '../utils/constants';

const { ProfilePhotoModule } = NativeModules;

export const profilePhotoService = {
  isNativeSupported() {
    return Platform.OS === 'android' && Boolean(ProfilePhotoModule);
  },

  async pickFromGallery() {
    if (!ProfilePhotoModule?.pickFromGallery) {
      throw new Error('Gallery photo picker is not available on this device.');
    }
    const result = await ProfilePhotoModule.pickFromGallery();
    return result?.uri || null;
  },

  async captureFromCamera() {
    if (!ProfilePhotoModule?.captureFromCamera) {
      throw new Error('Camera capture is not available on this device.');
    }
    const result = await ProfilePhotoModule.captureFromCamera();
    return result?.uri || null;
  },

  async getSavedPhotoMap() {
    const map = await storageService.getItem(STORAGE_KEYS.PROFILE_PHOTOS);
    return map && typeof map === 'object' ? map : {};
  },

  async saveProfilePhoto(profileId, photoUri) {
    if (!profileId) return false;
    const map = await this.getSavedPhotoMap();
    if (photoUri) {
      map[String(profileId)] = photoUri;
    } else {
      delete map[String(profileId)];
    }
    return await storageService.setItem(STORAGE_KEYS.PROFILE_PHOTOS, map);
  },
};

export default profilePhotoService;
