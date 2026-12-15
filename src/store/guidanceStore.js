/**
 * Daily Guidance Store (Flow 6)
 */

import { create } from 'zustand';
import guidanceApi from '../api/managers/guidanceApi';

export const useGuidanceStore = create((set, get) => ({
  forecasts: {}, // { today: data, tomorrow: data, this_week: data, this_month: data }
  isLoading: false,
  error: null,

  clearForecasts: () => set({ forecasts: {} }),

  fetchForecast: async (timeframe = 'today', profileId = null) => {
    // Map UI tab name to API param
    const param = timeframe.toLowerCase().replace(/\s+/g, '_');
    set({ isLoading: true, error: null });
    try {
      const response = await guidanceApi.getForecast(param, profileId);
      const data = response?.data || response;
      set((state) => ({
        forecasts: {
          ...state.forecasts,
          [param]: data,
        },
        isLoading: false,
      }));
      return { success: true, data };
    } catch (error) {
      console.error(`[GuidanceStore] fetchForecast (${param}) error:`, error);
      set({ isLoading: false, error: error.message });
      return { success: false, error: error.message };
    }
  },
}));

export default useGuidanceStore;

