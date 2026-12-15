/**
 * Vidhilikhit Vedic Kundali Report HTML Generator
 * Generates the authentic 55-page Vedic Astrology Report matching the exact
 * 55-page Astrotalk sample report layout, typography, charts, and styling,
 * branded exclusively with VIDHILIKHIT name and official logo.
 */

import { VIDHILIKHIT_LOGO_BASE64 } from '../assets/images/vidhilikhitLogoBase64.js';
import { getLanguageMeta, normalizeLanguageCode } from '../i18n/languages.js';
import { translateDynamic, translateKey } from '../i18n/index.js';
import { getCurrentLanguage } from '../i18n/languageState.js';
import {
  getLocalizedPlanetAbbr,
  getLocalizedPlanetName,
  getLocalizedSignName,
  resolveCanonicalPlanetAbbr,
} from '../utils/kundaliChartHelper.js';

// Helper: Escape HTML strings safely
function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

function formatChartPlanetToken(rawToken, language = null) {
  const token = String(rawToken || '').trim();
  if (!token) return '';
  if (!language || language === 'en') return token;

  const isRetro = token.includes('®');
  const clean = token.replace(/®/g, '');
  const parts = clean.split('-');
  const head = parts[0].trim();
  const tail = parts.length > 1 ? `-${parts.slice(1).join('-')}` : '';

  const headLower = head.toLowerCase();
  let canon = resolveCanonicalPlanetAbbr(head);
  if (headLower === 'ur' || headLower === 'uranus') canon = 'Ur';
  if (headLower === 'ne' || headLower === 'neptune') canon = 'Ne';
  if (headLower === 'pl' || headLower === 'pluto') canon = 'Pl';

  const localizedHead = canon ? getLocalizedPlanetAbbr(canon, language) : head;
  return `${localizedHead}${tail}${isRetro ? '®' : ''}`;
}

function localizeStaticHouseMap(rawMap = {}, language = 'en') {
  const result = {};
  Object.keys(rawMap).forEach((houseKey) => {
    const tokens = Array.isArray(rawMap[houseKey]) ? rawMap[houseKey] : [];
    result[houseKey] = tokens.map((tok) => formatChartPlanetToken(tok, language));
  });
  return result;
}

/**
 * Generate North Indian Diamond Style SVG Chart (360x360)
 * Exactly reproduces classical North Indian birth chart with sign numbers and planets.
 */
export function generateNorthIndianSvg(ascSign = 1, planetsByHouse = {}, title = '', language = null) {
  const safeAsc = Number(ascSign) >= 1 && Number(ascSign) <= 12 ? Number(ascSign) : 1;
  const pMap = planetsByHouse || {};
  const activeLang = language ? normalizeLanguageCode(language) : null;

  // Standard North Indian house centers and sign number coordinates
  const COORDS = {
    1: { num: [180, 72], p: [180, 106] },
    2: { num: [100, 44], p: [90, 74] },
    3: { num: [46, 96], p: [56, 126] },
    4: { num: [80, 180], p: [110, 180] },
    5: { num: [46, 264], p: [56, 234] },
    6: { num: [100, 316], p: [90, 286] },
    7: { num: [180, 288], p: [180, 254] },
    8: { num: [260, 316], p: [270, 286] },
    9: { num: [314, 264], p: [304, 234] },
    10: { num: [280, 180], p: [250, 180] },
    11: { num: [314, 96], p: [304, 126] },
    12: { num: [260, 44], p: [270, 74] },
  };

  let houseElements = '';
  for (let h = 1; h <= 12; h++) {
    const signNum = ((safeAsc - 1 + (h - 1)) % 12) + 1;
    const coord = COORDS[h];
    houseElements += `<text x="${coord.num[0]}" y="${coord.num[1]}" font-size="12" font-family="'Cinzel', Georgia, serif" font-weight="700" fill="#8A2500" text-anchor="middle">${signNum}</text>`;

    const planets = pMap[h] || [];
    if (planets.length > 0) {
      const displayLabels = planets.map((p) => {
        const formatted = activeLang ? formatChartPlanetToken(p, activeLang) : String(p).trim();
        return formatted.slice(0, 14);
      });
      const badgeWidth = Math.max(24, Math.min(56, Math.max(...displayLabels.map((l) => l.length)) * 4.8 + 8));
      const spacing = badgeWidth + 2;
      const totalWidth = displayLabels.length * spacing;
      let startX = coord.p[0] - totalWidth / 2 + 1;
      const startY = coord.p[1] - 8;

      displayLabels.forEach((pLabel, idx) => {
        const rawHead = String(planets[idx] || '').replace(/®/g, '').split('-')[0].trim();
        const canon = resolveCanonicalPlanetAbbr(rawHead);
        const isAsc = canon === 'Asc' || rawHead.toLowerCase().startsWith('asc');
        const bgFill = isAsc ? '#7A1F05' : '#113B35';
        houseElements += `
          <g transform="translate(${startX}, ${startY})">
            <rect x="0" y="0" width="${badgeWidth}" height="15" rx="3" fill="${bgFill}" stroke="#D4A853" stroke-width="0.8" />
            <text x="${badgeWidth / 2}" y="11" font-size="8.5" font-family="'Inter', sans-serif" font-weight="700" fill="#FFFDF8" text-anchor="middle">${escapeHtml(pLabel)}</text>
          </g>
        `;
        startX += spacing;
      });
    }
  }

  const titleSvg = title
    ? `<text x="180" y="24" font-size="12" font-family="'Cinzel', Georgia, serif" font-weight="700" fill="#1A3B36" text-anchor="middle" letter-spacing="1">${escapeHtml(title.toUpperCase())}</text>`
    : '';

  return `
    <svg viewBox="0 0 360 360" width="100%" height="320" xmlns="http://www.w3.org/2000/svg" style="max-width: 360px; margin: 0 auto; display: block;">
      <defs>
        <radialGradient id="kundaliGlow_${safeAsc}" cx="50%" cy="50%" r="50%">
          <stop offset="0%" stop-color="#FFFDF8" />
          <stop offset="100%" stop-color="#F7EED8" />
        </radialGradient>
      </defs>
      <!-- Outer Border -->
      <rect x="4" y="4" width="352" height="352" rx="4" fill="url(#kundaliGlow_${safeAsc})" stroke="#A68038" stroke-width="2.5" />
      <rect x="9" y="9" width="342" height="342" fill="none" stroke="#C89D58" stroke-width="0.8" stroke-dasharray="3,2" />
      <!-- North Indian Geometric Lines -->
      <line x1="4" y1="4" x2="356" y2="356" stroke="#9E7234" stroke-width="1.8" />
      <line x1="356" y1="4" x2="4" y2="356" stroke="#9E7234" stroke-width="1.8" />
      <polygon points="180,4 356,180 180,356 4,180" fill="none" stroke="#9E7234" stroke-width="1.8" />
      <!-- Center Emblem -->
      <circle cx="180" cy="180" r="14" fill="#F4E8CB" stroke="#C89D58" stroke-width="1.2" />
      <circle cx="180" cy="180" r="7" fill="#C89D58" opacity="0.3" />
      ${titleSvg}
      ${houseElements}
    </svg>
  `;
}

/**
 * Generate Ashtakavarga Chart SVG with bindu numbers in each of the 12 houses
 */
export function generateAshtakavargaSvg(ascSign = 1, bindus = [28, 30, 25, 32, 27, 30, 25, 24, 27, 28, 26, 28], title = 'SAV') {
  const safeAsc = Number(ascSign) >= 1 && Number(ascSign) <= 12 ? Number(ascSign) : 1;
  const COORDS = {
    1: [180, 85],
    2: [100, 55],
    3: [55, 110],
    4: [105, 185],
    5: [55, 255],
    6: [100, 305],
    7: [180, 275],
    8: [260, 305],
    9: [305, 255],
    10: [255, 185],
    11: [305, 110],
    12: [260, 55],
  };

  let numbersSvg = '';
  for (let h = 1; h <= 12; h++) {
    const coord = COORDS[h];
    const binduVal = bindus[h - 1] !== undefined ? bindus[h - 1] : 4;
    numbersSvg += `<text x="${coord[0]}" y="${coord[1]}" font-size="16" font-family="'Inter', sans-serif" font-weight="800" fill="#1A3B36" text-anchor="middle">${binduVal}</text>`;
  }

  return `
    <svg viewBox="0 0 360 360" width="100%" height="220" xmlns="http://www.w3.org/2000/svg" style="max-width: 250px; margin: 0 auto; display: block;">
      <rect x="4" y="4" width="352" height="352" rx="4" fill="#FFFDF8" stroke="#A68038" stroke-width="2" />
      <line x1="4" y1="4" x2="356" y2="356" stroke="#9E7234" stroke-width="1.5" />
      <line x1="356" y1="4" x2="4" y2="356" stroke="#9E7234" stroke-width="1.5" />
      <polygon points="180,4 356,180 180,356 4,180" fill="none" stroke="#9E7234" stroke-width="1.5" />
      ${numbersSvg}
    </svg>
  `;
}

/**
 * Generate Complete 55-Page HTML Kundali Report
 */
export function generateKundaliReportHtml(reportData = {}, options = {}) {
  const {
    user = {},
    overview = {},
    grahas = [],
    bhavas = [],
    vargas = [],
    yogas = [],
    dasha = {},
    strengths = null,
    transits = null,
    kp = null,
    ashtakavarga = null,
    doshas = null,
    recommendations = null,
    generatedDate = new Date().toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    }),
  } = reportData;

  const lang = normalizeLanguageCode(
    options.language || reportData.language || getCurrentLanguage() || 'en'
  );
  const langMeta = getLanguageMeta(lang);
  const isRTL = Boolean(langMeta?.isRTL);

  const t = (key, paramsOrFallback = null) => translateKey(key, paramsOrFallback, lang);
  const tv = (subKey, paramsOrFallback = null) => t(`reports.viewer.${subKey}`, paramsOrFallback);
  const td = (text, ns = null) => translateDynamic(text, ns);
  const locPlanet = (val) => getLocalizedPlanetName(val, lang, td);
  const locSign = (val) => getLocalizedSignName(val, lang, td);
  const locTerm = (val, ns = null) => {
    if (val === null || val === undefined || val === '') return '—';
    const str = String(val).trim();
    if (!str || str === '—') return '—';
    const translated = td(str, ns);
    if (translated && translated !== str) return translated;
    return locSign(str) !== str ? locSign(str) : locPlanet(str);
  };
  const locGender = (val) => {
    if (!val) return tv('notSpecified');
    const lower = String(val).trim().toLowerCase();
    if (lower === 'male' || lower === 'm') return t('onboarding.male');
    if (lower === 'female' || lower === 'f') return t('onboarding.female');
    if (lower === 'other') return t('onboarding.other');
    return td(val);
  };

  const s = overview.summary || {};
  const p = overview.panchang || {};
  const av = overview.avakhada || {};
  const bd = overview.birthDetails || {};
  const pr = overview.profile || {};

  const fullName =
    pr.fullName ||
    bd.fullName ||
    user?.fullName ||
    tv('defaultUserName');

  const dob = pr.birthDate || bd.dob || bd.birthDateISO || user?.dob || '—';
  const tob = pr.birthTime || bd.tob || bd.birthTime24h || user?.tob || '—';
  const pob = pr.birthPlace || bd.place || bd.pob || user?.pob || '—';
  const gender = locGender(bd.gender || user?.gender);
  const lat = bd.latitude !== undefined ? String(bd.latitude) : user?.lat || '—';
  const lon = bd.longitude !== undefined ? String(bd.longitude) : user?.lon || '—';
  const tz = bd.timezone || bd.timeZone || 'Asia/Kolkata (GMT +05:30)';

  const SIGN_NAME_MAP = {
    aries: 1, mesha: 1,
    taurus: 2, vrishabha: 2,
    gemini: 3, mithuna: 3,
    cancer: 4, karka: 4,
    leo: 5, simha: 5,
    virgo: 6, kanya: 6,
    libra: 7, tula: 7,
    scorpio: 8, vrischika: 8,
    sagittarius: 9, dhanu: 9,
    capricorn: 10, makara: 10,
    aquarius: 11, kumbha: 11,
    pisces: 12, meena: 12,
  };

  let lagnaSignNum =
    Number(overview.chart?.ascendantSign?.signNumber) ||
    Number(s.lagna?.signNumber);
  if (!lagnaSignNum && s.lagna?.english) {
    lagnaSignNum = SIGN_NAME_MAP[s.lagna.english.toLowerCase()] || 4;
  }
  if (!lagnaSignNum) lagnaSignNum = 4;

  // Dynamic Panchang (localized)
  const rawTithi = typeof p.tithi === 'object' ? p.tithi?.name || p.tithi?.title : p.tithi;
  const rawKarana = typeof p.karana === 'object' ? p.karana?.name || p.karana?.title : p.karana;
  const rawYoga = typeof p.yoga === 'object' ? p.yoga?.name || p.yoga?.title : p.yoga;

  const panchang = {
    tithi: locTerm(rawTithi),
    karana: locTerm(rawKarana),
    yoga: locTerm(rawYoga),
    nakshatra: locTerm(p.nakshatra || s.nakshatra?.name, 'nakshatras'),
    nakshatraLord: locPlanet(s.nakshatra?.lord || '—'),
    ascendant: locSign(s.lagna?.name || s.lagna?.english || '—'),
    ascendantLord: locPlanet(s.lagna?.lord || '—'),
    sunrise: p.sunrise || '06:02:11',
    sunset: p.sunset || '19:14:25',
  };

  // Dynamic Avakhada (localized)
  const avakhada = {
    varna: locTerm(av.varna),
    vashya: locTerm(av.vashya),
    yoni: locTerm(av.yoni),
    gan: locTerm(av.gana || av.gan),
    nadi: locTerm(av.nadi),
    sign: locSign(av.rashi || av.sign || s.rashi?.name || s.rashi?.english || '—'),
    signLord: locPlanet(av.rashiLord || av.signLord || s.rashi?.lord || '—'),
    charan: String(av.charan || s.nakshatra?.pada || '—'),
    tatva: locTerm(av.tatva || s.rashi?.element),
    nameAlphabet: av.nameAlphabet || '—',
    paya: locTerm(av.paya),
    yunja: locTerm(av.yunja),
  };

  // Dynamic North Indian chart planet placement (localized & deduplicated across languages)
  const planetsByHouse = {};
  for (let i = 1; i <= 12; i++) planetsByHouse[i] = [];
  const ascDeg = s.lagna?.degree ? `-${s.lagna.degree.split(' ')[0]}` : '';
  const ascLabel = getLocalizedPlanetAbbr('Asc', lang);
  planetsByHouse[1].push(`${ascLabel}${ascDeg}`);

  const seenChartPlanets = new Set(['Asc']);

  if (Array.isArray(grahas) && grahas.length > 0) {
    grahas.forEach((g) => {
      let hNum = Number(g.houseNumber);
      if (!hNum && g.house) {
        const m = String(g.house).match(/\d+/);
        if (m) hNum = parseInt(m[0], 10);
      }
      if (hNum >= 1 && hNum <= 12) {
        const pName = g.planet || g.name || 'Gr';
        const canon = resolveCanonicalPlanetAbbr(g.id || g.key || pName, pName) || pName.slice(0, 2);
        if (seenChartPlanets.has(canon)) return;
        seenChartPlanets.add(canon);
        const abbr = getLocalizedPlanetAbbr(canon, lang);
        const degStr = g.degree ? `-${g.degree.split(' ')[0]}` : '';
        const retroStr = g.isRetrograde ? '®' : '';
        planetsByHouse[hNum].push(`${abbr}${degStr}${retroStr}`);
      }
    });
  } else if (overview.chart?.houses) {
    overview.chart.houses.forEach((h) => {
      const hNum = h.house;
      if (hNum >= 1 && hNum <= 12 && Array.isArray(h.symbols)) {
        h.symbols.forEach((sym) => {
          const canon = resolveCanonicalPlanetAbbr(sym);
          if (canon && seenChartPlanets.has(canon)) return;
          if (canon) seenChartPlanets.add(canon);
          planetsByHouse[hNum].push(formatChartPlanetToken(sym, lang));
        });
      }
    });
  } else {
    planetsByHouse[2].push(formatChartPlanetToken('Ju-9°', lang), formatChartPlanetToken('Sa-22°', lang));
    planetsByHouse[5].push(formatChartPlanetToken('Su-8°', lang), formatChartPlanetToken('Me-10°®', lang), formatChartPlanetToken('Ra-19°®', lang));
    planetsByHouse[6].push(formatChartPlanetToken('Ve-10°', lang));
    planetsByHouse[8].push(formatChartPlanetToken('Ma-14°', lang));
    planetsByHouse[10].push(formatChartPlanetToken('Mo-6°', lang));
    planetsByHouse[11].push(formatChartPlanetToken('Ke-19°®', lang), formatChartPlanetToken('Ur-21°', lang));
  }

  // Dynamic Transit planet maps
  const lagnaTransitAsc = transits?.lagnaTransitChart?.ascendantSign || lagnaSignNum;
  const lagnaTransitPlanets = {};
  for (let i = 1; i <= 12; i++) lagnaTransitPlanets[i] = [];
  if (Array.isArray(transits?.transitingPlanets)) {
    transits.transitingPlanets.forEach((tp) => {
      const h = tp.houseFromLagna;
      if (h >= 1 && h <= 12) {
        const canon = resolveCanonicalPlanetAbbr(tp.id || tp.name, tp.name) || (tp.id || tp.name || '').slice(0, 2);
        const abbr = getLocalizedPlanetAbbr(canon, lang);
        const retro = tp.retrograde ? '®' : '';
        lagnaTransitPlanets[h].push(`${abbr}${retro}`);
      }
    });
  }

  const moonTransitAsc =
    transits?.moonTransitChart?.ascendantSign ||
    (s.rashi?.english ? SIGN_NAME_MAP[s.rashi.english.toLowerCase()] : 10) || 10;
  const moonTransitPlanets = {};
  for (let i = 1; i <= 12; i++) moonTransitPlanets[i] = [];
  if (Array.isArray(transits?.transitingPlanets)) {
    transits.transitingPlanets.forEach((tp) => {
      const h = tp.houseFromMoon;
      if (h >= 1 && h <= 12) {
        const canon = resolveCanonicalPlanetAbbr(tp.id || tp.name, tp.name) || (tp.id || tp.name || '').slice(0, 2);
        const abbr = getLocalizedPlanetAbbr(canon, lang);
        const retro = tp.retrograde ? '®' : '';
        moonTransitPlanets[h].push(`${abbr}${retro}`);
      }
    });
  }

  // Sanitize filename for export: ${cleanUsername}_kundaliReport.pdf
  const rawName = fullName || 'Vidhilikhit_User';
  const cleanUsername = rawName.trim().replace(/\s+/g, '_').replace(/[^a-zA-Z0-9_-]/g, '');
  const reportFileName = `${cleanUsername || 'Vidhilikhit_User'}_kundaliReport`;

  // Dynamic Helpers for Tables & Sections
  const renderPlanetaryPositionsRows = () => {
    const ascSign = locSign(s.lagna?.name || s.lagna?.english || panchang.ascendant || 'Cancer');
    const ascLord = locPlanet(s.lagna?.lord || panchang.ascendantLord || 'Moon');
    const ascNak = panchang.nakshatra || locTerm(s.nakshatra?.name, 'nakshatras') || '—';
    const ascNakLord = panchang.nakshatraLord || locPlanet(s.nakshatra?.lord || '—');
    const ascDegStr = s.lagna?.degree || '—';

    let html = `
      <tr>
        <td><strong>${escapeHtml(tv('ascendant'))}</strong></td>
        <td>${escapeHtml(ascSign)}</td>
        <td>${escapeHtml(ascLord)}</td>
        <td>${escapeHtml(ascNak)}</td>
        <td>${escapeHtml(ascNakLord)}</td>
        <td>${escapeHtml(ascDegStr)}</td>
        <td>${escapeHtml(tv('no'))}</td>
      </tr>
    `;

    const planetList = Array.isArray(grahas) && grahas.length > 0 ? grahas : [
      { planet: 'Sun', sign: 'Gemini', signLord: 'Mercury', nakshatra: 'Punarvasu', nakshatraLord: 'Jupiter', degree: "22° 11' 20\"", isRetrograde: false, houseNumber: 12 },
      { planet: 'Moon', sign: 'Capricorn', signLord: 'Saturn', nakshatra: 'Shravana', nakshatraLord: 'Moon', degree: "19° 57' 40\"", isRetrograde: false, houseNumber: 7 },
      { planet: 'Mars', sign: 'Scorpio', signLord: 'Mars', nakshatra: 'Jyeshtha', nakshatraLord: 'Mercury', degree: "22° 13' 17\"", isRetrograde: true, houseNumber: 5 },
      { planet: 'Mercury', sign: 'Gemini', signLord: 'Mercury', nakshatra: 'Mrigashira', nakshatraLord: 'Mars', degree: "01° 23' 07\"", isRetrograde: false, houseNumber: 12 },
      { planet: 'Jupiter', sign: 'Gemini', signLord: 'Mercury', nakshatra: 'Mrigashira', nakshatraLord: 'Mars', degree: "05° 03' 46\"", isRetrograde: false, houseNumber: 12 },
      { planet: 'Venus', sign: 'Taurus', signLord: 'Venus', nakshatra: 'Krittika', nakshatraLord: 'Sun', degree: "08° 48' 16\"", isRetrograde: false, houseNumber: 11 },
      { planet: 'Saturn', sign: 'Taurus', signLord: 'Venus', nakshatra: 'Rohini', nakshatraLord: 'Moon', degree: "15° 55' 10\"", isRetrograde: false, houseNumber: 11 },
      { planet: 'Rahu', sign: 'Gemini', signLord: 'Mercury', nakshatra: 'Ardra', nakshatraLord: 'Rahu', degree: "12° 29' 57\"", isRetrograde: true, houseNumber: 12 },
      { planet: 'Ketu', sign: 'Sagittarius', signLord: 'Jupiter', nakshatra: 'Mula', nakshatraLord: 'Ketu', degree: "12° 29' 57\"", isRetrograde: true, houseNumber: 6 }
    ];

    planetList.forEach((g) => {
      const pName = locPlanet(g.planet || g.name || '');
      const pSign = locSign(g.sign || g.rashiName || '—');
      const pLord = locPlanet(g.signLord || '—');
      const pNak = locTerm(g.nakshatra || '—', 'nakshatras');
      const pNakLord = locPlanet(g.nakshatraLord || '—');
      const pDeg = g.degree || (g.longitudeDegrees !== undefined ? `${g.longitudeDegrees.toFixed(2)}°` : '—');
      const pRetro = g.isRetrograde ? `<span class="badge-pill-retro">${escapeHtml(tv('yes'))}</span>` : escapeHtml(tv('no'));

      html += `
        <tr>
          <td><strong>${escapeHtml(pName)}</strong></td>
          <td>${escapeHtml(pSign)}</td>
          <td>${escapeHtml(pLord)}</td>
          <td>${escapeHtml(pNak)}</td>
          <td>${escapeHtml(pNakLord)}</td>
          <td>${escapeHtml(pDeg)}</td>
          <td>${pRetro}</td>
        </tr>
      `;
    });

    return html;
  };

  const renderMahadashasRows = () => {
    const mList = dasha?.mahadashas;
    const defaultMahas = [
      { planet: 'Ketu', startDate: tv('birth'), endDate: 'Dec 05, 2002' },
      { planet: 'Venus', startDate: 'Dec 05, 2002', endDate: 'Dec 05, 2022' },
      { planet: 'Sun', startDate: 'Dec 05, 2022', endDate: 'Dec 05, 2028', isActive: true },
      { planet: 'Moon', startDate: 'Dec 05, 2028', endDate: 'Dec 05, 2038' },
      { planet: 'Mars', startDate: 'Dec 05, 2038', endDate: 'Dec 05, 2045' },
      { planet: 'Rahu', startDate: 'Dec 05, 2045', endDate: 'Dec 06, 2063' },
      { planet: 'Jupiter', startDate: 'Dec 06, 2063', endDate: 'Dec 06, 2079' },
      { planet: 'Saturn', startDate: 'Dec 06, 2079', endDate: 'Dec 05, 2098' },
      { planet: 'Mercury', startDate: 'Dec 05, 2098', endDate: 'Dec 07, 2115' },
    ];
    const rows = Array.isArray(mList) && mList.length > 0 ? mList : defaultMahas;
    const currentPlanet = dasha?.currentMahadasha?.planet || '';

    return rows.map((m) => {
      const rawName = m.planet || m.title || '';
      const isActive =
        (currentPlanet && rawName.toLowerCase().includes(currentPlanet.toLowerCase())) ||
        m.isActive;
      const canon = resolveCanonicalPlanetAbbr(rawName);
      const pAbbr = canon ? getLocalizedPlanetAbbr(canon, lang) : rawName.slice(0, 2);
      const pLocalized = locPlanet(rawName);
      const startText = String(m.startDate || '—').toLowerCase() === 'birth' ? tv('birth') : (m.startDate || '—');
      return `
        <tr ${isActive ? 'style="background: #FFFDF0;"' : ''}>
          <td><strong>${escapeHtml(pAbbr)} (${escapeHtml(pLocalized)})</strong> ${isActive ? `<span class="badge-pill-active" style="margin-left: 8px;">${escapeHtml(tv('active'))}</span>` : ''}</td>
          <td>${escapeHtml(startText)}</td>
          <td>${escapeHtml(m.endDate || '—')}</td>
        </tr>
      `;
    }).join('');
  };

  const renderShadbalaTableHtml = () => {
    const pList = strengths?.shadbala?.planets;
    const defaultPlanets = [
      { planet: 'Sun', sthaanaBala: 120.51, kaalaBala: 253.14, digaBala: 11.52, cheshtaBala: 0, naisargikaBala: 60, drikBala: -1.54, totalShadbala: 443.63, rupas: 7.39, requiredRupas: 5, ratio: 1.48, rank: 7, ishtaPhala: 22 },
      { planet: 'Moon', sthaanaBala: 105.06, kaalaBala: 266.62, digaBala: 1.01, cheshtaBala: 0, naisargikaBala: 51.43, drikBala: 2.45, totalShadbala: 426.57, rupas: 7.11, requiredRupas: 6, ratio: 1.19, rank: 6, ishtaPhala: 2 },
      { planet: 'Mars', sthaanaBala: 149.24, kaalaBala: 99.93, digaBala: 43.52, cheshtaBala: 40.18, naisargikaBala: 17.14, drikBala: -13.27, totalShadbala: 336.74, rupas: 5.61, requiredRupas: 5, ratio: 1.12, rank: 4, ishtaPhala: 2 },
      { planet: 'Mercury', sthaanaBala: 199.6, kaalaBala: 125.17, digaBala: 17.67, cheshtaBala: 69.33, naisargikaBala: 25.71, drikBala: -1.69, totalShadbala: 435.79, rupas: 7.26, requiredRupas: 7, ratio: 1.04, rank: 1, ishtaPhala: 8 },
      { planet: 'Jupiter', sthaanaBala: 170.3, kaalaBala: 168.04, digaBala: 47.8, cheshtaBala: 28.35, naisargikaBala: 34.29, drikBala: -5.53, totalShadbala: 443.25, rupas: 7.39, requiredRupas: 6.5, ratio: 1.14, rank: 5, ishtaPhala: 8 },
      { planet: 'Venus', sthaanaBala: 103.48, kaalaBala: 104.3, digaBala: 37.66, cheshtaBala: 50.2, naisargikaBala: 42.86, drikBala: 11.91, totalShadbala: 350.41, rupas: 5.84, requiredRupas: 5.5, ratio: 1.06, rank: 2, ishtaPhala: 8 },
      { planet: 'Saturn', sthaanaBala: 123.6, kaalaBala: 66.8, digaBala: 10.2, cheshtaBala: 26.5, naisargikaBala: 8.57, drikBala: -8.1, totalShadbala: 327.57, rupas: 5.46, requiredRupas: 5, ratio: 1.09, rank: 3, ishtaPhala: 7 },
    ];
    const list = Array.isArray(pList) && pList.length > 0 ? pList : defaultPlanets;

    const headers = list.map(pl => `<th>${escapeHtml(locPlanet(pl.planet || pl.name || ''))}</th>`).join('');
    const sthaana = list.map(pl => `<td>${pl.sthaanaBala ?? '—'}</td>`).join('');
    const kaala = list.map(pl => `<td>${pl.kaalaBala ?? '—'}</td>`).join('');
    const diga = list.map(pl => `<td>${pl.digaBala ?? '—'}</td>`).join('');
    const cheshta = list.map(pl => `<td>${pl.cheshtaBala ?? '—'}</td>`).join('');
    const naisargika = list.map(pl => `<td>${pl.naisargikaBala ?? '—'}</td>`).join('');
    const drik = list.map(pl => `<td>${pl.drikBala ?? '—'}</td>`).join('');
    const total = list.map(pl => `<td>${pl.totalShadbala ?? '—'}</td>`).join('');
    const rupas = list.map(pl => `<td>${pl.rupas ?? '—'}</td>`).join('');
    const required = list.map(pl => `<td>${pl.requiredRupas ?? '—'}</td>`).join('');
    const ratio = list.map(pl => `<td style="color: #2E7D32; font-weight: 700;">${pl.ratio ?? '—'}</td>`).join('');
    const rank = list.map(pl => `<td>${pl.rank ?? '—'}</td>`).join('');
    const ishta = list.map(pl => `<td>${pl.ishtaPhala ?? '—'}</td>`).join('');

    return `
      <table class="vedic-table">
        <thead>
          <tr>
            <th>${escapeHtml(tv('component'))}</th>
            ${headers}
          </tr>
        </thead>
        <tbody>
          <tr><td>${escapeHtml(tv('sthaanaBala'))}</td>${sthaana}</tr>
          <tr><td>${escapeHtml(tv('kaalaBala'))}</td>${kaala}</tr>
          <tr><td>${escapeHtml(tv('digaBala'))}</td>${diga}</tr>
          <tr><td>${escapeHtml(tv('cheshtaBala'))}</td>${cheshta}</tr>
          <tr><td>${escapeHtml(tv('naisargikaBala'))}</td>${naisargika}</tr>
          <tr><td>${escapeHtml(tv('drikBala'))}</td>${drik}</tr>
          <tr style="font-weight: 800; background: #FFFDF0;"><td>${escapeHtml(tv('totalShadbala'))}</td>${total}</tr>
          <tr><td>${escapeHtml(tv('shadbalaRupas'))}</td>${rupas}</tr>
          <tr><td>${escapeHtml(tv('shadbalaRequired'))}</td>${required}</tr>
          <tr><td>${escapeHtml(tv('shadbalaRatio'))}</td>${ratio}</tr>
          <tr><td>${escapeHtml(tv('ranking'))}</td>${rank}</tr>
          <tr><td>${escapeHtml(tv('ishtaPhala'))}</td>${ishta}</tr>
        </tbody>
      </table>
    `;
  };

  const renderBhavbalaTableHtml = () => {
    const hList = strengths?.bhavbala?.houses;
    const list = Array.isArray(hList) && hList.length > 0 ? hList : [
      { house: 1, totalBhavaBala: 352, rupas: 6, strengthRatio: 1, rank: 1 },
      { house: 2, totalBhavaBala: 466, rupas: 8, strengthRatio: 2, rank: 7 },
      { house: 3, totalBhavaBala: 344, rupas: 6, strengthRatio: 1, rank: 2 },
      { house: 4, totalBhavaBala: 384, rupas: 7, strengthRatio: 1, rank: 3 },
      { house: 5, totalBhavaBala: 456, rupas: 8, strengthRatio: 2, rank: 8 },
      { house: 6, totalBhavaBala: 476, rupas: 8, strengthRatio: 2, rank: 9 },
      { house: 7, totalBhavaBala: 444, rupas: 8, strengthRatio: 2, rank: 10 },
      { house: 8, totalBhavaBala: 462, rupas: 8, strengthRatio: 2, rank: 11 },
      { house: 9, totalBhavaBala: 410, rupas: 7, strengthRatio: 1, rank: 4 },
      { house: 10, totalBhavaBala: 375, rupas: 7, strengthRatio: 1, rank: 5 },
      { house: 11, totalBhavaBala: 420, rupas: 7, strengthRatio: 1, rank: 6 },
      { house: 12, totalBhavaBala: 360, rupas: 6, strengthRatio: 1, rank: 12 },
    ];

    const ths = list.map(h => `<th>H${h.house}</th>`).join('');
    const total = list.map(h => `<td>${h.totalBhavaBala ?? '—'}</td>`).join('');
    const rupas = list.map(h => `<td>${h.rupas ?? '—'}</td>`).join('');
    const ratio = list.map(h => `<td>${h.strengthRatio ?? '—'}</td>`).join('');
    const rank = list.map(h => `<td>${h.rank ?? '—'}</td>`).join('');

    return `
      <table class="vedic-table">
        <thead>
          <tr>
            <th>${escapeHtml(tv('component'))}</th>
            ${ths}
          </tr>
        </thead>
        <tbody>
          <tr><td>${escapeHtml(tv('totalBhavaBala'))}</td>${total}</tr>
          <tr><td>${escapeHtml(tv('bhavaBalaRupas'))}</td>${rupas}</tr>
          <tr><td>${escapeHtml(tv('strengthRatio'))}</td>${ratio}</tr>
          <tr><td>${escapeHtml(tv('ranking'))}</td>${rank}</tr>
        </tbody>
      </table>
    `;
  };

  const renderKpRulingPlanets = () => {
    const rp = kp?.rulingPlanets || {};
    return `
      <table class="vedic-table">
        <tbody>
          <tr>
            <td class="cell-label" style="width: 25%;">${escapeHtml(tv('ascSignLord'))}</td>
            <td class="cell-value" style="width: 25%;">${escapeHtml(locPlanet(rp.ascSignLord || s.lagna?.lord || 'Moon'))}</td>
            <td class="cell-label" style="width: 25%;">${escapeHtml(tv('ascStarLord'))}</td>
            <td class="cell-value" style="width: 25%;">${escapeHtml(locPlanet(rp.ascStarLord || 'Mercury'))}</td>
          </tr>
          <tr>
            <td class="cell-label">${escapeHtml(tv('ascSubLord'))}</td>
            <td class="cell-value">${escapeHtml(locPlanet(rp.ascSubLord || 'Venus'))}</td>
            <td class="cell-label">${escapeHtml(tv('moonSignLord'))}</td>
            <td class="cell-value">${escapeHtml(locPlanet(rp.moonSignLord || s.rashi?.lord || 'Saturn'))}</td>
          </tr>
          <tr>
            <td class="cell-label">${escapeHtml(tv('moonStarLord'))}</td>
            <td class="cell-value">${escapeHtml(locPlanet(rp.moonStarLord || s.nakshatra?.lord || 'Moon'))}</td>
            <td class="cell-label">${escapeHtml(tv('moonSubLord'))}</td>
            <td class="cell-value">${escapeHtml(locPlanet(rp.moonSubLord || 'Mercury'))}</td>
          </tr>
          <tr>
            <td class="cell-label">${escapeHtml(tv('dayLord'))}</td>
            <td class="cell-value" colspan="3">${escapeHtml(locPlanet(rp.dayLord || 'Saturn'))}</td>
          </tr>
        </tbody>
      </table>
    `;
  };

  const renderKpPlanetsRows = () => {
    const defaultKpPlanets = [
      { planet: 'Sun', cusp: 12, sign: 'Gemini', signLord: 'Mercury', star: 'Punarvasu', starLord: 'Jupiter', subLord: 'Jupiter' },
      { planet: 'Moon', cusp: 7, sign: 'Capricorn', signLord: 'Saturn', star: 'Shravana', starLord: 'Moon', subLord: 'Mercury' },
      { planet: 'Mars', cusp: 5, sign: 'Scorpio', signLord: 'Mars', star: 'Jyeshtha', starLord: 'Mercury', subLord: 'Venus' },
      { planet: 'Mercury', cusp: 12, sign: 'Gemini', signLord: 'Mercury', star: 'Mrigashira', starLord: 'Mars', subLord: 'Rahu' },
      { planet: 'Jupiter', cusp: 12, sign: 'Gemini', signLord: 'Mercury', star: 'Mrigashira', starLord: 'Mars', subLord: 'Sun' },
      { planet: 'Venus', cusp: 11, sign: 'Taurus', signLord: 'Venus', star: 'Krittika', starLord: 'Sun', subLord: 'Venus' },
      { planet: 'Saturn', cusp: 11, sign: 'Taurus', signLord: 'Venus', star: 'Rohini', starLord: 'Moon', subLord: 'Saturn' },
      { planet: 'Rahu', cusp: 12, sign: 'Gemini', signLord: 'Mercury', star: 'Ardra', starLord: 'Rahu', subLord: 'Moon' },
      { planet: 'Ketu', cusp: 6, sign: 'Sagittarius', signLord: 'Jupiter', star: 'Mula', starLord: 'Ketu', subLord: 'Jupiter' },
    ];
    const kpPList = Array.isArray(kp?.kpPlanets) && kp.kpPlanets.length > 0 ? kp.kpPlanets : defaultKpPlanets;

    return kpPList.map((k) => `
      <tr>
        <td><strong>${escapeHtml(locPlanet(k.planet))}</strong></td>
        <td>${escapeHtml(k.cusp)}</td>
        <td>${escapeHtml(locSign(k.sign))}</td>
        <td>${escapeHtml(locPlanet(k.signLord))}</td>
        <td>${escapeHtml(locTerm(k.star, 'nakshatras'))}</td>
        <td>${escapeHtml(locPlanet(k.starLord))}</td>
        <td>${escapeHtml(locPlanet(k.subLord))}</td>
      </tr>
    `).join('');
  };

  const renderKpCuspsRows = () => {
    const defaultCusps = [
      { cusp: 1, degree: '90.00', sign: 'Cancer', signLord: 'Moon', star: 'Punarvasu', starLord: 'Jupiter', subLord: 'Venus' },
      { cusp: 2, degree: '116.50', sign: 'Leo', signLord: 'Sun', star: 'Magha', starLord: 'Ketu', subLord: 'Moon' },
      { cusp: 3, degree: '145.20', sign: 'Virgo', signLord: 'Mercury', star: 'Uttara Phalguni', starLord: 'Sun', subLord: 'Jupiter' },
      { cusp: 4, degree: '176.40', sign: 'Virgo', signLord: 'Mercury', star: 'Chitra', starLord: 'Mars', subLord: 'Rahu' },
      { cusp: 5, degree: '208.90', sign: 'Libra', signLord: 'Venus', star: 'Vishakha', starLord: 'Jupiter', subLord: 'Saturn' },
      { cusp: 6, degree: '240.10', sign: 'Scorpio', signLord: 'Mars', star: 'Jyeshtha', starLord: 'Mercury', subLord: 'Mercury' },
      { cusp: 7, degree: '270.00', sign: 'Capricorn', signLord: 'Saturn', star: 'Uttara Ashadha', starLord: 'Sun', subLord: 'Venus' },
      { cusp: 8, degree: '296.50', sign: 'Capricorn', signLord: 'Saturn', star: 'Dhanishta', starLord: 'Mars', subLord: 'Moon' },
      { cusp: 9, degree: '325.20', sign: 'Aquarius', signLord: 'Saturn', star: 'Purva Bhadrapada', starLord: 'Jupiter', subLord: 'Jupiter' },
      { cusp: 10, degree: '356.40', sign: 'Pisces', signLord: 'Jupiter', star: 'Revati', starLord: 'Mercury', subLord: 'Rahu' },
      { cusp: 11, degree: '28.90', sign: 'Aries', signLord: 'Mars', star: 'Krittika', starLord: 'Sun', subLord: 'Saturn' },
      { cusp: 12, degree: '60.10', sign: 'Taurus', signLord: 'Venus', star: 'Mrigashira', starLord: 'Mars', subLord: 'Mercury' },
    ];
    const kpCList = Array.isArray(kp?.kpCusps) && kp.kpCusps.length > 0 ? kp.kpCusps : defaultCusps;

    return kpCList.map((c) => {
      const deg = typeof c.longitudeDegrees === 'number' ? c.longitudeDegrees.toFixed(2) : (c.degree || '—');
      return `
        <tr>
          <td><strong>${escapeHtml(c.cusp)}</strong></td>
          <td>${escapeHtml(deg)}</td>
          <td>${escapeHtml(locSign(c.sign))}</td>
          <td>${escapeHtml(locPlanet(c.signLord))}</td>
          <td>${escapeHtml(locTerm(c.star, 'nakshatras'))}</td>
          <td>${escapeHtml(locPlanet(c.starLord))}</td>
          <td>${escapeHtml(locPlanet(c.subLord))}</td>
        </tr>
      `;
    }).join('');
  };

  const getSavBindus = () => {
    const signBindus = ashtakavarga?.sarvashtakavarga?.signBindus;
    if (Array.isArray(signBindus) && signBindus.length === 12) {
      return signBindus.map(sb => sb.bindus);
    }
    return [32, 26, 23, 20, 26, 30, 30, 28, 27, 28, 30, 28];
  };

  const getBavBindus = (planetName) => {
    const bavList = ashtakavarga?.bhinnaAshtakavarga;
    if (Array.isArray(bavList)) {
      const match = bavList.find(b => (b.planet || b.name || '').toLowerCase() === planetName.toLowerCase());
      if (match?.signBindus && match.signBindus.length === 12) {
        return match.signBindus.map(sb => sb.bindus);
      }
      if (Array.isArray(match?.bindus) && match.bindus.length === 12) {
        return match.bindus;
      }
    }
    return [4, 5, 3, 4, 5, 4, 3, 5, 4, 4, 5, 4];
  };

  const renderYogasCards = () => {
    const yList = Array.isArray(yogas) && yogas.length > 0 ? yogas : [
      { title: 'Budha-Aditya Yoga', description: tv('mahadashaCardP1', { planet: locPlanet('Mercury'), period: locPlanet('Sun') }) },
      { title: 'Chandra-Mangala Yoga', description: tv('mahadashaCardP1', { planet: locPlanet('Moon'), period: locPlanet('Mars') }) },
      { title: 'Gajakesari Yoga', description: tv('mahadashaCardP2') },
      { title: 'Vasumathi Yoga', description: tv('lagnaInterpretation') },
    ];

    return yList.map(y => `
      <div class="card-bordered" style="margin-bottom: 12px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 6px;">
          <span class="card-bordered-title">${escapeHtml(td(y.title))}</span>
          ${y.badge ? `<span class="badge-pill-active">${escapeHtml(td(y.badge))}</span>` : ''}
        </div>
        <p style="font-size: 11px; color: #333; line-height: 1.5;">${escapeHtml(td(y.description || y.interpretation || ''))}</p>
      </div>
    `).join('');
  };

  const renderDoshaAnalysisCards = () => {
    const m = doshas?.manglik || {};
    const k = doshas?.kalsarpa || {};
    const sd = doshas?.sadeSati || {};

    const isM = m.isPresent || m.status === 'PRESENT' || m.status === 'MANGLIK';
    const isK = k.isPresent || k.status === 'PRESENT';
    const isSd = sd.isActive || sd.status === 'ACTIVE';

    const mBadge = isM
      ? `<span class="badge-pill-danger">● ${escapeHtml(tv('manglikBadge'))}</span>`
      : `<span class="badge-pill-success">● ${escapeHtml(tv('notPresentBadge'))}</span>`;
    const kBadge = isK
      ? `<span class="badge-pill-danger">● ${escapeHtml(tv('presentBadge'))}</span>`
      : `<span class="badge-pill-success">● ${escapeHtml(tv('notPresentBadge'))}</span>`;
    const sdBadge = isSd
      ? `<span class="badge-pill-danger">● ${escapeHtml(tv('active'))}</span>`
      : `<span class="badge-pill-success">● ${escapeHtml(tv('notActiveBadge'))}</span>`;

    const mText = m.explanation ? td(m.explanation) : (isM ? tv('manglikPresentText', { name: fullName }) : tv('manglikClearText', { name: fullName }));
    const kText = k.explanation ? td(k.explanation) : (isK ? tv('kalsarpaPresentText') : tv('kalsarpaClearText'));
    const sdText = sd.explanation ? td(sd.explanation) : (isSd ? tv('sadeSatiActiveText') : tv('sadeSatiClearText'));

    return `
      <div class="card-bordered" style="margin-top: 12px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
          <span style="font-weight: 800; font-size: 13px;">${escapeHtml(tv('manglikDosha'))}</span>
          ${mBadge}
        </div>
        <p style="font-size: 11.5px; color: #333;">${escapeHtml(mText)}</p>
      </div>

      <div class="card-bordered" style="margin-top: 16px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
          <span style="font-weight: 800; font-size: 13px;">${escapeHtml(tv('kalsarpaDosha'))}</span>
          ${kBadge}
        </div>
        <p style="font-size: 11.5px; color: #333;">${escapeHtml(kText)}</p>
      </div>

      <div class="card-bordered" style="margin-top: 16px;">
        <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 8px;">
          <span style="font-weight: 800; font-size: 13px;">${escapeHtml(tv('sadeSati'))}</span>
          ${sdBadge}
        </div>
        <p style="font-size: 11.5px; color: #333;">${escapeHtml(sdText)}</p>
      </div>
    `;
  };

  // Standard Header Template for pages 2 to 54
  const renderHeader = (sectionNum, sectionTitle) => `
    <div class="report-header">
      <div class="report-header-left">
        <img src="${VIDHILIKHIT_LOGO_BASE64}" class="header-logo-img" alt="Logo" />
        <span class="report-logo-text">${escapeHtml(t('common.appName').toUpperCase())}</span>
        <span class="report-header-divider">|</span>
        <span class="report-header-sub">${escapeHtml(tv('headerSub'))}</span>
      </div>
      <div class="report-header-right">
        <span>${escapeHtml(fullName)}</span>
        <span class="report-header-dot">•</span>
        <span>${escapeHtml(generatedDate)}</span>
      </div>
    </div>
    <div class="section-title-bar">
      <div class="section-badge">${sectionNum}</div>
      <div class="section-title-text">${escapeHtml(sectionTitle)}</div>
    </div>
  `;

  // Standard Running Footer on every page
  const renderFooter = (pageNumber) => `
    <div class="report-footer">
      <div class="report-footer-left">
        ${escapeHtml(tv('footerLeft'))}
      </div>
      <div class="report-footer-right">
        ${escapeHtml(tv('pageOf', { page: pageNumber, total: 55 }))}
      </div>
    </div>
  `;

  // Helper for Astrology consultation CTA box (as shown in pages 9, 34, 41)
  const renderConsultationCta = (title, description) => `
    <div class="consult-cta-box">
      <div class="consult-star-circle">★</div>
      <h3 class="consult-cta-title">${escapeHtml(title)}</h3>
      <p class="consult-cta-desc">${escapeHtml(description)}</p>
      <div class="consult-cta-btn">
        <span>${escapeHtml(tv('chatWithAstrologer'))}</span>
      </div>
    </div>
  `;

  const formatDashaSubRow = (planetName, dateRange) => `
    <div style="display: flex; justify-content: space-between;"><span>${escapeHtml(locPlanet(planetName))}</span><span>${escapeHtml(dateRange)}</span></div>
  `;

  const renderMahadashaCard = (planetKey, periodStr, isActiveCard = false, fallbackNote = null) => {
    const matched = Array.isArray(dasha?.mahadashas)
      ? dasha.mahadashas.find((m) => (m.planet || m.title || '').toLowerCase().includes(planetKey.toLowerCase()))
      : null;
    const pName = locPlanet(planetKey);
    const activePeriod = matched?.period || (matched?.startDate && matched?.endDate ? `${matched.startDate} - ${matched.endDate}` : periodStr);
    const body1 = matched?.description ? td(matched.description) : tv('mahadashaCardP1', { planet: pName, period: activePeriod });
    const body2 = matched?.interpretation ? td(matched.interpretation) : (fallbackNote || tv('mahadashaCardP2'));
    return `
      <div class="card-bordered" ${isActiveCard ? 'style="border: 1.5px solid #B3821C; background: #FFFDF8;"' : ''}>
        ${isActiveCard
          ? `<div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 4px;"><span class="card-bordered-title">${escapeHtml(tv('planetMahadashaTitle', { planet: pName }))}</span><span class="badge-pill-active">${escapeHtml(tv('active'))}</span></div>`
          : `<div class="card-bordered-title">${escapeHtml(tv('planetMahadashaTitle', { planet: pName }))}</div>`}
        <div style="font-size: 10.5px; color: #777; margin-bottom: 8px;">${escapeHtml(activePeriod)}</div>
        <p style="font-size: 11px; color: #333; line-height: 1.5; margin-bottom: 10px;">${escapeHtml(body1)}</p>
        <p style="font-size: 11px; color: #333; line-height: 1.5;">${escapeHtml(body2)}</p>
      </div>
    `;
  };

  const renderPlanetPredictionCard = (planetKey, defaultSign, defaultHouse) => {
    const match = Array.isArray(grahas)
      ? grahas.find((g) => resolveCanonicalPlanetAbbr(g.id || g.planet || g.name) === resolveCanonicalPlanetAbbr(planetKey))
      : null;
    const pName = locPlanet(planetKey);
    const pSign = locSign(match?.sign || match?.rashiName || defaultSign);
    const pHouse = match?.houseNumber || defaultHouse;
    const customText = match?.interpretation || match?.prediction || match?.description;
    const body = customText ? td(customText) : tv('planetConsiderationBody', { planet: pName, sign: pSign, house: pHouse });
    return `
      <div class="card-bordered">
        <div class="card-bordered-title">${escapeHtml(tv('planetConsiderationTitle', { planet: pName }))}</div>
        <p style="font-size: 11px; color: #333; line-height: 1.5;">${escapeHtml(body)}</p>
      </div>
    `;
  };

  return `<!DOCTYPE html>
<html lang="${escapeHtml(lang)}" dir="${isRTL ? 'rtl' : 'ltr'}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(reportFileName)}</title>
  <style>
    @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800;900&family=Inter:wght@400;500;600;700;800&display=swap');

    * {
      box-sizing: border-box;
      margin: 0;
      padding: 0;
    }

    body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background-color: #F8F5EE;
      color: #212529;
      line-height: 1.45;
      font-size: 12.5px;
      -webkit-font-smoothing: antialiased;
    }

    @page {
      size: A4 portrait;
      margin: 10mm 12mm 12mm 12mm;
    }

    @media print {
      body {
        background-color: #FFFFFF;
      }
      .report-page {
        page-break-after: always;
        break-after: page;
        width: 100% !important;
        max-width: 100% !important;
        min-height: auto !important;
        box-sizing: border-box !important;
        margin: 0 !important;
        border: none !important;
        box-shadow: none !important;
      }
      .no-print {
        display: none !important;
      }
    }

    .report-page {
      position: relative;
      width: 210mm;
      min-height: 297mm;
      margin: 20px auto;
      padding: 16mm 16mm 12mm 16mm;
      background: #FFFFFF;
      border: 1px solid #E8DFCC;
      box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
      display: flex;
      flex-direction: column;
      justify-content: space-between;
    }

    /* Screen Action Bar (Web Preview) */
    .screen-action-bar {
      position: sticky;
      top: 0;
      z-index: 1000;
      background: #113630;
      color: #FFF8E7;
      padding: 12px 24px;
      display: flex;
      justify-content: space-between;
      align-items: center;
      box-shadow: 0 2px 10px rgba(0,0,0,0.2);
    }
    .screen-action-btn {
      background: #C89D58;
      color: #113630;
      border: none;
      font-weight: 700;
      font-size: 13.5px;
      padding: 8px 18px;
      border-radius: 4px;
      cursor: pointer;
    }

    /* Header & Footer */
    .report-header {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-bottom: 8px;
      border-bottom: 1px solid #E8DFCC;
      margin-bottom: 12px;
      font-size: 10.5px;
      color: #666;
    }
    .report-logo-text {
      font-family: 'Cinzel', Georgia, serif;
      font-weight: 800;
      font-size: 14px;
      color: #1A3B36;
      letter-spacing: 1.5px;
    }
    .report-header-divider {
      color: #C89D58;
      margin: 0 6px;
    }
    .header-logo-img {
      width: 20px;
      height: 20px;
      object-fit: contain;
      border-radius: 4px;
      margin-right: 6px;
      vertical-align: middle;
      display: inline-block;
    }
    .report-header-dot {
      margin: 0 6px;
      color: #C89D58;
    }

    .report-footer {
      display: flex;
      justify-content: space-between;
      align-items: center;
      padding-top: 8px;
      border-top: 1px solid #E8DFCC;
      font-size: 9.5px;
      color: #777;
      margin-top: auto;
    }

    /* Astrotalk Section Title Bars */
    .section-title-bar {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 14px;
      padding-bottom: 6px;
      border-bottom: 1.5px solid #E2D9C4;
    }
    .section-badge {
      font-family: 'Inter', sans-serif;
      font-weight: 800;
      font-size: 13px;
      color: #FFFFFF;
      background: #B3821C;
      padding: 4px 10px;
      border-radius: 14px;
    }
    .section-title-text {
      font-family: 'Inter', sans-serif;
      font-size: 18px;
      font-weight: 800;
      color: #212529;
      letter-spacing: 0.5px;
    }

    /* Sub-Section Headers with vertical gold bar */
    .sub-section-title {
      font-family: 'Inter', sans-serif;
      font-size: 13.5px;
      font-weight: 800;
      color: #212529;
      margin: 14px 0 8px 0;
      display: flex;
      align-items: center;
      gap: 8px;
      letter-spacing: 0.5px;
    }
    .sub-section-title::before {
      content: '';
      display: inline-block;
      width: 4px;
      height: 16px;
      background: #B3821C;
      border-radius: 2px;
    }

    /* Tables */
    table.vedic-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 14px;
      font-size: 11px;
    }
    table.vedic-table th {
      background: #FFFFFF;
      color: #555;
      font-family: 'Inter', sans-serif;
      font-weight: 700;
      padding: 8px 10px;
      text-align: left;
      font-size: 10.5px;
      letter-spacing: 0.5px;
      border-bottom: 1.5px solid #DDD;
      text-transform: uppercase;
    }
    table.vedic-table td {
      padding: 7px 10px;
      border-bottom: 1px dashed #E0E0E0;
      color: #212529;
    }
    .cell-label {
      font-weight: 700;
      color: #555;
      text-transform: uppercase;
      font-size: 10px;
    }
    .cell-value {
      font-weight: 600;
      color: #111;
    }

    /* Pill Badges */
    .badge-pill-active {
      background: #B3821C;
      color: #FFFFFF;
      font-size: 9px;
      font-weight: 800;
      padding: 2px 8px;
      border-radius: 10px;
      display: inline-block;
      text-transform: uppercase;
    }
    .badge-pill-retro {
      background: #7A1F05;
      color: #FFFFFF;
      font-size: 9px;
      font-weight: 800;
      padding: 1px 6px;
      border-radius: 8px;
      display: inline-block;
    }
    .badge-pill-danger {
      background: #FFECEC;
      color: #D32F2F;
      font-size: 9.5px;
      font-weight: 800;
      padding: 2px 10px;
      border-radius: 12px;
      display: inline-block;
      border: 1px solid #FFCDD2;
    }
    .badge-pill-success {
      background: #E8F5E9;
      color: #2E7D32;
      font-size: 9.5px;
      font-weight: 800;
      padding: 2px 10px;
      border-radius: 12px;
      display: inline-block;
      border: 1px solid #C8E6C9;
    }

    /* Grid & Cards */
    .grid-2col {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 16px;
    }
    .grid-3col {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      gap: 14px;
    }
    .card-bordered {
      border: 1px solid #E0E0E0;
      border-radius: 8px;
      padding: 14px;
      background: #FFFFFF;
      margin-bottom: 12px;
    }
    .card-bordered-title {
      font-size: 13px;
      font-weight: 800;
      color: #111;
      margin-bottom: 6px;
    }

    /* Consultation Callout Box (Pages 9, 34, 41) */
    .consult-cta-box {
      border: 1.5px dashed #B3821C;
      border-radius: 12px;
      padding: 20px;
      text-align: center;
      background: #FFFAF0;
      margin-top: 20px;
    }
    .consult-star-circle {
      width: 36px;
      height: 36px;
      border-radius: 50%;
      background: #B3821C;
      color: #FFF;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 18px;
      margin: 0 auto 10px auto;
    }
    .consult-cta-title {
      font-size: 15px;
      font-weight: 800;
      color: #111;
      margin-bottom: 6px;
    }
    .consult-cta-desc {
      font-size: 11.5px;
      color: #555;
      max-width: 480px;
      margin: 0 auto 12px auto;
      line-height: 1.5;
    }
    .consult-cta-btn {
      display: inline-block;
      border: 1.5px solid #B3821C;
      padding: 8px 20px;
      border-radius: 20px;
      font-weight: 700;
      font-size: 12px;
      color: #B3821C;
      background: #FFFFFF;
    }

    /* Cover Page Specific */
    .cover-page {
      text-align: center;
      justify-content: center;
      align-items: center;
      padding: 40mm 20mm;
      background: #FFFFFF;
    }
    .cover-logo-ring {
      width: 100px;
      height: 100px;
      margin: 0 auto 20px auto;
      border-radius: 50%;
      background: #FFF;
      display: flex;
      align-items: center;
      justify-content: center;
      border: 2px solid #B3821C;
      box-shadow: 0 4px 16px rgba(179, 130, 28, 0.2);
      overflow: hidden;
    }
    .cover-logo-ring img {
      width: 82px;
      height: 82px;
      object-fit: contain;
    }
    .cover-brand-top {
      font-size: 14px;
      font-weight: 800;
      color: #555;
      letter-spacing: 5px;
      margin-bottom: 4px;
    }
    .cover-report-subtitle {
      font-size: 11px;
      font-weight: 700;
      color: #888;
      letter-spacing: 3px;
      margin-bottom: 24px;
    }
    .cover-main-title {
      font-size: 32px;
      font-weight: 900;
      color: #111;
      margin-bottom: 12px;
    }
    .cover-divider-dots {
      width: 40px;
      height: 2px;
      background: #B3821C;
      margin: 10px auto 20px auto;
    }
    .cover-birth-meta {
      font-size: 14px;
      color: #444;
      font-weight: 500;
      margin-bottom: 28px;
    }
    .cover-generated-pill {
      background: #B3821C;
      color: #FFF;
      font-size: 11.5px;
      font-weight: 800;
      letter-spacing: 2px;
      padding: 8px 24px;
      border-radius: 20px;
      display: inline-block;
      margin-bottom: 30px;
    }
    .cover-url-footer {
      font-size: 11px;
      letter-spacing: 3px;
      font-weight: 700;
      color: #777;
    }

    /* Single Chart Page Styling (Pages 16 to 34) */
    .single-chart-page-title {
      text-align: center;
      font-size: 15px;
      font-weight: 800;
      color: #111;
      margin-bottom: 18px;
    }
    .chart-box-large {
      border: 1px solid #E0E0E0;
      border-radius: 8px;
      padding: 24px 16px;
      background: #FFFFFF;
      margin: 10px auto;
      max-width: 500px;
    }
  </style>
</head>
<body>

  <!-- Web Browser Action Bar -->
  <div class="screen-action-bar no-print">
    <div style="display: flex; align-items: center; gap: 10px;">
      <img src="${VIDHILIKHIT_LOGO_BASE64}" style="width: 28px; height: 28px; border-radius: 4px; background: #FFF;" alt="Logo" />
      <div>
        <span style="font-weight: 800; font-size: 15px; letter-spacing: 1px;">${escapeHtml(t('common.appName').toUpperCase())}</span>
        <span style="margin: 0 8px; opacity: 0.7;">|</span>
        <span style="font-size: 12px; color: #E8D09E;">${escapeHtml(reportFileName)}.pdf</span>
      </div>
    </div>
    <button class="screen-action-btn" onclick="window.print()">
      ${escapeHtml(tv('downloadSavePdfBtn'))}
    </button>
  </div>

  <!-- ==================== PAGE 1: COVER PAGE ==================== -->
  <div class="report-page cover-page">
    <div style="margin: auto 0;">
      <div class="cover-logo-ring">
        <img src="${VIDHILIKHIT_LOGO_BASE64}" alt="Vidhilikhit Logo" />
      </div>
      <div class="cover-brand-top">${escapeHtml(tv('brandUpper'))}</div>
      <div class="cover-report-subtitle">${escapeHtml(tv('reportSubtitleSpaced'))}</div>
      <h1 class="cover-main-title">${escapeHtml(tv('kundliOfTitle', { name: fullName }))}</h1>
      <div class="cover-divider-dots"></div>
      <p class="cover-birth-meta">${escapeHtml(dob)} · ${escapeHtml(tob)} · ${escapeHtml(pob)}</p>
      <div class="cover-generated-pill">${escapeHtml(tv('generatedPill', { date: generatedDate }))}</div>
      <div class="cover-url-footer">${escapeHtml(tv('coverUrlFooter'))}</div>
    </div>
    ${renderFooter(1)}
  </div>

  <!-- ==================== PAGE 2: 01 BASIC DETAILS ==================== -->
  <div class="report-page">
    <div>
      ${renderHeader('01', tv('secBasic'))}

      <div class="sub-section-title">${escapeHtml(tv('birthDetails'))}</div>
      <table class="vedic-table">
        <tbody>
          <tr>
            <td class="cell-label" style="width: 20%;">${escapeHtml(tv('name'))}</td>
            <td class="cell-value" style="width: 30%;">${escapeHtml(fullName)}</td>
            <td class="cell-label" style="width: 20%;">${escapeHtml(tv('gender'))}</td>
            <td class="cell-value" style="width: 30%;">${escapeHtml(gender)}</td>
          </tr>
          <tr>
            <td class="cell-label">${escapeHtml(tv('dob'))}</td>
            <td class="cell-value">${escapeHtml(dob)}</td>
            <td class="cell-label">${escapeHtml(tv('tob'))}</td>
            <td class="cell-value">${escapeHtml(tob)}</td>
          </tr>
          <tr>
            <td class="cell-label">${escapeHtml(tv('pob'))}</td>
            <td class="cell-value">${escapeHtml(pob)}</td>
            <td class="cell-label">${escapeHtml(tv('latitude'))}</td>
            <td class="cell-value">${escapeHtml(lat)}</td>
          </tr>
          <tr>
            <td class="cell-label">${escapeHtml(tv('longitude'))}</td>
            <td class="cell-value">${escapeHtml(lon)}</td>
            <td class="cell-label">${escapeHtml(tv('timezone'))}</td>
            <td class="cell-value">${escapeHtml(tz)}</td>
          </tr>
        </tbody>
      </table>

      <div class="sub-section-title">${escapeHtml(tv('panchang'))}</div>
      <table class="vedic-table">
        <tbody>
          <tr>
            <td class="cell-label" style="width: 20%;">${escapeHtml(tv('tithi'))}</td>
            <td class="cell-value" style="width: 30%;">${escapeHtml(panchang.tithi)}</td>
            <td class="cell-label" style="width: 20%;">${escapeHtml(tv('karana'))}</td>
            <td class="cell-value" style="width: 30%;">${escapeHtml(panchang.karana)}</td>
          </tr>
          <tr>
            <td class="cell-label">${escapeHtml(tv('yoga'))}</td>
            <td class="cell-value">${escapeHtml(panchang.yoga)}</td>
            <td class="cell-label">${escapeHtml(tv('nakshatra'))}</td>
            <td class="cell-value">${escapeHtml(panchang.nakshatra)}</td>
          </tr>
          <tr>
            <td class="cell-label">${escapeHtml(tv('nakshatraLord'))}</td>
            <td class="cell-value">${escapeHtml(panchang.nakshatraLord)}</td>
            <td class="cell-label">${escapeHtml(tv('ascendant'))}</td>
            <td class="cell-value">${escapeHtml(panchang.ascendant)}</td>
          </tr>
          <tr>
            <td class="cell-label">${escapeHtml(tv('ascendantLord'))}</td>
            <td class="cell-value">${escapeHtml(panchang.ascendantLord)}</td>
            <td class="cell-label">${escapeHtml(tv('sunrise'))}</td>
            <td class="cell-value">${escapeHtml(panchang.sunrise)}</td>
          </tr>
          <tr>
            <td class="cell-label">${escapeHtml(tv('sunset'))}</td>
            <td class="cell-value" colspan="3">${escapeHtml(panchang.sunset)}</td>
          </tr>
        </tbody>
      </table>

      <div class="sub-section-title">${escapeHtml(tv('avakhadaDetails'))}</div>
      <table class="vedic-table">
        <tbody>
          <tr>
            <td class="cell-label" style="width: 16%;">${escapeHtml(tv('varna'))}</td>
            <td class="cell-value" style="width: 17%;">${escapeHtml(avakhada.varna)}</td>
            <td class="cell-label" style="width: 16%;">${escapeHtml(tv('vashya'))}</td>
            <td class="cell-value" style="width: 17%;">${escapeHtml(avakhada.vashya)}</td>
            <td class="cell-label" style="width: 16%;">${escapeHtml(tv('yoni'))}</td>
            <td class="cell-value" style="width: 18%;">${escapeHtml(avakhada.yoni)}</td>
          </tr>
          <tr>
            <td class="cell-label">${escapeHtml(tv('gan'))}</td>
            <td class="cell-value">${escapeHtml(avakhada.gan)}</td>
            <td class="cell-label">${escapeHtml(tv('nadi'))}</td>
            <td class="cell-value">${escapeHtml(avakhada.nadi)}</td>
            <td class="cell-label">${escapeHtml(tv('sign'))}</td>
            <td class="cell-value">${escapeHtml(avakhada.sign)}</td>
          </tr>
          <tr>
            <td class="cell-label">${escapeHtml(tv('signLord'))}</td>
            <td class="cell-value">${escapeHtml(avakhada.signLord)}</td>
            <td class="cell-label">${escapeHtml(tv('charan'))}</td>
            <td class="cell-value">${escapeHtml(avakhada.charan)}</td>
            <td class="cell-label">${escapeHtml(tv('tatva'))}</td>
            <td class="cell-value">${escapeHtml(avakhada.tatva)}</td>
          </tr>
          <tr>
            <td class="cell-label">${escapeHtml(tv('nameAlphabet'))}</td>
            <td class="cell-value">${escapeHtml(avakhada.nameAlphabet)}</td>
            <td class="cell-label">${escapeHtml(tv('paya'))}</td>
            <td class="cell-value">${escapeHtml(avakhada.paya)}</td>
            <td class="cell-label">${escapeHtml(tv('yunja'))}</td>
            <td class="cell-value">${escapeHtml(avakhada.yunja)}</td>
          </tr>
        </tbody>
      </table>
    </div>
    ${renderFooter(2)}
  </div>

  <!-- ==================== PAGE 3: 02 KUNDLI - LAGNA CHART ==================== -->
  <div class="report-page">
    <div>
      ${renderHeader('02', tv('secKundli'))}
      <div class="sub-section-title">${escapeHtml(tv('birthCharts'))}</div>
      <div class="chart-box-large">
        <div class="single-chart-page-title">${escapeHtml(tv('lagnaChart'))}</div>
        ${generateNorthIndianSvg(lagnaSignNum, planetsByHouse, '', lang)}
      </div>
    </div>
    ${renderFooter(3)}
  </div>

  <!-- ==================== PAGE 4: NAVAMSA CHART ==================== -->
  <div class="report-page">
    <div>
      ${renderHeader('02', tv('secKundli'))}
      <div class="chart-box-large" style="margin-top: 30px;">
        <div class="single-chart-page-title">${escapeHtml(tv('navamsaChart'))}</div>
        ${generateNorthIndianSvg(4, localizeStaticHouseMap({
          1: ['Ve', 'Ur®', 'Asc'],
          2: ['Mo', 'Ju', 'Ke®'],
          7: ['Me®', 'Sa'],
          10: ['Ra®'],
          11: ['Ma'],
          12: ['Pl®', 'Ne®'],
          6: ['Su'],
        }, lang), '', lang)}
      </div>
    </div>
    ${renderFooter(4)}
  </div>

  <!-- ==================== PAGE 5: PLANETARY POSITIONS ==================== -->
  <div class="report-page">
    <div>
      ${renderHeader('02', tv('secKundli'))}
      <div class="sub-section-title">${escapeHtml(tv('planetaryPositions'))}</div>
      <table class="vedic-table" style="margin-top: 10px;">
        <thead>
          <tr>
            <th>${escapeHtml(tv('planet'))}</th>
            <th>${escapeHtml(tv('sign'))}</th>
            <th>${escapeHtml(tv('signLord'))}</th>
            <th>${escapeHtml(tv('nakshatra'))}</th>
            <th>${escapeHtml(tv('nakshatraLord'))}</th>
            <th>${escapeHtml(tv('degree'))}</th>
            <th>${escapeHtml(tv('retro'))}</th>
          </tr>
        </thead>
        <tbody>
${renderPlanetaryPositionsRows()}
        </tbody>
      </table>
    </div>
    ${renderFooter(5)}
  </div>

  <!-- ==================== PAGE 6: VIMSHOTTARI DASHA ==================== -->
  <div class="report-page">
    <div>
      ${renderHeader('02', tv('secKundli'))}
      <div class="sub-section-title">${escapeHtml(tv('vimshottariDasha'))}</div>
      
      <div style="font-weight: 800; font-size: 11px; color: #B3821C; margin: 10px 0 6px 0; text-transform: uppercase;">${escapeHtml(tv('mahadasha'))}</div>
      <table class="vedic-table">
        <thead>
          <tr>
            <th>${escapeHtml(tv('planet'))}</th>
            <th>${escapeHtml(tv('startDate'))}</th>
            <th>${escapeHtml(tv('endDate'))}</th>
          </tr>
        </thead>
        <tbody>
${renderMahadashasRows()}
        </tbody>
      </table>

      <div style="font-weight: 800; font-size: 11px; color: #B3821C; margin: 14px 0 8px 0; text-transform: uppercase;">${escapeHtml(tv('antardasha'))}</div>
      <div class="grid-3col">
        <!-- Ketu -->
        <div class="card-bordered">
          <div style="text-align: center; font-weight: 800; color: #B3821C; margin-bottom: 2px;">${escapeHtml(locPlanet('Ketu'))}</div>
          <div style="text-align: center; font-size: 10px; color: #777; margin-bottom: 8px;">${escapeHtml(tv('birth'))} - Dec 05, 2002</div>
          <div style="font-size: 10px; line-height: 1.8;">
            ${formatDashaSubRow('Rahu', `${tv('birth')} ${tv('toWord')} Nov 23, 1999`)}
            ${formatDashaSubRow('Jupiter', `Nov 23, 1999 ${tv('toWord')} Oct 29, 2000`)}
            ${formatDashaSubRow('Saturn', `Oct 29, 2000 ${tv('toWord')} Dec 08, 2001`)}
            ${formatDashaSubRow('Mercury', `Dec 08, 2001 ${tv('toWord')} Dec 05, 2002`)}
          </div>
        </div>

        <!-- Venus -->
        <div class="card-bordered">
          <div style="text-align: center; font-weight: 800; color: #B3821C; margin-bottom: 2px;">${escapeHtml(locPlanet('Venus'))}</div>
          <div style="text-align: center; font-size: 10px; color: #777; margin-bottom: 8px;">Dec 05, 2002 - Dec 05, 2022</div>
          <div style="font-size: 10px; line-height: 1.8;">
            ${formatDashaSubRow('Venus', `Dec 05, 2002 ${tv('toWord')} Apr 06, 2006`)}
            ${formatDashaSubRow('Sun', `Apr 06, 2006 ${tv('toWord')} Apr 06, 2007`)}
            ${formatDashaSubRow('Moon', `Apr 06, 2007 ${tv('toWord')} Dec 05, 2008`)}
            ${formatDashaSubRow('Mars', `Dec 05, 2008 ${tv('toWord')} Feb 04, 2010`)}
            ${formatDashaSubRow('Rahu', `Feb 04, 2010 ${tv('toWord')} Feb 04, 2013`)}
            ${formatDashaSubRow('Jupiter', `Feb 04, 2013 ${tv('toWord')} Oct 06, 2015`)}
            ${formatDashaSubRow('Saturn', `Oct 06, 2015 ${tv('toWord')} Dec 05, 2018`)}
            ${formatDashaSubRow('Mercury', `Dec 05, 2018 ${tv('toWord')} Oct 05, 2021`)}
            ${formatDashaSubRow('Ketu', `Oct 05, 2021 ${tv('toWord')} Dec 05, 2022`)}
          </div>
        </div>

        <!-- Sun Active -->
        <div class="card-bordered" style="border: 1.5px solid #B3821C; background: #FFFDF8;">
          <div style="text-align: center; font-weight: 800; color: #B3821C; margin-bottom: 2px;">
            ${escapeHtml(locPlanet('Sun'))} <span class="badge-pill-active" style="margin-left: 4px;">${escapeHtml(tv('active'))}</span>
          </div>
          <div style="text-align: center; font-size: 10px; color: #777; margin-bottom: 8px;">Dec 05, 2022 - Dec 05, 2028</div>
          <div style="font-size: 10px; line-height: 1.8;">
            ${formatDashaSubRow('Sun', `Dec 05, 2022 ${tv('toWord')} Mar 25, 2023`)}
            ${formatDashaSubRow('Moon', `Mar 25, 2023 ${tv('toWord')} Sep 23, 2023`)}
            ${formatDashaSubRow('Mars', `Sep 23, 2023 ${tv('toWord')} Jan 29, 2024`)}
            ${formatDashaSubRow('Rahu', `Jan 29, 2024 ${tv('toWord')} Dec 23, 2024`)}
            ${formatDashaSubRow('Jupiter', `Dec 23, 2024 ${tv('toWord')} Oct 11, 2025`)}
            ${formatDashaSubRow('Saturn', `Oct 11, 2025 ${tv('toWord')} Sep 23, 2026`)}
            ${formatDashaSubRow('Mercury', `Sep 23, 2026 ${tv('toWord')} Jul 31, 2027`)}
            ${formatDashaSubRow('Ketu', `Jul 31, 2027 ${tv('toWord')} Dec 06, 2027`)}
            ${formatDashaSubRow('Venus', `Dec 06, 2027 ${tv('toWord')} Dec 05, 2028`)}
          </div>
        </div>
      </div>
    </div>
    ${renderFooter(6)}
  </div>

  <!-- ==================== PAGE 7: ANTARDASHA CONTINUED ==================== -->
  <div class="report-page">
    <div>
      ${renderHeader('02', tv('secKundli'))}
      <div class="sub-section-title">${escapeHtml(tv('antardashaCont'))}</div>
      <div class="grid-3col" style="margin-top: 10px;">
        <!-- Moon -->
        <div class="card-bordered">
          <div style="text-align: center; font-weight: 800; color: #B3821C; margin-bottom: 2px;">${escapeHtml(locPlanet('Moon'))}</div>
          <div style="text-align: center; font-size: 10px; color: #777; margin-bottom: 8px;">Dec 05, 2028 - Dec 05, 2038</div>
          <div style="font-size: 10px; line-height: 1.8;">
            ${formatDashaSubRow('Moon', `Dec 05, 2028 ${tv('toWord')} Oct 05, 2029`)}
            ${formatDashaSubRow('Mars', `Oct 05, 2029 ${tv('toWord')} May 06, 2030`)}
            ${formatDashaSubRow('Rahu', `May 06, 2030 ${tv('toWord')} Nov 05, 2031`)}
            ${formatDashaSubRow('Jupiter', `Nov 05, 2031 ${tv('toWord')} Mar 06, 2033`)}
            ${formatDashaSubRow('Saturn', `Mar 06, 2033 ${tv('toWord')} Oct 05, 2034`)}
            ${formatDashaSubRow('Mercury', `Oct 05, 2034 ${tv('toWord')} Mar 06, 2036`)}
            ${formatDashaSubRow('Ketu', `Mar 06, 2036 ${tv('toWord')} Oct 05, 2036`)}
            ${formatDashaSubRow('Venus', `Oct 05, 2036 ${tv('toWord')} Jun 06, 2038`)}
            ${formatDashaSubRow('Sun', `Jun 06, 2038 ${tv('toWord')} Dec 05, 2038`)}
          </div>
        </div>

        <!-- Mars -->
        <div class="card-bordered">
          <div style="text-align: center; font-weight: 800; color: #B3821C; margin-bottom: 2px;">${escapeHtml(locPlanet('Mars'))}</div>
          <div style="text-align: center; font-size: 10px; color: #777; margin-bottom: 8px;">Dec 05, 2038 - Dec 05, 2045</div>
          <div style="font-size: 10px; line-height: 1.8;">
            ${formatDashaSubRow('Mars', `Dec 05, 2038 ${tv('toWord')} May 03, 2039`)}
            ${formatDashaSubRow('Rahu', `May 03, 2039 ${tv('toWord')} May 21, 2040`)}
            ${formatDashaSubRow('Jupiter', `May 21, 2040 ${tv('toWord')} Apr 27, 2041`)}
            ${formatDashaSubRow('Saturn', `Apr 27, 2041 ${tv('toWord')} Jun 06, 2042`)}
            ${formatDashaSubRow('Mercury', `Jun 06, 2042 ${tv('toWord')} Jun 03, 2043`)}
            ${formatDashaSubRow('Ketu', `Jun 03, 2043 ${tv('toWord')} Oct 30, 2043`)}
            ${formatDashaSubRow('Venus', `Oct 30, 2043 ${tv('toWord')} Dec 29, 2044`)}
            ${formatDashaSubRow('Sun', `Dec 29, 2044 ${tv('toWord')} May 06, 2045`)}
            ${formatDashaSubRow('Moon', `May 06, 2045 ${tv('toWord')} Dec 05, 2045`)}
          </div>
        </div>

        <!-- Rahu -->
        <div class="card-bordered">
          <div style="text-align: center; font-weight: 800; color: #B3821C; margin-bottom: 2px;">${escapeHtml(locPlanet('Rahu'))}</div>
          <div style="text-align: center; font-size: 10px; color: #777; margin-bottom: 8px;">Dec 05, 2045 - Dec 06, 2063</div>
          <div style="font-size: 10px; line-height: 1.8;">
            ${formatDashaSubRow('Rahu', `Dec 05, 2045 ${tv('toWord')} Aug 17, 2048`)}
            ${formatDashaSubRow('Jupiter', `Aug 17, 2048 ${tv('toWord')} Jan 11, 2051`)}
            ${formatDashaSubRow('Saturn', `Jan 11, 2051 ${tv('toWord')} Nov 17, 2053`)}
            ${formatDashaSubRow('Mercury', `Nov 17, 2053 ${tv('toWord')} Jun 05, 2056`)}
            ${formatDashaSubRow('Ketu', `Jun 05, 2056 ${tv('toWord')} Jun 24, 2057`)}
            ${formatDashaSubRow('Venus', `Jun 24, 2057 ${tv('toWord')} Jun 23, 2060`)}
            ${formatDashaSubRow('Sun', `Jun 23, 2060 ${tv('toWord')} May 18, 2061`)}
            ${formatDashaSubRow('Moon', `May 18, 2061 ${tv('toWord')} Nov 17, 2062`)}
            ${formatDashaSubRow('Mars', `Nov 17, 2062 ${tv('toWord')} Dec 06, 2063`)}
          </div>
        </div>

        <!-- Jupiter -->
        <div class="card-bordered">
          <div style="text-align: center; font-weight: 800; color: #B3821C; margin-bottom: 2px;">${escapeHtml(locPlanet('Jupiter'))}</div>
          <div style="text-align: center; font-size: 10px; color: #777; margin-bottom: 8px;">Dec 06, 2063 - Dec 06, 2079</div>
          <div style="font-size: 10px; line-height: 1.8;">
            ${formatDashaSubRow('Jupiter', `Dec 06, 2063 ${tv('toWord')} Jan 23, 2066`)}
            ${formatDashaSubRow('Saturn', `Jan 23, 2066 ${tv('toWord')} Aug 05, 2068`)}
            ${formatDashaSubRow('Mercury', `Aug 05, 2068 ${tv('toWord')} Nov 11, 2070`)}
            ${formatDashaSubRow('Ketu', `Nov 11, 2070 ${tv('toWord')} Oct 18, 2071`)}
            ${formatDashaSubRow('Venus', `Oct 18, 2071 ${tv('toWord')} Jun 18, 2074`)}
            ${formatDashaSubRow('Sun', `Jun 18, 2074 ${tv('toWord')} Apr 06, 2075`)}
            ${formatDashaSubRow('Moon', `Apr 06, 2075 ${tv('toWord')} Aug 05, 2076`)}
            ${formatDashaSubRow('Mars', `Aug 05, 2076 ${tv('toWord')} Jul 12, 2077`)}
            ${formatDashaSubRow('Rahu', `Jul 12, 2077 ${tv('toWord')} Dec 06, 2079`)}
          </div>
        </div>

        <!-- Saturn -->
        <div class="card-bordered">
          <div style="text-align: center; font-weight: 800; color: #B3821C; margin-bottom: 2px;">${escapeHtml(locPlanet('Saturn'))}</div>
          <div style="text-align: center; font-size: 10px; color: #777; margin-bottom: 8px;">Dec 06, 2079 - Dec 05, 2098</div>
          <div style="font-size: 10px; line-height: 1.8;">
            ${formatDashaSubRow('Saturn', `Dec 06, 2079 ${tv('toWord')} Dec 08, 2082`)}
            ${formatDashaSubRow('Mercury', `Dec 08, 2082 ${tv('toWord')} Aug 17, 2085`)}
            ${formatDashaSubRow('Ketu', `Aug 17, 2085 ${tv('toWord')} Sep 26, 2086`)}
            ${formatDashaSubRow('Venus', `Sep 26, 2086 ${tv('toWord')} Nov 26, 2089`)}
            ${formatDashaSubRow('Sun', `Nov 26, 2089 ${tv('toWord')} Nov 08, 2090`)}
            ${formatDashaSubRow('Moon', `Nov 08, 2090 ${tv('toWord')} Jun 08, 2092`)}
            ${formatDashaSubRow('Mars', `Jun 08, 2092 ${tv('toWord')} Jul 18, 2093`)}
            ${formatDashaSubRow('Rahu', `Jul 18, 2093 ${tv('toWord')} May 24, 2096`)}
            ${formatDashaSubRow('Jupiter', `May 24, 2096 ${tv('toWord')} Dec 05, 2098`)}
          </div>
        </div>

        <!-- Mercury -->
        <div class="card-bordered">
          <div style="text-align: center; font-weight: 800; color: #B3821C; margin-bottom: 2px;">${escapeHtml(locPlanet('Mercury'))}</div>
          <div style="text-align: center; font-size: 10px; color: #777; margin-bottom: 8px;">Dec 05, 2098 - Dec 07, 2115</div>
          <div style="font-size: 10px; line-height: 1.8;">
            ${formatDashaSubRow('Mercury', `Dec 05, 2098 ${tv('toWord')} May 04, 2101`)}
            ${formatDashaSubRow('Ketu', `May 04, 2101 ${tv('toWord')} May 01, 2102`)}
            ${formatDashaSubRow('Venus', `May 01, 2102 ${tv('toWord')} Mar 01, 2105`)}
            ${formatDashaSubRow('Sun', `Mar 01, 2105 ${tv('toWord')} Jan 05, 2106`)}
            ${formatDashaSubRow('Moon', `Jan 05, 2106 ${tv('toWord')} Jun 07, 2107`)}
            ${formatDashaSubRow('Mars', `Jun 07, 2107 ${tv('toWord')} Jun 03, 2108`)}
            ${formatDashaSubRow('Rahu', `Jun 03, 2108 ${tv('toWord')} Dec 21, 2110`)}
            ${formatDashaSubRow('Jupiter', `Dec 21, 2110 ${tv('toWord')} Mar 28, 2113`)}
            ${formatDashaSubRow('Saturn', `Mar 28, 2113 ${tv('toWord')} Dec 07, 2115`)}
          </div>
        </div>
      </div>
    </div>
    ${renderFooter(7)}
  </div>

  <!-- ==================== PAGE 8: TRANSIT CHARTS - LAGNA ==================== -->
  <div class="report-page">
    <div>
      ${renderHeader('02', tv('secKundli'))}
      <div class="sub-section-title">${escapeHtml(tv('transitCharts'))}</div>
      <div class="chart-box-large">
        <div class="single-chart-page-title">${escapeHtml(tv('lagnaTransitTitle'))}</div>
        ${generateNorthIndianSvg(lagnaTransitAsc, lagnaTransitPlanets, tv('lagnaTransitShort'), lang)}
      </div>
    </div>
    ${renderFooter(8)}
  </div>

  <!-- ==================== PAGE 9: TRANSIT CHARTS - MOON & CONSULTATION ==================== -->
  <div class="report-page">
    <div>
      ${renderHeader('02', tv('secKundli'))}
      <div class="chart-box-large">
        <div class="single-chart-page-title">${escapeHtml(tv('moonTransitTitle'))}</div>
        ${generateNorthIndianSvg(moonTransitAsc, moonTransitPlanets, tv('moonTransitShort'), lang)}
      </div>
      ${renderConsultationCta(
        tv('ctaDashaTitle'),
        tv('ctaDashaDesc')
      )}
    </div>
    ${renderFooter(9)}
  </div>

  <!-- ==================== PAGE 10: SHADBALA & BHAVBALA ==================== -->
  <div class="report-page">
    <div>
      ${renderHeader('02', tv('secKundli'))}
      <div class="sub-section-title">${escapeHtml(tv('shadbala'))}</div>
      <p style="font-size: 11px; color: #666; margin-bottom: 8px;">${escapeHtml(tv('shadbalaDesc'))}</p>
      ${renderShadbalaTableHtml()}

      <div class="sub-section-title" style="margin-top: 18px;">${escapeHtml(tv('bhavbala'))}</div>
      <p style="font-size: 11px; color: #666; margin-bottom: 8px;">${escapeHtml(tv('bhavbalaDesc'))}</p>
      ${renderBhavbalaTableHtml()}
    </div>
    ${renderFooter(10)}
  </div>

  <!-- ==================== PAGE 11: 03 KP SYSTEM ==================== -->
  <div class="report-page">
    <div>
      ${renderHeader('03', tv('secKp'))}
      <div class="sub-section-title">${escapeHtml(tv('bhavChalitChart'))}</div>
      <div class="chart-box-large">
        ${generateNorthIndianSvg(lagnaSignNum, planetsByHouse, '', lang)}
      </div>

      <div class="sub-section-title" style="margin-top: 20px;">${escapeHtml(tv('rulingPlanets'))}</div>
      ${renderKpRulingPlanets()}
    </div>
    ${renderFooter(11)}
  </div>

  <!-- ==================== PAGE 12: KP PLANETS ==================== -->
  <div class="report-page">
    <div>
      ${renderHeader('03', tv('secKp'))}
      <div class="sub-section-title">${escapeHtml(tv('kpPlanets'))}</div>
      <table class="vedic-table" style="margin-top: 10px;">
        <thead>
          <tr>
            <th>${escapeHtml(tv('planet'))}</th>
            <th>${escapeHtml(tv('cusp'))}</th>
            <th>${escapeHtml(tv('sign'))}</th>
            <th>${escapeHtml(tv('signLord'))}</th>
            <th>${escapeHtml(tv('star'))}</th>
            <th>${escapeHtml(tv('starLord'))}</th>
            <th>${escapeHtml(tv('subLord'))}</th>
          </tr>
        </thead>
        <tbody>
${renderKpPlanetsRows()}
        </tbody>
      </table>
    </div>
    ${renderFooter(12)}
  </div>

  <!-- ==================== PAGE 13: KP CUSPS ==================== -->
  <div class="report-page">
    <div>
      ${renderHeader('03', tv('secKp'))}
      <div class="sub-section-title">${escapeHtml(tv('kpCusps'))}</div>
      <table class="vedic-table" style="margin-top: 10px;">
        <thead>
          <tr>
            <th>${escapeHtml(tv('cusp'))}</th>
            <th>${escapeHtml(tv('degree'))}</th>
            <th>${escapeHtml(tv('sign'))}</th>
            <th>${escapeHtml(tv('signLord'))}</th>
            <th>${escapeHtml(tv('star'))}</th>
            <th>${escapeHtml(tv('starLord'))}</th>
            <th>${escapeHtml(tv('subLord'))}</th>
          </tr>
        </thead>
        <tbody>
${renderKpCuspsRows()}
        </tbody>
      </table>
    </div>
    ${renderFooter(13)}
  </div>

  <!-- ==================== PAGE 14: 04 ASHTAKVARGA - SAV, ASC, SUN, MOON ==================== -->
  <div class="report-page">
    <div>
      ${renderHeader('04', tv('secAshtakvarga'))}
      <div class="sub-section-title">${escapeHtml(tv('ashtakvarga'))}</div>
      <p style="font-size: 11px; color: #666; margin-bottom: 12px;">${escapeHtml(tv('ashtakvargaDesc'))}</p>

      <div class="grid-2col">
        <div class="card-bordered" style="text-align: center;">
          <div style="font-weight: 800; font-size: 12px; margin-bottom: 8px;">${escapeHtml(tv('savLabel'))}</div>
          ${generateAshtakavargaSvg(lagnaSignNum, getSavBindus(), tv('savLabel'))}
        </div>
        <div class="card-bordered" style="text-align: center;">
          <div style="font-weight: 800; font-size: 12px; margin-bottom: 8px;">${escapeHtml(locPlanet('Ascendant'))}</div>
          ${generateAshtakavargaSvg(lagnaSignNum, getBavBindus('Ascendant'), locPlanet('Ascendant'))}
        </div>
        <div class="card-bordered" style="text-align: center;">
          <div style="font-weight: 800; font-size: 12px; margin-bottom: 8px;">${escapeHtml(locPlanet('Sun'))}</div>
          ${generateAshtakavargaSvg(lagnaSignNum, getBavBindus('Sun'), locPlanet('Sun'))}
        </div>
        <div class="card-bordered" style="text-align: center;">
          <div style="font-weight: 800; font-size: 12px; margin-bottom: 8px;">${escapeHtml(locPlanet('Moon'))}</div>
          ${generateAshtakavargaSvg(lagnaSignNum, getBavBindus('Moon'), locPlanet('Moon'))}
        </div>
      </div>
    </div>
    ${renderFooter(14)}
  </div>

  <!-- ==================== PAGE 15: ASHTAKVARGA - MARS, MERCURY, JUPITER, VENUS, SATURN ==================== -->
  <div class="report-page">
    <div>
      ${renderHeader('04', tv('secAshtakvarga'))}
      <div class="grid-2col" style="margin-top: 10px;">
        <div class="card-bordered" style="text-align: center;">
          <div style="font-weight: 800; font-size: 12px; margin-bottom: 8px;">${escapeHtml(locPlanet('Mars'))}</div>
          ${generateAshtakavargaSvg(lagnaSignNum, getBavBindus('Mars'), locPlanet('Mars'))}
        </div>
        <div class="card-bordered" style="text-align: center;">
          <div style="font-weight: 800; font-size: 12px; margin-bottom: 8px;">${escapeHtml(locPlanet('Mercury'))}</div>
          ${generateAshtakavargaSvg(lagnaSignNum, getBavBindus('Mercury'), locPlanet('Mercury'))}
        </div>
        <div class="card-bordered" style="text-align: center;">
          <div style="font-weight: 800; font-size: 12px; margin-bottom: 8px;">${escapeHtml(locPlanet('Jupiter'))}</div>
          ${generateAshtakavargaSvg(lagnaSignNum, getBavBindus('Jupiter'), locPlanet('Jupiter'))}
        </div>
        <div class="card-bordered" style="text-align: center;">
          <div style="font-weight: 800; font-size: 12px; margin-bottom: 8px;">${escapeHtml(locPlanet('Venus'))}</div>
          ${generateAshtakavargaSvg(lagnaSignNum, getBavBindus('Venus'), locPlanet('Venus'))}
        </div>
      </div>
    </div>
    ${renderFooter(15)}
  </div>

  <!-- ==================== PAGES 16 to 34: 05 CHARTS (18 DIVISIONAL CHARTS) ==================== -->
  <!-- Page 16: Bhav Chalit -->
  <div class="report-page">
    <div>
      ${renderHeader('05', tv('secCharts'))}
      <div class="sub-section-title">${escapeHtml(tv('divisionalCharts'))}</div>
      <p style="font-size: 11px; color: #666; margin-bottom: 12px;">${escapeHtml(tv('divisionalChartsDesc'))}</p>
      <div class="chart-box-large">
        <div class="single-chart-page-title">${escapeHtml(tv('chartBhavChalit'))}</div>
        ${generateNorthIndianSvg(lagnaSignNum, planetsByHouse, '', lang)}
      </div>
    </div>
    ${renderFooter(16)}
  </div>

  <!-- Page 17: Sun (Surya) -->
  <div class="report-page">
    <div>
      ${renderHeader('05', tv('secCharts'))}
      <div class="chart-box-large" style="margin-top: 30px;">
        <div class="single-chart-page-title">${escapeHtml(tv('chartSunSurya'))}</div>
        ${generateNorthIndianSvg(4, localizeStaticHouseMap({ 1: ['Su', 'Me', 'Ra'], 3: ['Ve'], 7: ['Ju', 'Sa'], 9: ['Mo'], 10: ['Ke', 'Ne', 'Ur'], 11: ['Asc'], 12: ['Pl'] }, lang), '', lang)}
      </div>
    </div>
    ${renderFooter(17)}
  </div>

  <!-- Page 18: Moon (Chandra) -->
  <div class="report-page">
    <div>
      ${renderHeader('05', tv('secCharts'))}
      <div class="chart-box-large" style="margin-top: 30px;">
        <div class="single-chart-page-title">${escapeHtml(tv('chartMoonChandra'))}</div>
        ${generateNorthIndianSvg(9, localizeStaticHouseMap({ 1: ['Mo'], 3: ['Ke', 'Ne', 'Ur'], 5: ['Ju', 'Sa'], 8: ['Su', 'Me', 'Ra'], 9: ['Ve'], 10: ['Ma'], 12: ['Asc'] }, lang), '', lang)}
      </div>
    </div>
    ${renderFooter(18)}
  </div>

  <!-- Page 19: Lagna — Birth Chart -->
  <div class="report-page">
    <div>
      ${renderHeader('05', tv('secCharts'))}
      <div class="chart-box-large" style="margin-top: 30px;">
        <div class="single-chart-page-title">${escapeHtml(tv('chartLagnaBirth'))}</div>
        ${generateNorthIndianSvg(lagnaSignNum, planetsByHouse, '', lang)}
      </div>
    </div>
    ${renderFooter(19)}
  </div>

  <!-- Page 20: Hora — Wealth & Income -->
  <div class="report-page">
    <div>
      ${renderHeader('05', tv('secCharts'))}
      <div class="chart-box-large" style="margin-top: 30px;">
        <div class="single-chart-page-title">${escapeHtml(tv('chartHoraWealth'))}</div>
        ${generateNorthIndianSvg(4, localizeStaticHouseMap({ 1: ['Su', 'Me®', 'Sa', 'Ne®', 'Pl®', 'Asc'], 2: ['Mo', 'Ve', 'Ma', 'Ju', 'Ra®', 'Ke®', 'Ur®'] }, lang), '', lang)}
      </div>
    </div>
    ${renderFooter(20)}
  </div>

  <!-- Page 21: Drekkana — Relationship with Siblings -->
  <div class="report-page">
    <div>
      ${renderHeader('05', tv('secCharts'))}
      <div class="chart-box-large" style="margin-top: 30px;">
        <div class="single-chart-page-title">${escapeHtml(tv('chartDrekkanaSiblings'))}</div>
        ${generateNorthIndianSvg(12, localizeStaticHouseMap({ 1: ['Pl®', 'Asc'], 2: ['Ju'], 3: ['Ke®'], 5: ['Su'], 7: ['Ur®'], 8: ['Me®', 'Ra®'], 10: ['Mo', 'Ve', 'Sa'], 12: ['Ma', 'Ne®'] }, lang), '', lang)}
      </div>
    </div>
    ${renderFooter(21)}
  </div>

  <!-- Page 22: Chaturthamsa — Assets & Property -->
  <div class="report-page">
    <div>
      ${renderHeader('05', tv('secCharts'))}
      <div class="chart-box-large" style="margin-top: 30px;">
        <div class="single-chart-page-title">${escapeHtml(tv('chartChaturthamsaAssets'))}</div>
        ${generateNorthIndianSvg(12, localizeStaticHouseMap({ 1: ['Asc'], 2: ['Ne®'], 5: ['Ju', 'Ke®', 'Ur®'], 8: ['Su', 'Me®', 'Sa'], 9: ['Ve'], 10: ['Mo'], 12: ['Pl®', 'Ma', 'Ra®'] }, lang), '', lang)}
      </div>
    </div>
    ${renderFooter(22)}
  </div>

  <!-- Page 23: Saptamsa — Children & Progeny -->
  <div class="report-page">
    <div>
      ${renderHeader('05', tv('secCharts'))}
      <div class="chart-box-large" style="margin-top: 30px;">
        <div class="single-chart-page-title">${escapeHtml(tv('chartSaptamsaChildren'))}</div>
        ${generateNorthIndianSvg(6, localizeStaticHouseMap({ 1: ['Sa', 'Ne®', 'Asc'], 2: ['Ve'], 3: ['Ke®'], 4: ['Ur®'], 7: ['Mo', 'Ma'], 8: ['Su'], 9: ['Me®'], 11: ['Ra®'], 12: ['Ju'], 10: ['Pl®'] }, lang), '', lang)}
      </div>
    </div>
    ${renderFooter(23)}
  </div>

  <!-- Page 24: Navamsa — Marriage Prospects -->
  <div class="report-page">
    <div>
      ${renderHeader('05', tv('secCharts'))}
      <div class="chart-box-large" style="margin-top: 30px;">
        <div class="single-chart-page-title">${escapeHtml(tv('chartNavamsaMarriage'))}</div>
        ${generateNorthIndianSvg(4, localizeStaticHouseMap({ 1: ['Ve', 'Ur®', 'Asc'], 2: ['Mo', 'Ju', 'Ke®'], 7: ['Me®', 'Sa'], 9: ['Pl®'], 10: ['Ra®'], 11: ['Ma'], 12: ['Ne®'], 3: ['Su'] }, lang), '', lang)}
      </div>
    </div>
    ${renderFooter(24)}
  </div>

  <!-- Page 25: Dasamsa — Career & Profession -->
  <div class="report-page">
    <div>
      ${renderHeader('05', tv('secCharts'))}
      <div class="chart-box-large" style="margin-top: 30px;">
        <div class="single-chart-page-title">${escapeHtml(tv('chartDasamsaCareer'))}</div>
        ${generateNorthIndianSvg(9, localizeStaticHouseMap({ 1: ['Ne®', 'Asc'], 2: ['Ve', 'Sa', 'Pl®'], 4: ['Ra®'], 6: ['Ju'], 7: ['Su'], 8: ['Ur®'], 9: ['Me®'], 10: ['Ke®'], 12: ['Mo', 'Ma'] }, lang), '', lang)}
      </div>
    </div>
    ${renderFooter(25)}
  </div>

  <!-- Page 26: Dwadasamsa — Parents & Ancestors -->
  <div class="report-page">
    <div>
      ${renderHeader('05', tv('secCharts'))}
      <div class="chart-box-large" style="margin-top: 30px;">
        <div class="single-chart-page-title">${escapeHtml(tv('chartDwadasamsaParents'))}</div>
        ${generateNorthIndianSvg(1, localizeStaticHouseMap({ 1: ['Ne®', 'Pl®', 'Asc'], 4: ['Ju'], 6: ['Ke®'], 7: ['Ur®'], 8: ['Su'], 9: ['Me®'], 10: ['Ve', 'Sa'], 11: ['Mo', 'Ra®'], 12: ['Ma'] }, lang), '', lang)}
      </div>
    </div>
    ${renderFooter(26)}
  </div>

  <!-- Page 27: Shodasamsa — Vehicles & Travel -->
  <div class="report-page">
    <div>
      ${renderHeader('05', tv('secCharts'))}
      <div class="chart-box-large" style="margin-top: 30px;">
        <div class="single-chart-page-title">${escapeHtml(tv('chartShodasamsaVehicles'))}</div>
        ${generateNorthIndianSvg(10, localizeStaticHouseMap({ 1: ['Ve', 'Asc'], 3: ['Ma'], 6: ['Me®', 'Ju'], 7: ['Su', 'Ne®'], 11: ['Mo', 'Sa', 'Ur®', 'Pl®'], 12: ['Ra®', 'Ke®'] }, lang), '', lang)}
      </div>
    </div>
    ${renderFooter(27)}
  </div>

  <!-- Page 28: Vimsamsa — Spiritual Progress -->
  <div class="report-page">
    <div>
      ${renderHeader('05', tv('secCharts'))}
      <div class="chart-box-large" style="margin-top: 30px;">
        <div class="single-chart-page-title">${escapeHtml(tv('chartVimsamsaSpiritual'))}</div>
        ${generateNorthIndianSvg(7, localizeStaticHouseMap({ 1: ['Me®', 'Ju', 'Ne®', 'Asc'], 2: ['Su', 'Pl®'], 4: ['Ve'], 5: ['Sa', 'Ur®'], 6: ['Ra®', 'Ke®'], 9: ['Ma'], 11: ['Mo'] }, lang), '', lang)}
      </div>
    </div>
    ${renderFooter(28)}
  </div>

  <!-- Page 29: Chaturvimsamsa — Education & Intellect -->
  <div class="report-page">
    <div>
      ${renderHeader('05', tv('secCharts'))}
      <div class="chart-box-large" style="margin-top: 30px;">
        <div class="single-chart-page-title">${escapeHtml(tv('chartChaturvimsamsaEdu'))}</div>
        ${generateNorthIndianSvg(6, localizeStaticHouseMap({ 1: ['Asc'], 3: ['Ma'], 5: ['Pl®'], 6: ['Ve'], 7: ['Me®', 'Ju'], 8: ['Ne®'], 9: ['Su', 'Mo', 'Sa'], 10: ['Ur®'], 12: ['Ra®', 'Ke®'] }, lang), '', lang)}
      </div>
    </div>
    ${renderFooter(29)}
  </div>

  <!-- Page 30: Saptavimsamsa — Strength & Weakness -->
  <div class="report-page">
    <div>
      ${renderHeader('05', tv('secCharts'))}
      <div class="chart-box-large" style="margin-top: 30px;">
        <div class="single-chart-page-title">${escapeHtml(tv('chartSaptavimsamsaStrength'))}</div>
        ${generateNorthIndianSvg(12, localizeStaticHouseMap({ 1: ['Ne®', 'Asc'], 2: ['Ur®'], 3: ['Ve', 'Pl®'], 4: ['Ju', 'Sa', 'Ke®'], 6: ['Ma'], 7: ['Mo', 'Me®'], 9: ['Su'], 11: ['Ra®'] }, lang), '', lang)}
      </div>
    </div>
    ${renderFooter(30)}
  </div>

  <!-- Page 31: Trimsamsa — Misfortunes & Challenges -->
  <div class="report-page">
    <div>
      ${renderHeader('05', tv('secCharts'))}
      <div class="chart-box-large" style="margin-top: 30px;">
        <div class="single-chart-page-title">${escapeHtml(tv('chartTrimsamsaChallenges'))}</div>
        ${generateNorthIndianSvg(2, localizeStaticHouseMap({ 1: ['Asc'], 3: ['Me®', 'Pl®'], 4: ['Mo', 'Ju'], 6: ['Ra®', 'Ke®', 'Ur®'], 7: ['Ve', 'Ma'], 10: ['Su', 'Ne®'], 12: ['Sa'] }, lang), '', lang)}
      </div>
    </div>
    ${renderFooter(31)}
  </div>

  <!-- Page 32: Khavedamsa — Auspicious Effects -->
  <div class="report-page">
    <div>
      ${renderHeader('05', tv('secCharts'))}
      <div class="chart-box-large" style="margin-top: 30px;">
        <div class="single-chart-page-title">${escapeHtml(tv('chartKhavedamsaEffects'))}</div>
        ${generateNorthIndianSvg(11, localizeStaticHouseMap({ 1: ['Ur®', 'Asc'], 2: ['Mo'], 3: ['Ra®', 'Ke®'], 4: ['Me®', 'Ma'], 6: ['Ne®'], 7: ['Su', 'Sa'], 9: ['Ve'], 11: ['Ju', 'Pl®'] }, lang), '', lang)}
      </div>
    </div>
    ${renderFooter(32)}
  </div>

  <!-- Page 33: Akshavedamsa — General Well-being -->
  <div class="report-page">
    <div>
      ${renderHeader('05', tv('secCharts'))}
      <div class="chart-box-large" style="margin-top: 30px;">
        <div class="single-chart-page-title">${escapeHtml(tv('chartAkshavedamsaWellbeing'))}</div>
        ${generateNorthIndianSvg(8, localizeStaticHouseMap({ 1: ['Asc'], 2: ['Me®'], 3: ['Ur®'], 4: ['Ve'], 6: ['Su', 'Ma'], 7: ['Ju', 'Ke®'], 9: ['Pl®'], 10: ['Mo', 'Ne®'], 11: ['Sa'], 12: ['Ra®'] }, lang), '', lang)}
      </div>
    </div>
    ${renderFooter(33)}
  </div>

  <!-- Page 34: Shastiamsa — Summary of All Charts & Consultation CTA -->
  <div class="report-page">
    <div>
      ${renderHeader('05', tv('secCharts'))}
      <div class="chart-box-large">
        <div class="single-chart-page-title">${escapeHtml(tv('chartShastiamsaSummary'))}</div>
        ${generateNorthIndianSvg(6, localizeStaticHouseMap({ 1: ['Asc'], 2: ['Ne®', 'Ur®'], 5: ['Ve'], 6: ['Ke®'], 7: ['Me®', 'Pl®'], 8: ['Ma'], 9: ['Mo'], 10: ['Sa'], 12: ['Su', 'Ju', 'Ra®'] }, lang), '', lang)}
      </div>
      ${renderConsultationCta(
        tv('ctaChartsTitle'),
        tv('ctaChartsDesc')
      )}
    </div>
    ${renderFooter(34)}
  </div>

  <!-- ==================== PAGES 35 to 39: 06 DASHA - VIMSHOTTARI MAHADASHA PERIODS ==================== -->
  <!-- Page 35: Ketu & Venus -->
  <div class="report-page">
    <div>
      ${renderHeader('06', tv('secDasha'))}
      <div class="sub-section-title">${escapeHtml(tv('mahadashaPeriodsTitle'))}</div>
      <p style="font-size: 11px; color: #666; margin-bottom: 12px;">${escapeHtml(tv('mahadashaPeriodsSub'))}</p>
      <div class="grid-2col">
        ${renderMahadashaCard('Ketu', `${tv('birth')} - 06-12-2002`)}
        ${renderMahadashaCard('Venus', '06-12-2002 - 06-12-2022')}
      </div>
    </div>
    ${renderFooter(35)}
  </div>

  <!-- Page 36: Sun & Moon -->
  <div class="report-page">
    <div>
      ${renderHeader('06', tv('secDasha'))}
      <div class="grid-2col" style="margin-top: 10px;">
        ${renderMahadashaCard('Sun', '06-12-2022 - 06-12-2028', true)}
        ${renderMahadashaCard('Moon', '06-12-2028 - 06-12-2038')}
      </div>
    </div>
    ${renderFooter(36)}
  </div>

  <!-- Page 37: Mars & Rahu -->
  <div class="report-page">
    <div>
      ${renderHeader('06', tv('secDasha'))}
      <div class="grid-2col" style="margin-top: 10px;">
        ${renderMahadashaCard('Mars', '06-12-2038 - 06-12-2045')}
        ${renderMahadashaCard('Rahu', '06-12-2045 - 06-12-2063')}
      </div>
    </div>
    ${renderFooter(37)}
  </div>

  <!-- Page 38: Jupiter & Saturn -->
  <div class="report-page">
    <div>
      ${renderHeader('06', tv('secDasha'))}
      <div class="grid-2col" style="margin-top: 10px;">
        ${renderMahadashaCard('Jupiter', '06-12-2063 - 06-12-2079')}
        ${renderMahadashaCard('Saturn', '06-12-2079 - 06-12-2098')}
      </div>
    </div>
    ${renderFooter(38)}
  </div>

  <!-- Page 39: Mercury -->
  <div class="report-page">
    <div>
      ${renderHeader('06', tv('secDasha'))}
      <div style="max-width: 500px; margin: 10px 0;">
        ${renderMahadashaCard('Mercury', '06-12-2098 - 07-12-2115')}
      </div>
    </div>
    ${renderFooter(39)}
  </div>

  <!-- ==================== PAGE 40: YOGINI DASHA ==================== -->
  <div class="report-page">
    <div>
      ${renderHeader('06', tv('secDasha'))}
      <div class="sub-section-title">${escapeHtml(tv('yoginiDasha'))}</div>
      <table class="vedic-table" style="margin-top: 10px;">
        <thead>
          <tr>
            <th>${escapeHtml(tv('yogini'))}</th>
            <th>${escapeHtml(tv('start'))}</th>
            <th>${escapeHtml(tv('end'))}</th>
          </tr>
        </thead>
        <tbody>
          <tr><td>${escapeHtml(td('Ulka'))}</td><td>${escapeHtml(tv('birth'))}</td><td>Jun 13, 2002</td></tr>
          <tr><td>${escapeHtml(td('Siddha'))}</td><td>Jun 13, 2002</td><td>Jun 12, 2009</td></tr>
          <tr><td>${escapeHtml(td('Sankata'))}</td><td>Jun 12, 2009</td><td>Jun 12, 2017</td></tr>
          <tr><td>${escapeHtml(td('Mangala'))}</td><td>Jun 12, 2017</td><td>Jun 13, 2018</td></tr>
          <tr><td>${escapeHtml(td('Pingala'))}</td><td>Jun 13, 2018</td><td>Jun 12, 2020</td></tr>
          <tr><td>${escapeHtml(td('Dhanya'))}</td><td>Jun 12, 2020</td><td>Jun 13, 2023</td></tr>
          <tr style="background: #FFFDF0;"><td><strong>${escapeHtml(td('Bhramari'))}</strong> <span class="badge-pill-active" style="margin-left: 6px;">${escapeHtml(tv('active'))}</span></td><td><strong>Jun 13, 2023</strong></td><td><strong>Jun 13, 2027</strong></td></tr>
          <tr><td>${escapeHtml(td('Bhadrika'))}</td><td>Jun 13, 2027</td><td>Jun 12, 2032</td></tr>
          <tr><td>${escapeHtml(td('Ulka'))}</td><td>Jun 12, 2032</td><td>Jun 13, 2038</td></tr>
          <tr><td>${escapeHtml(td('Siddha'))}</td><td>Jun 13, 2038</td><td>Jun 12, 2045</td></tr>
          <tr><td>${escapeHtml(td('Sankata'))}</td><td>Jun 12, 2045</td><td>Jun 12, 2053</td></tr>
          <tr><td>${escapeHtml(td('Mangala'))}</td><td>Jun 12, 2053</td><td>Jun 13, 2054</td></tr>
          <tr><td>${escapeHtml(td('Pingala'))}</td><td>Jun 13, 2054</td><td>Jun 12, 2056</td></tr>
          <tr><td>${escapeHtml(td('Dhanya'))}</td><td>Jun 12, 2056</td><td>Jun 13, 2059</td></tr>
          <tr><td>${escapeHtml(td('Bhramari'))}</td><td>Jun 13, 2059</td><td>Jun 13, 2063</td></tr>
          <tr><td>${escapeHtml(td('Bhadrika'))}</td><td>Jun 13, 2063</td><td>Jun 12, 2068</td></tr>
          <tr><td>${escapeHtml(td('Ulka'))}</td><td>Jun 12, 2068</td><td>Jun 13, 2074</td></tr>
          <tr><td>${escapeHtml(td('Siddha'))}</td><td>Jun 13, 2074</td><td>Jun 12, 2081</td></tr>
          <tr><td>${escapeHtml(td('Sankata'))}</td><td>Jun 12, 2081</td><td>Jun 12, 2089</td></tr>
          <tr><td>${escapeHtml(td('Mangala'))}</td><td>Jun 12, 2089</td><td>Jun 13, 2090</td></tr>
          <tr><td>${escapeHtml(td('Pingala'))}</td><td>Jun 13, 2090</td><td>Jun 12, 2092</td></tr>
          <tr><td>${escapeHtml(td('Dhanya'))}</td><td>Jun 12, 2092</td><td>Jun 13, 2095</td></tr>
          <tr><td>${escapeHtml(td('Bhramari'))}</td><td>Jun 13, 2095</td><td>Jun 13, 2099</td></tr>
        </tbody>
      </table>
    </div>
    ${renderFooter(40)}
  </div>

  <!-- ==================== PAGE 41: YOGINI CONTINUED & RASHI CHART ==================== -->
  <div class="report-page">
    <div>
      ${renderHeader('06', tv('secDasha'))}
      <table class="vedic-table">
        <tbody>
          <tr><td style="width: 30%;"><strong>${escapeHtml(td('Bhadrika'))}</strong></td><td style="width: 35%;">Jun 13, 2099</td><td style="width: 35%;">Jun 13, 2104</td></tr>
        </tbody>
      </table>

      <div class="sub-section-title">${escapeHtml(tv('rashiChart'))}</div>
      <div class="chart-box-large">
        ${generateNorthIndianSvg(lagnaSignNum, planetsByHouse, '', lang)}
      </div>

      ${renderConsultationCta(
        tv('ctaRemediesTitle'),
        tv('ctaRemediesDesc')
      )}
    </div>
    ${renderFooter(41)}
  </div>

  <!-- ==================== PAGES 42 to 49: 07 PREDICTIONS (FREE REPORT) ==================== -->
  <!-- Page 42: Ascendant Predictions (Description, Personality, Physical, Health) -->
  <div class="report-page">
    <div>
      ${renderHeader('07', tv('secFreeReport'))}
      <div class="sub-section-title">${escapeHtml(tv('ascendantPredictions'))}</div>
      <div class="grid-2col" style="margin-top: 10px;">
        <div class="card-bordered">
          <div class="card-bordered-title">${escapeHtml(tv('description'))}</div>
          <p style="font-size: 11px; color: #333; line-height: 1.5; margin-bottom: 8px;">
            ${escapeHtml(tv('ascDescriptionBody'))}
          </p>
          <div style="font-weight: 700; color: #111;">${escapeHtml(tv('yourAscendantIs', { sign: panchang.ascendant || locSign(s.lagna?.english || 'Cancer') }))}</div>
        </div>
        <div class="card-bordered">
          <div class="card-bordered-title">${escapeHtml(tv('personality'))}</div>
          <p style="font-size: 11px; color: #333; line-height: 1.5;">
            ${escapeHtml(tv('personalityBody'))}
          </p>
        </div>
        <div class="card-bordered">
          <div class="card-bordered-title">${escapeHtml(tv('physical'))}</div>
          <p style="font-size: 11px; color: #333; line-height: 1.5;">
            ${escapeHtml(tv('physicalBody'))}
          </p>
        </div>
        <div class="card-bordered">
          <div class="card-bordered-title">${escapeHtml(tv('health'))}</div>
          <p style="font-size: 11px; color: #333; line-height: 1.5;">
            ${escapeHtml(tv('healthBody'))}
          </p>
        </div>
      </div>
    </div>
    ${renderFooter(42)}
  </div>

  <!-- Page 43: Ascendant Career/Relationship & Sun/Moon Predictions -->
  <div class="report-page">
    <div>
      ${renderHeader('07', tv('secFreeReport'))}
      <div class="grid-2col">
        <div class="card-bordered">
          <div class="card-bordered-title">${escapeHtml(tv('career'))}</div>
          <p style="font-size: 11px; color: #333; line-height: 1.5;">
            ${escapeHtml(tv('careerBody'))}
          </p>
        </div>
        <div class="card-bordered">
          <div class="card-bordered-title">${escapeHtml(tv('relationship'))}</div>
          <p style="font-size: 11px; color: #333; line-height: 1.5;">
            ${escapeHtml(tv('relationshipBody'))}
          </p>
        </div>
      </div>

      <div class="sub-section-title" style="margin-top: 14px;">${escapeHtml(tv('planetaryPredictions'))}</div>
      <p style="font-size: 11px; color: #666; margin-bottom: 8px;">${escapeHtml(tv('planetaryPredictionsSub'))}</p>
      <div class="grid-2col">
        ${renderPlanetPredictionCard('Sun', 'Cancer', 5)}
        ${renderPlanetPredictionCard('Moon', 'Sagittarius', 10)}
      </div>
    </div>
    ${renderFooter(43)}
  </div>

  <!-- Page 44: Mercury, Venus, Mars, Jupiter Predictions -->
  <div class="report-page">
    <div>
      ${renderHeader('07', tv('secFreeReport'))}
      <div class="grid-2col" style="margin-top: 10px;">
        ${renderPlanetPredictionCard('Mercury', 'Cancer', 5)}
        ${renderPlanetPredictionCard('Venus', 'Leo', 6)}
        ${renderPlanetPredictionCard('Mars', 'Libra', 8)}
        ${renderPlanetPredictionCard('Jupiter', 'Aries', 2)}
      </div>
    </div>
    ${renderFooter(44)}
  </div>

  <!-- Page 45: Saturn, Rahu, Ketu Predictions -->
  <div class="report-page">
    <div>
      ${renderHeader('07', tv('secFreeReport'))}
      <div class="grid-2col" style="margin-top: 10px;">
        ${renderPlanetPredictionCard('Saturn', 'Aries', 2)}
        ${renderPlanetPredictionCard('Rahu', 'Cancer', 5)}
      </div>
      <div style="max-width: 500px; margin-top: 12px;">
        ${renderPlanetPredictionCard('Ketu', 'Capricorn', 11)}
      </div>
    </div>
    ${renderFooter(45)}
  </div>

  <!-- Page 46: Vimshottari Dasha Predictions (Ketu & Venus) -->
  <div class="report-page">
    <div>
      ${renderHeader('07', tv('secFreeReport'))}
      <div class="sub-section-title">${escapeHtml(tv('vimshottariDashaPredictions'))}</div>
      <div class="grid-2col" style="margin-top: 10px;">
        ${renderMahadashaCard('Ketu', `${tv('birth')} - 06-12-2002`)}
        ${renderMahadashaCard('Venus', '06-12-2002 - 06-12-2022')}
      </div>
    </div>
    ${renderFooter(46)}
  </div>

  <!-- Page 47: Vimshottari Dasha Predictions (Sun & Moon) -->
  <div class="report-page">
    <div>
      ${renderHeader('07', tv('secFreeReport'))}
      <div class="sub-section-title">${escapeHtml(tv('vimshottariDashaPredictions'))}</div>
      <div class="grid-2col" style="margin-top: 10px;">
        ${renderMahadashaCard('Sun', '06-12-2022 - 06-12-2028')}
        ${renderMahadashaCard('Moon', '06-12-2028 - 06-12-2038')}
      </div>
    </div>
    ${renderFooter(47)}
  </div>

  <!-- Page 48: Vimshottari Dasha Predictions (Mars & Rahu) -->
  <div class="report-page">
    <div>
      ${renderHeader('07', tv('secFreeReport'))}
      <div class="sub-section-title">${escapeHtml(tv('vimshottariDashaPredictions'))}</div>
      <div class="grid-2col" style="margin-top: 10px;">
        ${renderMahadashaCard('Mars', '06-12-2038 - 06-12-2045')}
        ${renderMahadashaCard('Rahu', '06-12-2045 - 06-12-2063')}
      </div>
    </div>
    ${renderFooter(48)}
  </div>

  <!-- Page 49: Vimshottari Dasha Predictions (Jupiter & Saturn) -->
  <div class="report-page">
    <div>
      ${renderHeader('07', tv('secFreeReport'))}
      <div class="sub-section-title">${escapeHtml(tv('vimshottariDashaPredictions'))}</div>
      <div class="grid-2col" style="margin-top: 10px;">
        ${renderMahadashaCard('Jupiter', '06-12-2063 - 06-12-2079')}
        ${renderMahadashaCard('Saturn', '06-12-2079 - 06-12-2098')}
      </div>
    </div>
    ${renderFooter(49)}
  </div>

  <!-- ==================== PAGE 50: MERCURY DASHA PREDICTION & YOGAS ==================== -->
  <div class="report-page">
    <div>
      ${renderHeader('07', tv('secFreeReport'))}
      <div style="max-width: 500px; margin-bottom: 20px;">
        ${renderMahadashaCard('Mercury', '06-12-2098 - 07-12-2115')}
      </div>

      <div class="sub-section-title">${escapeHtml(tv('yogaCombinations'))}</div>
      <p style="font-size: 11px; color: #666; margin-bottom: 12px;">${escapeHtml(tv('yogaCombinationsSub'))}</p>
      ${renderYogasCards()}
    </div>
    ${renderFooter(50)}
  </div>

  <!-- ==================== PAGE 51: YOGAS CONTINUED & RUDRAKSHA RECOMMENDATION ==================== -->
  <div class="report-page">
    <div>
      ${renderHeader('07', tv('secFreeReport'))}
      <div class="grid-2col" style="margin-bottom: 16px;">
        ${renderYogasCards()}
      </div>

      <div class="sub-section-title">${escapeHtml(tv('rudrakshaRec'))}</div>
      <div style="font-size: 11px; color: #444; line-height: 1.5; margin-bottom: 10px;">
        ${escapeHtml(recommendations?.rudraksha?.summary ? td(recommendations.rudraksha.summary) : tv('rudrakshaSummary'))}
      </div>
      <div class="card-bordered">
        <div class="card-bordered-title">${escapeHtml(recommendations?.rudraksha?.title ? td(recommendations.rudraksha.title) : tv('rudrakshaTitle'))}</div>
        <p style="font-size: 11px; color: #333; line-height: 1.5;">
          ${escapeHtml(recommendations?.rudraksha?.description ? td(recommendations.rudraksha.description) : tv('rudrakshaSummary'))}
        </p>
      </div>
    </div>
    ${renderFooter(51)}
  </div>

  <!-- ==================== PAGE 52: RUDRAKSHA HOW TO WEAR & LIFE STONE ==================== -->
  <div class="report-page">
    <div>
      ${renderHeader('07', tv('secFreeReport'))}
      <div class="card-bordered" style="margin-bottom: 14px;">
        <div class="card-bordered-title">${escapeHtml(tv('rudrakshaBenefitsTitle'))}</div>
        <p style="font-size: 11px; color: #333; line-height: 1.5; margin-bottom: 6px; white-space: pre-line;">
          ${escapeHtml(recommendations?.rudraksha?.howToWear ? td(recommendations.rudraksha.howToWear) : tv('rudrakshaBenefitsBody'))}
        </p>
      </div>

      <div class="sub-section-title">${escapeHtml(tv('gemstoneRec'))}</div>
      <p style="font-size: 11px; color: #666; margin-bottom: 10px;">${escapeHtml(tv('gemstoneRecSub'))}</p>

      <div class="card-bordered">
        <div class="card-bordered-title">${escapeHtml(tv('lifeStoneTitle'))}</div>
        <p style="font-size: 11px; color: #333; line-height: 1.5; margin-bottom: 8px;">
          ${escapeHtml(recommendations?.gemstones?.lifeStone?.description ? td(recommendations.gemstones.lifeStone.description) : tv('lifeStoneDesc'))}
        </p>
        <table class="vedic-table" style="margin-bottom: 0;">
          <tbody>
            <tr><td class="cell-label" style="width: 30%;">${escapeHtml(tv('gemstone'))}</td><td class="cell-value">${escapeHtml(recommendations?.gemstones?.lifeStone?.name ? td(recommendations.gemstones.lifeStone.name) : tv('lifeStoneVal'))}</td></tr>
            <tr><td class="cell-label">${escapeHtml(tv('howToWear'))}</td><td class="cell-value">${escapeHtml(recommendations?.gemstones?.lifeStone?.howToWear ? td(recommendations.gemstones.lifeStone.howToWear) : tv('howToWearGoldIndex'))}</td></tr>
            <tr><td class="cell-label">${escapeHtml(tv('mantra'))}</td><td class="cell-value">${escapeHtml(recommendations?.gemstones?.lifeStone?.mantra || 'Om gram grim graum sah gurave namah')}</td></tr>
          </tbody>
        </table>
      </div>
    </div>
    ${renderFooter(52)}
  </div>

  <!-- ==================== PAGE 53: LUCKY & FORTUNE GEMSTONES ==================== -->
  <div class="report-page">
    <div>
      ${renderHeader('07', tv('secFreeReport'))}
      <div class="sub-section-title">${escapeHtml(tv('gemstoneRecCont'))}</div>
      
      <div class="card-bordered" style="margin-top: 10px;">
        <div class="card-bordered-title">${escapeHtml(tv('luckyStoneTitle'))}</div>
        <p style="font-size: 11px; color: #333; line-height: 1.5; margin-bottom: 8px;">
          ${escapeHtml(recommendations?.gemstones?.luckyStone?.description ? td(recommendations.gemstones.luckyStone.description) : tv('luckyStoneDesc'))}
        </p>
        <table class="vedic-table" style="margin-bottom: 0;">
          <tbody>
            <tr><td class="cell-label" style="width: 30%;">${escapeHtml(tv('gemstone'))}</td><td class="cell-value">${escapeHtml(recommendations?.gemstones?.luckyStone?.name ? td(recommendations.gemstones.luckyStone.name) : tv('luckyStoneVal'))}</td></tr>
            <tr><td class="cell-label">${escapeHtml(tv('howToWear'))}</td><td class="cell-value">${escapeHtml(recommendations?.gemstones?.luckyStone?.howToWear ? td(recommendations.gemstones.luckyStone.howToWear) : tv('howToWearSilverRing'))}</td></tr>
            <tr><td class="cell-label">${escapeHtml(tv('mantra'))}</td><td class="cell-value">${escapeHtml(recommendations?.gemstones?.luckyStone?.mantra || 'Om shram shrim shraum sah chandraya namah')}</td></tr>
          </tbody>
        </table>
      </div>

      <div class="card-bordered" style="margin-top: 16px;">
        <div class="card-bordered-title">${escapeHtml(tv('destinyStoneTitle'))}</div>
        <p style="font-size: 11px; color: #333; line-height: 1.5; margin-bottom: 8px;">
          ${escapeHtml(recommendations?.gemstones?.destinyStone?.description ? td(recommendations.gemstones.destinyStone.description) : tv('destinyStoneDesc'))}
        </p>
        <table class="vedic-table" style="margin-bottom: 0;">
          <tbody>
            <tr><td class="cell-label" style="width: 30%;">${escapeHtml(tv('gemstone'))}</td><td class="cell-value">${escapeHtml(recommendations?.gemstones?.destinyStone?.name ? td(recommendations.gemstones.destinyStone.name) : tv('destinyStoneVal'))}</td></tr>
            <tr><td class="cell-label">${escapeHtml(tv('howToWear'))}</td><td class="cell-value">${escapeHtml(recommendations?.gemstones?.destinyStone?.howToWear ? td(recommendations.gemstones.destinyStone.howToWear) : tv('howToWearGoldSilverRing'))}</td></tr>
            <tr><td class="cell-label">${escapeHtml(tv('mantra'))}</td><td class="cell-value">${escapeHtml(recommendations?.gemstones?.destinyStone?.mantra || 'Om kram krim kraum sah bhaumaya namah')}</td></tr>
          </tbody>
        </table>
      </div>
    </div>
    ${renderFooter(53)}
  </div>

  <!-- ==================== PAGE 54: DOSHA ANALYSIS ==================== -->
  <div class="report-page">
    <div>
      ${renderHeader('07', tv('secFreeReport'))}
      <div class="sub-section-title">${escapeHtml(tv('doshaAnalysis'))}</div>
      ${renderDoshaAnalysisCards()}
    </div>
    ${renderFooter(54)}
  </div>

  <!-- ==================== PAGE 55: CLOSING PAGE ==================== -->
  <div class="report-page cover-page">
    <div style="margin: auto 0;">
      <div class="cover-logo-ring" style="width: 90px; height: 90px;">
        <img src="${VIDHILIKHIT_LOGO_BASE64}" alt="Vidhilikhit Logo" style="width: 72px; height: 72px;" />
      </div>
      <div class="cover-report-subtitle" style="margin-bottom: 8px;">${escapeHtml(tv('thankYouReading'))}</div>
      <h1 class="cover-main-title" style="font-size: 28px; margin-bottom: 12px;">${escapeHtml(tv('journeyContinues'))}</h1>
      <p style="font-size: 13px; color: #555; max-width: 440px; margin: 0 auto 20px auto; line-height: 1.5;">
        ${escapeHtml(tv('closingDesc'))}
      </p>
      <div class="cover-divider-dots"></div>

      <div style="display: flex; gap: 14px; justify-content: center; margin: 24px 0 30px 0;">
        <div style="border: 1.5px solid #111; padding: 10px 22px; border-radius: 24px; font-weight: 700; font-size: 13px;">${escapeHtml(tv('generateNewKundli'))}</div>
        <div style="background: #B3821C; color: #FFF; padding: 10px 22px; border-radius: 24px; font-weight: 700; font-size: 13px;">${escapeHtml(tv('consultAstrologer'))}</div>
      </div>

      <div class="cover-url-footer" style="margin-bottom: 8px;">WWW.VIDHILIKHIT.NET · OFFICIAL@VIDHILIKHIT.NET</div>
      <div style="font-size: 10px; color: #999; letter-spacing: 2px;">${escapeHtml(tv('endOfReport'))}</div>
    </div>
    ${renderFooter(55)}
  </div>

</body>
</html>
`;
}

export function compactKundaliReportHtmlForWebView(html) {
  if (!html || !html.includes(VIDHILIKHIT_LOGO_BASE64)) {
    return html || '';
  }

  const logoPlaceholder = 'vidhilikhit-inline-logo';
  const compactHtml = html.split(VIDHILIKHIT_LOGO_BASE64).join(logoPlaceholder);
  const logoRestoreScript = `<script>(function(){var logo=${JSON.stringify(VIDHILIKHIT_LOGO_BASE64)};document.querySelectorAll('img[src="${logoPlaceholder}"]').forEach(function(image){image.src=logo;});})();</script>`;

  return compactHtml.replace('</body>', `${logoRestoreScript}</body>`);
}

export function compactKundaliReportHtmlForPdf(html) {
  if (!html) return '';
  // Strip remote font @import so offline/headless Android WebView renders immediately without waiting on CDN
  const localOnlyHtml = html.replace(
    /@import\s+url\(['"]https?:\/\/fonts\.googleapis\.com[^)]*\)\s*;?/gi,
    ''
  );
  return compactKundaliReportHtmlForWebView(localOnlyHtml);
}

export default generateKundaliReportHtml;
