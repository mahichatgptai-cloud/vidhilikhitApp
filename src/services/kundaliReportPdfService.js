/**
 * Vidhilikhit Kundali Report PDF Service
 * Collects complete Vedic data across all Flow 4 endpoints (4.1 to 4.13) and
 * coordinates 55-page generation, viewing, printing, downloading, and sharing of the report,
 * branded with VIDHILIKHIT name and logo.
 *
 * Supports:
 * - Native Android PDF generation to Downloads directory (via KundaliPdfModule)
 * - Native Android PDF sharing with FileProvider (via KundaliPdfModule)
 * - Android system Print Spooler / "Save as PDF" (via PrintManager)
 * - Flow 10 Full Kundali PDF Report async generation & status polling
 */

import { Alert, Linking, NativeModules, Platform, Share } from 'react-native';
import { useKundaliStore } from '../store/kundaliStore';
import { useAuthStore } from '../store/authStore';
import { useProfileStore } from '../store/profileStore';
import {
  compactKundaliReportHtmlForPdf,
  generateKundaliReportHtml,
} from './kundaliReportHtmlGenerator';
import { getCurrentLanguage } from '../i18n/languageState';
import { translateDynamic, translateKey } from '../i18n';
import { formatSummarySignLabel } from '../utils/kundaliChartHelper';

const { KundaliPdfModule } = NativeModules;

const INTL_LOCALE_MAP = {
  en: 'en-IN',
  mr: 'mr-IN',
  hi: 'hi-IN',
  gu: 'gu-IN',
  bn: 'bn-IN',
  ta: 'ta-IN',
  te: 'te-IN',
  kn: 'kn-IN',
  ml: 'ml-IN',
  pa: 'pa-IN',
  or: 'or-IN',
  as: 'as-IN',
  ur: 'ur-PK',
};

function formatLocalizedDate(date, language = 'en') {
  const locale = INTL_LOCALE_MAP[language] || 'en-IN';
  try {
    return date.toLocaleDateString(locale, {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  } catch (err) {
    return date.toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  }
}

/**
 * Standardize exported/downloaded report filename: ${username}_kundaliReport
 */
export function getReportFileName(fullName) {
  const rawName = fullName || 'user';
  const cleanUsername = rawName
    .trim()
    .replace(/\s+/g, '_')
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .replace(/^_+|_+$/g, '');
  const prefix = /[a-zA-Z0-9]/.test(cleanUsername) ? cleanUsername : 'vidhilikhit';
  return `${prefix}_kundaliReport`;
}

export const kundaliReportPdfService = {
  /**
   * Gather complete Kundali dataset across all Flow 4 endpoints
   */
  async getReportData(profileId = null, options = {}) {
    const authState = useAuthStore.getState();
    const profileState = useProfileStore.getState();
    const kundaliState = useKundaliStore.getState();
    const language = options.language || getCurrentLanguage() || 'en';

    const activeProfileId =
      profileId ||
      profileState.activeProfileId ||
      authState.activeProfileId ||
      authState.user?.activeProfileId ||
      null;

    const user =
      profileState.activeProfile ||
      authState.user ||
      null;

    let {
      overview,
      grahas,
      bhavas,
      vargas,
      yogas,
      dasha,
      strengths,
      transits,
      kp,
      ashtakavarga,
      doshas,
      recommendations,
    } = kundaliState;

    const needsRefresh =
      Boolean(options.forceRefresh) ||
      !overview ||
      !grahas ||
      grahas.length === 0 ||
      kundaliState.fetchedLanguage !== language ||
      (activeProfileId &&
        kundaliState.fetchedProfileId &&
        kundaliState.fetchedProfileId !== activeProfileId);

    // Fetch fresh data if missing, profile changed, or app language changed
    if (needsRefresh) {
      try {
        const result = await kundaliState.fetchAllKundaliData(activeProfileId);
        if (result?.success) {
          overview = result.overview || overview;
          grahas = result.grahas || grahas;
          bhavas = result.bhavas || bhavas;
          vargas = result.vargas || vargas;
          yogas = result.yogas || yogas;
          dasha = result.dasha || dasha;
          strengths = result.strengths || strengths;
          transits = result.transits || transits;
          kp = result.kp || kp;
          ashtakavarga = result.ashtakavarga || ashtakavarga;
          doshas = result.doshas || doshas;
          recommendations = result.recommendations || recommendations;
        }
      } catch (err) {
        console.warn('[KundaliReportPdfService] fetchAllKundaliData fallback:', err.message);
      }
    }

    return {
      user,
      overview: overview || {},
      grahas: Array.isArray(grahas) ? grahas : [],
      bhavas: Array.isArray(bhavas) ? bhavas : [],
      vargas: Array.isArray(vargas) ? vargas : [],
      yogas: Array.isArray(yogas) ? yogas : [],
      dasha: dasha || {},
      strengths: strengths || {},
      transits: transits || {},
      kp: kp || {},
      ashtakavarga: ashtakavarga || {},
      doshas: doshas || {},
      recommendations: recommendations || {},
      language,
      generatedDate: formatLocalizedDate(new Date(), language),
    };
  },

  /**
   * Generate Full HTML String
   */
  async buildHtmlReport(profileId = null, options = {}) {
    const data = options.reportData || (await this.getReportData(profileId, options));
    return generateKundaliReportHtml(data, { language: data.language || getCurrentLanguage() });
  },

  /**
   * Download the complete 55-page Vedic Kundali Report directly as a PDF file
   * File name: ${username}_kundaliReport.pdf
   */
  async downloadKundaliPdf(profileId = null, options = {}) {
    const activeLang = options.reportData?.language || getCurrentLanguage() || 'en';
    const t = (key, paramsOrFallback) => translateKey(key, paramsOrFallback, activeLang);

    try {
      const data =
        options.reportData ||
        (await this.getReportData(profileId, { language: activeLang }));
      const fullName =
        data.overview?.profile?.fullName ||
        data.overview?.birthDetails?.fullName ||
        data.user?.fullName ||
        t('reports.viewer.defaultUserName', 'User');
      const fileName = getReportFileName(fullName);
      const rawHtml = generateKundaliReportHtml(data, { language: data.language || activeLang });
      const pdfHtml = compactKundaliReportHtmlForPdf(rawHtml);

      // 1. Try Native Android PDF generator & downloader (saves to device Downloads & opens)
      if (KundaliPdfModule?.downloadPdf) {
        try {
          const res = await KundaliPdfModule.downloadPdf(pdfHtml, fileName);
          if (res?.success) {
            Alert.alert(
              t('reports.viewer.pdfDownloadedTitle', 'PDF Downloaded Successfully'),
              t('reports.viewer.pdfDownloadedMsg', {
                fileName: `${fileName}.pdf`,
                defaultValue: `Kundali Report "${fileName}.pdf" has been saved to your Downloads folder.\n\nYou can view and share the PDF anytime with Vidhilikhit credentials.`,
              }),
              [{ text: t('common.ok', 'OK') }]
            );
            return {
              success: true,
              fileName: `${fileName}.pdf`,
              filePath: res.filePath,
            };
          }
        } catch (nativeErr) {
          console.warn('[KundaliReportPdfService] Native download error, trying system print dialog:', nativeErr.message);
          if (KundaliPdfModule?.printPdf) {
            try {
              await KundaliPdfModule.printPdf(pdfHtml, fileName);
              return { success: true, mode: 'printed' };
            } catch (printErr) {
              console.warn('[KundaliReportPdfService] Print fallback error:', printErr.message);
            }
          }
        }
      }

      // 2. Native print spooler fallback (when downloadPdf is unavailable)
      if (KundaliPdfModule?.printPdf) {
        try {
          await KundaliPdfModule.printPdf(pdfHtml, fileName);
          return { success: true, mode: 'print_spooler' };
        } catch (printErr) {
          console.warn('[KundaliReportPdfService] Print spooler error:', printErr.message);
        }
      }

      // 3. Try Backend PDF generation job via Flow 10 if on web/fallback
      try {
        const kundaliStore = useKundaliStore.getState();
        const job = await kundaliStore.generateFullPdfReport({ profileId, language: activeLang });
        if (job?.reportId) {
          // Poll for downloadUrl
          const statusRes = await kundaliStore.checkReportStatus(job.reportId);
          if (statusRes?.downloadUrl) {
            const canOpen = await Linking.canOpenURL(statusRes.downloadUrl).catch(() => false);
            if (canOpen) {
              await Linking.openURL(statusRes.downloadUrl);
              return { success: true, mode: 'url_opened', downloadUrl: statusRes.downloadUrl };
            }
          }
        }
      } catch (apiErr) {
        console.warn('[KundaliReportPdfService] Flow 10 backend PDF fallback error:', apiErr.message);
      }

      // 4. Fallback prompt
      Alert.alert(
        t('reports.viewer.exportPdfTitle', 'Export Kundali PDF'),
        t('reports.viewer.exportPdfMsg', {
          fileName: `${fileName}.pdf`,
          defaultValue: `Ready to download "${fileName}.pdf".\n\nWould you like to share the report or preview it in the app?`,
        }),
        [
          {
            text: t('reports.viewer.shareReportBtn', 'Share Report'),
            onPress: () => this.shareKundaliReport(data, profileId),
          },
          { text: t('common.ok', 'OK'), style: 'cancel' },
        ]
      );
      return { success: true, fileName: `${fileName}.pdf` };
    } catch (err) {
      console.error('[KundaliReportPdfService] downloadKundaliPdf error:', err);
      Alert.alert(
        t('reports.viewer.downloadNoticeTitle', 'Download Notice'),
        t('reports.viewer.downloadNoticeMsg', 'Could not complete PDF download. Please try again.')
      );
      return { success: false, error: err.message };
    }
  },

  /**
   * Print PDF using Android system PrintManager ("Save as PDF" dialog)
   */
  async printKundaliPdf(profileId = null, options = {}) {
    try {
      const activeLang = options.reportData?.language || getCurrentLanguage() || 'en';
      const data =
        options.reportData ||
        (await this.getReportData(profileId, { language: activeLang }));
      const fullName =
        data.overview?.profile?.fullName ||
        data.overview?.birthDetails?.fullName ||
        data.user?.fullName ||
        'User';
      const fileName = getReportFileName(fullName);
      const rawHtml = generateKundaliReportHtml(data, { language: data.language || activeLang });
      const pdfHtml = compactKundaliReportHtmlForPdf(rawHtml);

      if (KundaliPdfModule?.printPdf) {
        await KundaliPdfModule.printPdf(pdfHtml, fileName);
        return { success: true };
      }

      return await this.downloadKundaliPdf(profileId, { ...options, reportData: data });
    } catch (err) {
      console.error('[KundaliReportPdfService] printKundaliPdf error:', err);
      return { success: false, error: err.message };
    }
  },

  /**
   * Share Kundali Report PDF directly as an attached PDF file or rich Vedic summary
   */
  async shareKundaliReport(reportData = null, profileId = null) {
    try {
      const activeLang = reportData?.language || getCurrentLanguage() || 'en';
      const t = (key, paramsOrFallback) => translateKey(key, paramsOrFallback, activeLang);
      const data = reportData || (await this.getReportData(profileId, { language: activeLang }));
      const fullName =
        data.overview?.profile?.fullName ||
        data.overview?.birthDetails?.fullName ||
        data.user?.fullName ||
        t('reports.viewer.defaultUserName', 'User');
      const fileName = getReportFileName(fullName);
      const rawHtml = generateKundaliReportHtml(data, { language: data.language || activeLang });
      const pdfHtml = compactKundaliReportHtmlForPdf(rawHtml);

      // 1. Try Native Android PDF sharing (attaches actual .pdf file via FileProvider)
      if (KundaliPdfModule?.sharePdf) {
        try {
          const res = await KundaliPdfModule.sharePdf(pdfHtml, fileName);
          if (res?.success) {
            return { success: true, mode: 'native_pdf_shared', fileName: `${fileName}.pdf` };
          }
        } catch (nativeShareErr) {
          console.warn('[KundaliReportPdfService] Native share error, falling back:', nativeShareErr.message);
        }
      }

      // 2. Fallback to standard Share dialog with rich Vedic summary & official download details
      const sm = data.overview?.summary || {};
      const rashi = sm.rashi
        ? formatSummarySignLabel(sm.rashi.name || sm.rashi.english, sm.rashi.sanskrit, translateDynamic, activeLang)
        : formatSummarySignLabel(data.overview?.avakhada?.sign || 'Sagittarius', null, translateDynamic, activeLang);
      const nakshatra = translateDynamic(
        sm.nakshatra?.name || data.overview?.panchang?.nakshatra || 'Mula',
        'nakshatras'
      );
      const lagna = sm.lagna
        ? formatSummarySignLabel(sm.lagna.name || sm.lagna.english, sm.lagna.sanskrit, translateDynamic, activeLang)
        : formatSummarySignLabel(data.overview?.panchang?.ascendant || 'Pisces', null, translateDynamic, activeLang);

      const dobVal = data.overview?.birthDetails?.dob || data.overview?.profile?.birthDate || data.user?.dob || '—';
      const tobVal = data.overview?.birthDetails?.tob || data.overview?.profile?.birthTime || data.user?.tob || '—';
      const pobVal = data.overview?.birthDetails?.pob || data.overview?.birthDetails?.place || data.overview?.profile?.birthPlace || data.user?.pob || '—';

      const message = `${t('reports.viewer.shareReportHeader', '🕉️ VIDHILIKHIT VEDIC KUNDALI REPORT')}
📄 ${t('reports.viewer.shareFileLabel', 'File')}: ${fileName}.pdf
━━━━━━━━━━━━━━━━━━━━━━━━━━━━
👤 ${t('reports.viewer.name', 'Name')}: ${fullName}
📅 ${t('reports.viewer.dob', 'DOB')}: ${dobVal}
⏰ ${t('reports.viewer.tob', 'TOB')}: ${tobVal}
📍 ${t('reports.viewer.pob', 'POB')}: ${pobVal}

✨ ${t('reports.viewer.shareProfileHeader', 'ASTROLOGICAL PROFILE')}:
• ${t('reports.viewer.ascendantLagna', 'Ascendant (Lagna)')}: ${lagna}
• ${t('reports.viewer.moonSignRashi', 'Moon Sign (Rashi)')}: ${rashi}
• ${t('reports.viewer.birthStarNakshatra', 'Birth Star (Nakshatra)')}: ${nakshatra}

📜 ${t('reports.viewer.shareFooter', 'Authentic Lahiri Ayanamsha 55-Page Report by VIDHILIKHIT')}
🔗 ${t('reports.viewer.shareDownloadFull', 'Download full PDF')}: https://www.vidhilikhit.net/reports/${fileName}.pdf`;

      await Share.share({
        title: `${fileName}.pdf - ${t('common.appName', 'VIDHILIKHIT')}`,
        message,
      });
      return { success: true, mode: 'text_shared' };
    } catch (err) {
      console.error('[KundaliReportPdfService] shareKundaliReport error:', err);
      return { success: false, error: err.message };
    }
  },

  /**
   * Alias for backward compatibility: Open printable report / trigger download
   */
  async openPrintableReport(profileId = null) {
    return await this.downloadKundaliPdf(profileId);
  },
};

export default kundaliReportPdfService;
