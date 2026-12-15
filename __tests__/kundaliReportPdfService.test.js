/**
 * Unit tests for Kundali report PDF compaction, download, and share flows.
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

import { Alert, NativeModules, Share } from 'react-native';
import {
  compactKundaliReportHtmlForPdf,
  generateKundaliReportHtml,
} from '../src/services/kundaliReportHtmlGenerator';
import { setCurrentLanguage } from '../src/i18n/languageState';

const mockDownloadPdf = jest.fn();
const mockSharePdf = jest.fn();
const mockPrintPdf = jest.fn();

NativeModules.KundaliPdfModule = {
  downloadPdf: mockDownloadPdf,
  sharePdf: mockSharePdf,
  printPdf: mockPrintPdf,
};

const {
  default: kundaliReportPdfService,
  getReportFileName,
} = require('../src/services/kundaliReportPdfService');

const SAMPLE_REPORT_DATA = {
  language: 'en',
  generatedDate: '2 Dec 2026',
  user: {
    fullName: 'Aarav Sharma',
    dob: '1999-07-25',
    tob: '22:10',
    pob: 'Pune, Maharashtra',
  },
  overview: {
    profile: { fullName: 'Aarav Sharma', birthDate: '25 Jul 1999', birthTime: '10:10 PM', birthPlace: 'Pune' },
    birthDetails: { gender: 'Male' },
    summary: {
      lagna: { english: 'Cancer', sanskrit: 'Karka', signNumber: 4 },
      rashi: { english: 'Capricorn', sanskrit: 'Makara', signNumber: 10 },
      nakshatra: { name: 'Shravana', pada: 3 },
    },
    panchang: { tithi: 'Shukla Dwadashi', karana: 'Bava', yoga: 'Indra', nakshatra: 'Shravana' },
    avakhada: { varna: 'Vaishya', sign: 'Capricorn' },
  },
  grahas: [
    { planet: 'Sun', sign: 'Gemini', houseNumber: 12, degree: "22°11'" },
    { planet: 'Moon', sign: 'Capricorn', houseNumber: 7, degree: "19°57'" },
  ],
};

describe('kundaliReportPdfService download and share', () => {
  beforeEach(() => {
    jest.clearAllMocks();
    setCurrentLanguage('en');
    jest.spyOn(Alert, 'alert').mockImplementation(() => {});
    jest.spyOn(Share, 'share').mockResolvedValue({ action: Share.sharedAction });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('getReportFileName sanitizes names and avoids empty underscore prefix', () => {
    expect(getReportFileName('Aarav Sharma')).toBe('Aarav_Sharma_kundaliReport');
    expect(getReportFileName('राम शर्मा')).toBe('vidhilikhit_kundaliReport');
    expect(getReportFileName('')).toBe('user_kundaliReport');
  });

  test('compactKundaliReportHtmlForPdf strips Google Fonts @import and shrinks payload', () => {
    const rawHtml = generateKundaliReportHtml(SAMPLE_REPORT_DATA, { language: 'en' });
    const compacted = compactKundaliReportHtmlForPdf(rawHtml);

    expect(compacted).not.toContain('fonts.googleapis.com');
    expect(compacted).toContain('vidhilikhit-inline-logo');
    expect(compacted.length).toBeLessThan(rawHtml.length * 0.25);
  });

  test('downloadKundaliPdf sends compacted HTML to KundaliPdfModule.downloadPdf', async () => {
    mockDownloadPdf.mockResolvedValue({
      success: true,
      filePath: 'Download/Aarav_Sharma_kundaliReport.pdf',
      fileName: 'Aarav_Sharma_kundaliReport.pdf',
    });

    const result = await kundaliReportPdfService.downloadKundaliPdf('prof-1', {
      reportData: SAMPLE_REPORT_DATA,
    });

    expect(mockDownloadPdf).toHaveBeenCalledTimes(1);
    const [passedHtml, passedName] = mockDownloadPdf.mock.calls[0];
    expect(passedName).toBe('Aarav_Sharma_kundaliReport');
    expect(passedHtml).not.toContain('fonts.googleapis.com');
    expect(passedHtml).toContain('vidhilikhit-inline-logo');
    expect(result).toEqual({
      success: true,
      fileName: 'Aarav_Sharma_kundaliReport.pdf',
      filePath: 'Download/Aarav_Sharma_kundaliReport.pdf',
    });
    expect(Alert.alert).toHaveBeenCalledTimes(1);
  });

  test('shareKundaliReport attaches PDF via KundaliPdfModule.sharePdf and falls back cleanly on error', async () => {
    mockSharePdf.mockResolvedValue({
      success: true,
      shared: true,
      fileName: 'Aarav_Sharma_kundaliReport.pdf',
    });

    const nativeRes = await kundaliReportPdfService.shareKundaliReport(SAMPLE_REPORT_DATA, 'prof-1');
    expect(mockSharePdf).toHaveBeenCalledTimes(1);
    const [passedHtml, passedName] = mockSharePdf.mock.calls[0];
    expect(passedName).toBe('Aarav_Sharma_kundaliReport');
    expect(passedHtml).not.toContain('fonts.googleapis.com');
    expect(nativeRes).toEqual({
      success: true,
      mode: 'native_pdf_shared',
      fileName: 'Aarav_Sharma_kundaliReport.pdf',
    });

    mockSharePdf.mockRejectedValueOnce(new Error('No chooser'));
    const fallbackRes = await kundaliReportPdfService.shareKundaliReport(SAMPLE_REPORT_DATA, 'prof-1');
    expect(Share.share).toHaveBeenCalledTimes(1);
    expect(fallbackRes).toEqual({ success: true, mode: 'text_shared' });
  });
});
