/**
 * Vidhilikhit Complete Chaldean Numerology Report HTML Generator
 * Renders all 22 sections from GET /api/v1/numerology/report/:reportId
 * in the official Vidhilikhit Vedic Kundali Report PDF/WebView layout.
 */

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

function formatLuckyEntries(entries = [], keys = ['value', 'day', 'color']) {
  if (!Array.isArray(entries) || entries.length === 0) return '—';
  return entries
    .map((entry) => {
      if (typeof entry !== 'object' || !entry) return String(entry);
      const val = keys.map((k) => entry[k]).find((v) => v !== undefined && v !== null);
      const valStr = Array.isArray(val) ? val.join(', ') : val;
      return entry.basis ? `${valStr} (${entry.basis})` : String(valStr ?? '');
    })
    .filter(Boolean)
    .join('; ');
}

export function generateNumerologyReportHtml(reportData = {}, options = {}) {
  const lang = normalizeLanguageCode(
    options.language || reportData.language || getCurrentLanguage() || 'en'
  );
  const { isRTL } = getLanguageMeta(lang);
  const t = (key, paramsOrFallback) => translateKey(key, paramsOrFallback, lang);
  const td = (text, ns = null) => translateDynamic(text, ns, lang);

  const s = getSections(reportData);
  const s1 = s['1_personalDetails'] || {};
  const s2 = s['2_numerologySummary'] || {};
  const s3 = s['3_psychicNumberAnalysis'] || {};
  const s4 = s['4_destinyNumberAnalysis'] || {};
  const s5 = s['5_nameNumerology'] || {};
  const s6 = s['6_compoundNumberAnalysis'] || {};
  const s7 = s['7_personalityAndCharacterAnalysis'] || {};
  const s8 = s['8_careerAndProfessionalAnalysis'] || {};
  const s9 = s['9_financialAndWealthAnalysis'] || {};
  const s10 = s['10_loveRelationshipAndMarriage'] || {};
  const s11 = s['11_familyAndSocialLife'] || {};
  const s12 = s['12_strengthsAndWeaknesses'] || {};
  const s13 = s['13_luckyNumbersAndFavorableInfluences'] || {};
  const s14 = s['14_personalYearCycleAnalysis'] || {};
  const s15 = s['15_personalMonthAndDayAnalysis'] || {};
  const s16 = s['16_numerologyCompatibility'] || {};
  const s17 = s['17_nameCorrectionAndOptimization'] || {};
  const s18 = s['18_missingAndRepeatingNumbers'] || {};
  const s19 = s['19_remediesAndPersonalRecommendations'] || {};
  const s20 = s['20_lifePhaseAnalysis'] || {};
  const s21 = s['21_finalPersonalizedConclusion'] || {};
  const s22 = s['22_technicalCalculationAndSourceReferences'] || {};

  const fullName = s1.fullName || reportData.fullName || t('reports.viewer.defaultUserName', 'User');
  const dob = s1.dobFormatted || s1.dob || reportData.dob || '—';
  const fileName = sanitizeReportFileName(fullName, 'numerologyReport');

  const generatedDate =
    reportData.generatedDate ||
    s1.reportGenerationDateFormatted ||
    (reportData.generatedAt
      ? formatLocalizedReportDate(new Date(reportData.generatedAt), lang)
      : formatLocalizedReportDate(new Date(), lang));

  const appName = t('common.appName', 'VIDHILIKHIT').toUpperCase();
  const headerSub = t('numerology.reportTitle', 'Complete Numerology Report');
  const footerLeft = t(
    'reports.viewer.footerLeft',
    'Vidhilikhit — Your trusted astrology partner · www.vidhilikhit.net · official@vidhilikhit.net'
  );

  const summaryNums = Array.isArray(s2.numbers) ? s2.numbers : [];
  const pages = [];
  const pushPage = (sectionKey, sectionNum, sectionTitle, bodyHtml) => {
    pages.push({ sectionKey, sectionNum, sectionTitle, bodyHtml });
  };

  // Page 2: Section 1 & 2 — Personal Details & 9 Core Summary Numbers
  pushPage(
    'summary',
    '01–02',
    t('numerology.reportSec1_2', 'Personal Details & Core Numbers Summary'),
    `
    <div class="card-bordered">
      <div class="card-bordered-title">01. Personal & System Details</div>
      <table class="vedic-table">
        ${renderKeyValueRows([
          { label: 'Full Name', value: fullName },
          { label: 'Date of Birth', value: dob },
          { label: 'Gender', value: s1.gender ? td(s1.gender) : '' },
          { label: 'System Used', value: s1.numerologySystemUsed || 'Chaldean Numerology' },
          { label: 'Name Used (English)', value: s1.nameUsedForCalculation || s5.nameUsedForCalculation },
          { label: 'Methodology', value: td(s1.calculationMethodology || '') },
        ])}
      </table>
    </div>
    <div class="sub-section-title">02. Numerology Summary (9 Core Numbers)</div>
    <table class="vedic-table">
      <thead>
        <tr>
          <th>Number</th>
          <th>Value</th>
          <th>Compound</th>
          <th>Step-by-Step Calculation</th>
          <th>Key Meaning</th>
        </tr>
      </thead>
      <tbody>
        ${summaryNums
          .map(
            (n) => `
          <tr>
            <td class="cell-value">${escapeHtml(td(n.title || n.key))}</td>
            <td class="cell-value"><span class="badge-pill-active">${escapeHtml(n.value ?? '—')}</span></td>
            <td>${escapeHtml(n.compound ?? '—')}</td>
            <td>${escapeHtml(n.calculation || '—')}</td>
            <td>${escapeHtml(td(n.meaning || n.personalityImpact || ''))}</td>
          </tr>`
          )
          .join('')}
      </tbody>
    </table>`
  );

  // Page 3: Sections 3 & 4 — Psychic & Destiny Number Analysis
  pushPage(
    'core',
    '03–04',
    t('numerology.reportSec3_4', 'Psychic (Mulank) & Destiny (Bhagyank) Analysis'),
    `
    <div class="card-bordered">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
        <span class="card-bordered-title" style="margin-bottom:0;">03. Psychic Number (Mulank): ${escapeHtml(s3.number ?? '—')}</span>
        <span class="badge-pill-active">Compound ${escapeHtml(s3.compoundFromDay ?? '—')}</span>
      </div>
      <p class="muted-note"><strong>Calculation:</strong> ${escapeHtml(s3.calculationFromDob || '—')}</p>
      <p style="font-size:11px; margin-top:5px;">${escapeHtml(td(s3.detailedMeaning || ''))}</p>
      <table class="vedic-table" style="margin-top:6px;">
        ${renderKeyValueRows([
          { label: 'Personality & Nature', value: td(s3.personalityAndNature) },
          { label: 'Mental & Decision Style', value: [td(s3.mentalAbility), td(s3.decisionMakingAbility)].filter(Boolean).join(' · ') },
          { label: 'Leadership Ability', value: td(s3.leadershipAbility) },
          { label: 'Key Motivation', value: td(s3.keyLifeMotivation) },
        ])}
      </table>
      <div class="grid-2col">
        <div>
          <p class="cell-label">Positive Traits</p>
          ${renderBulletList(s3.positiveTraits)}
        </div>
        <div>
          <p class="cell-label">Growth Weaknesses</p>
          ${renderBulletList(s3.weaknesses)}
        </div>
      </div>
    </div>

    <div class="card-bordered">
      <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:6px;">
        <span class="card-bordered-title" style="margin-bottom:0;">04. Destiny Number (Bhagyank): ${escapeHtml(s4.number ?? '—')}</span>
        <span class="badge-pill-active">Compound ${escapeHtml(s4.compoundFromFullDob ?? '—')}</span>
      </div>
      <p class="muted-note"><strong>Calculation:</strong> ${escapeHtml(s4.calculationFromFullDob || '—')}</p>
      <table class="vedic-table" style="margin-top:6px;">
        ${renderKeyValueRows([
          { label: 'Main Life Purpose', value: td(s4.mainLifePurpose) },
          { label: 'Career & Business Direction', value: td(s4.careerAndBusinessDirection) },
          { label: 'Financial Potential', value: td(s4.financialGrowthPotential) },
          { label: 'Key Life Lessons', value: td(s4.importantLifeLessons) },
        ])}
      </table>
    </div>`
  );

  // Page 4: Sections 5 & 6 — Chaldean Name Breakdown & Compound Numbers (1–52)
  const letterBreakdown = Array.isArray(s5.letterBreakdown) ? s5.letterBreakdown : [];
  const wordSums = Array.isArray(s5.wordSums) ? s5.wordSums : [];
  const applicableCompounds = Array.isArray(s6.applicableCompounds) ? s6.applicableCompounds : [];
  pushPage(
    'name_compound',
    '05–06',
    t('numerology.reportSec5_6', 'Chaldean Name Breakdown & Compound Numbers (1–52)'),
    `
    <div class="card-bordered">
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <span class="card-bordered-title">05. Chaldean Name Numerology: ${escapeHtml(s5.nameUsedForCalculation || fullName)}</span>
        <span class="badge-pill-active">${escapeHtml(s5.compoundNumber ?? '—')} → ${escapeHtml(s5.finalNameNumber ?? '—')}</span>
      </div>
      <div class="letter-grid">
        ${letterBreakdown
          .map(
            (ch) => `
          <div class="letter-chip">
            <span class="letter-chip-char">${escapeHtml(ch.letter)}</span>
            <span class="letter-chip-val">${escapeHtml(ch.value)}</span>
          </div>`
          )
          .join('')}
      </div>
      <p class="muted-note"><strong>Word Totals:</strong> ${escapeHtml(wordSums.map((w) => `${w.word} (${w.sum})`).join(' + ') || '—')} = <strong>${escapeHtml(s5.totalNameSum ?? '—')}</strong></p>
      <p style="font-size:11px; margin-top:5px;">${escapeHtml(td(s5.traditionalPersonalityImpact || ''))}</p>
      <p class="muted-note" style="margin-top:4px;"><strong>DOB Harmony:</strong> ${escapeHtml(td(s5.dobAndNameHarmony || ''))}</p>
    </div>

    <div class="sub-section-title">06. Compound Numbers Knowledge Base (${escapeHtml(s6.knowledgeBaseScale || '1–52')})</div>
    ${applicableCompounds
      .map(
        (comp) => `
      <div class="card-bordered">
        <div style="display:flex; justify-content:space-between; align-items:center; margin-bottom:4px;">
          <span class="card-bordered-title" style="margin-bottom:0;">Compound ${escapeHtml(comp.compoundNumber)} (Root ${escapeHtml(comp.reducedRoot)}) — ${escapeHtml(td(comp.sourceMetric || ''))}</span>
        </div>
        <p style="font-size:11px; font-weight:600; color:#113630;">${escapeHtml(td(comp.traditionalSymbolicMeaning || ''))}</p>
        <p class="muted-note" style="margin-top:3px;"><strong>Personality & Career:</strong> ${escapeHtml(td(comp.personalityImpact || ''))} ${escapeHtml(td(comp.careerImpact || ''))}</p>
        <p class="muted-note" style="margin-top:3px;"><strong>Finance & Love:</strong> ${escapeHtml(td(comp.financialImpact || ''))} ${escapeHtml(td(comp.relationshipImpact || ''))}</p>
      </div>`
      )
      .join('')}`
  );

  // Page 5: Sections 7, 8, 9 — Personality, Career & Wealth
  pushPage(
    'life_profile',
    '07–09',
    t('numerology.reportSec7_9', 'Personality, Career & Financial Profile'),
    `
    <div class="card-bordered">
      <div class="card-bordered-title">07. Personality & Character Profile</div>
      <table class="vedic-table">
        ${renderKeyValueRows([
          { label: 'Outer Persona', value: td(s7.outerPersonality) },
          { label: 'Inner Nature', value: td(s7.innerPersonality) },
          { label: 'Communication Style', value: td(s7.communicationStyle) },
          { label: 'Leadership & Creativity', value: [td(s7.leadershipQualities), td(s7.creativity)].filter(Boolean).join(' · ') },
          { label: 'Hidden Capabilities', value: td(s7.hiddenCapabilities) },
        ])}
      </table>
    </div>
    <div class="grid-2col">
      <div class="card-bordered">
        <div class="card-bordered-title">08. Career & Professional Path</div>
        <p class="muted-note"><strong>Tendency:</strong> ${escapeHtml(td(s8.jobVsBusinessTendency || ''))}</p>
        <p class="cell-label" style="margin-top:6px;">Favorable Fields</p>
        ${renderBulletList(s8.favorableCareerFields)}
        <p class="cell-label" style="margin-top:6px;">Skill Suggestions</p>
        ${renderBulletList(s8.skillDevelopmentSuggestions)}
      </div>
      <div class="card-bordered">
        <div class="card-bordered-title">09. Financial & Wealth Profile</div>
        <p class="muted-note"><strong>Mindset:</strong> ${escapeHtml(td(s9.financialMindset || ''))}</p>
        <p class="muted-note" style="margin-top:4px;"><strong>Earning & Saving:</strong> ${escapeHtml(td(s9.earningTendency || ''))} ${escapeHtml(td(s9.savingHabits || ''))}</p>
        <p class="cell-label" style="margin-top:6px;">Stability Suggestions</p>
        ${renderBulletList(s9.financialStabilitySuggestions)}
      </div>
    </div>`
  );

  // Page 6: Sections 10 & 11 — Love, Marriage & Family/Social Life
  const partnerTable = Array.isArray(s10.partnerNumberCompatibility) ? s10.partnerNumberCompatibility : [];
  pushPage(
    'relationships',
    '10–11',
    t('numerology.reportSec10_11', 'Love, Marriage, Family & Social Life'),
    `
    <div class="card-bordered">
      <div class="card-bordered-title">10. Love, Relationship & Marriage Profile</div>
      <table class="vedic-table">
        ${renderKeyValueRows([
          { label: 'Love Personality', value: td(s10.lovePersonality) },
          { label: 'Emotional Needs', value: td(s10.emotionalNeeds) },
          { label: 'Partner Expectations', value: td(s10.partnerExpectations) },
          { label: 'Marriage Compatibility', value: td(s10.marriageCompatibility) },
        ])}
      </table>
      ${
        partnerTable.length > 0
          ? `<table class="vedic-table">
              <thead><tr><th>Partner Mulank</th><th>Compatibility</th><th>Note</th></tr></thead>
              <tbody>
                ${partnerTable
                  .map(
                    (row) => `
                  <tr>
                    <td class="cell-value">${escapeHtml(row.partnerMulank)}</td>
                    <td><span class="badge-pill-active">${escapeHtml(td(row.compatibilityLevel))}</span></td>
                    <td>${escapeHtml(td(row.note))}</td>
                  </tr>`
                  )
                  .join('')}
              </tbody>
            </table>`
          : ''
      }
    </div>
    <div class="card-bordered">
      <div class="card-bordered-title">11. Family & Social Life</div>
      <table class="vedic-table">
        ${renderKeyValueRows([
          { label: 'Family Behavior', value: td(s11.behaviorInFamily) },
          { label: 'Friendships & Influence', value: [td(s11.relationshipsWithFriends), td(s11.socialInfluence)].filter(Boolean).join(' · ') },
          { label: 'Adaptability', value: td(s11.adaptabilityWithOthers) },
        ])}
      </table>
    </div>`
  );

  // Page 7: Sections 12 & 13 — Strengths/Weaknesses & Lucky Numbers
  pushPage(
    'strengths_lucky',
    '12–13',
    t('numerology.reportSec12_13', 'Strengths, Weaknesses & Favorable Influences'),
    `
    <div class="grid-2col">
      <div class="card-bordered">
        <div class="card-bordered-title">12. Top Strengths & Talents</div>
        ${renderBulletList(s12.top5Strengths)}
        <p class="cell-label" style="margin-top:6px;">Hidden Talents</p>
        ${renderBulletList(s12.hiddenTalents)}
      </div>
      <div class="card-bordered">
        <div class="card-bordered-title">Areas for Growth</div>
        ${renderBulletList(s12.top5Weaknesses)}
        <p class="cell-label" style="margin-top:6px;">Personal Growth Tips</p>
        ${renderBulletList(s12.personalGrowthRecommendations)}
      </div>
    </div>
    <div class="card-bordered">
      <div class="card-bordered-title">13. Lucky Numbers & Favorable Influences (With Numerological Basis)</div>
      <table class="vedic-table">
        ${renderKeyValueRows([
          { label: 'Favorable Numbers', value: formatLuckyEntries(s13.favorableNumbers, ['value']) },
          { label: 'Favorable Dates', value: formatLuckyEntries(s13.traditionallyFavorableDates, ['dates']) },
          { label: 'Favorable Days', value: formatLuckyEntries(s13.favorableDays, ['day']) },
          { label: 'Favorable Colors', value: formatLuckyEntries(s13.favorableColors, ['color']) },
          { label: 'Favorable Letters', value: formatLuckyEntries(s13.favorableLetters, ['letters']) },
          { label: 'Caution Combinations', value: formatLuckyEntries(s13.cautionNumberCombinations, ['combination']) },
        ])}
      </table>
    </div>`
  );

  // Page 8: Sections 14 & 15 — Personal Year (9-Year Cycle), Month & Day
  const cycleList = Array.isArray(s14.next9YearsCycle) ? s14.next9YearsCycle : [];
  pushPage(
    'cycles',
    '14–15',
    t('numerology.reportSec14_15', 'Personal Year, Month, Day & 9-Year Cycle'),
    `
    <div class="card-bordered">
      <div style="display:flex; justify-content:space-between; align-items:center;">
        <span class="card-bordered-title">14. Personal Year ${escapeHtml(s14.year ?? '')}</span>
        <span class="badge-pill-active">Year Number ${escapeHtml(s14.currentPersonalYear ?? '—')}</span>
      </div>
      <p style="font-size:11px; margin-top:4px;">${escapeHtml(td(s14.detailedMeaning || ''))}</p>
      <table class="vedic-table" style="margin-top:6px;">
        ${renderKeyValueRows([
          { label: 'Career Focus', value: td(s14.careerDirection) },
          { label: 'Financial Focus', value: td(s14.financialPlanning) },
          { label: 'Relationships', value: td(s14.relationships) },
          { label: 'Opportunities & Cautions', value: [td(s14.newOpportunities), td(s14.potentialChallenges)].filter(Boolean).join(' · ') },
        ])}
      </table>
    </div>
    <table class="vedic-table">
      <thead><tr><th>Year</th><th>Personal Year</th><th>Cycle Theme</th></tr></thead>
      <tbody>
        ${cycleList
          .map(
            (c) => `
          <tr>
            <td class="cell-value">${escapeHtml(c.year)}</td>
            <td><span class="badge-pill-active">${escapeHtml(c.personalYear)}</span></td>
            <td>${escapeHtml(td(c.theme || ''))}</td>
          </tr>`
          )
          .join('')}
      </tbody>
    </table>
    <div class="card-bordered">
      <div class="card-bordered-title">15. Personal Month (${escapeHtml(s15.personalMonth?.number ?? '—')}) & Personal Day (${escapeHtml(s15.personalDay?.number ?? '—')})</div>
      <p style="font-size:11px;">${escapeHtml(td(s15.personalMonth?.traditionalMeaning || ''))} ${escapeHtml(td(s15.personalDay?.traditionalMeaning || ''))}</p>
      <p class="muted-note" style="margin-top:4px;"><strong>Guidance:</strong> ${escapeHtml(td(s15.planningAndDecisionGuidance || ''))}</p>
    </div>`
  );

  // Page 9: Sections 16, 17 & 18 — Compatibility, Name Optimization & Missing/Repeating Digits
  const altNames = Array.isArray(s17.alternativeSpellings) ? s17.alternativeSpellings : [];
  pushPage(
    'optimization',
    '16–18',
    t('numerology.reportSec16_18', 'Compatibility, Name Optimization & Birth Grid'),
    `
    <div class="card-bordered">
      <div class="card-bordered-title">16. Numerology Compatibility ${s16.partnerName ? `(${escapeHtml(s16.partnerName)})` : ''}</div>
      <table class="vedic-table">
        ${renderKeyValueRows([
          { label: 'Mulank Compatibility', value: td(s16.mulankCompatibility) },
          { label: 'Bhagyank Compatibility', value: td(s16.bhagyankCompatibility) },
          { label: 'Namank Harmony', value: td(s16.namankCompatibility) },
          { label: 'Marriage & Business', value: [td(s16.marriageAndRelationshipCompatibility), td(s16.businessPartnershipCompatibility)].filter(Boolean).join(' · ') },
        ])}
      </table>
    </div>
    <div class="card-bordered">
      <div class="card-bordered-title">17. Name Correction & Optimization Analysis</div>
      <p class="muted-note"><strong>Current Harmony:</strong> ${escapeHtml(td(s17.harmonyWithDob || ''))}</p>
      ${
        altNames.length > 0
          ? `<table class="vedic-table" style="margin-top:6px;">
              <thead><tr><th>Spelling</th><th>Compound</th><th>Root</th><th>Comparison</th></tr></thead>
              <tbody>
                ${altNames
                  .map(
                    (alt) => `
                  <tr>
                    <td class="cell-value">${escapeHtml(alt.spelling)}</td>
                    <td>${escapeHtml(alt.compoundNumber)}</td>
                    <td>${escapeHtml(alt.finalNameNumber)}</td>
                    <td>${escapeHtml(td(alt.comparisonNote || ''))}</td>
                  </tr>`
                  )
                  .join('')}
              </tbody>
            </table>`
          : ''
      }
      ${
        s17.advisoryDisclaimer
          ? `<div class="advisory-box">${escapeHtml(td(s17.advisoryDisclaimer))}</div>`
          : ''
      }
    </div>
    <div class="card-bordered">
      <div class="card-bordered-title">18. Missing & Repeating DOB Numbers</div>
      <p style="font-size:11px;"><strong>Present Digits:</strong> ${escapeHtml((s18.presentNumbers || []).join(', ') || '—')} | <strong>Missing Digits:</strong> ${escapeHtml((s18.missingNumbers || []).join(', ') || 'None')}</p>
      <p class="muted-note" style="margin-top:4px;">${escapeHtml(td(s18.traditionalMeaningsSummary || ''))}</p>
      ${renderBulletList(s18.practicalImprovementSuggestions)}
    </div>`
  );

  // Page 10: Sections 19–22 — Remedies, Life Phases, Conclusion & Technical References
  const phases = Array.isArray(s20.phases) ? s20.phases : [];
  pushPage(
    'conclusion',
    '19–22',
    t('numerology.reportSec19_22', 'Remedies, Life Phases, Conclusion & Technical Basis'),
    `
    <div class="card-bordered">
      <div class="card-bordered-title">19. Remedies & Personal Recommendations</div>
      ${renderBulletList([...(s19.traditionalNumerologicalRemedies || []), ...(s19.positiveHabits || [])])}
      ${
        s19.nonCoercivePolicy
          ? `<div class="advisory-box">${escapeHtml(td(s19.nonCoercivePolicy))}</div>`
          : ''
      }
    </div>
    <div class="card-bordered">
      <div class="card-bordered-title">20. Life Phase Analysis</div>
      ${phases
        .map(
          (ph) => `<p style="font-size:11px; margin-bottom:4px;"><strong>${escapeHtml(td(ph.phase || ''))}:</strong> ${escapeHtml(td(ph.summary || ''))}</p>`
        )
        .join('')}
    </div>
    <div class="card-bordered" style="border: 1.5px solid #B3821C; background:#FFF8E7;">
      <div class="card-bordered-title">21. Final Personalized Conclusion</div>
      <p style="font-size:11.5px; color:#113630; font-weight:600;">${escapeHtml(td(s21.completePersonalitySummary || ''))}</p>
      <p class="muted-note" style="margin-top:4px;">${escapeHtml(td(s21.upcomingYearPersonalGuidance || ''))}</p>
      ${s21.inspirationalMessage ? `<p style="font-size:11px; color:#8A2500; margin-top:4px; font-style:italic;">"${escapeHtml(td(s21.inspirationalMessage))}"</p>` : ''}
    </div>
    <div class="card-bordered">
      <div class="card-bordered-title">22. Technical Calculation & Chaldean Sources</div>
      <table class="vedic-table">
        ${renderKeyValueRows([
          { label: 'Chaldean Letter Table', value: '1:A,I,J,Q,Y | 2:B,K,R | 3:C,G,L,S | 4:D,M,T | 5:E,H,N,X | 6:U,V,W | 7:O,Z | 8:F,P' },
          { label: 'Core Formulas', value: s22.stepByStepCalculations ? Object.values(s22.stepByStepCalculations).join(' · ') : '' },
          { label: 'Engine Version', value: s22.calculationEngineVersion },
          { label: 'References', value: Array.isArray(s22.referenceBooksAndSources) ? s22.referenceBooksAndSources.join(', ') : '' },
        ])}
      </table>
    </div>`
  );

  const totalPages = pages.length + 1;
  const coverHtml = renderReportCoverPage({
    appName: t('reports.viewer.brandUpper', 'V I D H I L I K H I T'),
    subtitleSpaced: t('numerology.reportCoverSub', 'C O M P L E T E   C H A L D E A N   N U M E R O L O G Y   R E P O R T'),
    mainTitle: fullName,
    metaText: `${dob} · ${s1.numerologySystemUsed || 'Chaldean System'}`,
    extraBadgesHtml: `<div style="margin-bottom: 14px;"><span class="badge-pill-active" style="font-size:12px; padding:5px 14px;">Mulank ${escapeHtml(s3.number ?? '—')} · Bhagyank ${escapeHtml(s4.number ?? '—')} · Namank ${escapeHtml(s5.finalNameNumber ?? '—')}</span></div>`,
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
        subjectName: fullName,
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

export default generateNumerologyReportHtml;
