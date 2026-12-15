/**
 * Shared Vidhilikhit Report HTML/CSS Builder & Native PDF Download/Share Helper
 * Keeps the exact Vedic parchment, deep-teal & antique-gold format consistent
 * across Kundali, Matchmaking, and Numerology PDF/WebView reports.
 */

import { Alert, Linking, NativeModules, Share } from 'react-native';
import { VIDHILIKHIT_LOGO_BASE64 } from '../assets/images/vidhilikhitLogoBase64';
import { compactKundaliReportHtmlForPdf } from './kundaliReportHtmlGenerator';
import { getCurrentLanguage } from '../i18n/languageState';
import { translateKey } from '../i18n';

const getKundaliPdfModule = () => NativeModules?.KundaliPdfModule;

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

export function escapeHtml(str) {
  if (str === null || str === undefined) return '';
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

export function formatLocalizedReportDate(date = new Date(), language = 'en') {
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

export function sanitizeReportFileName(rawName, suffix = 'report') {
  const base = String(rawName || 'vidhilikhit')
    .trim()
    .replace(/\s+/g, '_')
    .replace(/[^a-zA-Z0-9_-]/g, '')
    .replace(/^_+|_+$/g, '');
  const prefix = /[a-zA-Z0-9]/.test(base) ? base : 'vidhilikhit';
  return `${prefix}_${suffix}`;
}

export function renderReportCoverPage({
  appName = 'V I D H I L I K H I T',
  subtitleSpaced = 'V E D I C  A S T R O L O G Y  R E P O R T',
  mainTitle,
  metaText,
  generatedPill,
  urlFooter = 'WWW.VIDHILIKHIT.NET · YOUR TRUSTED ASTROLOGY PARTNER',
  footerLeft,
  totalPages,
  pageOfText,
  extraBadgesHtml = '',
}) {
  return `
  <div class="report-page cover-page" data-section="cover">
    <div style="margin: auto 0;">
      <div class="cover-logo-ring">
        <img src="${VIDHILIKHIT_LOGO_BASE64}" alt="Vidhilikhit Logo" />
      </div>
      <div class="cover-brand-top">${escapeHtml(appName)}</div>
      <div class="cover-report-subtitle">${escapeHtml(subtitleSpaced)}</div>
      <h1 class="cover-main-title">${escapeHtml(mainTitle)}</h1>
      <div class="cover-divider-dots"></div>
      <p class="cover-birth-meta">${escapeHtml(metaText)}</p>
      ${extraBadgesHtml}
      <div class="cover-generated-pill">${escapeHtml(generatedPill)}</div>
      <div class="cover-url-footer">${escapeHtml(urlFooter)}</div>
    </div>
    ${renderReportPageFooter({ footerLeft, pageNumber: 1, totalPages, pageOfText })}
  </div>`;
}

export function renderReportPageHeader({
  appName = 'VIDHILIKHIT',
  headerSub,
  subjectName,
  generatedDate,
  sectionNum,
  sectionTitle,
}) {
  return `
    <div class="report-header">
      <div class="report-header-left">
        <img src="${VIDHILIKHIT_LOGO_BASE64}" class="header-logo-img" alt="Logo" />
        <span class="report-logo-text">${escapeHtml(appName)}</span>
        <span class="report-header-divider">|</span>
        <span class="report-header-sub">${escapeHtml(headerSub)}</span>
      </div>
      <div class="report-header-right">
        <span>${escapeHtml(subjectName)}</span>
        <span class="report-header-dot">•</span>
        <span>${escapeHtml(generatedDate)}</span>
      </div>
    </div>
    <div class="section-title-bar">
      <div class="section-badge">${escapeHtml(sectionNum)}</div>
      <div class="section-title-text">${escapeHtml(sectionTitle)}</div>
    </div>`;
}

export function renderReportPageFooter({ footerLeft, pageNumber, totalPages, pageOfText }) {
  const rightText =
    pageOfText || `Page ${pageNumber} of ${totalPages}`;
  return `
    <div class="report-footer">
      <div class="report-footer-left">
        ${escapeHtml(footerLeft)}
      </div>
      <div class="report-footer-right">
        ${escapeHtml(rightText)}
      </div>
    </div>`;
}

export function renderKeyValueRows(rows = []) {
  return rows
    .filter((row) => row && row.value !== undefined && row.value !== null && String(row.value).trim() !== '')
    .map(
      (row) => `
      <tr>
        <td class="cell-label" style="width: 36%;">${escapeHtml(row.label)}</td>
        <td class="cell-value">${escapeHtml(row.value)}</td>
      </tr>`
    )
    .join('');
}

export function renderBulletList(items = []) {
  const list = Array.isArray(items) ? items.filter(Boolean) : [];
  if (list.length === 0) return '<p class="muted-note">—</p>';
  return `<ul class="vedic-bullets">${list
    .map((item) => `<li>${escapeHtml(typeof item === 'string' ? item : JSON.stringify(item))}</li>`)
    .join('')}</ul>`;
}

export function getSharedReportCss() {
  return `
    @import url('https://fonts.googleapis.com/css2?family=Cinzel:wght@600;700;800;900&family=Inter:wght@400;500;600;700;800&display=swap');

    * { box-sizing: border-box; margin: 0; padding: 0; }

    body {
      font-family: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background-color: #F8F5EE;
      color: #212529;
      line-height: 1.48;
      font-size: 12.5px;
      -webkit-font-smoothing: antialiased;
    }

    @page {
      size: A4 portrait;
      margin: 10mm 12mm 12mm 12mm;
    }

    @media print {
      body { background-color: #FFFFFF; }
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
      .no-print { display: none !important; }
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

    .cover-page {
      justify-content: center;
      align-items: center;
      text-align: center;
      background: radial-gradient(circle at center, #FFFDF9 0%, #FAF5E8 100%);
      padding: 25mm 20mm;
    }
    .cover-logo-ring {
      width: 96px;
      height: 96px;
      margin: 0 auto 20px auto;
      border: 2px solid #C89D58;
      border-radius: 50%;
      padding: 6px;
      background: #FFFDF8;
      display: flex;
      align-items: center;
      justify-content: center;
      box-shadow: 0 4px 14px rgba(179, 130, 28, 0.18);
    }
    .cover-logo-ring img {
      width: 78px;
      height: 78px;
      object-fit: contain;
      border-radius: 50%;
    }
    .cover-brand-top {
      font-family: 'Cinzel', Georgia, serif;
      font-size: 16px;
      font-weight: 800;
      letter-spacing: 5px;
      color: #B3821C;
      margin-bottom: 6px;
    }
    .cover-report-subtitle {
      font-size: 10px;
      letter-spacing: 3px;
      color: #666;
      text-transform: uppercase;
      margin-bottom: 24px;
    }
    .cover-main-title {
      font-family: 'Cinzel', Georgia, serif;
      font-size: 28px;
      font-weight: 800;
      color: #113630;
      line-height: 1.25;
      margin-bottom: 14px;
    }
    .cover-divider-dots {
      width: 72px;
      height: 2px;
      background: linear-gradient(90deg, transparent, #C89D58, transparent);
      margin: 14px auto;
    }
    .cover-birth-meta {
      font-size: 13px;
      color: #4A3E2A;
      font-weight: 600;
      margin-bottom: 18px;
    }
    .cover-generated-pill {
      display: inline-block;
      background: #113630;
      color: #FFF8E7;
      border: 1px solid #C89D58;
      font-size: 10px;
      font-weight: 700;
      letter-spacing: 1.2px;
      padding: 7px 18px;
      border-radius: 20px;
      margin-bottom: 18px;
    }
    .cover-url-footer {
      font-size: 10px;
      letter-spacing: 1.5px;
      color: #8A6B29;
      font-weight: 700;
    }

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
    .report-header-divider { color: #C89D58; margin: 0 6px; }
    .header-logo-img {
      width: 20px;
      height: 20px;
      object-fit: contain;
      border-radius: 4px;
      margin-right: 6px;
      vertical-align: middle;
      display: inline-block;
    }
    .report-header-dot { margin: 0 6px; color: #C89D58; }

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

    .section-title-bar {
      display: flex;
      align-items: center;
      gap: 12px;
      margin-bottom: 14px;
      padding-bottom: 6px;
      border-bottom: 1.5px solid #E2D9C4;
    }
    .section-badge {
      font-weight: 800;
      font-size: 13px;
      color: #FFFFFF;
      background: #B3821C;
      padding: 4px 10px;
      border-radius: 14px;
    }
    .section-title-text {
      font-size: 17px;
      font-weight: 800;
      color: #113630;
      letter-spacing: 0.3px;
    }
    .sub-section-title {
      font-size: 13px;
      font-weight: 800;
      color: #212529;
      margin: 12px 0 8px 0;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .sub-section-title::before {
      content: '';
      display: inline-block;
      width: 4px;
      height: 15px;
      background: #B3821C;
      border-radius: 2px;
    }

    table.vedic-table {
      width: 100%;
      border-collapse: collapse;
      margin-bottom: 12px;
      font-size: 11px;
    }
    table.vedic-table th {
      background: #1A3B36;
      color: #FFF8E7;
      font-weight: 700;
      padding: 7px 9px;
      text-align: left;
      font-size: 10px;
      letter-spacing: 0.4px;
      text-transform: uppercase;
    }
    table.vedic-table td {
      padding: 6px 9px;
      border-bottom: 1px dashed #E0D5BC;
      color: #212529;
      vertical-align: top;
    }
    .cell-label {
      font-weight: 700;
      color: #5C4728;
      text-transform: uppercase;
      font-size: 10px;
    }
    .cell-value {
      font-weight: 600;
      color: #111;
    }

    .grid-2col {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 12px;
    }
    .grid-3col {
      display: grid;
      grid-template-columns: 1fr 1fr 1fr;
      gap: 10px;
    }
    .card-bordered {
      border: 1px solid #E2D3B2;
      border-radius: 8px;
      padding: 11px 12px;
      background: #FFFCF4;
      margin-bottom: 10px;
    }
    .card-bordered-title {
      font-size: 12.5px;
      font-weight: 800;
      color: #113630;
      margin-bottom: 5px;
    }
    .badge-pill-active {
      background: #B3821C;
      color: #FFFFFF;
      font-size: 9px;
      font-weight: 800;
      padding: 2px 8px;
      border-radius: 10px;
      display: inline-block;
    }
    .badge-pill-success {
      background: #E8F5E9;
      color: #2E7D32;
      font-size: 9.5px;
      font-weight: 800;
      padding: 2px 9px;
      border-radius: 12px;
      border: 1px solid #C8E6C9;
      display: inline-block;
    }
    .badge-pill-danger {
      background: #FFECEC;
      color: #C62828;
      font-size: 9.5px;
      font-weight: 800;
      padding: 2px 9px;
      border-radius: 12px;
      border: 1px solid #FFCDD2;
      display: inline-block;
    }
    .advisory-box {
      border: 1px solid #C89D58;
      border-left: 4px solid #113630;
      background: #FFF8E7;
      border-radius: 6px;
      padding: 9px 11px;
      margin: 8px 0 10px 0;
      font-size: 11px;
      color: #3B2E1E;
    }
    .vedic-bullets {
      padding-left: 16px;
      margin: 4px 0 6px 0;
    }
    .vedic-bullets li {
      font-size: 11px;
      color: #2C2418;
      margin-bottom: 4px;
      line-height: 1.45;
    }
    .letter-grid {
      display: flex;
      flex-wrap: wrap;
      gap: 6px;
      margin: 8px 0 10px 0;
    }
    .letter-chip {
      border: 1px solid #C89D58;
      background: #FFF8E7;
      border-radius: 6px;
      padding: 4px 8px;
      text-align: center;
      min-width: 34px;
    }
    .letter-chip-char {
      display: block;
      font-weight: 800;
      font-size: 12px;
      color: #113630;
    }
    .letter-chip-val {
      display: block;
      font-size: 10px;
      font-weight: 700;
      color: #B3821C;
    }
    .chart-box-large {
      border: 1px solid #E2D3B2;
      border-radius: 8px;
      padding: 10px;
      background: #FFFDF8;
      text-align: center;
    }
    .single-chart-page-title {
      font-size: 13px;
      font-weight: 800;
      color: #113630;
      margin-bottom: 6px;
    }
    .muted-note {
      font-size: 11px;
      color: #6E614C;
    }
  `;
}

/**
 * Shared PDF download helper using native Android PDF generator (KundaliPdfModule)
 * with print spooler and optional backend downloadUrl fallback.
 */
export async function executeReportPdfDownload({
  html,
  fileName,
  reportLabel = 'Vedic Report',
  activeLang = getCurrentLanguage() || 'en',
  backendPdfStatusFn = null,
}) {
  const t = (key, paramsOrFallback) => translateKey(key, paramsOrFallback, activeLang);
  try {
    const pdfHtml = compactKundaliReportHtmlForPdf(html);
    const kundaliPdfModule = getKundaliPdfModule();

    if (kundaliPdfModule?.downloadPdf) {
      try {
        const res = await kundaliPdfModule.downloadPdf(pdfHtml, fileName);
        if (res?.success) {
          Alert.alert(
            t('reports.viewer.pdfDownloadedTitle', 'PDF Downloaded Successfully'),
            t('reports.viewer.pdfDownloadedMsg', {
              fileName: `${fileName}.pdf`,
              defaultValue: `${reportLabel} "${fileName}.pdf" has been saved to your Downloads folder.`,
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
        console.warn(`[ReportPdfHelper] Native download error (${fileName}):`, nativeErr.message);
      }
    }

    if (kundaliPdfModule?.printPdf) {
      try {
        await kundaliPdfModule.printPdf(pdfHtml, fileName);
        return { success: true, mode: 'print_spooler', fileName: `${fileName}.pdf` };
      } catch (printErr) {
        console.warn(`[ReportPdfHelper] Print spooler fallback error (${fileName}):`, printErr.message);
      }
    }

    if (typeof backendPdfStatusFn === 'function') {
      try {
        const statusRes = await backendPdfStatusFn();
        const url = statusRes?.downloadUrl || statusRes?.data?.downloadUrl;
        if (url) {
          const canOpen = await Linking.canOpenURL(url).catch(() => false);
          if (canOpen) {
            await Linking.openURL(url);
            return { success: true, mode: 'url_opened', downloadUrl: url };
          }
        }
      } catch (apiErr) {
        console.warn(`[ReportPdfHelper] Backend PDF fallback error (${fileName}):`, apiErr.message);
      }
    }

    Alert.alert(
      t('reports.viewer.downloadNoticeTitle', 'Download Notice'),
      t('reports.viewer.downloadNoticeMsg', 'Could not complete PDF download. Please try again.')
    );
    return { success: false, error: 'PDF download unavailable' };
  } catch (err) {
    console.error(`[ReportPdfHelper] executeReportPdfDownload error (${fileName}):`, err);
    Alert.alert(
      t('reports.viewer.downloadNoticeTitle', 'Download Notice'),
      t('reports.viewer.downloadNoticeMsg', 'Could not complete PDF download. Please try again.')
    );
    return { success: false, error: err.message };
  }
}

/**
 * Shared PDF share helper using native Android FileProvider share (KundaliPdfModule.sharePdf)
 * with React Native text/link Share.share fallback.
 */
export async function executeReportPdfShare({
  html,
  fileName,
  shareTitle,
  shareMessage,
  shareUrl,
}) {
  try {
    const pdfHtml = compactKundaliReportHtmlForPdf(html);
    const kundaliPdfModule = getKundaliPdfModule();

    if (kundaliPdfModule?.sharePdf) {
      try {
        const res = await kundaliPdfModule.sharePdf(pdfHtml, fileName);
        if (res?.success) {
          return {
            success: true,
            mode: 'native_pdf_shared',
            fileName: `${fileName}.pdf`,
          };
        }
      } catch (nativeErr) {
        console.warn(`[ReportPdfHelper] Native share error (${fileName}), falling back:`, nativeErr.message);
      }
    }

    await Share.share({
      title: shareTitle || `${fileName}.pdf`,
      message: shareMessage,
      url: shareUrl,
    });
    return { success: true, mode: 'text_shared' };
  } catch (err) {
    console.error(`[ReportPdfHelper] executeReportPdfShare error (${fileName}):`, err);
    return { success: false, error: err.message };
  }
}
