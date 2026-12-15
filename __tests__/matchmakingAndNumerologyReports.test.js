/**
 * Unit tests for Matchmaking (26-section) & Numerology (22-section) report
 * endpoints, HTML generators, and PDF download/share integration.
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

import { Alert, NativeModules } from 'react-native';
import { MATCHMAKING_ENDPOINTS } from '../src/api/endpoints/matchmakingEndpoints';
import { NUMEROLOGY_ENDPOINTS } from '../src/api/endpoints/numerologyEndpoints';
import apiClient from '../src/api/client/apiClient';
import generateMatchmakingReportHtml from '../src/services/matchmakingReportHtmlGenerator';
import generateNumerologyReportHtml from '../src/services/numerologyReportHtmlGenerator';
import { setCurrentLanguage } from '../src/i18n/languageState';

const mockDownloadPdf = jest.fn();
const mockSharePdf = jest.fn();

NativeModules.KundaliPdfModule = {
  downloadPdf: mockDownloadPdf,
  sharePdf: mockSharePdf,
};

const { default: matchmakingReportPdfService } = require('../src/services/matchmakingReportPdfService');
const { default: numerologyReportPdfService } = require('../src/services/numerologyReportPdfService');

const SAMPLE_MATCHMAKING_REPORT = {
  reportId: 'mm_rep_1',
  matchId: 'match_1',
  language: 'en',
  sections: {
    '1_couplePersonalDetails': {
      personA: { role: 'Groom', fullName: 'Aarav Kulkarni', dobFormatted: '15 Mar 1995', tobFormatted: '10:30 AM', tobChoice: 'exact', pob: 'Pune' },
      personB: { role: 'Bride', fullName: 'Ananya Deshmukh', dobFormatted: '22 Aug 1997', tobFormatted: '02:15 PM', tobChoice: 'approximate', pob: 'Mumbai' },
      verificationSummary: { birthTimeUncertaintyWarning: 'Person B TOB approximate.' },
    },
    '2_individualKundaliSummary': {
      personA: { lagna: { signNumber: 2, name: 'Taurus' }, chandraRashi: { name: 'Leo' }, navamshaLagna: { signNumber: 5, name: 'Leo' }, navamshaPlanetaryPositions: [{ planet: 'Jupiter', house: 4 }] },
      personB: { lagna: { signNumber: 9, name: 'Sagittarius' }, chandraRashi: { name: 'Pisces' }, navamshaLagna: { signNumber: 3, name: 'Gemini' }, navamshaPlanetaryPositions: [{ planet: 'Moon', house: 10 }] },
    },
    '3_ashtakootaGunaMilan': {
      totalObtained: 26.5,
      totalMaximum: 36,
      kootas: [{ order: 1, kootaId: 'varna', name: 'Varna Koota', obtained: 1, maxPoints: 1, scoreReason: 'Compatible' }],
    },
    '4_ashtakootaDetailedAnalysis': [{ kootaId: 'nadi', name: 'Nadi Koota', obtained: 8, maxPoints: 8, personAInfo: 'Madhya', personBInfo: 'Antya', compatibilityBetweenBoth: 'No Nadi Dosha', practicalLifeOutcome: 'Positive' }],
    '5_mangalDoshaAnalysis': { coupleComparison: { finalConclusion: { doshaStatusLabel: 'Non-Manglik / Balanced', isBalanced: true } } },
    '6_nadiDoshaAnalysis': { personANadi: 'Madhya', personBNadi: 'Antya', hasNadiDosha: false },
    '7_bhakootDoshaAnalysis': { personAMoonSign: 'Leo', personBMoonSign: 'Pisces', mutualHouseDistance: '6 / 8', grahaMaitriAndExceptions: { grahaMaitriCancelled: true } },
    '21_overallCompatibilityScore': { categories: [{ id: 'emotional', label: 'Emotional Compatibility', score: '7.5 / 10', rating: 'Good' }] },
    '25_finalMatchmakingVerdict': { verdictCategory: 'Good Compatibility', combinedTraditionalConclusion: 'Supportive classical union.' },
    '26_technicalCalculationAndSourceReferences': { calculationEngineVersion: 'vidhilikhit-astro-engine v2.4.1', ayanamsaUsed: 'Lahiri', sourceBooksAndReferences: ['BPHS'] },
  },
};

const SAMPLE_NUMEROLOGY_REPORT = {
  reportId: 'num_rep_1',
  language: 'en',
  sections: {
    '1_personalDetails': { fullName: 'Aarav Kulkarni', dobFormatted: '15 March 1995', numerologySystemUsed: 'Chaldean Numerology', nameUsedForCalculation: 'AARAV KULKARNI' },
    '2_numerologySummary': { numbers: [{ key: 'psychicNumber', title: 'Psychic Number (Mulank)', value: 6, compound: 15, calculation: '1+5=6', meaning: 'Venusian harmony' }] },
    '3_psychicNumberAnalysis': { number: 6, compoundFromDay: 15, calculationFromDob: '1+5=6', detailedMeaning: 'Balanced warmth' },
    '4_destinyNumberAnalysis': { number: 6, compoundFromFullDob: 33, calculationFromFullDob: '33->6', mainLifePurpose: 'Stewardship' },
    '5_nameNumerology': { nameUsedForCalculation: 'AARAV KULKARNI', letterBreakdown: [{ letter: 'A', value: 1 }], wordSums: [{ word: 'AARAV', sum: 11 }], totalNameSum: 33, compoundNumber: 33, finalNameNumber: 6 },
    '6_compoundNumberAnalysis': { knowledgeBaseScale: 'Chaldean 1–52', applicableCompounds: [{ compoundNumber: 15, reducedRoot: 6, sourceMetric: 'Mulank', traditionalSymbolicMeaning: 'Magnetism' }] },
    '14_personalYearCycleAnalysis': { year: 2026, currentPersonalYear: 1, next9YearsCycle: [{ year: 2026, personalYear: 1, theme: 'Beginnings' }] },
    '21_finalPersonalizedConclusion': { completePersonalitySummary: 'Harmonious blend.', inspirationalMessage: 'Ancient Wisdom.' },
    '22_technicalCalculationAndSourceReferences': { calculationEngineVersion: 'vidhilikhit-chaldean-engine v2.1.0', referenceBooksAndSources: ["Cheiro's Book of Numbers"] },
  },
};

describe('Matchmaking and Numerology Report integration', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    setCurrentLanguage('en');
    jest.spyOn(Alert, 'alert').mockImplementation(() => {});
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('preserves locked legacy endpoints and defines all new report routes', () => {
    expect(MATCHMAKING_ENDPOINTS.CALCULATE).toBe('/matchmaking/calculate');
    expect(MATCHMAKING_ENDPOINTS.DETAILS('m1')).toBe('/matchmaking/m1/details');
    expect(MATCHMAKING_ENDPOINTS.REPORT_GENERATE).toBe('/matchmaking/report/generate');
    expect(MATCHMAKING_ENDPOINTS.REPORT_GET('r1')).toBe('/matchmaking/report/r1');
    expect(MATCHMAKING_ENDPOINTS.REPORT_PDF_STATUS('r1')).toBe('/matchmaking/report/r1/pdf/status');
    expect(MATCHMAKING_ENDPOINTS.REPORTS_LIST).toBe('/matchmaking/reports');

    expect(NUMEROLOGY_ENDPOINTS.CALCULATE).toBe('/numerology/calculate');
    expect(NUMEROLOGY_ENDPOINTS.PROFILE).toBe('/numerology/profile');
    expect(NUMEROLOGY_ENDPOINTS.REPORT_GENERATE).toBe('/numerology/report/generate');
    expect(NUMEROLOGY_ENDPOINTS.REPORT_GET('nr1')).toBe('/numerology/report/nr1');
    expect(NUMEROLOGY_ENDPOINTS.COMPOUND_NUMBER(15)).toBe('/numerology/compound-numbers/15');
    expect(NUMEROLOGY_ENDPOINTS.REPORTS_LIST).toBe('/numerology/reports');
  });

  test('generates Kundali-styled HTML for both Matchmaking and Numerology reports', () => {
    const mmHtml = generateMatchmakingReportHtml(SAMPLE_MATCHMAKING_REPORT, { language: 'en' });
    expect(mmHtml).toContain('cover-page');
    expect(mmHtml).toContain('Aarav Kulkarni &amp; Ananya Deshmukh');
    expect(mmHtml).toContain('26.5 / 36');
    expect(mmHtml).toContain('Good Compatibility');
    expect(mmHtml).toContain('www.vidhilikhit.net');
    expect(mmHtml).toContain('official@vidhilikhit.net');

    const numHtml = generateNumerologyReportHtml(SAMPLE_NUMEROLOGY_REPORT, { language: 'en' });
    expect(numHtml).toContain('cover-page');
    expect(numHtml).toContain('Aarav Kulkarni');
    expect(numHtml).toContain('Chaldean 1–52');
    expect(numHtml).toContain('AARAV KULKARNI');
    expect(numHtml).toContain('www.vidhilikhit.net');
    expect(numHtml).toContain('official@vidhilikhit.net');
  });

  test('generates, fetches, downloads, and shares Matchmaking and Numerology PDFs', async () => {
    const postSpy = jest.spyOn(apiClient, 'post').mockImplementation(async (url) => {
      if (url === MATCHMAKING_ENDPOINTS.REPORT_GENERATE) {
        return { success: true, data: { reportId: 'mm_rep_1', matchId: 'match_1' } };
      }
      if (url === NUMEROLOGY_ENDPOINTS.REPORT_GENERATE) {
        return { success: true, data: { reportId: 'num_rep_1' } };
      }
      return { success: true, data: {} };
    });

    const getSpy = jest.spyOn(apiClient, 'get').mockImplementation(async (url) => {
      if (url === MATCHMAKING_ENDPOINTS.REPORT_GET('mm_rep_1')) {
        return { success: true, data: SAMPLE_MATCHMAKING_REPORT };
      }
      if (url === NUMEROLOGY_ENDPOINTS.REPORT_GET('num_rep_1')) {
        return { success: true, data: SAMPLE_NUMEROLOGY_REPORT };
      }
      return { success: true, data: {} };
    });

    mockDownloadPdf.mockResolvedValue({ success: true, filePath: 'Download/test.pdf' });
    mockSharePdf.mockResolvedValue({ success: true, shared: true });

    const mmData = await matchmakingReportPdfService.getOrGenerateReport({
      matchId: 'match_1',
      person1: { name: 'Aarav Kulkarni', dob: '1995-03-15', tob: '10:30', pob: 'Pune' },
      person2: { name: 'Ananya Deshmukh', dob: '1997-08-22', tob: '14:15', pob: 'Mumbai' },
      forceRegenerate: true,
    });
    expect(mmData.reportId).toBe('mm_rep_1');
    expect(postSpy).toHaveBeenCalledWith(MATCHMAKING_ENDPOINTS.REPORT_GENERATE, expect.any(Object), expect.any(Object));
    expect(getSpy).toHaveBeenCalledWith(MATCHMAKING_ENDPOINTS.REPORT_GET('mm_rep_1'), expect.any(Object));

    const mmDl = await matchmakingReportPdfService.downloadReportPdf({ reportData: mmData });
    const mmShare = await matchmakingReportPdfService.shareReportPdf({ reportData: mmData });
    expect(mmDl.success).toBe(true);
    expect(mmShare.mode).toBe('native_pdf_shared');

    const numData = await numerologyReportPdfService.getOrGenerateReport({
      fullName: 'Aarav Kulkarni',
      dob: '1995-03-15',
      forceRegenerate: true,
    });
    expect(numData.reportId).toBe('num_rep_1');
    expect(postSpy).toHaveBeenCalledWith(NUMEROLOGY_ENDPOINTS.REPORT_GENERATE, expect.any(Object), expect.any(Object));
    expect(getSpy).toHaveBeenCalledWith(NUMEROLOGY_ENDPOINTS.REPORT_GET('num_rep_1'), expect.any(Object));

    const numDl = await numerologyReportPdfService.downloadReportPdf({ reportData: numData });
    const numShare = await numerologyReportPdfService.shareReportPdf({ reportData: numData });
    expect(numDl.success).toBe(true);
    expect(numShare.mode).toBe('native_pdf_shared');
    expect(mockDownloadPdf).toHaveBeenCalledTimes(2);
    expect(mockSharePdf).toHaveBeenCalledTimes(2);
  });
});
