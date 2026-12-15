/**
 * Global Alert Store (Zustand)
 * Queues Alert.alert requests so every alert across the app renders
 * inside the classy antique-parchment VedicAlertModal while preserving
 * exact button callbacks and queued alert behavior.
 */

import { Alert } from 'react-native';
import { create } from 'zustand';

let nextAlertId = 1;
let originalAlertFn = null;
let interceptorInstalled = false;

export const useAlertStore = create((set) => ({
  queue: [],
  isMounted: false,

  setMounted: (isMounted) => set({ isMounted }),

  enqueueAlert: ({ title = '', message = '', buttons = [], options = {} }) =>
    set((state) => ({
      queue: [
        ...state.queue,
        {
          id: nextAlertId++,
          title: title != null ? String(title) : '',
          message: message != null ? String(message) : '',
          buttons: Array.isArray(buttons) ? buttons : [],
          options: options && typeof options === 'object' ? options : {},
        },
      ],
    })),

  dismissCurrent: () =>
    set((state) => ({
      queue: state.queue.slice(1),
    })),

  clearAlerts: () => set({ queue: [] }),
}));

export const installVedicAlertInterceptor = () => {
  if (interceptorInstalled) return;
  originalAlertFn = Alert.alert.bind(Alert);
  Alert.alert = (title, message, buttons, options) => {
    const store = useAlertStore.getState();
    if (!store.isMounted && typeof originalAlertFn === 'function') {
      originalAlertFn(title, message, buttons, options);
      return;
    }
    store.enqueueAlert({ title, message, buttons, options });
  };
  interceptorInstalled = true;
};

export const resetVedicAlertInterceptor = () => {
  if (interceptorInstalled && typeof originalAlertFn === 'function') {
    Alert.alert = originalAlertFn;
  }
  interceptorInstalled = false;
  originalAlertFn = null;
};

export default useAlertStore;
