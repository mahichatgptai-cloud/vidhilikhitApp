/**
 * Profile & Family Management State Store (Flow 2)
 */

import { create } from 'zustand';
import profileApi, { normalizeRelationship } from '../api/managers/profileApi';
import userApi from '../api/managers/userApi';
import storageService from '../services/storageService';
import profilePhotoService from '../services/profilePhotoService';
import { STORAGE_KEYS } from '../utils/constants';
import useAuthStore from './authStore';
import {
  formatLocationForDisplay,
  formatBirthDate,
  formatBirthTime,
} from '../utils/birthDetailsHelper';

const normalizeProfile = (p) => {
  if (!p) return p;
  return {
    ...p,
    pob: formatLocationForDisplay(p.pob),
  };
};

export const useProfileStore = create((set, get) => ({
  profiles: [],
  activeProfile: null,
  activeProfileId: null,
  isLoading: false,
  error: null,

  /**
   * Fetch all family profiles (merges remote API profiles + locally saved family profiles)
   */
  fetchProfiles: async () => {
    set({ isLoading: true, error: null });
    try {
      let remoteList = [];
      let serverActiveId = null;

      try {
        const response = await profileApi.listProfiles();
        const payload = response?.data || response;
        const rawList = payload?.profiles || (Array.isArray(payload) ? payload : []);
        remoteList = rawList.map(normalizeProfile);
        serverActiveId = payload?.activeProfileId;
      } catch (netErr) {
        console.warn('[ProfileStore] Remote fetchProfiles warning:', netErr.message);
      }

      // Read local custom family profiles
      let localProfiles = [];
      try {
        const storedLocalRaw = await storageService.getItem(STORAGE_KEYS.FAMILY_PROFILES);
        localProfiles = Array.isArray(storedLocalRaw) ? storedLocalRaw.map(normalizeProfile) : [];
      } catch (lErr) {
        console.warn('[ProfileStore] Local profiles read warning:', lErr.message);
      }

      // Merge remote and local profiles without duplicates
      const mergedList = [...remoteList];
      for (const lp of localProfiles) {
        const lpId = lp.id || lp._id;
        if (!mergedList.some((p) => (p.id || p._id) === lpId)) {
          mergedList.push(lp);
        }
      }

      // Fallback if list is completely empty
      if (mergedList.length === 0) {
        const authUser = useAuthStore.getState().user;
        const authBirth = authUser?.birthDetails || {};
        mergedList.push({
          id: useAuthStore.getState().activeProfileId || 'self',
          name: authUser?.fullName || authUser?.name || 'Vedic Seeker',
          relationship: 'self',
          gender: authUser?.gender || 'male',
          dob: authBirth.dob || '1995-03-15',
          dobFormatted: authBirth.date || '15 Mar 1995',
          tob: authBirth.tob || '10:30',
          tobFormatted: authBirth.time || '10:30 AM',
          pob: formatLocationForDisplay(authBirth.place || authBirth.pob || 'Mumbai, Maharashtra, India'),
          latitude: Number(authBirth.latitude || 19.076),
          longitude: Number(authBirth.longitude || 72.8777),
          timeZone: 'Asia/Kolkata',
          isActive: true,
        });
      }

      // Merge saved local profile photos onto profiles
      let photoMap = {};
      try {
        photoMap = await profilePhotoService.getSavedPhotoMap();
      } catch {}

      const hydratedList = mergedList.map((p) => {
        const pid = String(p.id || p._id || '');
        const savedUri = pid ? photoMap[pid] : null;
        return savedUri ? { ...p, photoUri: savedUri } : p;
      });

      const storedActiveId = await storageService.getItem(STORAGE_KEYS.ACTIVE_PROFILE_ID);
      let active =
        hydratedList.find(
          (p) =>
            (storedActiveId && (p.id === storedActiveId || p._id === storedActiveId)) ||
            (serverActiveId && (p.id === serverActiveId || p._id === serverActiveId)) ||
            p.isActive
        ) || hydratedList[0] || null;

      const activeId = active?.id || active?._id || storedActiveId || serverActiveId || null;

      if (activeId) {
        await storageService.setItem(STORAGE_KEYS.ACTIVE_PROFILE_ID, activeId);
        useAuthStore.getState().setActiveProfileId(activeId);
      }

      set({
        profiles: hydratedList,
        activeProfile: active,
        activeProfileId: activeId,
        isLoading: false,
      });

      return { success: true, profiles: hydratedList, activeProfile: active };
    } catch (error) {
      console.error('[ProfileStore] fetchProfiles error:', error);
      set({ isLoading: false, error: error.message });
      return { success: false, error: error.message };
    }
  },

  /**
   * Switch active profile
   */
  switchActiveProfile: async (profileId) => {
    set({ isLoading: true, error: null });
    try {
      const isLocal = typeof profileId === 'string' && profileId.startsWith('prof_local_');
      if (!isLocal) {
        try {
          await profileApi.switchActiveProfile(profileId);
        } catch (apiErr) {
          console.warn('[ProfileStore] Remote activate warning:', apiErr.message);
        }
      }

      await storageService.setItem(STORAGE_KEYS.ACTIVE_PROFILE_ID, profileId);
      useAuthStore.getState().setActiveProfileId(profileId);

      const target = get().profiles.find((p) => (p.id || p._id) === profileId) || null;
      set({ activeProfileId: profileId, activeProfile: target, isLoading: false });

      return { success: true, activeProfile: target };
    } catch (error) {
      console.error('[ProfileStore] switchActiveProfile error:', error);
      set({ isLoading: false, error: error.message });
      return { success: false, error: error.message };
    }
  },

  /**
   * Create new profile (tries remote API, gracefully falls back to resilient local persistence)
   */
  createProfile: async (profileData) => {
    set({ isLoading: true, error: null });
    try {
      let newProfile = null;

      // 1. Attempt live API creation
      try {
        const response = await profileApi.createProfile(profileData);
        newProfile = response?.data || response?.profile;
      } catch (apiErr) {
        console.warn(
          '[ProfileStore] Remote createProfile failed (status ' +
            (apiErr.statusCode || '500') +
            '), falling back to persistent local profile:',
          apiErr.message
        );
      }

      // 2. If remote API failed (e.g. 500 error from backend), construct resilient local profile
      if (!newProfile) {
        const localId = `prof_local_${Date.now()}`;
        const cleanDob = formatBirthDate(profileData.dob);
        const cleanTob = formatBirthTime(profileData.tob).substring(0, 5);
        const cleanPob = formatLocationForDisplay(profileData.pob);

        newProfile = {
          id: localId,
          name: profileData.name,
          relationship: normalizeRelationship(profileData.relationship),
          gender: profileData.gender ? profileData.gender.toLowerCase() : 'female',
          dob: cleanDob,
          dobFormatted: profileData.dobFormatted || profileData.dob,
          tob: cleanTob,
          tobFormatted: profileData.tobFormatted || profileData.tob,
          pob: cleanPob,
          latitude: Number(profileData.latitude || 18.5204),
          longitude: Number(profileData.longitude || 73.8567),
          timeZone: (profileData.timeZone || 'Asia/Kolkata').split(' ')[0].trim(),
          datePlaceStr: `${profileData.dobFormatted || profileData.dob} • ${cleanPob.split(',')[0]}`,
          photoUri: profileData.photoUri || null,
          isActive: false,
          isLocal: true,
        };

        // Persist to local family profiles cache
        let storedLocal = [];
        try {
          const storedLocalRaw = await storageService.getItem(STORAGE_KEYS.FAMILY_PROFILES);
          storedLocal = Array.isArray(storedLocalRaw) ? storedLocalRaw : [];
        } catch {}
        storedLocal.push(newProfile);
        await storageService.setItem(STORAGE_KEYS.FAMILY_PROFILES, storedLocal);
      }

      const createdId = newProfile?.id || newProfile?._id;
      if (createdId && profileData.photoUri) {
        await profilePhotoService.saveProfilePhoto(createdId, profileData.photoUri);
      }

      await get().fetchProfiles();

      return { success: true, profile: newProfile };
    } catch (error) {
      console.error('[ProfileStore] createProfile error:', error);
      set({ isLoading: false, error: error.message });
      return { success: false, error: error.message };
    }
  },

  /**
   * Update profile details
   */
  updateProfile: async (profileId, updates) => {
    set({ isLoading: true, error: null });
    try {
      const isLocal = typeof profileId === 'string' && profileId.startsWith('prof_local_');

      // If updating self profile or user profile, also synchronize to userApi with dob
      const authActiveId = useAuthStore.getState().activeProfileId;
      const isSelf = updates.relationship === 'self' || profileId === authActiveId;

      if (isSelf && updates.dob) {
        try {
          const userPayload = {
            fullName: updates.name || updates.fullName,
            gender: updates.gender,
            dob: updates.dob,
            tobChoice: updates.tobChoice || 'exact',
            tobTime: updates.tobTime || (updates.tob ? `${updates.tob.substring(0, 5)}:00` : '10:30:00'),
            pob: updates.pob,
          };
          await userApi.updateProfile(userPayload);
        } catch (uErr) {
          console.warn('[ProfileStore] userApi sync warning:', uErr.message);
        }
      }

      let updatedProfile = null;
      if (isLocal) {
        // Update local family profiles
        try {
          const storedLocalRaw = await storageService.getItem(STORAGE_KEYS.FAMILY_PROFILES);
          if (Array.isArray(storedLocalRaw)) {
            const updatedLocal = storedLocalRaw.map((p) =>
              (p.id || p._id) === profileId ? { ...p, ...updates } : p
            );
            await storageService.setItem(STORAGE_KEYS.FAMILY_PROFILES, updatedLocal);
          }
        } catch (lErr) {
          console.warn('[ProfileStore] Local update error:', lErr.message);
        }
      } else {
        try {
          const response = await profileApi.updateProfile(profileId, updates);
          updatedProfile = response?.data || response?.profile;
        } catch (apiErr) {
          console.warn('[ProfileStore] Remote updateProfile warning:', apiErr.message);
        }
      }

      if (updates.photoUri !== undefined) {
        await profilePhotoService.saveProfilePhoto(profileId, updates.photoUri);
      }

      const updatedList = get().profiles.map((p) =>
        (p.id || p._id) === profileId ? { ...p, ...updates, ...(updatedProfile || {}) } : p
      );

      const isCurrentActive = get().activeProfileId === profileId;

      set({
        profiles: updatedList,
        activeProfile: isCurrentActive
          ? { ...get().activeProfile, ...updates, ...(updatedProfile || {}) }
          : get().activeProfile,
        isLoading: false,
      });

      return { success: true, profile: updatedProfile || { id: profileId, ...updates } };
    } catch (error) {
      console.error('[ProfileStore] updateProfile error:', error);
      set({ isLoading: false, error: error.message });
      return { success: false, error: error.message };
    }
  },

  /**
   * Delete profile
   */
  deleteProfile: async (profileId) => {
    set({ isLoading: true, error: null });
    try {
      const isLocal = typeof profileId === 'string' && profileId.startsWith('prof_local_');

      if (!isLocal) {
        try {
          await profileApi.deleteProfile(profileId);
        } catch (apiErr) {
          console.warn('[ProfileStore] Remote deleteProfile warning:', apiErr.message);
        }
      }

      // Remove from local storage if present
      try {
        const storedLocalRaw = await storageService.getItem(STORAGE_KEYS.FAMILY_PROFILES);
        if (Array.isArray(storedLocalRaw)) {
          const filteredLocal = storedLocalRaw.filter((p) => (p.id || p._id) !== profileId);
          await storageService.setItem(STORAGE_KEYS.FAMILY_PROFILES, filteredLocal);
        }
      } catch (lErr) {
        console.warn('[ProfileStore] Local delete warning:', lErr.message);
      }

      const remaining = get().profiles.filter((p) => (p.id || p._id) !== profileId);

      let nextActive = get().activeProfile;
      let nextActiveId = get().activeProfileId;
      if (nextActiveId === profileId) {
        nextActive = remaining[0] || null;
        nextActiveId = nextActive?.id || nextActive?._id || null;
        if (nextActiveId) {
          await storageService.setItem(STORAGE_KEYS.ACTIVE_PROFILE_ID, nextActiveId);
          useAuthStore.getState().setActiveProfileId(nextActiveId);
        }
      }

      set({
        profiles: remaining,
        activeProfile: nextActive,
        activeProfileId: nextActiveId,
        isLoading: false,
      });

      return { success: true };
    } catch (error) {
      console.error('[ProfileStore] deleteProfile error:', error);
      set({ isLoading: false, error: error.message });
      return { success: false, error: error.message };
    }
  },

  /**
   * Attach or remove a profile photo locally and sync store state
   */
  setProfilePhoto: async (profileId, photoUri) => {
    const targetId = profileId || get().activeProfileId || 'self';
    await profilePhotoService.saveProfilePhoto(targetId, photoUri || null);

    const updatedList = get().profiles.map((p) =>
      String(p.id || p._id || '') === String(targetId)
        ? { ...p, photoUri: photoUri || null }
        : p
    );
    const activeId = get().activeProfileId;
    const updatedActive =
      String(activeId || '') === String(targetId) && get().activeProfile
        ? { ...get().activeProfile, photoUri: photoUri || null }
        : get().activeProfile;

    set({
      profiles: updatedList,
      activeProfile: updatedActive,
    });

    return { success: true, photoUri: photoUri || null };
  },
}));

export default useProfileStore;
