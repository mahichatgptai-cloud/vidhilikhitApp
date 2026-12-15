/**
 * NumerologyReportViewerScreen
 * In-app viewer + PDF download + share for the 22-Section Complete Chaldean Numerology Report.
 */

import React, { useCallback, useEffect, useState } from 'react';
import { Alert } from 'react-native';
import VedicHtmlReportViewer from '../../components/reports/VedicHtmlReportViewer';
import { useTranslation } from '../../i18n';
import generateNumerologyReportHtml from '../../services/numerologyReportHtmlGenerator';
import numerologyReportPdfService, {
  buildNumerologyReportFileName,
} from '../../services/numerologyReportPdfService';

export const NumerologyReportViewerScreen = ({ navigation, route }) => {
  const { t, language } = useTranslation();
  const [isLoading, setIsLoading] = useState(true);
  const [reportData, setReportData] = useState(null);
  const [reportHtml, setReportHtml] = useState('');
  const [loadError, setLoadError] = useState('');
  const [isDownloading, setIsDownloading] = useState(false);
  const [isSharing, setIsSharing] = useState(false);

  const loadReport = useCallback(async () => {
    try {
      setIsLoading(true);
      setLoadError('');
      const params = route?.params || {};
      const data = await numerologyReportPdfService.getOrGenerateReport({
        reportId: params.reportId,
        profileId: params.profileId,
        fullName: params.fullName,
        nameUsedForCalculation: params.nameUsedForCalculation,
        dob: params.dob,
        gender: params.gender,
        language,
      });
      const html = generateNumerologyReportHtml(data, { language: data.language || language });
      setReportData(data);
      setReportHtml(html);
    } catch (err) {
      setLoadError(err.message || t('reports.unableGenerate'));
    } finally {
      setIsLoading(false);
    }
  }, [route?.params, language, t]);

  useEffect(() => {
    loadReport();
  }, [loadReport]);

  const s1 = reportData?.sections?.['1_personalDetails'] || {};
  const fullName = s1.fullName || route?.params?.fullName || 'User';
  const fileName = buildNumerologyReportFileName(fullName);

  const sections = [
    { id: 'all', label: t('numerology.reportTabAll', 'All 22 Sections') },
    { id: 'cover', label: t('reports.sections.cover', 'Cover') },
    { id: 'summary', label: t('numerology.reportTabSummary', '9 Core Numbers') },
    { id: 'core', label: t('numerology.reportTabCore', 'Psychic & Destiny') },
    { id: 'name_compound', label: t('numerology.reportTabName', 'Chaldean & 1–52') },
    { id: 'life_profile', label: t('numerology.reportTabLife', 'Personality & Career') },
    { id: 'relationships', label: t('numerology.reportTabLove', 'Love & Family') },
    { id: 'strengths_lucky', label: t('numerology.reportTabLucky', 'Strengths & Lucky') },
    { id: 'cycles', label: t('numerology.reportTabCycles', '9-Year Cycles') },
    { id: 'optimization', label: t('numerology.reportTabOpt', 'Name & DOB Grid') },
    { id: 'conclusion', label: t('numerology.reportTabVerdict', 'Remedies & Verdict') },
  ];

  const handleDownload = async () => {
    if (isDownloading || !reportData) return;
    try {
      setIsDownloading(true);
      await numerologyReportPdfService.downloadReportPdf({ reportData, language });
    } catch (err) {
      Alert.alert(t('reports.viewer.downloadErrorTitle'), t('reports.viewer.downloadErrorMsg'));
    } finally {
      setIsDownloading(false);
    }
  };

  const handleShare = async () => {
    if (isSharing || !reportData) return;
    try {
      setIsSharing(true);
      const res = await numerologyReportPdfService.shareReportPdf({ reportData, language });
      if (res && res.success === false) {
        Alert.alert(t('reports.viewer.downloadNoticeTitle'), t('reports.viewer.downloadNoticeMsg'));
      }
    } catch (err) {
      Alert.alert(t('reports.viewer.downloadNoticeTitle'), t('reports.viewer.downloadNoticeMsg'));
    } finally {
      setIsSharing(false);
    }
  };

  return (
    <VedicHtmlReportViewer
      title={t('numerology.fullReportViewerTitle', 'Numerology Report')}
      fileName={fileName}
      reportHtml={reportHtml}
      sections={sections}
      isLoading={isLoading}
      loadingText={t('numerology.compilingReport', 'Compiling 22-Section Numerology Report...')}
      errorText={loadError}
      onRetry={loadReport}
      onBack={() => navigation.goBack()}
      onDownload={handleDownload}
      onShare={handleShare}
      isDownloading={isDownloading}
      isSharing={isSharing}
      downloadLabel={t('reports.viewer.downloadPdfBtn', 'Download PDF')}
      shareLabel={t('common.share', 'Share')}
    />
  );
};

export default NumerologyReportViewerScreen;
