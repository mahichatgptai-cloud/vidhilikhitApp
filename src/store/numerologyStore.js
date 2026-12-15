/**
 * Numerology Store - Vidhilikhit
 * Manages active numerology profile, calculation inputs, cycles, and compatibility state.
 */

import { create } from 'zustand';
import numerologyApi from '../api/managers/numerologyApi';

const currentYear = new Date().getFullYear();
const monthNumbers = {
  jan: '01', january: '01', feb: '02', february: '02', mar: '03', march: '03',
  apr: '04', april: '04', may: '05', jun: '06', june: '06', jul: '07', july: '07',
  aug: '08', august: '08', sep: '09', september: '09', oct: '10', october: '10',
  nov: '11', november: '11', dec: '12', december: '12',
};

const unwrapResponse = (response) => response?.data?.data ?? response?.data ?? response;

const firstValue = (sources, keys) => {
  for (const source of sources) {
    for (const key of keys) {
      if (source?.[key] !== null && source?.[key] !== undefined && source?.[key] !== '') {
        return source[key];
      }
    }
  }
  return undefined;
};

const normalizeNumber = (value) => {
  if (value === null || value === undefined) return undefined;
  if (typeof value !== 'object') {
    return { compound: value, number: value, root: value };
  }

  const compound = firstValue([value], ['compound', 'compoundNumber', 'compoundValue', 'total']);
  const root = firstValue([value], ['root', 'rootNumber', 'reducedNumber', 'reduction', 'value', 'number']);
  return { ...value, compound: compound ?? root, number: value.number ?? root, root: root ?? compound };
};

const normalizeProfile = (payload) => {
  if (!payload || typeof payload !== 'object') return payload;

  const nestedProfile = payload.profile && typeof payload.profile === 'object' ? payload.profile : {};
  const numerology = payload.numerologyProfile || payload.numerology || {};
  const sources = [nestedProfile, numerology, payload, payload.goldenTrio, payload.numbers];
  const cycles = firstValue(sources, ['cycles', 'personalCycles']) || {};
  const cycleSources = [cycles, payload, nestedProfile];

  return {
    ...payload,
    ...numerology,
    ...nestedProfile,
    fullName: firstValue(sources, ['fullName', 'name']) || payload.user?.fullName || '',
    dob: firstValue(sources, ['dob', 'dateOfBirth']) || '',
    birthNumber: normalizeNumber(firstValue(sources, ['birthNumber', 'mulank', 'birth', 'birth_number'])),
    destinyNumber: normalizeNumber(firstValue(sources, ['destinyNumber', 'bhagyank', 'destiny', 'destiny_number'])),
    nameNumber: normalizeNumber(firstValue(sources, ['nameNumber', 'namank', 'name_number'])),
    cycles: {
      ...cycles,
      year: firstValue(cycleSources, ['year', 'personalYear']),
      month: firstValue(cycleSources, ['month', 'personalMonth']),
      day: firstValue(cycleSources, ['day', 'personalDay']),
    },
  };
};

const toIsoDate = (value) => {
  const input = String(value || '').trim();
  const isoDate = input.match(/^(\d{4})-(\d{1,2})-(\d{1,2})$/);
  if (isoDate) {
    return `${isoDate[1]}-${isoDate[2].padStart(2, '0')}-${isoDate[3].padStart(2, '0')}`;
  }

  const localDate = input.match(/^(\d{1,2})\s*[-/.]\s*(\d{1,2})\s*[-/.]\s*(\d{4})$/);
  if (localDate) {
    return `${localDate[3]}-${localDate[2].padStart(2, '0')}-${localDate[1].padStart(2, '0')}`;
  }

  const textDate = input.match(/^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/);
  if (textDate && monthNumbers[textDate[2].toLowerCase()]) {
    return `${textDate[3]}-${monthNumbers[textDate[2].toLowerCase()]}-${textDate[1].padStart(2, '0')}`;
  }

  const monthFirstDate = input.match(/^([A-Za-z]+)\s+(\d{1,2}),?\s+(\d{4})$/);
  if (monthFirstDate && monthNumbers[monthFirstDate[1].toLowerCase()]) {
    return `${monthFirstDate[3]}-${monthNumbers[monthFirstDate[1].toLowerCase()]}-${monthFirstDate[2].padStart(2, '0')}`;
  }

  const timestampDate = input.match(/^(\d{4}-\d{2}-\d{2})T/);
  if (timestampDate) {
    return timestampDate[1];
  }

  return input;
};

const request = async (set, field, apiCall) => {
  set((state) => ({ [field]: null, isLoading: true, error: null }));
  try {
    const responseData = unwrapResponse(await apiCall());
    const data = field === 'profile' ? normalizeProfile(responseData) : responseData;
    set((state) => ({ [field]: data, isLoading: false, error: null }));
    return { success: true, data };
  } catch (error) {
    const message = error.message || 'Numerology request failed.';
    set({ isLoading: false, error: message });
    return { success: false, error: message };
  }
};

export const useNumerologyStore = create((set, get) => ({
  profile: null,
  coreNumbers: null,
  destinyAnalysis: null,
  calculationBreakdown: null,
  personalCycles: null,
  kundaliAlignment: null,
  compatibility: null,
  reportData: null,
  reportMeta: null,
  savedReports: [],
  isReportLoading: false,
  reportError: null,
  fullNameInput: '',
  dobInput: '',
  isTransliterationConfirmed: false,
  selectedYear: currentYear,
  partnerName: '',
  isCalculating: false,
  isLoading: false,
  error: null,

  /**
   * Update transliteration confirmation checkbox
   */
  setIsTransliterationConfirmed: (isTransliterationConfirmed) =>
    set({ isTransliterationConfirmed }),

  /**
   * Set inputs for the calculate screen
   */
  setFormInputs: (fullNameInput, dobInput) =>
    set({ fullNameInput, dobInput }),

  /**
   * Recalculate profile from name & dob
   */
  calculate: async (fullName, dob, isTransliterationConfirmed) => {
    const nameToUse = String(fullName || '').trim();
    const dobToUse = toIsoDate(dob);
    set({ profile: null, isCalculating: true, isLoading: true, error: null });
    try {
      const response = await numerologyApi.calculate({
        fullName: nameToUse,
        dob: dobToUse,
        targetYear: get().selectedYear,
        system: 'chaldean',
        isTransliterationConfirmed: Boolean(isTransliterationConfirmed),
      });
      const data = unwrapResponse(response);
      const profile = normalizeProfile(data);
      set({
        profile,
        fullNameInput: nameToUse,
        dobInput: dobToUse,
        isTransliterationConfirmed: Boolean(isTransliterationConfirmed),
        isCalculating: false,
        isLoading: false,
      });
      return { success: true, data: profile };
    } catch (error) {
      const message = error.message || 'Could not calculate numerology profile.';
      set({ isCalculating: false, isLoading: false, error: message });
      return { success: false, error: message };
    }
  },

  fetchProfile: (profileId) => request(set, 'profile', () => numerologyApi.getProfile(profileId)),
  fetchCoreNumbers: (profileId) =>
    request(set, 'coreNumbers', () => numerologyApi.getCoreNumbers(profileId)),
  fetchDestinyAnalysis: (number) =>
    request(set, 'destinyAnalysis', () => numerologyApi.getDestiny(number)),
  fetchCalculationBreakdown: ({ fullName, dob, system = 'chaldean' }) =>
    request(set, 'calculationBreakdown', () =>
      numerologyApi.getCalculationBreakdown({ fullName, dob: toIsoDate(dob), system })
    ),
  fetchPersonalCycles: (dob, year = get().selectedYear) =>
    request(set, 'personalCycles', () =>
      numerologyApi.getPersonalCycles({ dob: toIsoDate(dob), year })
    ),
  fetchKundaliAlignment: (profileId) =>
    request(set, 'kundaliAlignment', () => numerologyApi.getKundaliAlignment(profileId)),

  setSelectedYear: (year) => {
    const numericYear = Number.parseInt(year, 10);
    set({ selectedYear: numericYear });
  },

  checkCompatibility: async (payload) => {
    set({ isLoading: true, error: null, compatibility: null });
    try {
      const data = unwrapResponse(await numerologyApi.checkCompatibility({
        ...payload,
        yourDob: toIsoDate(payload.yourDob),
        partnerDob: toIsoDate(payload.partnerDob),
      }));
      set({ compatibility: data, partnerName: payload.partnerName, isLoading: false });
      return { success: true, data };
    } catch (error) {
      const message = error.message || 'Could not calculate compatibility.';
      set({ isLoading: false, error: message });
      return { success: false, error: message };
    }
  },

  generateAndFetchReport: async (payload = {}, params = {}) => {
    set({ isReportLoading: true, reportError: null });
    try {
      const normalizedPayload = {
        ...payload,
        dob: payload?.dob ? toIsoDate(payload.dob) : payload?.dob,
        partner: payload?.partner
          ? {
              ...payload.partner,
              dob: payload.partner.dob ? toIsoDate(payload.partner.dob) : payload.partner.dob,
            }
          : undefined,
      };
      const genRes = await numerologyApi.generateReport(normalizedPayload);
      const genData = unwrapResponse(genRes);

      let fullReport = genData?.sections ? genData : null;
      const reportId = genData?.reportId || payload?.reportId;

      if (!fullReport && reportId) {
        const repRes = await numerologyApi.getReport(reportId, params);
        fullReport = unwrapResponse(repRes);
      }

      set({
        reportMeta: genData,
        reportData: fullReport,
        isReportLoading: false,
      });
      return { success: true, data: fullReport, meta: genData };
    } catch (error) {
      const message = error.message || 'Could not generate numerology report.';
      set({ isReportLoading: false, reportError: message });
      return { success: false, error: message };
    }
  },

  fetchReport: async (reportId, params = {}) => {
    set({ isReportLoading: true, reportError: null });
    try {
      const data = unwrapResponse(await numerologyApi.getReport(reportId, params));
      set({ reportData: data, isReportLoading: false });
      return { success: true, data };
    } catch (error) {
      const message = error.message || 'Could not fetch numerology report.';
      set({ isReportLoading: false, reportError: message });
      return { success: false, error: message };
    }
  },

  fetchSavedReports: async (params = {}) => {
    try {
      const data = unwrapResponse(await numerologyApi.listReports(params));
      const reports = Array.isArray(data?.reports) ? data.reports : (Array.isArray(data) ? data : []);
      set({ savedReports: reports });
      return { success: true, data: reports };
    } catch (error) {
      return { success: false, error: error.message };
    }
  },
}));

export default useNumerologyStore;
