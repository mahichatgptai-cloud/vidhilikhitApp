/**
 * Vidhilikhit Advanced Matchmaking Report PDF & API Service
 * Orchestrates POST /matchmaking/report/generate + GET /matchmaking/report/:reportId
 * and executes native PDF download & FileProvider share matching Kundali format.
 */

import matchmakingApi from '../api/managers/matchmakingApi';
import { useMatchmakingStore } from '../store/matchmakingStore';
import { useProfileStore } from '../store/profileStore';
import { useAuthStore } from '../store/authStore';
import { getCurrentLanguage } from '../i18n/languageState';
import { generateMatchmakingReportHtml } from './matchmakingReportHtmlGenerator';
import {
  executeReportPdfDownload,
  executeReportPdfShare,
  sanitizeReportFileName,
} from './reportHtmlShared';

export function buildMatchmakingReportFileName(personAName, personBName) {
  return sanitizeReportFileName(
    `${personAName || 'PartnerA'}_${personBName || 'PartnerB'}`,
    'matchmakingReport'
  );
}

function normalizePartnerPayload(person = {}, fallbackRole = 'groom') {
  return {
    role: person.role || fallbackRole,
    fullName: person.fullName || person.name || (fallbackRole === 'groom' ? 'Partner A' : 'Partner B'),
    gender: person.gender || (fallbackRole === 'groom' ? 'male' : 'female'),
    dob: person.dob || '1995-03-15',
    tob: person.tob || person.tobTime || '09:00',
    tobChoice: person.tobChoice || 'exact',
    pob: person.pob || person.place || 'Pune, Maharashtra, India',
    latitude: Number(person.latitude || 18.5204),
    longitude: Number(person.longitude || 73.8567),
    timeZone: (person.timeZone || person.timezone || 'Asia/Kolkata').split(' ')[0].trim(),
  };
}

export const matchmakingReportPdfService = {
  /**
   * Generate (if needed) and retrieve the complete 26-section matchmaking report JSON.
   */
  async getOrGenerateReport(options = {}) {
    const lang = options.language || getCurrentLanguage() || 'en';
    const store = useMatchmakingStore.getState();

    // If an explicit reportId is requested, fetch directly in requested language
    if (options.reportId && !options.forceRegenerate) {
      const res = await store.fetchReport(options.reportId, { lang });
      if (res?.success && res?.data?.sections) {
        return res.data;
      }
      if (!res?.success) {
        throw new Error(res?.error || 'Could not load matchmaking report');
      }
    }

    // Reuse cached report if matching language & matchId
    if (
      !options.forceRegenerate &&
      store.reportData?.sections &&
      store.reportData.language === lang &&
      (!options.matchId || store.reportData.matchId === options.matchId)
    ) {
      return store.reportData;
    }

    // Re-fetch existing reportId in new language if matchId already matches
    if (
      !options.forceRegenerate &&
      store.reportData?.reportId &&
      (!options.matchId || store.reportData.matchId === options.matchId)
    ) {
      const res = await store.fetchReport(store.reportData.reportId, { lang });
      if (res?.success && res?.data?.sections) {
        return res.data;
      }
    }

    const activeProfile = useProfileStore.getState().activeProfile;
    const authState = useAuthStore.getState();
    const couple = options.coupleInputs || store.lastCoupleInputs || {};

    const person1Raw = options.person1 || couple.person1 || {
      fullName: options.userName || activeProfile?.fullName || activeProfile?.name || authState.user?.fullName,
      gender: activeProfile?.gender || authState.user?.gender || 'male',
      dob: options.userDob || activeProfile?.dob || authState.user?.dob,
      tob: options.userTob || activeProfile?.tob || authState.user?.tob,
      tobChoice: activeProfile?.tobChoice || 'exact',
      pob: options.userPob || activeProfile?.pob || authState.user?.pob,
      latitude: activeProfile?.latitude,
      longitude: activeProfile?.longitude,
      timeZone: activeProfile?.timeZone,
    };

    const person2Raw = options.person2 || couple.person2 || {
      fullName: options.partnerName || store.lastMatchResult?.person2?.name || 'Partner',
      gender: person1Raw.gender === 'female' ? 'male' : 'female',
      dob: options.partnerDob || store.lastMatchResult?.person2?.dob,
      tob: options.partnerTob || store.lastMatchResult?.person2?.tob,
      tobChoice: 'exact',
      pob: options.partnerPob || store.lastMatchResult?.person2?.pob,
    };

    const payload = {
      matchId: options.matchId || store.lastMatchResult?.matchId || undefined,
      profileId: options.profileId || useProfileStore.getState().activeProfileId || authState.activeProfileId || undefined,
      language: lang,
      chartStyle: 'north_indian',
      ayanamsa: 'LAHIRI',
      nodeCalculationMode: 'MEAN',
      includePdf: true,
      includeSections: 'all',
      personA: normalizePartnerPayload(person1Raw, 'groom'),
      personB: normalizePartnerPayload(person2Raw, 'bride'),
    };

    const result = await store.generateAndFetchReport(payload, { lang });
    if (!result?.success || !result?.data) {
      throw new Error(result?.error || 'Failed to generate matchmaking report');
    }
    return result.data;
  },

  async downloadReportPdf(options = {}) {
    const activeLang = options.reportData?.language || options.language || getCurrentLanguage() || 'en';
    const data = options.reportData || (await this.getOrGenerateReport({ ...options, language: activeLang }));
    const s1 = data?.sections?.['1_couplePersonalDetails'] || {};
    const pAName = s1.personA?.fullName || options.userName || data.personAName || 'PartnerA';
    const pBName = s1.personB?.fullName || options.partnerName || data.personBName || 'PartnerB';
    const fileName = buildMatchmakingReportFileName(pAName, pBName);
    const html = generateMatchmakingReportHtml(data, { language: activeLang });

    return executeReportPdfDownload({
      html,
      fileName,
      reportLabel: 'Matchmaking Report',
      activeLang,
      backendPdfStatusFn: data?.reportId
        ? () => matchmakingApi.getReportPdfStatus(data.reportId, { lang: activeLang })
        : null,
    });
  },

  async shareReportPdf(options = {}) {
    const activeLang = options.reportData?.language || options.language || getCurrentLanguage() || 'en';
    const data = options.reportData || (await this.getOrGenerateReport({ ...options, language: activeLang }));
    const s1 = data?.sections?.['1_couplePersonalDetails'] || {};
    const s3 = data?.sections?.['3_ashtakootaGunaMilan'] || {};
    const s25 = data?.sections?.['25_finalMatchmakingVerdict'] || {};
    const pAName = s1.personA?.fullName || options.userName || data.personAName || 'Partner A';
    const pBName = s1.personB?.fullName || options.partnerName || data.personBName || 'Partner B';
    const fileName = buildMatchmakingReportFileName(pAName, pBName);
    const html = generateMatchmakingReportHtml(data, { language: activeLang });

    const gunas = s3.totalObtained ?? data.totalGunas ?? '—';
    const maxGunas = s3.totalMaximum ?? 36;
    const verdict = s25.verdictCategory || '';

    return executeReportPdfShare({
      html,
      fileName,
      shareTitle: `${pAName} & ${pBName} — Matchmaking Report`,
      shareMessage: `Vidhilikhit Advanced Matchmaking Report: ${pAName} & ${pBName} (${gunas}/${maxGunas} Gunas${verdict ? ` · ${verdict}` : ''})\nwww.vidhilikhit.net`,
      shareUrl: `https://www.vidhilikhit.net`,
    });
  },
};

export default matchmakingReportPdfService;
