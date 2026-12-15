/**
 * KundaliReportViewerScreen Component
 * In-app interactive preview of the complete 55-Page Astrotalk-styled Vedic Report
 * branded exclusively for VIDHILIKHIT.
 *
 * Features:
 * - Antique parchment background & golden flourishes
 * - Section navigation tabs
 * - Complete tables, cards, badges, and North Indian chart
 * - 1-tap "Download / Print PDF" and "Share Kundali"
 */

import React, { useState, useEffect, useCallback, useMemo } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  ScrollView,
  StatusBar,
  ActivityIndicator,
  Alert,
  Image,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { images } from '../../assets/images';
import colors from '../../theme/colors';
import { fontFamilies } from '../../theme/typography';
import { vw, vh, rem } from '../../theme/responsive';
import {
  IconArrowLeft,
  IconDownload,
  IconShare,
  IconSparkles,
  IconCheckmark,
} from '../../components/common/VedicIcons';
import VedicKundaliChartOverlay from '../../components/kundali/VedicKundaliChartOverlay';
import kundaliReportPdfService, { getReportFileName } from '../../services/kundaliReportPdfService';
import {
  compactKundaliReportHtmlForWebView,
  generateKundaliReportHtml,
} from '../../services/kundaliReportHtmlGenerator';
import { WebView } from 'react-native-webview';
import { useTranslation } from '../../i18n';
import {
  formatSummarySignLabel,
  getLocalizedPlanetName,
  getLocalizedSignName,
} from '../../utils/kundaliChartHelper';

const SECTIONS = [
  { id: 'all', labelKey: 'reports.sections.all' },
  { id: 'cover', labelKey: 'reports.sections.cover' },
  { id: 'basic', labelKey: 'reports.sections.basic' },
  { id: 'charts', labelKey: 'reports.sections.charts' },
  { id: 'planets', labelKey: 'reports.sections.planets' },
  { id: 'dasha', labelKey: 'reports.sections.dasha' },
  { id: 'shadbala', labelKey: 'reports.sections.shadbala' },
  { id: 'kp', labelKey: 'reports.sections.kp' },
  { id: 'ashtakvarga', labelKey: 'reports.sections.ashtakvarga' },
  { id: 'vargas', labelKey: 'reports.sections.vargas' },
  { id: 'yogas', labelKey: 'reports.sections.yogas' },
  { id: 'remedies', labelKey: 'reports.sections.remedies' },
  { id: 'doshas', labelKey: 'reports.sections.doshas' },
];

export const KundaliReportViewerScreen = ({ navigation, route }) => {
  const insets = useSafeAreaInsets();
  const { t, td, language } = useTranslation();
  const [activeSection, setActiveSection] = useState('all');
  const [isLoading, setIsLoading] = useState(true);
  const [reportData, setReportData] = useState(null);
  const [reportHtml, setReportHtml] = useState('');
  const [loadError, setLoadError] = useState('');
  const [webViewLoaded, setWebViewLoaded] = useState(false);
  const [isDownloading, setIsDownloading] = useState(false);
  const [isSharing, setIsSharing] = useState(false);

  const loadData = useCallback(async () => {
    try {
      setIsLoading(true);
      setLoadError('');
      const data = await kundaliReportPdfService.getReportData(route?.params?.profileId, {
        language,
      });
      const html = generateKundaliReportHtml(data, { language: data.language || language });
      console.info('[KundaliReportViewer] Generated report HTML:', {
        length: html.length,
        language: data.language || language,
        pages: (html.match(/class="report-page/g) || []).length,
      });
      setReportData(data);
      setReportHtml(html);
    } catch (err) {
      console.warn('[KundaliReportViewer] loadData error:', err.message);
      setLoadError(err.message || t('reports.viewer.loadError'));
    } finally {
      setIsLoading(false);
    }
  }, [route?.params?.profileId, language, t]);

  useEffect(() => {
    loadData();
  }, [loadData]);

  const webViewHtml = useMemo(() => {
    if (!reportHtml) return '';

    const withMobileTableWrappers = reportHtml
      .replace(/<table(\b[^>]*)>/gi, '<div class="mobile-table-wrap"><table$1>')
      .replace(/<\/table>/gi, '</table></div>');

    const responsiveHtml = withMobileTableWrappers.replace(
      '</head>',
      `<style id="in-app-report-styles">
        html, body {
          width: 100% !important;
          max-width: 100vw !important;
          min-height: 100%;
          margin: 0 !important;
          padding: 0 !important;
          overflow-x: hidden !important;
          background-color: #F4EFE4 !important;
          font-size: 14px !important;
          line-height: 1.55 !important;
          color: #211A0E !important;
          -webkit-text-size-adjust: 100%;
        }
        .screen-action-bar { display: none !important; }
        .report-page {
          display: flex !important;
          flex-direction: column !important;
          visibility: visible !important;
          box-sizing: border-box !important;
          width: calc(100% - 16px) !important;
          max-width: 100% !important;
          min-height: 0 !important;
          height: auto !important;
          margin: 10px 8px 12px 8px !important;
          padding: 16px 14px !important;
          border-radius: 12px !important;
          border: 1.2px solid #C88A24 !important;
          box-shadow: 0 2px 8px rgba(33, 26, 14, 0.1) !important;
          background: #FBE8B9 !important;
          overflow: visible !important;
        }
        .report-page * {
          visibility: visible !important;
          box-sizing: border-box !important;
          overflow-wrap: break-word;
          word-wrap: break-word;
        }
        .cover-page {
          padding: 26px 16px !important;
        }
        .cover-brand-top {
          font-size: 15px !important;
          letter-spacing: 3px !important;
        }
        .cover-report-subtitle {
          font-size: 12px !important;
          letter-spacing: 2px !important;
          margin-bottom: 16px !important;
        }
        .cover-main-title {
          font-size: 24px !important;
          line-height: 1.25 !important;
        }
        .cover-birth-meta {
          font-size: 13.5px !important;
          line-height: 1.5 !important;
          margin-bottom: 18px !important;
          font-weight: 600 !important;
        }
        .cover-generated-pill {
          font-size: 11.5px !important;
          padding: 8px 18px !important;
          margin-bottom: 18px !important;
          max-width: 100% !important;
        }
        .cover-url-footer {
          font-size: 10.5px !important;
          letter-spacing: 1.5px !important;
        }
        .report-header, .report-footer {
          flex-wrap: wrap !important;
          gap: 6px !important;
          font-size: 11px !important;
        }
        .section-title-bar {
          flex-wrap: wrap !important;
          gap: 8px !important;
          margin-bottom: 12px !important;
        }
        .section-title-text {
          font-size: 16px !important;
          line-height: 1.3 !important;
          flex: 1 1 auto !important;
        }
        .sub-section-title {
          font-size: 14px !important;
          font-weight: 800 !important;
          color: #1A3B36 !important;
          margin: 14px 0 8px 0 !important;
        }
        .grid-2col, .grid-3col {
          display: grid !important;
          grid-template-columns: 1fr !important;
          gap: 10px !important;
        }
        .card-bordered {
          padding: 14px 12px !important;
          border-radius: 10px !important;
          background: #F7DCA5 !important;
          border-color: #C89D58 !important;
        }
        .card-bordered-title {
          font-size: 14.5px !important;
          font-weight: 700 !important;
          line-height: 1.35 !important;
        }
        .card-bordered p, .card-bordered div, .report-page p, .report-page li {
          font-size: 13.5px !important;
          line-height: 1.55 !important;
          font-weight: 500 !important;
          color: #2C2418 !important;
        }
        .mobile-table-wrap {
          width: 100% !important;
          max-width: 100% !important;
          overflow-x: auto !important;
          -webkit-overflow-scrolling: touch !important;
          margin-bottom: 12px !important;
          border-radius: 8px !important;
          border: 1px solid #E5D7BA !important;
        }
        .mobile-table-wrap table.vedic-table {
          margin-bottom: 0 !important;
          width: 100% !important;
          min-width: 100% !important;
          border-collapse: collapse !important;
          font-size: 12.5px !important;
        }
        table.vedic-table th {
          background: #1A3B36 !important;
          color: #FFF8E7 !important;
          font-size: 11px !important;
          font-weight: 700 !important;
          padding: 8px 8px !important;
          white-space: nowrap !important;
        }
        table.vedic-table td {
          font-size: 12.5px !important;
          font-weight: 500 !important;
          padding: 8px 8px !important;
          line-height: 1.4 !important;
          vertical-align: top !important;
          word-break: break-word !important;
          min-width: 70px;
          background: #FBE8B9 !important;
        }
        table.vedic-table tr:nth-child(even) td {
          background: #F7DCA5 !important;
        }
        .cell-label {
          font-size: 11px !important;
          font-weight: 700 !important;
          color: #5C4728 !important;
          white-space: nowrap !important;
        }
        .cell-value {
          font-size: 12.5px !important;
          font-weight: 600 !important;
          color: #1A3B36 !important;
        }
        .chart-box-large {
          padding: 12px 8px !important;
          width: 100% !important;
          max-width: 100% !important;
        }
        .single-chart-page-title {
          font-size: 15px !important;
          font-weight: 800 !important;
        }
        img, svg {
          max-width: 100% !important;
          height: auto !important;
        }
        .consult-cta-box {
          padding: 16px 12px !important;
        }
        .consult-cta-box > div {
          flex-wrap: wrap !important;
        }
      </style></head>`
    );

    return compactKundaliReportHtmlForWebView(responsiveHtml);
  }, [reportHtml]);

  const handleDownloadPdf = async () => {
    if (isDownloading) return;
    try {
      setIsDownloading(true);
      await kundaliReportPdfService.downloadKundaliPdf(route?.params?.profileId, {
        reportData,
      });
    } catch (err) {
      console.error('Download PDF error:', err);
      Alert.alert(t('reports.viewer.downloadErrorTitle'), t('reports.viewer.downloadErrorMsg'));
    } finally {
      setIsDownloading(false);
    }
  };

  const handleShare = async () => {
    if (isSharing) return;
    try {
      setIsSharing(true);
      const res = await kundaliReportPdfService.shareKundaliReport(
        reportData,
        route?.params?.profileId
      );
      if (res && res.success === false) {
        Alert.alert(
          t('reports.viewer.downloadNoticeTitle', 'Share Notice'),
          t('reports.viewer.downloadNoticeMsg', 'Could not share PDF report. Please try again.')
        );
      }
    } catch (err) {
      console.error('Share PDF error:', err);
      Alert.alert(
        t('reports.viewer.downloadNoticeTitle', 'Share Notice'),
        t('reports.viewer.downloadNoticeMsg', 'Could not share PDF report. Please try again.')
      );
    } finally {
      setIsSharing(false);
    }
  };

  const pr = reportData?.overview?.profile || {};
  const bd = reportData?.overview?.birthDetails || {};
  const sm = reportData?.overview?.summary || {};
  const pc = reportData?.overview?.panchang || {};
  const av = reportData?.overview?.avakhada || {};

  const locPlanet = (val) => getLocalizedPlanetName(val, language, td);
  const locSign = (val) => getLocalizedSignName(val, language, td);
  const locTerm = (val, ns = null) => {
    if (val === null || val === undefined || val === '') return '—';
    const str = String(val).trim();
    if (!str || str === '—') return '—';
    const translated = td(str, ns);
    if (translated && translated !== str) return translated;
    const signLoc = locSign(str);
    return signLoc !== str ? signLoc : locPlanet(str);
  };
  const locDignity = (dig) => {
    const raw = String(dig || '').trim();
    const lower = raw.toLowerCase();
    if (lower === 'exalted') return t('reports.viewer.dignityExalted');
    if (lower === 'debilitated') return t('reports.viewer.dignityDebilitated');
    if (lower === 'own sign') return t('reports.viewer.dignityOwnSign');
    if (lower === 'friendly') return t('reports.viewer.dignityFriendly');
    if (lower === 'neutral') return t('reports.viewer.dignityNeutral');
    if (lower === 'enemy') return t('reports.viewer.dignityEnemy');
    return td(raw);
  };

  const fullName =
    pr.fullName ||
    bd.fullName ||
    reportData?.user?.fullName ||
    t('reports.viewer.defaultUserName');
  const fileName = getReportFileName(fullName);

  const dob =
    pr.birthDate ||
    bd.dob ||
    bd.birthDateISO ||
    reportData?.user?.dob ||
    '—';
  const tob =
    pr.birthTime ||
    bd.tob ||
    bd.birthTime24h ||
    reportData?.user?.tob ||
    '—';
  const pob =
    pr.birthPlace ||
    bd.place ||
    bd.pob ||
    reportData?.user?.pob ||
    '—';

  const rashi = sm.rashi
    ? formatSummarySignLabel(sm.rashi.name || sm.rashi.english, sm.rashi.sanskrit, td, language)
    : formatSummarySignLabel(av.rashi || 'Capricorn', null, td, language);
  const lagna = sm.lagna
    ? formatSummarySignLabel(sm.lagna.name || sm.lagna.english, sm.lagna.sanskrit, td, language)
    : formatSummarySignLabel(pc.ascendant || 'Cancer', null, td, language);
  const nakshatra = sm.nakshatra
    ? `${locTerm(sm.nakshatra.name, 'nakshatras')}${sm.nakshatra.pada ? ` (${t('kundali.pada')} ${sm.nakshatra.pada})` : ''}`
    : locTerm(pc.nakshatra || 'Shravana', 'nakshatras');

  const SIGN_NAME_MAP = {
    aries: 1, mesha: 1, taurus: 2, vrishabha: 2, gemini: 3, mithuna: 3,
    cancer: 4, karka: 4, leo: 5, simha: 5, virgo: 6, kanya: 6,
    libra: 7, tula: 7, scorpio: 8, vrischika: 8, sagittarius: 9, dhanu: 9,
    capricorn: 10, makara: 10, aquarius: 11, kumbha: 11, pisces: 12, meena: 12,
  };

  const lagnaSignNum =
    Number(sm.lagna?.signNumber) ||
    Number(reportData?.overview?.chart?.ascendantSign?.signNumber) ||
    (sm.lagna?.english ? SIGN_NAME_MAP[sm.lagna.english.toLowerCase()] : 4) ||
    4;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" backgroundColor="#0D2E28" />

      {/* Top Header */}
      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={() => navigation.goBack()}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <IconArrowLeft size={rem(20)} color="#FBF8F1" />
        </TouchableOpacity>

        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle}>{t('reports.viewerTitle')}</Text>
          <Text style={styles.headerSubtitle}>{fileName}.pdf</Text>
        </View>

        <View style={styles.headerActions}>
          <TouchableOpacity
            style={styles.headerActionBtn}
            onPress={handleShare}
            disabled={isSharing || isLoading}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            {isSharing ? (
              <ActivityIndicator size="small" color="#FBF8F1" />
            ) : (
              <IconShare size={rem(18)} color="#FBF8F1" />
            )}
          </TouchableOpacity>
          <TouchableOpacity
            style={styles.headerActionBtn}
            onPress={handleDownloadPdf}
            disabled={isDownloading || isLoading}
            hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
          >
            {isDownloading ? (
              <ActivityIndicator size="small" color="#FBF8F1" />
            ) : (
              <IconDownload size={rem(18)} color="#FBF8F1" />
            )}
          </TouchableOpacity>
        </View>
      </View>

      {/* Section Filter Pills */}
      <View style={styles.sectionTabsWrap}>
        <ScrollView
          horizontal
          showsHorizontalScrollIndicator={false}
          contentContainerStyle={styles.sectionTabsScroll}
        >
          {SECTIONS.map((sec) => {
            const isSelected = activeSection === sec.id;
            return (
              <TouchableOpacity
                key={sec.id}
                style={[styles.sectionPill, isSelected && styles.sectionPillActive]}
                onPress={() => setActiveSection(sec.id)}
              >
                <Text
                  style={[
                    styles.sectionPillText,
                    isSelected && styles.sectionPillTextActive,
                  ]}
                >
                  {t(sec.labelKey)}
                </Text>
              </TouchableOpacity>
            );
          })}
        </ScrollView>
      </View>

      {/* Main Content Area */}
      {isLoading ? (
        <View style={styles.loadingContainer}>
          <ActivityIndicator size="large" color="#C89D58" />
          <Text style={styles.loadingText}>{t('reports.compilingReport')}</Text>
        </View>
      ) : activeSection === 'all' ? (
        <View style={styles.fullReportContainer}>
          {reportHtml ? (
            <>
              <WebView
                style={styles.fullReportWebView}
                source={{
                  html: webViewHtml,
                  baseUrl: 'https://www.vidhilikhit.net',
                }}
                originWhitelist={['*']}
                javaScriptEnabled
                domStorageEnabled
                showsVerticalScrollIndicator={false}
                onLoadStart={(event) => {
                  console.info('[KundaliReportViewer] WebView load start:', event.nativeEvent?.url);
                  setWebViewLoaded(false);
                }}
                onLoadEnd={(event) => {
                  console.info('[KundaliReportViewer] WebView load end:', event.nativeEvent?.url);
                  setWebViewLoaded(true);
                }}
                injectedJavaScript={`(function(){window.ReactNativeWebView.postMessage(JSON.stringify({pages:document.querySelectorAll('.report-page').length,textLength:(document.body.innerText||'').length,htmlLength:document.documentElement.outerHTML.length}));})();true;`}
                onMessage={(event) => {
                  try {
                    const metrics = JSON.parse(event.nativeEvent.data);
                    console.info('[KundaliReportViewer] WebView report metrics:', metrics);
                    if (metrics.pages === 0 || metrics.textLength === 0) {
                      setLoadError('The report HTML loaded without page content.');
                    }
                  } catch (error) {
                    console.warn('[KundaliReportViewer] Invalid WebView metrics:', error.message);
                  }
                }}
                onRenderProcessGone={() => {
                  setWebViewLoaded(false);
                  setLoadError('The report viewer stopped unexpectedly. Reopen this report to try again.');
                }}
                onError={(event) => {
                  const message = event.nativeEvent?.description || 'Unable to display report pages.';
                  setLoadError(message);
                  console.error('[KundaliReportViewer] WebView error:', message);
                }}
                onHttpError={(event) => {
                  const status = event.nativeEvent?.statusCode;
                  setLoadError(`Report resource failed to load (${status || 'network error'}).`);
                }}
              />
              {!webViewLoaded && !loadError && (
                <View style={styles.webViewLoadingOverlay}>
                  <ActivityIndicator size="large" color="#C89D58" />
                  <Text style={styles.webViewLoadingText}>{t('reports.loadingPages')}</Text>
                </View>
              )}
              {!!loadError && (
                <View style={styles.webViewErrorOverlay}>
                  <Text style={styles.webViewErrorText}>{loadError}</Text>
                </View>
              )}
            </>
          ) : (
            <View style={styles.loadingContainer}>
              <Text style={styles.loadingText}>{loadError || t('reports.preparingReport')}</Text>
            </View>
          )}
        </View>
      ) : (
        <ScrollView
          style={styles.contentScroll}
          contentContainerStyle={[styles.contentContainer, { paddingBottom: insets.bottom + 80 }]}
          showsVerticalScrollIndicator={false}
        >
          {/* ==================== COVER SECTION ==================== */}
          {(activeSection === 'cover' || activeSection === 'all') && (
            <View style={styles.reportCard}>
              <View style={styles.coverHeader}>
                <Image
                  source={images.vidhilikhitLogo}
                  style={styles.coverLogoImage}
                  resizeMode="contain"
                />
                <Text style={styles.brandTitle}>{t('common.appName').toUpperCase()}</Text>
                <Text style={styles.brandSubtitle}>{t('reports.viewer.vedicAstrologyReport')}</Text>
                <View style={styles.fileNamePill}>
                  <Text style={styles.fileNamePillText}>📄 {fileName}.pdf</Text>
                </View>
                <View style={styles.goldDivider} />
                <Text style={styles.seekerName}>{t('reports.viewer.kundliOfTitle', { name: fullName })}</Text>
                <Text style={styles.ayanamshaTag}>{t('reports.viewer.ayanamshaEdition')}</Text>
              </View>

              <View style={styles.detailsBox}>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>{t('onboarding.dobRow')}</Text>
                  <Text style={styles.detailValue}>{dob}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>{t('onboarding.tobRow')}</Text>
                  <Text style={styles.detailValue}>{tob}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>{t('onboarding.pobRow')}</Text>
                  <Text style={styles.detailValue}>{pob}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>{t('reports.viewer.moonSignRashi')}</Text>
                  <Text style={[styles.detailValue, styles.highlightValue]}>{rashi}</Text>
                </View>
                <View style={styles.detailRow}>
                  <Text style={styles.detailLabel}>{t('reports.viewer.ascendantLagna')}</Text>
                  <Text style={[styles.detailValue, styles.highlightValue]}>{lagna}</Text>
                </View>
                <View style={[styles.detailRow, { borderBottomWidth: 0 }]}>
                  <Text style={styles.detailLabel}>{t('reports.viewer.birthStarNakshatra')}</Text>
                  <Text style={styles.detailValue}>{nakshatra}</Text>
                </View>
              </View>
            </View>
          )}

          {/* ==================== 01 BASIC DETAILS ==================== */}
          {(activeSection === 'basic' || activeSection === 'all') && (
            <View style={styles.reportCard}>
              <View style={styles.sectionHeaderRow}>
                <View style={styles.sectionBadge}><Text style={styles.sectionBadgeText}>01</Text></View>
                <Text style={styles.sectionHeading}>{t('reports.viewer.basicPanchangHeading')}</Text>
              </View>

              <Text style={styles.subHeading}>| {t('reports.viewer.panchangAtBirth')}</Text>
              <View style={styles.gridTable}>
                <View style={styles.gridRow}>
                  <Text style={styles.gridKey}>{t('reports.viewer.tithi')}</Text>
                  <Text style={styles.gridVal}>{locTerm(typeof pc.tithi === 'object' ? pc.tithi?.name || pc.tithi?.title : pc.tithi)}</Text>
                </View>
                <View style={styles.gridRow}>
                  <Text style={styles.gridKey}>{t('reports.viewer.nakshatra')}</Text>
                  <Text style={styles.gridVal}>{nakshatra}</Text>
                </View>
                <View style={styles.gridRow}>
                  <Text style={styles.gridKey}>{t('reports.viewer.yoga')}</Text>
                  <Text style={styles.gridVal}>{locTerm(typeof pc.yoga === 'object' ? pc.yoga?.name || pc.yoga?.title : pc.yoga)}</Text>
                </View>
                <View style={styles.gridRow}>
                  <Text style={styles.gridKey}>{t('reports.viewer.karana')}</Text>
                  <Text style={styles.gridVal}>{locTerm(typeof pc.karana === 'object' ? pc.karana?.name || pc.karana?.title : pc.karana)}</Text>
                </View>
                <View style={styles.gridRow}>
                  <Text style={styles.gridKey}>{t('reports.viewer.sunrise')}</Text>
                  <Text style={styles.gridVal}>{pc.sunrise || '06:02:11'}</Text>
                </View>
                <View style={styles.gridRow}>
                  <Text style={styles.gridKey}>{t('reports.viewer.sunset')}</Text>
                  <Text style={styles.gridVal}>{pc.sunset || '19:14:25'}</Text>
                </View>
              </View>

              <Text style={styles.subHeading}>| {t('reports.viewer.avakhadaChakra')}</Text>
              <View style={styles.gridTable}>
                <View style={styles.gridRow}>
                  <Text style={styles.gridKey}>{t('reports.viewer.varnaVashya')}</Text>
                  <Text style={styles.gridVal}>{locTerm(av.varna)} / {locTerm(av.vashya)}</Text>
                </View>
                <View style={styles.gridRow}>
                  <Text style={styles.gridKey}>{t('reports.viewer.yoniGana')}</Text>
                  <Text style={styles.gridVal}>{locTerm(av.yoni)} / {locTerm(av.gana || av.gan)}</Text>
                </View>
                <View style={styles.gridRow}>
                  <Text style={styles.gridKey}>{t('reports.viewer.nadiPaya')}</Text>
                  <Text style={styles.gridVal}>{locTerm(av.nadi)} / {locTerm(av.paya)}</Text>
                </View>
                <View style={styles.gridRow}>
                  <Text style={styles.gridKey}>{t('reports.viewer.rashiLord')}</Text>
                  <Text style={styles.gridVal}>{locPlanet(av.rashiLord || sm.rashi?.lord || 'Saturn')}</Text>
                </View>
              </View>
            </View>
          )}

          {/* ==================== 02 KUNDLI CHARTS ==================== */}
          {(activeSection === 'charts' || activeSection === 'all') && (
            <View style={styles.reportCard}>
              <View style={styles.sectionHeaderRow}>
                <View style={styles.sectionBadge}><Text style={styles.sectionBadgeText}>02</Text></View>
                <Text style={styles.sectionHeading}>{t('reports.viewer.birthChartsLagnaD1')}</Text>
              </View>

              <View style={styles.chartFrame}>
                <VedicKundaliChartOverlay
                  houses={reportData?.overview?.chart?.houses || []}
                  ascendantSign={lagnaSignNum}
                  grahas={reportData?.grahas || []}
                  size={260}
                />
              </View>

              <View style={styles.interpretationBox}>
                <Text style={styles.interpretationTitle}>{t('reports.viewer.ascendantInSign', { sign: lagna.replace(/\n/g, ' ') })}</Text>
                <Text style={styles.interpretationText}>
                  {t('reports.viewer.lagnaInterpretation')}
                </Text>
              </View>
            </View>
          )}

          {/* ==================== PLANETARY POSITIONS ==================== */}
          {(activeSection === 'planets' || activeSection === 'all') && (
            <View style={styles.reportCard}>
              <View style={styles.sectionHeaderRow}>
                <View style={styles.sectionBadge}><Text style={styles.sectionBadgeText}>02</Text></View>
                <Text style={styles.sectionHeading}>{t('reports.viewer.planetaryPositionsGrahas')}</Text>
              </View>

              <View style={styles.tableWrap}>
                <View style={styles.tableHeaderRow}>
                  <Text style={[styles.thCell, { flex: 1.4 }]}>{t('reports.viewer.planet')}</Text>
                  <Text style={[styles.thCell, { flex: 1.2 }]}>{t('reports.viewer.sign')}</Text>
                  <Text style={[styles.thCell, { flex: 1 }]}>{t('reports.viewer.deg')}</Text>
                  <Text style={[styles.thCell, { flex: 1.2 }]}>{t('reports.viewer.dignity')}</Text>
                </View>

                {/* Ascendant Row */}
                <View style={styles.tableDataRow}>
                  <Text style={[styles.tdCell, { flex: 1.4, fontWeight: '700' }]}>{t('reports.viewer.ascendant')}</Text>
                  <Text style={[styles.tdCell, { flex: 1.2 }]}>{locSign(sm.lagna?.name || sm.lagna?.english || 'Cancer')}</Text>
                  <Text style={[styles.tdCell, { flex: 1 }]}>{sm.lagna?.degree ? sm.lagna.degree.split(' ')[0] : "28°46'"}</Text>
                  <Text style={[styles.tdCell, { flex: 1.2, color: '#1B6A45', fontWeight: '700' }]}>{t('reports.viewer.rising')}</Text>
                </View>

                {(Array.isArray(reportData?.grahas) && reportData.grahas.length > 0 ? reportData.grahas : [
                  { planet: 'Sun', sign: 'Gemini', degree: "22°11'", dignity: 'Neutral', isRetrograde: false },
                  { planet: 'Moon', sign: 'Capricorn', degree: "19°57'", dignity: 'Neutral', isRetrograde: false },
                  { planet: 'Mars', sign: 'Scorpio', degree: "22°13'", dignity: 'Own Sign', isRetrograde: true },
                  { planet: 'Mercury', sign: 'Gemini', degree: "01°23'", dignity: 'Own Sign', isRetrograde: false },
                  { planet: 'Jupiter', sign: 'Gemini', degree: "05°03'", dignity: 'Enemy', isRetrograde: false },
                  { planet: 'Venus', sign: 'Taurus', degree: "08°48'", dignity: 'Own Sign', isRetrograde: false },
                  { planet: 'Saturn', sign: 'Taurus', degree: "15°55'", dignity: 'Friendly', isRetrograde: false },
                  { planet: 'Rahu', sign: 'Gemini', degree: "12°30'", dignity: 'Friendly', isRetrograde: true },
                  { planet: 'Ketu', sign: 'Sagittarius', degree: "12°30'", dignity: 'Friendly', isRetrograde: true },
                ]).map((g, idx) => {
                  const pName = `${locPlanet(g.planet || g.name)}${g.isRetrograde ? ' [R]' : ''}`;
                  const pSign = locSign(g.sign || g.rashiName || '—');
                  const pDeg = g.degree ? g.degree.split(' ')[0] : (g.longitudeDegrees !== undefined ? `${g.longitudeDegrees.toFixed(1)}°` : '—');
                  const rawDignity = g.dignity || (g.isOwnSign ? 'Own Sign' : g.isExalted ? 'Exalted' : g.isDebilitated ? 'Debilitated' : 'Neutral');
                  const isAuspicious = rawDignity === 'Exalted' || rawDignity === 'Own Sign' || rawDignity === 'Friendly';
                  const pDignity = locDignity(rawDignity);

                  return (
                    <View key={idx} style={[styles.tableDataRow, idx % 2 === 1 && styles.tableRowAlt]}>
                      <Text style={[styles.tdCell, { flex: 1.4, fontWeight: '700' }]}>{pName}</Text>
                      <Text style={[styles.tdCell, { flex: 1.2 }]}>{pSign}</Text>
                      <Text style={[styles.tdCell, { flex: 1 }]}>{pDeg}</Text>
                      <Text style={[styles.tdCell, { flex: 1.2, color: isAuspicious ? '#1B6A45' : '#495057', fontWeight: '700' }]}>
                        {pDignity}
                      </Text>
                    </View>
                  );
                })}
              </View>
            </View>
          )}

          {/* ==================== VIMSHOTTARI DASHA ==================== */}
          {(activeSection === 'dasha' || activeSection === 'all') && (
            <View style={styles.reportCard}>
              <View style={styles.sectionHeaderRow}>
                <View style={styles.sectionBadge}><Text style={styles.sectionBadgeText}>02</Text></View>
                <Text style={styles.sectionHeading}>{t('reports.viewer.vimshottariDasha120')}</Text>
              </View>

              <View style={styles.tableWrap}>
                <View style={styles.tableHeaderRow}>
                  <Text style={[styles.thCell, { flex: 1.2 }]}>{t('reports.viewer.mahadasha')}</Text>
                  <Text style={[styles.thCell, { flex: 1.2 }]}>{t('reports.viewer.span')}</Text>
                  <Text style={[styles.thCell, { flex: 1 }]}>{t('reports.viewer.status')}</Text>
                </View>

                {(Array.isArray(reportData?.dasha?.mahadashas) && reportData.dasha.mahadashas.length > 0 ? reportData.dasha.mahadashas : [
                  { planet: 'Ketu', startDate: t('reports.viewer.birth'), endDate: '2002' },
                  { planet: 'Venus', years: '20y', startDate: '2002', endDate: '2022' },
                  { planet: 'Sun', years: '6y', startDate: '2022', endDate: '2028' },
                  { planet: 'Moon', years: '10y', startDate: '2028', endDate: '2038' },
                  { planet: 'Mars', years: '7y', startDate: '2038', endDate: '2045' },
                  { planet: 'Rahu', years: '18y', startDate: '2045', endDate: '2063' },
                  { planet: 'Jupiter', years: '16y', startDate: '2063', endDate: '2079' },
                  { planet: 'Saturn', years: '19y', startDate: '2079', endDate: '2098' },
                  { planet: 'Mercury', years: '17y', startDate: '2098', endDate: '2115' },
                ]).map((m, idx) => {
                  const rawPlanet = m.planet || m.title || '';
                  const pName = `${locPlanet(rawPlanet)}${m.years ? ` (${m.years})` : ''}`;
                  const currentPlanet = reportData?.dasha?.currentMahadasha?.planet || 'Rahu';
                  const isActive = (currentPlanet && rawPlanet.toLowerCase().includes(currentPlanet.toLowerCase())) || m.isActive;
                  const span = m.period || `${String(m.startDate || '—').toLowerCase() === 'birth' ? t('reports.viewer.birth') : (m.startDate || '—')} - ${m.endDate || '—'}`;
                  const status = isActive ? t('reports.viewer.active') : (idx < 3 ? t('reports.viewer.completed') : t('reports.viewer.upcoming'));

                  return (
                    <View
                      key={idx}
                      style={[
                        styles.tableDataRow,
                        isActive && styles.tableRowActive,
                      ]}
                    >
                      <Text style={[styles.tdCell, { flex: 1.2, fontWeight: '700' }]}>{pName}</Text>
                      <Text style={[styles.tdCell, { flex: 1.2 }]}>{span}</Text>
                      <View style={{ flex: 1 }}>
                        {isActive ? (
                          <View style={styles.activePill}>
                            <Text style={styles.activePillText}>{t('reports.viewer.active')}</Text>
                          </View>
                        ) : (
                          <Text style={[styles.tdCell, { color: '#888' }]}>{status}</Text>
                        )}
                      </View>
                    </View>
                  );
                })}
              </View>
            </View>
          )}

          {/* ==================== 03 SHADBALA & BHAVBALA ==================== */}
          {(activeSection === 'shadbala' || activeSection === 'all') && (
            <View style={styles.reportCard}>
              <View style={styles.sectionHeaderRow}>
                <View style={styles.sectionBadge}><Text style={styles.sectionBadgeText}>03</Text></View>
                <Text style={styles.sectionHeading}>{t('reports.viewer.shadbalaBhavbala')}</Text>
              </View>

              <Text style={styles.subHeading}>| {t('reports.viewer.shadbalaPlanetaryPower')}</Text>
              <View style={styles.tableWrap}>
                <View style={styles.tableHeaderRow}>
                  <Text style={[styles.thCell, { flex: 1.2 }]}>{t('reports.viewer.planet')}</Text>
                  <Text style={[styles.thCell, { flex: 1 }]}>{t('reports.viewer.total')}</Text>
                  <Text style={[styles.thCell, { flex: 1 }]}>{t('reports.viewer.rupas')}</Text>
                  <Text style={[styles.thCell, { flex: 1 }]}>{t('reports.viewer.ratio')}</Text>
                  <Text style={[styles.thCell, { flex: 0.8 }]}>{t('reports.viewer.rank')}</Text>
                </View>

                {(Array.isArray(reportData?.strengths?.shadbala?.planets) && reportData.strengths.shadbala.planets.length > 0
                  ? reportData.strengths.shadbala.planets
                  : [
                    { planet: 'Sun', totalShadbala: 572.15, rupas: 9.54, ratio: 1.91, rank: 1 },
                    { planet: 'Venus', totalShadbala: 571.60, rupas: 9.53, ratio: 1.73, rank: 2 },
                    { planet: 'Mars', totalShadbala: 511.58, rupas: 8.53, ratio: 1.71, rank: 3 },
                    { planet: 'Moon', totalShadbala: 574.28, rupas: 9.57, ratio: 1.59, rank: 4 },
                    { planet: 'Saturn', totalShadbala: 416.90, rupas: 6.95, ratio: 1.39, rank: 5 },
                    { planet: 'Jupiter', totalShadbala: 459.14, rupas: 7.65, ratio: 1.18, rank: 6 },
                    { planet: 'Mercury', totalShadbala: 476.06, rupas: 7.93, ratio: 1.13, rank: 7 },
                  ]
                ).map((sp, idx) => (
                  <View key={idx} style={[styles.tableDataRow, idx % 2 === 1 && styles.tableRowAlt]}>
                    <Text style={[styles.tdCell, { flex: 1.2, fontWeight: '700' }]}>{locPlanet(sp.planet || sp.name)}</Text>
                    <Text style={[styles.tdCell, { flex: 1 }]}>{sp.totalShadbala ?? '—'}</Text>
                    <Text style={[styles.tdCell, { flex: 1 }]}>{sp.rupas ?? '—'}</Text>
                    <Text style={[styles.tdCell, { flex: 1, color: '#1B6A45', fontWeight: '700' }]}>{sp.ratio ?? '—'}</Text>
                    <Text style={[styles.tdCell, { flex: 0.8, fontWeight: '700' }]}>#{sp.rank ?? (idx + 1)}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* ==================== 04 KP ASTROLOGY ==================== */}
          {(activeSection === 'kp' || activeSection === 'all') && (
            <View style={styles.reportCard}>
              <View style={styles.sectionHeaderRow}>
                <View style={styles.sectionBadge}><Text style={styles.sectionBadgeText}>04</Text></View>
                <Text style={styles.sectionHeading}>{t('reports.viewer.kpAstrologyTitle')}</Text>
              </View>

              <Text style={styles.subHeading}>| {t('reports.viewer.kpRulingPlanets')}</Text>
              <View style={styles.gridTable}>
                <View style={styles.gridRow}>
                  <Text style={styles.gridKey}>{t('reports.viewer.ascSignLord')}</Text>
                  <Text style={styles.gridVal}>{locPlanet(reportData?.kp?.rulingPlanets?.ascSignLord || sm.lagna?.lord || 'Moon')}</Text>
                </View>
                <View style={styles.gridRow}>
                  <Text style={styles.gridKey}>{t('reports.viewer.ascStarLord')}</Text>
                  <Text style={styles.gridVal}>{locPlanet(reportData?.kp?.rulingPlanets?.ascStarLord || 'Mercury')}</Text>
                </View>
                <View style={styles.gridRow}>
                  <Text style={styles.gridKey}>{t('reports.viewer.ascSubLord')}</Text>
                  <Text style={styles.gridVal}>{locPlanet(reportData?.kp?.rulingPlanets?.ascSubLord || 'Venus')}</Text>
                </View>
                <View style={styles.gridRow}>
                  <Text style={styles.gridKey}>{t('reports.viewer.moonSignLord')}</Text>
                  <Text style={styles.gridVal}>{locPlanet(reportData?.kp?.rulingPlanets?.moonSignLord || sm.rashi?.lord || 'Saturn')}</Text>
                </View>
                <View style={styles.gridRow}>
                  <Text style={styles.gridKey}>{t('reports.viewer.moonStarLord')}</Text>
                  <Text style={styles.gridVal}>{locPlanet(reportData?.kp?.rulingPlanets?.moonStarLord || 'Moon')}</Text>
                </View>
                <View style={styles.gridRow}>
                  <Text style={styles.gridKey}>{t('reports.viewer.dayLord')}</Text>
                  <Text style={styles.gridVal}>{locPlanet(reportData?.kp?.rulingPlanets?.dayLord || 'Saturn')}</Text>
                </View>
              </View>

              <Text style={styles.subHeading}>| {t('reports.viewer.kpPlanetsSubLords')}</Text>
              <View style={styles.tableWrap}>
                <View style={styles.tableHeaderRow}>
                  <Text style={[styles.thCell, { flex: 1.2 }]}>{t('reports.viewer.planet')}</Text>
                  <Text style={[styles.thCell, { flex: 0.8 }]}>{t('reports.viewer.cusp')}</Text>
                  <Text style={[styles.thCell, { flex: 1.2 }]}>{t('reports.viewer.sign')}</Text>
                  <Text style={[styles.thCell, { flex: 1.2 }]}>{t('reports.viewer.starLord')}</Text>
                  <Text style={[styles.thCell, { flex: 1.2 }]}>{t('reports.viewer.subLord')}</Text>
                </View>

                {(Array.isArray(reportData?.kp?.kpPlanets) && reportData.kp.kpPlanets.length > 0
                  ? reportData.kp.kpPlanets
                  : [
                    { planet: 'Sun', cusp: 12, sign: 'Gemini', starLord: 'Jupiter', subLord: 'Jupiter' },
                    { planet: 'Moon', cusp: 7, sign: 'Capricorn', starLord: 'Moon', subLord: 'Mercury' },
                    { planet: 'Mars', cusp: 5, sign: 'Scorpio', starLord: 'Mercury', subLord: 'Venus' },
                    { planet: 'Mercury', cusp: 12, sign: 'Gemini', starLord: 'Mars', subLord: 'Rahu' },
                    { planet: 'Jupiter', cusp: 12, sign: 'Gemini', starLord: 'Mars', subLord: 'Sun' },
                    { planet: 'Venus', cusp: 11, sign: 'Taurus', starLord: 'Sun', subLord: 'Venus' },
                    { planet: 'Saturn', cusp: 11, sign: 'Taurus', starLord: 'Moon', subLord: 'Saturn' },
                  ]
                ).map((k, idx) => (
                  <View key={idx} style={[styles.tableDataRow, idx % 2 === 1 && styles.tableRowAlt]}>
                    <Text style={[styles.tdCell, { flex: 1.2, fontWeight: '700' }]}>{locPlanet(k.planet)}</Text>
                    <Text style={[styles.tdCell, { flex: 0.8 }]}>{k.cusp}</Text>
                    <Text style={[styles.tdCell, { flex: 1.2 }]}>{locSign(k.sign)}</Text>
                    <Text style={[styles.tdCell, { flex: 1.2 }]}>{locPlanet(k.starLord)}</Text>
                    <Text style={[styles.tdCell, { flex: 1.2, color: '#8A2500', fontWeight: '700' }]}>{locPlanet(k.subLord)}</Text>
                  </View>
                ))}
              </View>
            </View>
          )}

          {/* ==================== YOGAS & COMBINATIONS ==================== */}
          {(activeSection === 'yogas' || activeSection === 'all') && (
            <View style={styles.reportCard}>
              <View style={styles.sectionHeaderRow}>
                <View style={styles.sectionBadge}><Text style={styles.sectionBadgeText}>06</Text></View>
                <Text style={styles.sectionHeading}>{t('reports.viewer.keyPlanetaryYogas')}</Text>
              </View>

              {(Array.isArray(reportData?.yogas) && reportData.yogas.length > 0 ? reportData.yogas : [
                { title: 'Budha-Aditya Yoga', badge: t('reports.viewer.vedicYoga'), description: t('reports.viewer.mahadashaCardP1', { planet: locPlanet('Mercury'), period: locPlanet('Sun') }) },
                { title: 'Chandra-Mangala Yoga', badge: t('reports.viewer.vedicYoga'), description: t('reports.viewer.mahadashaCardP1', { planet: locPlanet('Moon'), period: locPlanet('Mars') }) },
                { title: 'Gajakesari Yoga', badge: t('reports.viewer.vedicYoga'), description: t('reports.viewer.mahadashaCardP2') },
                { title: 'Vasumathi Yoga', badge: t('reports.viewer.vedicYoga'), description: t('reports.viewer.lagnaInterpretation') },
              ]).map((yoga, idx) => (
                <View key={idx} style={styles.yogaCard}>
                  <View style={styles.yogaHeader}>
                    <Text style={styles.yogaTitle}>{td(yoga.title)}</Text>
                    <View style={styles.yogaBadge}><Text style={styles.yogaBadgeText}>{yoga.badge ? td(yoga.badge) : t('reports.viewer.vedicYoga')}</Text></View>
                  </View>
                  <Text style={styles.yogaDesc}>{td(yoga.description || yoga.interpretation || '')}</Text>
                </View>
              ))}
            </View>
          )}

          {/* ==================== REMEDIES & GEMSTONES ==================== */}
          {(activeSection === 'remedies' || activeSection === 'all') && (
            <View style={styles.reportCard}>
              <View style={styles.sectionHeaderRow}>
                <View style={styles.sectionBadge}><Text style={styles.sectionBadgeText}>06</Text></View>
                <Text style={styles.sectionHeading}>{t('reports.viewer.remediesGemstones')}</Text>
              </View>

              <Text style={styles.subHeading}>| {t('reports.viewer.recommendedGemstones')}</Text>
              <View style={styles.gridTable}>
                <View style={styles.gridRow}>
                  <Text style={styles.gridKey}>{t('reports.viewer.lifeStoneTitle')}</Text>
                  <Text style={styles.gridVal}>{reportData?.recommendations?.gemstones?.lifeStone?.name ? td(reportData.recommendations.gemstones.lifeStone.name) : t('reports.viewer.lifeStoneVal')}</Text>
                </View>
                <View style={styles.gridRow}>
                  <Text style={styles.gridKey}>{t('reports.viewer.luckyStoneTitle')}</Text>
                  <Text style={styles.gridVal}>{reportData?.recommendations?.gemstones?.luckyStone?.name ? td(reportData.recommendations.gemstones.luckyStone.name) : t('reports.viewer.luckyStoneVal')}</Text>
                </View>
                <View style={styles.gridRow}>
                  <Text style={styles.gridKey}>{t('reports.viewer.destinyStoneTitle')}</Text>
                  <Text style={styles.gridVal}>{reportData?.recommendations?.gemstones?.destinyStone?.name ? td(reportData.recommendations.gemstones.destinyStone.name) : t('reports.viewer.destinyStoneVal')}</Text>
                </View>
              </View>

              <Text style={styles.subHeading}>| {t('reports.viewer.sacredRudraksha')}</Text>
              <View style={styles.yogaCard}>
                <Text style={styles.yogaTitle}>{reportData?.recommendations?.rudraksha?.title ? td(reportData.recommendations.rudraksha.title) : t('reports.viewer.rudrakshaTitle')}</Text>
                <Text style={styles.yogaDesc}>
                  {reportData?.recommendations?.rudraksha?.description ? td(reportData.recommendations.rudraksha.description) : t('reports.viewer.rudrakshaSummary')}
                </Text>
              </View>
            </View>
          )}

          {/* ==================== DOSHA ANALYSIS ==================== */}
          {(activeSection === 'doshas' || activeSection === 'all') && (() => {
            const m = reportData?.doshas?.manglik || {};
            const k = reportData?.doshas?.kalsarpa || {};
            const sd = reportData?.doshas?.sadeSati || {};

            const isM = m.isPresent || m.status === 'PRESENT' || m.status === 'MANGLIK';
            const isK = k.isPresent || k.status === 'PRESENT';
            const isSd = sd.isActive || sd.status === 'ACTIVE';

            return (
              <View style={styles.reportCard}>
                <View style={styles.sectionHeaderRow}>
                  <View style={styles.sectionBadge}><Text style={styles.sectionBadgeText}>06</Text></View>
                  <Text style={styles.sectionHeading}>{t('reports.viewer.doshaAnalysis')}</Text>
                </View>

                <View style={styles.yogaCard}>
                  <View style={styles.yogaHeader}>
                    <Text style={styles.yogaTitle}>{t('reports.viewer.manglikKujaDosha')}</Text>
                    <View style={[styles.yogaBadge, { backgroundColor: isM ? '#8A2500' : '#1B6A45' }]}>
                      <Text style={styles.yogaBadgeText}>{isM ? t('reports.viewer.manglikBadge') : t('reports.viewer.notPresentBadge')}</Text>
                    </View>
                  </View>
                  <Text style={styles.yogaDesc}>
                    {m.explanation ? td(m.explanation) : (isM ? t('reports.viewer.manglikPresentText', { name: fullName }) : t('reports.viewer.manglikClearText', { name: fullName }))}
                  </Text>
                </View>

                <View style={styles.yogaCard}>
                  <View style={styles.yogaHeader}>
                    <Text style={styles.yogaTitle}>{t('reports.viewer.kalsarpaYoga')}</Text>
                    <View style={[styles.yogaBadge, { backgroundColor: isK ? '#8A2500' : '#1B6A45' }]}>
                      <Text style={styles.yogaBadgeText}>{isK ? t('reports.viewer.presentBadge') : t('reports.viewer.notPresentBadge')}</Text>
                    </View>
                  </View>
                  <Text style={styles.yogaDesc}>
                    {k.explanation ? td(k.explanation) : (isK ? t('reports.viewer.kalsarpaPresentText') : t('reports.viewer.kalsarpaClearText'))}
                  </Text>
                </View>

                <View style={styles.yogaCard}>
                  <View style={styles.yogaHeader}>
                    <Text style={styles.yogaTitle}>{t('reports.viewer.shaniSadeSati')}</Text>
                    <View style={[styles.yogaBadge, { backgroundColor: isSd ? '#8A2500' : '#1B6A45' }]}>
                      <Text style={styles.yogaBadgeText}>{isSd ? t('reports.viewer.active') : t('reports.viewer.notActiveBadge')}</Text>
                    </View>
                  </View>
                  <Text style={styles.yogaDesc}>
                    {sd.explanation ? td(sd.explanation) : (isSd ? t('reports.viewer.sadeSatiActiveText') : t('reports.viewer.sadeSatiClearText'))}
                  </Text>
                </View>
              </View>
            );
          })()}
        </ScrollView>
      )}

      {/* Sticky Bottom Action Bar */}
      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 10 }]}>
        <TouchableOpacity
          style={styles.downloadBtn}
          onPress={handleDownloadPdf}
          disabled={isDownloading}
          activeOpacity={0.85}
        >
          {isDownloading ? (
            <ActivityIndicator size="small" color="#113630" />
          ) : (
            <>
              <IconDownload size={rem(16)} color="#113630" />
              <Text style={styles.downloadBtnText}>{t('reports.viewer.downloadPdfBtn')}</Text>
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.shareBtn}
          onPress={handleShare}
          disabled={isSharing || isLoading}
          activeOpacity={0.85}
        >
          {isSharing ? (
            <ActivityIndicator size="small" color="#FBF8F1" />
          ) : (
            <>
              <IconShare size={rem(16)} color="#FBF8F1" />
              <Text style={styles.shareBtnText}>{t('reports.viewer.shareKundaliBtn')}</Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: '#0D2E28',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: vw(4),
    paddingVertical: vh(1.2),
    backgroundColor: '#0D2E28',
    borderBottomWidth: 1,
    borderBottomColor: '#254E46',
  },
  backButton: {
    padding: 6,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  headerTitleWrap: {
    flex: 1,
    alignItems: 'center',
    paddingHorizontal: vw(2),
  },
  headerTitle: {
    fontFamily: fontFamilies.cormorant.bold,
    fontSize: rem(16.5),
    fontWeight: '800',
    color: '#FFF8E7',
    letterSpacing: 0.5,
  },
  headerSubtitle: {
    fontFamily: fontFamilies.cormorant.regular,
    fontSize: rem(11),
    fontWeight: '600',
    color: '#C89D58',
    letterSpacing: 0.8,
    marginTop: 2,
  },
  headerActions: {
    flexDirection: 'row',
    gap: 8,
  },
  headerActionBtn: {
    padding: 6,
    borderRadius: 20,
    backgroundColor: 'rgba(255,255,255,0.08)',
  },
  sectionTabsWrap: {
    backgroundColor: '#113630',
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#1E453E',
  },
  sectionTabsScroll: {
    paddingHorizontal: vw(3),
    gap: 8,
  },
  sectionPill: {
    paddingHorizontal: 12,
    paddingVertical: 5,
    borderRadius: 16,
    backgroundColor: 'rgba(255,255,255,0.06)',
    borderWidth: 1,
    borderColor: 'rgba(200, 157, 88, 0.3)',
  },
  sectionPillActive: {
    backgroundColor: '#C89D58',
    borderColor: '#C89D58',
  },
  sectionPillText: {
    fontSize: rem(12.5),
    color: '#E0D8C5',
    fontWeight: '700',
  },
  sectionPillTextActive: {
    color: '#113630',
    fontWeight: '800',
  },
  loadingContainer: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
  },
  loadingText: {
    color: '#E0D8C5',
    fontSize: rem(13),
    fontFamily: fontFamilies.lora.regular,
  },
  fullReportContainer: {
    flex: 1,
    backgroundColor: '#F6D99A',
  },
  fullReportWebView: {
    flex: 1,
    backgroundColor: '#F6D99A',
  },
  webViewLoadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    backgroundColor: '#F6D99A',
  },
  webViewLoadingText: {
    color: '#1A3B36',
    fontSize: rem(13),
    fontFamily: fontFamilies.lora.regular,
  },
  webViewErrorOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    backgroundColor: '#F6D99A',
  },
  webViewErrorText: {
    color: '#8A2500',
    fontSize: rem(13),
    fontFamily: fontFamilies.lora.regular,
    textAlign: 'center',
  },
  contentScroll: {
    flex: 1,
    backgroundColor: '#F6D99A',
  },
  contentContainer: {
    padding: vw(4),
    gap: 14,
  },
  reportCard: {
    backgroundColor: '#FBE8B9',
    borderRadius: 12,
    padding: 16,
    borderWidth: 1.2,
    borderColor: '#C88A24',
    elevation: 2.5,
    shadowColor: '#211A0E',
    shadowOpacity: 0.08,
    shadowRadius: 5,
    shadowOffset: { width: 0, height: 2 },
  },
  coverHeader: {
    alignItems: 'center',
    paddingVertical: 8,
  },
  coverLogoImage: {
    width: 86,
    height: 86,
    borderRadius: 18,
    borderWidth: 2,
    borderColor: '#C89D58',
    backgroundColor: '#FFFDF9',
    marginBottom: 8,
  },
  fileNamePill: {
    backgroundColor: 'rgba(200, 157, 88, 0.15)',
    borderWidth: 1,
    borderColor: '#C89D58',
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 3,
    marginTop: 6,
    alignSelf: 'center',
  },
  fileNamePillText: {
    fontSize: rem(10.5),
    fontWeight: '700',
    color: '#8A2500',
    fontFamily: fontFamilies.lora.bold,
  },
  omSymbol: {
    fontSize: rem(32),
    color: '#C89D58',
    marginBottom: 4,
  },
  brandTitle: {
    fontFamily: fontFamilies.cormorant.bold,
    fontSize: rem(20),
    fontWeight: '900',
    color: '#1A3B36',
    letterSpacing: 2,
  },
  brandSubtitle: {
    fontFamily: fontFamilies.cormorant.regular,
    fontSize: rem(10.5),
    color: '#8A2500',
    letterSpacing: 1.5,
    marginTop: 2,
  },
  goldDivider: {
    width: 60,
    height: 2,
    backgroundColor: '#C89D58',
    marginVertical: 10,
  },
  seekerName: {
    fontFamily: fontFamilies.cormorant.bold,
    fontSize: rem(18),
    fontWeight: '800',
    color: '#1A3B36',
  },
  ayanamshaTag: {
    fontSize: rem(10.5),
    color: '#777',
    marginTop: 4,
  },
  detailsBox: {
    backgroundColor: '#F7DCA5',
    borderRadius: 8,
    borderWidth: 1,
    borderColor: '#C89D58',
    padding: 12,
    marginTop: 14,
  },
  detailRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 12,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#EBE2D0',
  },
  detailLabel: {
    flex: 0.9,
    fontSize: rem(13),
    color: '#555',
    fontWeight: '600',
  },
  detailValue: {
    flex: 1.1,
    fontSize: rem(13.5),
    color: '#1A3B36',
    fontWeight: '700',
    textAlign: 'right',
    flexWrap: 'wrap',
  },
  highlightValue: {
    color: '#8A2500',
  },
  sectionHeaderRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    borderBottomWidth: 1.5,
    borderBottomColor: '#C89D58',
    paddingBottom: 8,
    marginBottom: 12,
  },
  sectionBadge: {
    width: 24,
    height: 24,
    borderRadius: 12,
    backgroundColor: '#C89D58',
    alignItems: 'center',
    justifyContent: 'center',
  },
  sectionBadgeText: {
    fontSize: rem(10.5),
    fontWeight: '800',
    color: '#1A3B36',
  },
  sectionHeading: {
    flex: 1,
    fontFamily: fontFamilies.cormorant.bold,
    fontSize: rem(15),
    fontWeight: '800',
    color: '#1A3B36',
    letterSpacing: 0.5,
  },
  subHeading: {
    fontFamily: fontFamilies.cormorant.bold,
    fontSize: rem(13.5),
    fontWeight: '700',
    color: '#8A2500',
    marginTop: 12,
    marginBottom: 8,
  },
  gridTable: {
    backgroundColor: '#F7DCA5',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#C89D58',
    marginBottom: 10,
  },
  gridRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
    gap: 10,
    paddingHorizontal: 10,
    paddingVertical: 8,
    borderBottomWidth: 1,
    borderBottomColor: '#ECE3D3',
  },
  gridKey: {
    flex: 0.9,
    fontSize: rem(12.5),
    color: '#555',
    fontWeight: '700',
  },
  gridVal: {
    flex: 1.1,
    fontSize: rem(13),
    color: '#1A3B36',
    fontWeight: '700',
    textAlign: 'right',
    flexWrap: 'wrap',
  },
  chartFrame: {
    alignItems: 'center',
    justifyContent: 'center',
    paddingVertical: 10,
  },
  interpretationBox: {
    backgroundColor: '#F7DCA5',
    borderRadius: 8,
    padding: 12,
    borderLeftWidth: 3.5,
    borderLeftColor: '#C89D58',
    marginTop: 8,
  },
  interpretationTitle: {
    fontFamily: fontFamilies.cormorant.bold,
    fontSize: rem(14.5),
    fontWeight: '700',
    color: '#1A3B36',
    marginBottom: 4,
  },
  interpretationText: {
    fontSize: rem(13.5),
    fontWeight: '500',
    color: '#3D352B',
    lineHeight: rem(20),
  },
  tableWrap: {
    borderWidth: 1,
    borderColor: '#DECFA9',
    borderRadius: 6,
    overflow: 'hidden',
  },
  tableHeaderRow: {
    flexDirection: 'row',
    backgroundColor: '#1A3B36',
    paddingVertical: 8,
    paddingHorizontal: 8,
    gap: 4,
  },
  thCell: {
    fontSize: rem(11.5),
    fontWeight: '800',
    color: '#FFF8E7',
    fontFamily: fontFamilies.cormorant.bold,
  },
  tableDataRow: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: 8,
    paddingHorizontal: 8,
    gap: 4,
    borderBottomWidth: 1,
    borderBottomColor: '#DECFA9',
    backgroundColor: '#FBE8B9',
  },
  tableRowAlt: {
    backgroundColor: '#F7DCA5',
  },
  tableRowActive: {
    backgroundColor: '#E8F5E9',
  },
  tdCell: {
    fontSize: rem(12.2),
    fontWeight: '500',
    color: '#2D3748',
    flexWrap: 'wrap',
  },
  activePill: {
    backgroundColor: '#1B6A45',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 3,
    alignSelf: 'flex-start',
  },
  activePillText: {
    color: '#FFFFFF',
    fontSize: rem(9),
    fontWeight: '800',
  },
  yogaCard: {
    backgroundColor: '#F7DCA5',
    borderRadius: 6,
    borderWidth: 1,
    borderColor: '#C89D58',
    padding: 10,
    marginBottom: 8,
  },
  yogaHeader: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 4,
  },
  yogaTitle: {
    flex: 1,
    paddingRight: 8,
    fontFamily: fontFamilies.cormorant.bold,
    fontSize: rem(14.5),
    fontWeight: '700',
    color: '#1A3B36',
  },
  yogaBadge: {
    backgroundColor: '#C89D58',
    paddingHorizontal: 6,
    paddingVertical: 2,
    borderRadius: 3,
  },
  yogaBadgeText: {
    fontSize: rem(9.5),
    fontWeight: '800',
    color: '#113630',
  },
  yogaDesc: {
    fontSize: rem(13.5),
    fontWeight: '500',
    color: '#3D352B',
    lineHeight: rem(19.5),
  },
  bottomBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    backgroundColor: '#0D2E28',
    flexDirection: 'row',
    gap: 12,
    paddingHorizontal: vw(4),
    paddingTop: 10,
    borderTopWidth: 1,
    borderTopColor: '#254E46',
  },
  downloadBtn: {
    flex: 1,
    height: 44,
    borderRadius: 6,
    backgroundColor: '#C89D58',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  downloadBtnText: {
    fontFamily: fontFamilies.button,
    fontSize: rem(13),
    fontWeight: '700',
    color: '#113630',
  },
  shareBtn: {
    flex: 1,
    height: 44,
    borderRadius: 6,
    backgroundColor: 'rgba(255,255,255,0.12)',
    borderWidth: 1,
    borderColor: 'rgba(200, 157, 88, 0.4)',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
  },
  shareBtnText: {
    fontFamily: fontFamilies.button,
    fontSize: rem(13),
    fontWeight: '700',
    color: '#FFF8E7',
  },
});

export default KundaliReportViewerScreen;
