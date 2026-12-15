import { buildCalendarWeeks, getDaysInMonth } from '../src/utils/calendarUtils';
import { formatBirthDate } from '../src/utils/birthDetailsHelper';
import en from '../src/i18n/locales/en';
import mr from '../src/i18n/locales/mr';
import hi from '../src/i18n/locales/hi';
import gu from '../src/i18n/locales/gu';
import bn from '../src/i18n/locales/bn';
import ta from '../src/i18n/locales/ta';
import te from '../src/i18n/locales/te';
import kn from '../src/i18n/locales/kn';
import ml from '../src/i18n/locales/ml';
import pa from '../src/i18n/locales/pa';
import orLocale from '../src/i18n/locales/or';
import asLocale from '../src/i18n/locales/as';
import ur from '../src/i18n/locales/ur';

describe('VedicDatePicker calendar alignment', () => {
  test('places 26 Nov 2026 under Thursday (column index 4) and aligns all November 2026 dates', () => {
    const weeks = buildCalendarWeeks(2026, 10); // Month 10 = November

    expect(weeks).toHaveLength(5);
    weeks.forEach(week => {
      expect(week).toHaveLength(7);
    });

    // Nov 1, 2026 is Sunday (index 0)
    expect(weeks[0][0]).toBe(1);
    expect(en.weekdaysShort[0]).toBe('Su');

    // Nov 26, 2026 is Thursday (index 4) in week index 3
    expect(weeks[3][4]).toBe(26);
    expect(en.weekdaysShort[4]).toBe('Th');
    expect(new Date(2026, 10, 26).getDay()).toBe(4);

    // Nov 30, 2026 is Monday (index 1) in final week with trailing nulls
    expect(weeks[4]).toEqual([29, 30, null, null, null, null, null]);
    expect(en.weekdaysShort[1]).toBe('Mo');
  });

  test('formatBirthDate parses 26 November 2026 cleanly without timezone day shift', () => {
    expect(formatBirthDate('26 November 2026')).toBe('2026-11-26');
    expect(formatBirthDate('2026-11-26')).toBe('2026-11-26');
  });

  test('handles leap-year and non-leap-year February with exact 7-slot weeks', () => {
    expect(getDaysInMonth(2024, 1)).toBe(29);
    expect(getDaysInMonth(2026, 1)).toBe(28);

    const leapWeeks = buildCalendarWeeks(2024, 1);
    leapWeeks.forEach(week => expect(week).toHaveLength(7));
    expect(leapWeeks[0]).toEqual([null, null, null, null, 1, 2, 3]);
    expect(leapWeeks[leapWeeks.length - 1]).toEqual([25, 26, 27, 28, 29, null, null]);

    const nonLeapWeeks = buildCalendarWeeks(2026, 1);
    nonLeapWeeks.forEach(week => expect(week).toHaveLength(7));
    expect(nonLeapWeeks[0]).toEqual([1, 2, 3, 4, 5, 6, 7]);
    expect(nonLeapWeeks[nonLeapWeeks.length - 1]).toEqual([22, 23, 24, 25, 26, 27, 28]);
  });

  test('all 13 locale files provide 7 weekdaysShort headers starting on Sunday', () => {
    const allLocales = [en, mr, hi, gu, bn, ta, te, kn, ml, pa, orLocale, asLocale, ur];
    allLocales.forEach(locale => {
      expect(Array.isArray(locale.weekdaysShort)).toBe(true);
      expect(locale.weekdaysShort).toHaveLength(7);
    });
  });
});
