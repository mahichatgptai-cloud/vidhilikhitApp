/**
 * MatchmakingReportViewerScreen
 * In-app viewer + PDF download + share for the 26-Section Advanced Matchmaking Report.
 */

import React, { useCallback, useEffect, useState } from 'react';
import { Alert } from 'react-native';
import VedicHtmlReportViewer from '../../components/reports/VedicHtmlReportViewer';
import { useTranslation } from '../../i18n';
import generateMatchmakingReportHtml from '../../services/matchmakingReportHtmlGenerator';
import matchmakingReportPdfService, {
  buildMatchmakingReportFileName,
} from '../../services/matchmakingReportPdfService';

export const MatchmakingReportViewerScreen = ({ navigation, route }) => {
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
      const data = await matchmakingReportPdfService.getOrGenerateReport({
        reportId: params.reportId,
        matchId: params.matchId,
        person1: params.person1,
        person2: params.person2,
        userName: params.userName,
        userDob: params.userDob,
        userTob: params.userTob,
        userPob: params.userPob,
        partnerName: params.partnerName,
        partnerDob: params.partnerDob,
        partnerTob: params.partnerTob,
        partnerPob: params.partnerPob,
        language,
      });
      const html = generateMatchmakingReportHtml(data, { language: data.language || language });
      setReportData(data);
      setReportHtml(html);
    } catch (err) {
      setLoadError(err.message || t('matchmaking.downloadError'));
    } finally {
      setIsLoading(false);
    }
  }, [route?.params, language, t]);

  useEffect(() => {
    loadReport();
  }, [loadReport]);

  const s1 = reportData?.sections?.['1_couplePersonalDetails'] || {};
  const pAName = s1.personA?.fullName || route?.params?.userName || 'PartnerA';
  const pBName = s1.personB?.fullName || route?.params?.partnerName || 'PartnerB';
  const fileName = buildMatchmakingReportFileName(pAName, pBName);

  const sections = [
    { id: 'all', label: t('matchmaking.reportTabAll', 'All 26 Sections') },
    { id: 'cover', label: t('reports.sections.cover', 'Cover') },
    { id: 'couple', label: t('matchmaking.reportTabCouple', 'Couple & Verification') },
    { id: 'kundali', label: t('matchmaking.reportTabKundali', 'D1 & D9 Charts') },
    { id: 'ashtakoota', label: t('matchmaking.reportTabAshtakoota', '36 Gunas') },
    { id: 'doshas', label: t('matchmaking.reportTabDoshas', 'Doshas') },
    { id: 'charts_deep', label: t('matchmaking.reportTabPlanets', '7th, D9 & Venus/Jupiter') },
    { id: 'life_domains', label: t('matchmaking.reportTabLife', 'Life Domains') },
    { id: 'dasha_yogas', label: t('matchmaking.reportTabDasha', 'Dasha & Transits') },
    { id: 'verdict', label: t('matchmaking.reportTabVerdict', 'Scores & Verdict') },
  ];

  const handleDownload = async () => {
    if (isDownloading || !reportData) return;
    try {
      setIsDownloading(true);
      await matchmakingReportPdfService.downloadReportPdf({ reportData, language });
    } catch (err) {
      Alert.alert(t('matchmaking.downloadReportTitle'), t('matchmaking.downloadError'));
    } finally {
      setIsDownloading(false);
    }
  };

  const handleShare = async () => {
    if (isSharing || !reportData) return;
    try {
      setIsSharing(true);
      const res = await matchmakingReportPdfService.shareReportPdf({ reportData, language });
      if (res && res.success === false) {
        Alert.alert(t('matchmaking.shareReport'), t('matchmaking.downloadError'));
      }
    } catch (err) {
      Alert.alert(t('matchmaking.shareReport'), t('matchmaking.downloadError'));
    } finally {
      setIsSharing(false);
    }
  };

  return (
    <VedicHtmlReportViewer
      title={t('matchmaking.fullReportViewerTitle', 'Matchmaking Report')}
      fileName={fileName}
      reportHtml={reportHtml}
      sections={sections}
      isLoading={isLoading}
      loadingText={t('matchmaking.preparingPdfSub')}
      errorText={loadError}
      onRetry={loadReport}
      onBack={() => navigation.goBack()}
      onDownload={handleDownload}
      onShare={handleShare}
      isDownloading={isDownloading}
      isSharing={isSharing}
      downloadLabel={t('reports.viewer.downloadPdfBtn', 'Download PDF')}
      shareLabel={t('matchmaking.shareReport', 'Share Report')}
    />
  );
};

export default MatchmakingReportViewerScreen;
