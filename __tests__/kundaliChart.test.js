/**
 * Unit tests for Kundali chart planetary normalization and deduplication
 * when combining houses and localized grahas data (e.g., English -> Marathi switch).
 */

import {
  buildKundaliHouseMap,
  formatSummarySignLabel,
  getLocalizedPlanetAbbr,
  resolveCanonicalPlanetAbbr,
} from '../src/utils/kundaliChartHelper';

describe('kundaliChartHelper planetary normalization & deduplication', () => {
  test('resolves English, Sanskrit, Marathi, and parenthesized planet names to canonical keys', () => {
    expect(resolveCanonicalPlanetAbbr('Sun')).toBe('Su');
    expect(resolveCanonicalPlanetAbbr('सूर्य (Sun)')).toBe('Su');
    expect(resolveCanonicalPlanetAbbr('रवि')).toBe('Su');
    expect(resolveCanonicalPlanetAbbr('मंगळ')).toBe('Ma');
    expect(resolveCanonicalPlanetAbbr('Mars')).toBe('Ma');
    expect(resolveCanonicalPlanetAbbr('गुरू (Jupiter)')).toBe('Ju');
    expect(resolveCanonicalPlanetAbbr('शनि')).toBe('Sa');
    expect(resolveCanonicalPlanetAbbr('लग्न')).toBe('Asc');
  });

  test('does not duplicate planets when houses has English names and grahas has Marathi names', () => {
    const houses = [
      { house: 1, signNumber: 4, planets: ['Asc', 'Moon'] },
      { house: 5, signNumber: 8, planets: ['Sun', 'Mars'] },
    ];
    const grahas = [
      { id: 'moon', name: 'चंद्र (Moon)', houseNumber: 1 },
      { id: 'sun', name: 'सूर्य (Sun)', houseNumber: 5 },
      { id: 'mars', name: 'मंगळ (Mars)', house: '5th House' },
      { id: 'jupiter', name: 'गुरू', houseNumber: 9 },
    ];

    const map = buildKundaliHouseMap({ houses, ascendantSign: 4, grahas });

    expect(map[1].planets).toEqual(['Mo']);
    expect(map[5].planets).toEqual(['Su', 'Ma']);
    expect(map[9].planets).toEqual(['Ju']);
  });

  test('deduplicates repeated variants within houses and skips redundant planet across houses', () => {
    const houses = [
      { house: 2, signNumber: 5, planets: ['सूर्य', 'Sun', 'Su'] },
      { house: 3, signNumber: 6, planets: ['Sun'] },
    ];

    const map = buildKundaliHouseMap({ houses, ascendantSign: 4, grahas: [] });

    expect(map[2].planets).toEqual(['Su']);
    expect(map[3].planets).toEqual([]);
  });

  test('translates canonical chart planet abbreviations into Marathi and other locales', () => {
    expect(getLocalizedPlanetAbbr('Su', 'en')).toBe('Su');
    expect(getLocalizedPlanetAbbr('Su', 'mr')).toBe('सू');
    expect(getLocalizedPlanetAbbr('Mo', 'mr')).toBe('चं');
    expect(getLocalizedPlanetAbbr('Ma', 'mr')).toBe('मं');
    expect(getLocalizedPlanetAbbr('Me', 'mr')).toBe('बु');
    expect(getLocalizedPlanetAbbr('Ju', 'mr')).toBe('गु');
    expect(getLocalizedPlanetAbbr('Ve', 'mr')).toBe('शु');
    expect(getLocalizedPlanetAbbr('Sa', 'mr')).toBe('श');
    expect(getLocalizedPlanetAbbr('Ra', 'mr')).toBe('रा');
    expect(getLocalizedPlanetAbbr('Ke', 'mr')).toBe('के');
  });

  test('formatSummarySignLabel avoids showing duplicate Rashi and Lagna names across non-English locales', () => {
    const mockTd = (val) => {
      if (val === 'Cancer' || val === 'Karka' || val === 'कर्क') return 'कर्क';
      if (val === 'Aries' || val === 'Mesha' || val === 'मेष') return 'मेष';
      return val;
    };

    expect(formatSummarySignLabel('Cancer', 'Karka', mockTd, 'mr')).toBe('कर्क');
    expect(formatSummarySignLabel('Libra', 'Tula', (v) => v, 'mr')).toBe('तूळ');
    expect(formatSummarySignLabel('कर्क (Karka)', 'कर्कट', (v) => v, 'mr')).toBe('कर्क');
    expect(formatSummarySignLabel('मेष', 'मेष', (v) => v, 'mr')).toBe('मेष');
    expect(formatSummarySignLabel('Cancer', 'Karka', (v) => v, 'ta')).toBe('கடகம்');
    expect(formatSummarySignLabel('Cancer', 'Karka', (v) => v, 'en')).toBe('Cancer\n(Karka)');
  });
});
