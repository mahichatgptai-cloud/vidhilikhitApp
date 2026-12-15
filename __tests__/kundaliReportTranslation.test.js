/**
 * Unit tests for multi-language Kundali report generation & refresh across locales.
 */

import { generateKundaliReportHtml } from '../src/services/kundaliReportHtmlGenerator';
import kundaliReportPdfService from '../src/services/kundaliReportPdfService';
import { useKundaliStore } from '../src/store/kundaliStore';
import { useProfileStore } from '../src/store/profileStore';
import { useAuthStore } from '../src/store/authStore';
import { useLanguageStore } from '../src/store/languageStore';
import { setCurrentLanguage } from '../src/i18n/languageState';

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

const SAMPLE_REPORT_DATA = {
  user: {
    fullName: 'Aarav Sharma',
    gender: 'Male',
    dob: '1999-07-25',
    tob: '22:10',
    pob: 'Pune, Maharashtra',
  },
  overview: {
    profile: { fullName: 'Aarav Sharma', birthDate: '25 Jul 1999', birthTime: '10:10 PM', birthPlace: 'Pune' },
    birthDetails: { gender: 'Male', latitude: 18.52, longitude: 73.85 },
    summary: {
      lagna: { english: 'Cancer', sanskrit: 'Karka', lord: 'Moon', signNumber: 4, degree: "28°46'" },
      rashi: { english: 'Capricorn', sanskrit: 'Makara', lord: 'Saturn', signNumber: 10 },
      nakshatra: { name: 'Shravana', lord: 'Moon', pada: 3 },
    },
    panchang: { tithi: 'Shukla Dwadashi', karana: 'Bava', yoga: 'Indra', nakshatra: 'Shravana' },
    avakhada: { varna: 'Vaishya', vashya: 'Jalachara', yoni: 'Vanara', gana: 'Deva', nadi: 'Antya' },
  },
  grahas: [
    { planet: 'Sun', sign: 'Gemini', signLord: 'Mercury', nakshatra: 'Punarvasu', nakshatraLord: 'Jupiter', degree: "22°11'", houseNumber: 12, isRetrograde: false },
    { planet: 'Moon', sign: 'Capricorn', signLord: 'Saturn', nakshatra: 'Shravana', nakshatraLord: 'Moon', degree: "19°57'", houseNumber: 7, isRetrograde: false },
  ],
};

describe('Kundali report multi-language translation', () => {
  beforeEach(() => {
    setCurrentLanguage('en');
    useLanguageStore.setState({ language: 'en', remoteTranslations: {} });
  });

  test('renders complete 55-page Marathi report HTML when language is mr', () => {
    setCurrentLanguage('mr');
    useLanguageStore.setState({ language: 'mr', remoteTranslations: {} });

    const html = generateKundaliReportHtml(SAMPLE_REPORT_DATA, { language: 'mr' });
    const pageCount = (html.match(/class="report-page/g) || []).length;

    expect(pageCount).toBe(55);
    expect(html).toContain('<html lang="mr" dir="ltr">');
    expect(html).toContain('Aarav Sharma यांची कुंडली');
    expect(html).toContain('जन्म तपशील');
    expect(html).toContain('लग्न कुंडली');
    expect(html).toContain('सूर्य');
    expect(html).toContain('चंद्र');
    expect(html).toContain('कर्क');
    expect(html).toContain('मिथुन');
    expect(html).toContain('लग्न-28°46&#039;');
    expect(html).toContain('सू-22°11&#039;');
    expect(html).toContain('दोष विश्लेषण');
    expect(html).toContain('www.vidhilikhit.net');
    expect(html).toContain('official@vidhilikhit.net');
    expect(html).not.toContain('vidhilikhit.com');
    expect(html).not.toContain('contact@vidhilikhit.com');
  });

  test('renders Hindi report HTML and Urdu RTL report HTML cleanly', () => {
    const hiHtml = generateKundaliReportHtml(SAMPLE_REPORT_DATA, { language: 'hi' });
    expect(hiHtml).toContain('<html lang="hi" dir="ltr">');
    expect(hiHtml).toContain('Aarav Sharma की कुंडली');
    expect(hiHtml).toContain('जन्म विवरण');

    const urHtml = generateKundaliReportHtml(SAMPLE_REPORT_DATA, { language: 'ur' });
    expect(urHtml).toContain('<html lang="ur" dir="rtl">');
    expect(urHtml).toContain('Aarav Sharma کی کنڈلی');
  });

  test('deduplicates repeated planets inside SVG chart regardless of localized names', () => {
    const mixedGrahasData = {
      ...SAMPLE_REPORT_DATA,
      grahas: [
        { planet: 'Sun', houseNumber: 5, degree: "8°10'" },
        { planet: 'सूर्य (Sun)', houseNumber: 5, degree: "8°10'" },
        { planet: 'Ascendant', houseNumber: 1, degree: "28°46'" },
      ],
    };

    const html = generateKundaliReportHtml(mixedGrahasData, { language: 'mr' });
    // Main Lagna chart + Bhav Chalit + Lagna Birth Chart + Rashi Chart each render planetsByHouse once.
    // If deduplicated properly, 'सू-8°10' appears only once inside the Lagna chart SVG rather than twice per chart.
    const lagnaPageSection = html.split('PAGE 3: 02 KUNDLI - LAGNA CHART')[1].split('PAGE 4: NAVAMSA CHART')[0];
    const sunMatches = lagnaPageSection.match(/सू-8°10/g) || [];
    expect(sunMatches.length).toBe(1);
    const ascMatches = lagnaPageSection.match(/लग्न-28°46/g) || [];
    expect(ascMatches.length).toBe(1);
  });

  test('kundaliReportPdfService re-fetches report data when selected language changes', async () => {
    const mockFetchAll = jest.fn(async () => ({
      success: true,
      overview: SAMPLE_REPORT_DATA.overview,
      grahas: SAMPLE_REPORT_DATA.grahas,
      bhavas: [],
      vargas: [],
      yogas: [],
      dasha: {},
      strengths: {},
      transits: {},
      kp: {},
      ashtakavarga: {},
      doshas: {},
      recommendations: {},
    }));

    useAuthStore.setState({ activeProfileId: 'prof-1', user: SAMPLE_REPORT_DATA.user });
    useProfileStore.setState({ activeProfileId: 'prof-1', activeProfile: SAMPLE_REPORT_DATA.user });
    useKundaliStore.setState({
      overview: SAMPLE_REPORT_DATA.overview,
      grahas: SAMPLE_REPORT_DATA.grahas,
      fetchedLanguage: 'en',
      fetchedProfileId: 'prof-1',
      fetchAllKundaliData: mockFetchAll,
    });

    // Same language -> uses cached store data without re-fetching
    const enData = await kundaliReportPdfService.getReportData('prof-1');
    expect(enData.language).toBe('en');
    expect(mockFetchAll).not.toHaveBeenCalled();

    // Language switched to Marathi -> triggers fresh fetch for localized backend data
    setCurrentLanguage('mr');
    useLanguageStore.setState({ language: 'mr', remoteTranslations: {} });
    const mrData = await kundaliReportPdfService.getReportData('prof-1');
    expect(mrData.language).toBe('mr');
    expect(mockFetchAll).toHaveBeenCalledTimes(1);
    expect(mockFetchAll).toHaveBeenCalledWith('prof-1');
  });
});
