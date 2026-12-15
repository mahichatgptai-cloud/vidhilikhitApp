/**
 * Shared In-App Vedic HTML Report Viewer
 * Renders generated multi-page Vedic HTML reports in a responsive WebView
 * with section pill filtering and native PDF download / share actions.
 */

import React, { useMemo, useRef, useState } from 'react';
import {
  ActivityIndicator,
  ScrollView,
  StatusBar,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { WebView } from 'react-native-webview';
import { compactKundaliReportHtmlForWebView } from '../../services/kundaliReportHtmlGenerator';
import { IconArrowLeft, IconDownload, IconShare } from '../common/VedicIcons';
import { fontFamilies } from '../../theme/typography';
import { rem, vh, vw } from '../../theme/responsive';
import { useTranslation } from '../../i18n';

function wrapReportHtmlForMobileWebView(reportHtml) {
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
      .report-page.section-hidden {
        display: none !important;
      }
      .report-page * {
        visibility: visible !important;
        box-sizing: border-box !important;
        overflow-wrap: break-word;
        word-wrap: break-word;
      }
      .cover-page { padding: 26px 16px !important; }
      .cover-brand-top { font-size: 15px !important; letter-spacing: 3px !important; }
      .cover-report-subtitle { font-size: 11px !important; letter-spacing: 2px !important; margin-bottom: 14px !important; }
      .cover-main-title { font-size: 22px !important; line-height: 1.25 !important; }
      .cover-birth-meta { font-size: 13px !important; margin-bottom: 14px !important; }
      .report-header, .report-footer { flex-wrap: wrap !important; gap: 6px !important; font-size: 11px !important; }
      .section-title-bar { flex-wrap: wrap !important; gap: 8px !important; margin-bottom: 12px !important; }
      .section-title-text { font-size: 16px !important; line-height: 1.3 !important; flex: 1 1 auto !important; }
      .grid-2col, .grid-3col { display: grid !important; grid-template-columns: 1fr !important; gap: 10px !important; }
      .card-bordered {
        padding: 13px 12px !important;
        border-radius: 10px !important;
        background: #F7DCA5 !important;
        border-color: #C89D58 !important;
      }
      .card-bordered-title { font-size: 14px !important; font-weight: 700 !important; }
      .mobile-table-wrap {
        width: 100% !important;
        max-width: 100% !important;
        overflow-x: auto !important;
        margin-bottom: 10px !important;
        border-radius: 8px !important;
        border: 1px solid #E5D7BA !important;
      }
      .mobile-table-wrap table.vedic-table {
        margin-bottom: 0 !important;
        width: 100% !important;
        min-width: 100% !important;
        border-collapse: collapse !important;
        font-size: 12px !important;
      }
      table.vedic-table th {
        background: #1A3B36 !important;
        color: #FFF8E7 !important;
        font-size: 11px !important;
        padding: 8px !important;
      }
      table.vedic-table td {
        font-size: 12px !important;
        padding: 8px !important;
        background: #FBE8B9 !important;
      }
      table.vedic-table tr:nth-child(even) td { background: #F7DCA5 !important; }
      img, svg { max-width: 100% !important; height: auto !important; }
    </style></head>`
  );

  return compactKundaliReportHtmlForWebView(responsiveHtml);
}

export const VedicHtmlReportViewer = ({
  title,
  fileName,
  reportHtml,
  sections = [],
  isLoading,
  loadingText,
  errorText,
  onRetry,
  onBack,
  onDownload,
  onShare,
  isDownloading = false,
  isSharing = false,
  downloadLabel,
  shareLabel,
}) => {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const webViewRef = useRef(null);
  const [activeSection, setActiveSection] = useState('all');
  const [webViewLoaded, setWebViewLoaded] = useState(false);

  const webViewHtml = useMemo(
    () => wrapReportHtmlForMobileWebView(reportHtml),
    [reportHtml]
  );

  const handleSelectSection = (sectionId) => {
    setActiveSection(sectionId);
    const js = `(function(){
      var target = ${JSON.stringify(sectionId)};
      document.querySelectorAll('.report-page').forEach(function(page){
        if (target === 'all' || page.getAttribute('data-section') === target) {
          page.classList.remove('section-hidden');
        } else {
          page.classList.add('section-hidden');
        }
      });
      window.scrollTo(0, 0);
    })();true;`;
    webViewRef.current?.injectJavaScript(js);
  };

  const actionsDisabled = isLoading || !reportHtml;

  return (
    <View style={[styles.container, { paddingTop: insets.top }]}>
      <StatusBar barStyle="light-content" backgroundColor="#0D2E28" />

      <View style={styles.header}>
        <TouchableOpacity
          style={styles.backButton}
          onPress={onBack}
          hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
        >
          <IconArrowLeft size={rem(20)} color="#FBF8F1" />
        </TouchableOpacity>

        <View style={styles.headerTitleWrap}>
          <Text style={styles.headerTitle} numberOfLines={1}>{title}</Text>
          <Text style={styles.headerSubtitle} numberOfLines={1}>{fileName}.pdf</Text>
        </View>

        <View style={{ width: rem(32) }} />
      </View>

      {sections.length > 0 && (
        <View style={styles.sectionTabsWrap}>
          <ScrollView
            horizontal
            showsHorizontalScrollIndicator={false}
            contentContainerStyle={styles.sectionTabsScroll}
          >
            {sections.map((sec) => {
              const selected = activeSection === sec.id;
              return (
                <TouchableOpacity
                  key={sec.id}
                  style={[styles.sectionPill, selected && styles.sectionPillActive]}
                  onPress={() => handleSelectSection(sec.id)}
                >
                  <Text style={[styles.sectionPillText, selected && styles.sectionPillTextActive]}>
                    {sec.label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </ScrollView>
        </View>
      )}

      <View style={styles.bodyContainer}>
        {isLoading ? (
          <View style={styles.centerBox}>
            <ActivityIndicator size="large" color="#C89D58" />
            <Text style={styles.loadingText}>{loadingText || t('reports.compilingReport')}</Text>
          </View>
        ) : errorText ? (
          <View style={styles.centerBox}>
            <Text style={styles.errorText}>{errorText}</Text>
            {typeof onRetry === 'function' && (
              <TouchableOpacity style={styles.retryBtn} onPress={onRetry} activeOpacity={0.85}>
                <Text style={styles.retryBtnText}>{t('common.retry', 'Retry')}</Text>
              </TouchableOpacity>
            )}
          </View>
        ) : webViewHtml ? (
          <>
            <WebView
              ref={webViewRef}
              style={styles.webView}
              source={{ html: webViewHtml, baseUrl: 'https://www.vidhilikhit.net' }}
              originWhitelist={['*']}
              javaScriptEnabled
              domStorageEnabled
              showsVerticalScrollIndicator={false}
              onLoadStart={() => setWebViewLoaded(false)}
              onLoadEnd={() => {
                setWebViewLoaded(true);
                if (activeSection !== 'all') {
                  handleSelectSection(activeSection);
                }
              }}
            />
            {!webViewLoaded && (
              <View style={styles.loadingOverlay}>
                <ActivityIndicator size="large" color="#C89D58" />
                <Text style={styles.overlayText}>{t('reports.preparingReport')}</Text>
              </View>
            )}
          </>
        ) : null}
      </View>

      <View style={[styles.bottomBar, { paddingBottom: insets.bottom + 10 }]}>
        <TouchableOpacity
          style={styles.downloadBtn}
          onPress={onDownload}
          disabled={actionsDisabled || isDownloading}
          activeOpacity={0.85}
        >
          {isDownloading ? (
            <ActivityIndicator size="small" color="#113630" />
          ) : (
            <>
              <IconDownload size={rem(16)} color="#113630" />
              <Text style={styles.downloadBtnText}>
                {downloadLabel || t('reports.viewer.downloadPdfBtn', 'Download PDF')}
              </Text>
            </>
          )}
        </TouchableOpacity>

        <TouchableOpacity
          style={styles.shareBtn}
          onPress={onShare}
          disabled={actionsDisabled || isSharing}
          activeOpacity={0.85}
        >
          {isSharing ? (
            <ActivityIndicator size="small" color="#FBF8F1" />
          ) : (
            <>
              <IconShare size={rem(16)} color="#FBF8F1" />
              <Text style={styles.shareBtnText}>
                {shareLabel || t('common.share', 'Share')}
              </Text>
            </>
          )}
        </TouchableOpacity>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: '#0D2E28' },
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
    fontSize: rem(16),
    fontWeight: '800',
    color: '#FFF8E7',
    letterSpacing: 0.4,
  },
  headerSubtitle: {
    fontFamily: fontFamilies.cormorant.regular,
    fontSize: rem(11),
    fontWeight: '600',
    color: '#C89D58',
    letterSpacing: 0.6,
    marginTop: 2,
  },
  headerActions: { flexDirection: 'row', gap: 8 },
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
  sectionTabsScroll: { paddingHorizontal: vw(3), gap: 8 },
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
    fontSize: rem(12),
    color: '#E0D8C5',
    fontWeight: '700',
  },
  sectionPillTextActive: {
    color: '#113630',
    fontWeight: '800',
  },
  bodyContainer: {
    flex: 1,
    backgroundColor: '#F6D99A',
  },
  webView: {
    flex: 1,
    backgroundColor: '#F6D99A',
  },
  centerBox: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    padding: 24,
    gap: 12,
    backgroundColor: '#113630',
  },
  loadingText: {
    color: '#E0D8C5',
    fontSize: rem(13),
    fontFamily: fontFamilies.lora.regular,
    textAlign: 'center',
  },
  errorText: {
    color: '#FBE8B9',
    fontSize: rem(13.5),
    fontFamily: fontFamilies.lora.regular,
    textAlign: 'center',
    lineHeight: rem(20),
  },
  retryBtn: {
    marginTop: 6,
    backgroundColor: '#C89D58',
    paddingHorizontal: 20,
    paddingVertical: 9,
    borderRadius: 20,
  },
  retryBtnText: {
    color: '#113630',
    fontWeight: '800',
    fontSize: rem(13),
  },
  loadingOverlay: {
    ...StyleSheet.absoluteFillObject,
    alignItems: 'center',
    justifyContent: 'center',
    gap: 12,
    backgroundColor: '#F6D99A',
  },
  overlayText: {
    color: '#1A3B36',
    fontSize: rem(13),
    fontFamily: fontFamilies.lora.regular,
  },
  bottomBar: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    paddingHorizontal: vw(4),
    paddingTop: 10,
    backgroundColor: '#0D2E28',
    borderTopWidth: 1,
    borderTopColor: '#254E46',
  },
  downloadBtn: {
    flex: 1.2,
    height: rem(44),
    borderRadius: 22,
    backgroundColor: '#C89D58',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  downloadBtnText: {
    color: '#113630',
    fontSize: rem(13.5),
    fontWeight: '800',
  },
  shareBtn: {
    flex: 1,
    height: rem(44),
    borderRadius: 22,
    backgroundColor: '#1E4D44',
    borderWidth: 1,
    borderColor: '#C89D58',
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 8,
  },
  shareBtnText: {
    color: '#FBF8F1',
    fontSize: rem(13.5),
    fontWeight: '700',
  },
});

export default VedicHtmlReportViewer;
