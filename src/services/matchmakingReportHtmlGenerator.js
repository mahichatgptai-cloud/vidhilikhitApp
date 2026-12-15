/**
 * Vidhilikhit Advanced Matchmaking Report HTML Generator
 * Renders all 26 sections from GET /api/v1/matchmaking/report/:reportId
 * in the official Vidhilikhit Vedic Kundali Report PDF/WebView layout.
 */

import { generateNorthIndianSvg } from './kundaliReportHtmlGenerator';
import { getLanguageMeta, normalizeLanguageCode } from '../i18n/languages';
import { translateDynamic, translateKey } from '../i18n';
import { getCurrentLanguage } from '../i18n/languageState';
import {
  escapeHtml,
  formatLocalizedReportDate,
  getSharedReportCss,
  renderBulletList,
  renderKeyValueRows,
  renderReportCoverPage,
  renderReportPageFooter,
  renderReportPageHeader,
  sanitizeReportFileName,
} from './reportHtmlShared';

function getSections(reportData = {}) {
  if (reportData?.sections && typeof reportData.sections === 'object') {
    return reportData.sections;
  }
  return reportData || {};
}

function buildHousePlanetMap(planetsList = []) {
  const map = {};
  if (!Array.isArray(planetsList)) return map;
  planetsList.forEach((p) => {
    const house = Number(p.house || p.houseNumber);
    if (house >= 1 && house <= 12 && p.planet) {
      if (!map[house]) map[house] = [];
      map[house].push(String(p.planet).slice(0, 2));
    }
  });
  return map;
}

export function generateMatchmakingReportHtml(reportData = {}, options = {}) {
  const lang = normalizeLanguageCode(
    options.language || reportData.language || getCurrentLanguage() || 'en'
  );
  const { isRTL } = getLanguageMeta(lang);
  const t = (key, paramsOrFallback) => translateKey(key, paramsOrFallback, lang);
  const td = (text, ns = null) => translateDynamic(text, ns, lang);

  const s = getSections(reportData);
  const s1 = s['1_couplePersonalDetails'] || {};
  const s2 = s['2_individualKundaliSummary'] || {};
  const s3 = s['3_ashtakootaGunaMilan'] || {};
  const s4 = Array.isArray(s['4_ashtakootaDetailedAnalysis']) ? s['4_ashtakootaDetailedAnalysis'] : [];
  const s5 = s['5_mangalDoshaAnalysis'] || {};
  const s6 = s['6_nadiDoshaAnalysis'] || {};
  const s7 = s['7_bhakootDoshaAnalysis'] || {};
  const s8 = s['8_seventhHouseAnalysis'] || {};
  const s9 = s['9_navamshaChartAnalysis'] || {};
  const s10 = s['10_venusAndJupiterAnalysis'] || {};
  const s11 = s['11_emotionalAndMentalCompatibility'] || {};
  const s12 = s['12_loveAndRomanticCompatibility'] || {};
  const s13 = s['13_physicalAndPersonalityCompatibility'] || {};
  const s14 = s['14_financialAndWealthCompatibility'] || {};
  const s15 = s['15_careerAndProfessionalCompatibility'] || {};
  const s16 = s['16_familyAndDomesticLife'] || {};
  const s17 = s['17_childrenAndProgenyAnalysis'] || {};
  const s18 = s['18_dashaCompatibility'] || {};
  const s19 = s['19_transitCompatibility'] || {};
  const s20 = s['20_kujaOtherDoshaAndYogaAnalysis'] || {};
  const s21 = s['21_overallCompatibilityScore'] || {};
  const s22 = Array.isArray(s['22_strengthsOfRelationship']) ? s['22_strengthsOfRelationship'] : [];
  const s23 = s['23_possibleChallenges'] || {};
  const s24 = s['24_remediesAndRecommendations'] || {};
  const s25 = s['25_finalMatchmakingVerdict'] || {};
  const s26 = s['26_technicalCalculationAndSourceReferences'] || {};

  const pA = s1.personA || {};
  const pB = s1.personB || {};
  const pAName = pA.fullName || pA.name || reportData.personAName || 'Partner A';
  const pBName = pB.fullName || pB.name || reportData.personBName || 'Partner B';
  const coupleTitle = `${pAName} & ${pBName}`;
  const fileName = sanitizeReportFileName(`${pAName}_${pBName}`, 'matchmakingReport');

  const generatedDate =
    reportData.generatedDate ||
    (reportData.generatedAt
      ? formatLocalizedReportDate(new Date(reportData.generatedAt), lang)
      : formatLocalizedReportDate(new Date(), lang));

  const appName = t('common.appName', 'VIDHILIKHIT').toUpperCase();
  const headerSub = t('matchmaking.reportTitle', 'Advanced Matchmaking Report');
  const footerLeft = t(
    'reports.viewer.footerLeft',
    'Vidhilikhit — Your trusted astrology partner · www.vidhilikhit.net · official@vidhilikhit.net'
  );

  const kootas = Array.isArray(s3.kootas) ? s3.kootas : [];
  const obtainedGunas = s3.totalObtained ?? s3.finalResult?.obtained ?? reportData.totalGunas ?? '—';
  const maxGunas = s3.totalMaximum ?? s3.finalResult?.outOf ?? 36;
  const verdictLabel = td(s25.verdictCategory || reportData.verdictCategory || '');

  const pages = [];
  const pushPage = (sectionKey, sectionNum, sectionTitle, bodyHtml) => {
    pages.push({ sectionKey, sectionNum, sectionTitle, bodyHtml });
  };

  // Page 2: Section 1 — Couple Personal Details
  pushPage(
    'couple',
    '01',
    t('matchmaking.reportSec1', 'Couple Personal Details & Verification'),
    `
    <div class="grid-2col">
      <div class="card-bordered">
        <div class="card-bordered-title">${escapeHtml(td(pA.role || 'Groom'))}: ${escapeHtml(pAName)}</div>
        <table class="vedic-table">
          ${renderKeyValueRows([
            { label: 'DOB', value: pA.dobFormatted || pA.dob },
            { label: 'TOB', value: pA.tobFormatted || pA.tob },
            { label: 'Accuracy', value: td(pA.tobChoice || 'exact') },
            { label: 'POB', value: pA.pob },
            { label: 'Timezone', value: pA.timezone || pA.timeZone },
          ])}
        </table>
      </div>
      <div class="card-bordered">
        <div class="card-bordered-title">${escapeHtml(td(pB.role || 'Bride'))}: ${escapeHtml(pBName)}</div>
        <table class="vedic-table">
          ${renderKeyValueRows([
            { label: 'DOB', value: pB.dobFormatted || pB.dob },
            { label: 'TOB', value: pB.tobFormatted || pB.tob },
            { label: 'Accuracy', value: td(pB.tobChoice || 'exact') },
            { label: 'POB', value: pB.pob },
            { label: 'Timezone', value: pB.timezone || pB.timeZone },
          ])}
        </table>
      </div>
    </div>
    ${
      s1.verificationSummary?.birthTimeUncertaintyWarning
        ? `<div class="advisory-box"><strong>Birth Time Note:</strong> ${escapeHtml(
            td(s1.verificationSummary.birthTimeUncertaintyWarning)
          )}</div>`
        : ''
    }`
  );

  // Page 3: Section 2 — Individual Kundali Summary (D1 + D9)
  const kA = s2.personA || {};
  const kB = s2.personB || {};
  const chartASign = Number(kA.lagna?.signNumber) || 1;
  const chartBSign = Number(kB.lagna?.signNumber) || 1;
  const chartAPlanets = buildHousePlanetMap(kA.navamshaPlanetaryPositions);
  const chartBPlanets = buildHousePlanetMap(kB.navamshaPlanetaryPositions);
  pushPage(
    'kundali',
    '02',
    t('matchmaking.reportSec2', 'Individual Kundali Summary (D1 & D9)'),
    `
    <table class="vedic-table">
      <thead>
        <tr>
          <th>Parameter</th>
          <th>${escapeHtml(pAName)}</th>
          <th>${escapeHtml(pBName)}</th>
        </tr>
      </thead>
      <tbody>
        <tr>
          <td class="cell-label">Lagna (Ascendant)</td>
          <td>${escapeHtml(td(kA.lagna?.name || '—'))} ${escapeHtml(kA.lagna?.degree || '')}</td>
          <td>${escapeHtml(td(kB.lagna?.name || '—'))} ${escapeHtml(kB.lagna?.degree || '')}</td>
        </tr>
        <tr>
          <td class="cell-label">Chandra Rashi</td>
          <td>${escapeHtml(td(kA.chandraRashi?.name || '—'))} ${escapeHtml(kA.chandraRashi?.degree || '')}</td>
          <td>${escapeHtml(td(kB.chandraRashi?.name || '—'))} ${escapeHtml(kB.chandraRashi?.degree || '')}</td>
        </tr>
        <tr>
          <td class="cell-label">Surya Rashi</td>
          <td>${escapeHtml(td(kA.suryaRashi?.name || '—'))} ${escapeHtml(kA.suryaRashi?.degree || '')}</td>
          <td>${escapeHtml(td(kB.suryaRashi?.name || '—'))} ${escapeHtml(kB.suryaRashi?.degree || '')}</td>
        </tr>
        <tr>
          <td class="cell-label">Janma Nakshatra</td>
          <td>${escapeHtml(td(kA.janmaNakshatra?.name || '—'))} (Pada ${escapeHtml(kA.janmaNakshatra?.pada || '—')})</td>
          <td>${escapeHtml(td(kB.janmaNakshatra?.name || '—'))} (Pada ${escapeHtml(kB.janmaNakshatra?.pada || '—')})</td>
        </tr>
        <tr>
          <td class="cell-label">7th House & Saptamesh</td>
          <td>${escapeHtml(td(kA.seventhHouse?.sign || '—'))} / ${escapeHtml(td(kA.saptamesh?.planet || '—'))}</td>
          <td>${escapeHtml(td(kB.seventhHouse?.sign || '—'))} / ${escapeHtml(td(kB.saptamesh?.planet || '—'))}</td>
        </tr>
        <tr>
          <td class="cell-label">Navamsha (D9) Lagna</td>
          <td>${escapeHtml(td(kA.navamshaLagna?.name || '—'))}</td>
          <td>${escapeHtml(td(kB.navamshaLagna?.name || '—'))}</td>
        </tr>
        <tr>
          <td class="cell-label">Active Dasha</td>
          <td>${escapeHtml(td(kA.currentDasha?.mahadasha?.planet || '—'))} / ${escapeHtml(td(kA.currentDasha?.antardasha?.planet || '—'))}</td>
          <td>${escapeHtml(td(kB.currentDasha?.mahadasha?.planet || '—'))} / ${escapeHtml(td(kB.currentDasha?.antardasha?.planet || '—'))}</td>
        </tr>
      </tbody>
    </table>
    <div class="grid-2col">
      <div class="chart-box-large">
        ${generateNorthIndianSvg(
          Number(kA.navamshaLagna?.signNumber) || chartASign,
          chartAPlanets,
          `${pAName} (D9 Navamsha)`,
          lang
        )}
      </div>
      <div class="chart-box-large">
        ${generateNorthIndianSvg(
          Number(kB.navamshaLagna?.signNumber) || chartBSign,
          chartBPlanets,
          `${pBName} (D9 Navamsha)`,
          lang
        )}
      </div>
    </div>`
  );

  // Page 4: Section 3 — Ashtakoota 36 Guna Milan
  pushPage(
    'ashtakoota',
    '03',
    t('matchmaking.ashtakootaTitle', 'Ashtakoota 36 Guna Milan'),
    `
    <div class="card-bordered" style="display:flex; justify-content:space-between; align-items:center;">
      <div>
        <div class="card-bordered-title">Ashtakoota Total Score</div>
        <p class="muted-note">${escapeHtml(td(s3.finalResult?.probableMaritalImpact || ''))}</p>
      </div>
      <span class="badge-pill-active" style="font-size:12px; padding:5px 12px;">${escapeHtml(obtainedGunas)} / ${escapeHtml(maxGunas)}</span>
    </div>
    <table class="vedic-table">
      <thead>
        <tr>
          <th>#</th>
          <th>Koota</th>
          <th>Obtained</th>
          <th>Max</th>
          <th>Score Reason</th>
        </tr>
      </thead>
      <tbody>
        ${kootas
          .map(
            (k, idx) => `
          <tr>
            <td>${escapeHtml(k.order ?? idx + 1)}</td>
            <td class="cell-value">${escapeHtml(td(k.name || k.kootaId))}</td>
            <td class="cell-value">${escapeHtml(k.obtained ?? '—')}</td>
            <td>${escapeHtml(k.maxPoints ?? '—')}</td>
            <td>${escapeHtml(td(k.scoreReason || k.meaning || ''))}</td>
          </tr>`
          )
          .join('')}
      </tbody>
    </table>
    ${renderBulletList(s3.finalResult?.reasonsForScoreVariance)}`
  );

  // Page 5: Section 4 — Ashtakoota Detailed Analysis
  pushPage(
    'ashtakoota',
    '04',
    t('matchmaking.reportSec4', 'Ashtakoota Detailed 8-Koota Breakdown'),
    `
    <div class="grid-2col">
      ${s4
        .map(
          (item) => `
        <div class="card-bordered">
          <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
            <span class="card-bordered-title" style="margin-bottom:0;">${escapeHtml(td(item.name || item.kootaId))}</span>
            <span class="badge-pill-active">${escapeHtml(item.obtained)}/${escapeHtml(item.maxPoints)}</span>
          </div>
          <p class="muted-note"><strong>${escapeHtml(pAName)}:</strong> ${escapeHtml(td(item.personAInfo || ''))}</p>
          <p class="muted-note"><strong>${escapeHtml(pBName)}:</strong> ${escapeHtml(td(item.personBInfo || ''))}</p>
          <p style="font-size:11px; margin-top:4px;">${escapeHtml(td(item.compatibilityBetweenBoth || ''))}</p>
          <p class="muted-note" style="margin-top:3px;"><strong>Outcome:</strong> ${escapeHtml(td(item.practicalLifeOutcome || ''))}</p>
        </div>`
        )
        .join('')}
    </div>`
  );

  // Page 6: Sections 5, 6, 7 — Mangal, Nadi & Bhakoot Doshas
  const mA = s5.personA || {};
  const mB = s5.personB || {};
  const mConclusion = s5.coupleComparison?.finalConclusion || {};
  pushPage(
    'doshas',
    '05–07',
    t('matchmaking.reportSec5_7', 'Mangal, Nadi & Bhakoot Dosha Analysis'),
    `
    <div class="card-bordered">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
        <span class="card-bordered-title" style="margin-bottom:0;">05. Mangal / Kuja Dosha Evaluation</span>
        <span class="${mConclusion.isBalanced ? 'badge-pill-success' : 'badge-pill-danger'}">${escapeHtml(td(mConclusion.doshaStatusLabel || 'Evaluated'))}</span>
      </div>
      <div class="grid-2col">
        <div>
          <p><strong>${escapeHtml(pAName)}:</strong> ${escapeHtml(td(mA.severity || ''))}</p>
          <p class="muted-note">Mars Sign: ${escapeHtml(td(mA.marsActualHouseAndSign?.sign || '—'))} (House ${escapeHtml(mA.marsActualHouseAndSign?.house || '—')})</p>
          ${renderBulletList(mA.traditionalFormationRulesChecked)}
        </div>
        <div>
          <p><strong>${escapeHtml(pBName)}:</strong> ${escapeHtml(td(mB.severity || ''))}</p>
          <p class="muted-note">Mars Sign: ${escapeHtml(td(mB.marsActualHouseAndSign?.sign || '—'))} (House ${escapeHtml(mB.marsActualHouseAndSign?.house || '—')})</p>
          ${renderBulletList(mB.traditionalFormationRulesChecked)}
        </div>
      </div>
      <p style="font-size:11px; margin-top:4px;">${escapeHtml(td(s5.coupleComparison?.balanceDescription || mConclusion.probableOutcomeAsPerRules || ''))}</p>
    </div>

    <div class="grid-2col">
      <div class="card-bordered">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span class="card-bordered-title">06. Nadi Dosha</span>
          <span class="${s6.hasNadiDosha ? 'badge-pill-danger' : 'badge-pill-success'}">${s6.hasNadiDosha ? 'Present' : 'Not Present'}</span>
        </div>
        <p class="muted-note">${escapeHtml(pAName)}: ${escapeHtml(td(s6.personANadi || '—'))} | ${escapeHtml(pBName)}: ${escapeHtml(td(s6.personBNadi || '—'))}</p>
        <p style="font-size:11px; margin-top:5px;">${escapeHtml(td(s6.formationReason || ''))}</p>
        <p class="muted-note" style="margin-top:4px;">${escapeHtml(td(s6.exceptionsVerified?.nakshatraAndPadaAnalysis || ''))}</p>
      </div>
      <div class="card-bordered">
        <div style="display:flex; justify-content:space-between; align-items:center;">
          <span class="card-bordered-title">07. Bhakoot Dosha</span>
          <span class="${s7.grahaMaitriAndExceptions?.grahaMaitriCancelled ? 'badge-pill-success' : 'badge-pill-active'}">${escapeHtml(s7.mutualHouseDistance || 'Checked')}</span>
        </div>
        <p class="muted-note">${escapeHtml(td(s7.personAMoonSign || '—'))} ↔ ${escapeHtml(td(s7.personBMoonSign || '—'))}</p>
        <p style="font-size:11px; margin-top:5px;">${escapeHtml(td(s7.traditionalParihar || s7.formationReason || ''))}</p>
        <p class="muted-note" style="margin-top:4px;">${escapeHtml(td(s7.finalBhakootAnalysis || ''))}</p>
      </div>
    </div>`
  );

  // Page 7: Sections 8, 9, 10 — 7th House, Navamsha D9 & Venus/Jupiter
  pushPage(
    'charts_deep',
    '08–10',
    t('matchmaking.reportSec8_10', '7th House, Navamsha (D9), Venus & Jupiter'),
    `
    <div class="sub-section-title">08. Seventh House & Saptamesh Analysis</div>
    <div class="grid-2col">
      <div class="card-bordered">
        <div class="card-bordered-title">${escapeHtml(pAName)}</div>
        <p style="font-size:11px;">Sign: ${escapeHtml(td(s8.personA?.seventhHouseSign || '—'))} | Saptamesh: ${escapeHtml(td(s8.personA?.saptameshStatus?.planet || '—'))}</p>
        <p class="muted-note" style="margin-top:4px;">${escapeHtml(td(s8.personA?.beneficMaleficInfluences || s8.personA?.traditionalMarriageIndications || ''))}</p>
      </div>
      <div class="card-bordered">
        <div class="card-bordered-title">${escapeHtml(pBName)}</div>
        <p style="font-size:11px;">Sign: ${escapeHtml(td(s8.personB?.seventhHouseSign || '—'))} | Saptamesh: ${escapeHtml(td(s8.personB?.saptameshStatus?.planet || '—'))}</p>
        <p class="muted-note" style="margin-top:4px;">${escapeHtml(td(s8.personB?.beneficMaleficInfluences || s8.personB?.traditionalMarriageIndications || ''))}</p>
      </div>
    </div>
    <div class="sub-section-title">09. Navamsha (D9) Chart Comparison</div>
    <div class="grid-2col">
      <div class="card-bordered">
        <div class="card-bordered-title">${escapeHtml(pAName)} D9 (${escapeHtml(td(s9.personA?.navamshaLagna || '—'))})</div>
        <p style="font-size:11px;">${escapeHtml(td(s9.personA?.d1VsD9Comparison || ''))}</p>
        <p class="muted-note" style="margin-top:4px;">${escapeHtml(td(s9.personA?.traditionalMarriedLifeQuality || ''))}</p>
      </div>
      <div class="card-bordered">
        <div class="card-bordered-title">${escapeHtml(pBName)} D9 (${escapeHtml(td(s9.personB?.navamshaLagna || '—'))})</div>
        <p style="font-size:11px;">${escapeHtml(td(s9.personB?.d1VsD9Comparison || ''))}</p>
        <p class="muted-note" style="margin-top:4px;">${escapeHtml(td(s9.personB?.traditionalMarriedLifeQuality || ''))}</p>
      </div>
    </div>
    <div class="sub-section-title">10. Venus (Shukra) & Jupiter (Guru) Role</div>
    <div class="grid-2col">
      <div class="card-bordered">
        <div class="card-bordered-title">Venus (Love & Harmony)</div>
        <p class="muted-note"><strong>${escapeHtml(pAName)}:</strong> ${escapeHtml(td(s10.venus?.personA?.impact || ''))}</p>
        <p class="muted-note" style="margin-top:4px;"><strong>${escapeHtml(pBName)}:</strong> ${escapeHtml(td(s10.venus?.personB?.impact || ''))}</p>
      </div>
      <div class="card-bordered">
        <div class="card-bordered-title">Jupiter (Dharma & Stability)</div>
        <p class="muted-note"><strong>${escapeHtml(pAName)}:</strong> ${escapeHtml(td(s10.jupiter?.personA?.familyRole || ''))}</p>
        <p class="muted-note" style="margin-top:4px;"><strong>${escapeHtml(pBName)}:</strong> ${escapeHtml(td(s10.jupiter?.personB?.familyRole || ''))}</p>
      </div>
    </div>`
  );

  // Page 8: Sections 11–14 — Emotional, Love, Physical & Financial
  pushPage(
    'life_domains',
    '11–14',
    t('matchmaking.reportSec11_14', 'Emotional, Romantic, Physical & Financial Harmony'),
    `
    <div class="grid-2col">
      <div class="card-bordered">
        <div class="card-bordered-title">11. Emotional & Mental Compatibility</div>
        <p style="font-size:11px;">${escapeHtml(td(s11.emotionalTemperament || ''))}</p>
        <p class="muted-note" style="margin-top:4px;"><strong>Mental:</strong> ${escapeHtml(td(s11.mentalCompatibility || ''))}</p>
        <p class="muted-note" style="margin-top:3px;"><strong>Dialogue:</strong> ${escapeHtml(td(s11.communicationHarmony || ''))}</p>
      </div>
      <div class="card-bordered">
        <div class="card-bordered-title">12. Love & Romantic Compatibility</div>
        <p style="font-size:11px;">${escapeHtml(td(s12.venusMutualCompatibility || ''))}</p>
        <p class="muted-note" style="margin-top:4px;"><strong>Affection:</strong> ${escapeHtml(td(s12.loveAndAttraction || ''))}</p>
        <p class="muted-note" style="margin-top:3px;"><strong>Challenges:</strong> ${escapeHtml(td(s12.potentialChallenges || ''))}</p>
      </div>
      <div class="card-bordered">
        <div class="card-bordered-title">13. Physical & Personality Compatibility</div>
        <p style="font-size:11px;">${escapeHtml(td(s13.lagnaCompatibility || ''))}</p>
        <p class="muted-note" style="margin-top:4px;"><strong>Lifestyle:</strong> ${escapeHtml(td(s13.lifestyle || ''))}</p>
        <p class="muted-note" style="margin-top:3px;"><strong>Space:</strong> ${escapeHtml(td(s13.personalFreedomAndSpace || ''))}</p>
      </div>
      <div class="card-bordered">
        <div class="card-bordered-title">14. Financial & Wealth Compatibility</div>
        <p style="font-size:11px;">${escapeHtml(td(s14.financialMindset || ''))}</p>
        <p class="muted-note" style="margin-top:4px;"><strong>Planning:</strong> ${escapeHtml(td(s14.jointFinancialPlanning || ''))}</p>
        <p class="muted-note" style="margin-top:3px;"><strong>Wealth:</strong> ${escapeHtml(td(s14.wealthCreationPotential || ''))}</p>
      </div>
    </div>`
  );

  // Page 9: Sections 15–17 — Career, Family & Progeny
  pushPage(
    'life_domains',
    '15–17',
    t('matchmaking.reportSec15_17', 'Career, Domestic Life & Family Legacy'),
    `
    <div class="card-bordered">
      <div class="card-bordered-title">15. Career & Professional Compatibility</div>
      <table class="vedic-table">
        ${renderKeyValueRows([
          { label: 'Career Direction', value: td(s15.careerDirection) },
          { label: 'Mutual Career Support', value: td(s15.mutualCareerSupport) },
          { label: 'Business Suitability', value: td(s15.businessPartnershipSuitability) },
        ])}
      </table>
    </div>
    <div class="card-bordered">
      <div class="card-bordered-title">16. Family & Domestic Life</div>
      <table class="vedic-table">
        ${renderKeyValueRows([
          { label: '4th House Analysis', value: td(s16.fourthHouseAnalysis) },
          { label: 'Family Atmosphere', value: td(s16.familyAtmosphere) },
          { label: 'Home & Stability', value: td(s16.homeAndStability) },
          { label: 'Adjustment Guidance', value: td(s16.domesticChallenges) },
        ])}
      </table>
    </div>
    <div class="card-bordered">
      <div class="card-bordered-title">17. Children & Progeny Analysis (Traditional Symbolic Insights)</div>
      <p style="font-size:11px;">${escapeHtml(td(s17.traditionalAstrologicalSummary || s17.jupiterPosition || ''))}</p>
      ${
        s17.medicalDisclaimer
          ? `<div class="advisory-box" style="margin-top:6px;">${escapeHtml(td(s17.medicalDisclaimer))}</div>`
          : ''
      }
    </div>`
  );

  // Page 10: Sections 18–20 — Dasha, Transits & Kuja/Other Yogas
  pushPage(
    'dasha_yogas',
    '18–20',
    t('matchmaking.reportSec18_20', 'Dasha, Transit & Yoga Compatibility'),
    `
    <div class="grid-2col">
      <div class="card-bordered">
        <div class="card-bordered-title">18. Dasha Compatibility</div>
        <p class="muted-note"><strong>${escapeHtml(pAName)}:</strong> ${escapeHtml(td(s18.personA?.currentMahadasha || ''))} (${escapeHtml(td(s18.personA?.currentAntardasha || ''))})</p>
        <p class="muted-note" style="margin-top:4px;"><strong>${escapeHtml(pBName)}:</strong> ${escapeHtml(td(s18.personB?.currentMahadasha || ''))} (${escapeHtml(td(s18.personB?.currentAntardasha || ''))})</p>
        <p style="font-size:11px; margin-top:5px;">${escapeHtml(td(s18.mutualDashaRelationship || ''))}</p>
      </div>
      <div class="card-bordered">
        <div class="card-bordered-title">19. Transit (Gochara) Alignment</div>
        <p style="font-size:11px;"><strong>Jupiter:</strong> ${escapeHtml(td(s19.jupiterTransit || ''))}</p>
        <p style="font-size:11px; margin-top:3px;"><strong>Saturn:</strong> ${escapeHtml(td(s19.saturnTransit || ''))}</p>
        <p class="muted-note" style="margin-top:4px;">${escapeHtml(td(s19.importantMaritalPeriods || ''))}</p>
      </div>
    </div>
    <div class="card-bordered">
      <div class="card-bordered-title">20. Kuja, Doshas & Auspicious Marriage Yogas</div>
      <p class="muted-note"><strong>Other Doshas Checked:</strong> Kaal Sarp (${s20.kaalSarpYoga?.presentInPersonA || s20.kaalSarpYoga?.presentInPersonB ? 'Present' : 'No'}), Shrapit (${s20.shrapitYoga?.presentInPersonA || s20.shrapitYoga?.presentInPersonB ? 'Present' : 'No'}), Pitru Dosha (${s20.pitruDoshaRulesChecked?.present ? 'Present' : 'No'})</p>
      <div class="sub-section-title" style="margin-top:8px;">Marriage Yogas & Cancellations</div>
      ${renderBulletList([...(s20.otherMarriageYogas || []), ...(s20.auspiciousYogasAndOutcomes || [])])}
    </div>`
  );

  // Page 11: Section 21 — 11-Category Compatibility Score Matrix
  const scoreCats = Array.isArray(s21.categories) ? s21.categories : [];
  pushPage(
    'verdict',
    '21',
    t('matchmaking.reportSec21', '11-Dimension Compatibility Evaluation'),
    `
    ${
      s21.scoreSeparationNotice
        ? `<div class="advisory-box">${escapeHtml(td(s21.scoreSeparationNotice))}</div>`
        : ''
    }
    <table class="vedic-table">
      <thead>
        <tr>
          <th>Category</th>
          <th>Score</th>
          <th>Rating</th>
          <th>Observation</th>
        </tr>
      </thead>
      <tbody>
        ${scoreCats
          .map(
            (cat) => `
          <tr>
            <td class="cell-value">${escapeHtml(td(cat.label || cat.id))}</td>
            <td class="cell-value">${escapeHtml(cat.score || '—')}</td>
            <td><span class="badge-pill-active">${escapeHtml(td(cat.rating || ''))}</span></td>
            <td>${escapeHtml(td(cat.explanation || cat.observation || ''))}</td>
          </tr>`
          )
          .join('')}
      </tbody>
    </table>`
  );

  // Page 12: Sections 22–26 — Strengths, Challenges, Remedies, Verdict & Technical References
  pushPage(
    'verdict',
    '22–26',
    t('matchmaking.reportSec22_26', 'Verdict, Remedies & Technical References'),
    `
    <div class="grid-2col">
      <div class="card-bordered">
        <div class="card-bordered-title">22. Relationship Strengths</div>
        ${renderBulletList(s22)}
      </div>
      <div class="card-bordered">
        <div class="card-bordered-title">23. Possible Challenges & Guidance</div>
        ${renderBulletList([...(s23.summaryItems || []), ...(s23.practicalResolutionGuidance || [])])}
      </div>
    </div>

    <div class="card-bordered">
      <div class="card-bordered-title">24. Remedies & Harmony Recommendations</div>
      ${renderBulletList([
        ...(s24.traditionalRemedies || []),
        ...(s24.mantrasAndStotras || []),
        ...(s24.communicationAndUnderstandingGuidance || []),
      ])}
      ${
        s24.nonCoercivePolicy
          ? `<div class="advisory-box">${escapeHtml(td(s24.nonCoercivePolicy))}</div>`
          : ''
      }
    </div>

    <div class="card-bordered" style="border: 1.5px solid #B3821C; background: #FFF8E7;">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
        <span class="card-bordered-title" style="margin-bottom:0;">25. Final Matchmaking Verdict</span>
        <span class="badge-pill-active" style="font-size:11px; padding:4px 10px;">${escapeHtml(verdictLabel || 'Evaluated')}</span>
      </div>
      <p style="font-size:11.5px; color:#113630; font-weight:600;">${escapeHtml(td(s25.combinedTraditionalConclusion || ''))}</p>
      ${s25.advisoryNote ? `<p class="muted-note" style="margin-top:4px;">${escapeHtml(td(s25.advisoryNote))}</p>` : ''}
    </div>

    <div class="card-bordered">
      <div class="card-bordered-title">26. Technical Calculation & Source References</div>
      <table class="vedic-table">
        ${renderKeyValueRows([
          { label: 'Engine Version', value: s26.calculationEngineVersion },
          { label: 'Ayanamsa & House System', value: [s26.ayanamsaUsed, s26.houseSystem].filter(Boolean).join(' · ') },
          { label: 'Birth Time Accuracy', value: s26.birthTimeAccuracy ? `A: ${s26.birthTimeAccuracy.personA || 'exact'}, B: ${s26.birthTimeAccuracy.personB || 'exact'}` : '' },
          { label: 'Source Texts', value: Array.isArray(s26.sourceBooksAndReferences) ? s26.sourceBooksAndReferences.join(', ') : '' },
        ])}
      </table>
    </div>`
  );

  const totalPages = pages.length + 1;
  const coverHtml = renderReportCoverPage({
    appName: t('reports.viewer.brandUpper', 'V I D H I L I K H I T'),
    subtitleSpaced: t('matchmaking.reportCoverSub', 'A D V A N C E D   M A T C H M A K I N G   R E P O R T'),
    mainTitle: coupleTitle,
    metaText: `${pA.dobFormatted || pA.dob || '—'} · ${pB.dobFormatted || pB.dob || '—'}`,
    extraBadgesHtml: `<div style="margin-bottom: 14px;"><span class="badge-pill-active" style="font-size:12px; padding:5px 14px;">${escapeHtml(obtainedGunas)} / ${escapeHtml(maxGunas)} Gunas · ${escapeHtml(verdictLabel)}</span></div>`,
    generatedPill: t('reports.viewer.generatedPill', { date: generatedDate, defaultValue: `GENERATED ${generatedDate}` }),
    urlFooter: t('reports.viewer.coverUrlFooter', 'WWW.VIDHILIKHIT.NET · YOUR TRUSTED ASTROLOGY PARTNER'),
    footerLeft,
    totalPages,
    pageOfText: t('reports.viewer.pageOf', { page: 1, total: totalPages, defaultValue: `Page 1 of ${totalPages}` }),
  });

  const bodyPagesHtml = pages
    .map((p, index) => {
      const pageNum = index + 2;
      return `
  <div class="report-page" data-section="${escapeHtml(p.sectionKey)}">
    <div>
      ${renderReportPageHeader({
        appName,
        headerSub,
        subjectName: coupleTitle,
        generatedDate,
        sectionNum: p.sectionNum,
        sectionTitle: p.sectionTitle,
      })}
      ${p.bodyHtml}
    </div>
    ${renderReportPageFooter({
      footerLeft,
      pageNumber: pageNum,
      totalPages,
      pageOfText: t('reports.viewer.pageOf', { page: pageNum, total: totalPages, defaultValue: `Page ${pageNum} of ${totalPages}` }),
    })}
  </div>`;
    })
    .join('\n');

  return `<!DOCTYPE html>
<html lang="${escapeHtml(lang)}" dir="${isRTL ? 'rtl' : 'ltr'}">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>${escapeHtml(fileName)}</title>
  <style>${getSharedReportCss()}</style>
</head>
<body>
  ${coverHtml}
  ${bodyPagesHtml}
</body>
</html>`;
}

export default generateMatchmakingReportHtml;
