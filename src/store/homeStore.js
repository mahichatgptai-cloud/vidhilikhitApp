/**
 * Home Dashboard Store (Flow 3)
 */

import { create } from 'zustand';
import homeApi from '../api/managers/homeApi';

export const useHomeStore = create((set, get) => ({
  dashboard: null,
  isLoading: false,
  error: null,

  fetchDashboard: async () => {
    set({ isLoading: true, error: null });
    try {
      const response = await homeApi.getDashboardSummary();
      const data = response?.data || response;
      set({
        dashboard: data,
        isLoading: false,
      });
      return { success: true, data };
    } catch (error) {
      console.error('[HomeStore] fetchDashboard error:', error);
      set({ isLoading: false, error: error.message });
      return { success: false, error: error.message };
    }
  },
}));

export default useHomeStore;

