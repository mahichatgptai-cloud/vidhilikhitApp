/**
 * Numerology API Manager (Flow 11)
 */

import apiClient from '../client/apiClient';
import { NUMEROLOGY_ENDPOINTS } from '../endpoints/numerologyEndpoints';

export const numerologyApi = {
	async calculate(payload) {
		return apiClient.post(NUMEROLOGY_ENDPOINTS.CALCULATE, payload, {
			apiName: '11.1 Calculate Numerology Profile',
		});
	},

	async getProfile(profileId) {
		return apiClient.get(NUMEROLOGY_ENDPOINTS.PROFILE, {
			params: profileId ? { profileId } : {},
			apiName: '11.2 Get Active Numerology Profile',
		});
	},

	async getDestiny(number) {
		return apiClient.get(NUMEROLOGY_ENDPOINTS.DESTINY(number), {
			apiName: '11.3 Destiny Number Deep Analysis',
		});
	},

	async getCoreNumbers(profileId) {
		return apiClient.get(NUMEROLOGY_ENDPOINTS.CORE_NUMBERS, {
			params: profileId ? { profileId } : {},
			apiName: '11.4 Core Numbers Summary',
		});
	},

	async getCalculationBreakdown({ fullName, dob, system = 'chaldean' }) {
		return apiClient.get(NUMEROLOGY_ENDPOINTS.CALCULATION_BREAKDOWN, {
			params: { fullName, dob, system },
			apiName: '11.5 Calculation Breakdown',
		});
	},

	async getPersonalCycles({ dob, year }) {
		return apiClient.get(NUMEROLOGY_ENDPOINTS.PERSONAL_CYCLES, {
			params: { dob, year },
			apiName: '11.6 Personal Cycles & Multi-Year Forecast',
		});
	},

	async getKundaliAlignment(profileId) {
		return apiClient.get(NUMEROLOGY_ENDPOINTS.KUNDALI_ALIGNMENT, {
			params: profileId ? { profileId } : {},
			apiName: '11.7 Numerology & Kundali Planetary Synergy',
		});
	},

	async checkCompatibility(payload) {
		return apiClient.post(NUMEROLOGY_ENDPOINTS.COMPATIBILITY, payload, {
			apiName: '11.8 Numerology Compatibility Analysis',
		});
	},

	async generateReport(payload) {
		return apiClient.post(NUMEROLOGY_ENDPOINTS.REPORT_GENERATE, payload, {
			apiName: 'Generate Complete Numerology Report',
		});
	},

	async getReport(reportId, params = {}) {
		return apiClient.get(NUMEROLOGY_ENDPOINTS.REPORT_GET(reportId), {
			params,
			apiName: 'Get Complete Numerology Report',
		});
	},

	async getReportCoreCalculations(reportId, params = {}) {
		return apiClient.get(NUMEROLOGY_ENDPOINTS.REPORT_CORE_CALCULATIONS(reportId), {
			params,
			apiName: 'Get Numerology Report Core Calculations',
		});
	},

	async getReportLifeProfile(reportId, params = {}) {
		return apiClient.get(NUMEROLOGY_ENDPOINTS.REPORT_LIFE_PROFILE(reportId), {
			params,
			apiName: 'Get Numerology Report Life Profile',
		});
	},

	async getReportCyclesOptimization(reportId, params = {}) {
		return apiClient.get(NUMEROLOGY_ENDPOINTS.REPORT_CYCLES_OPTIMIZATION(reportId), {
			params,
			apiName: 'Get Numerology Report Cycles & Optimization',
		});
	},

	async getReportPdfStatus(reportId, params = {}) {
		return apiClient.get(NUMEROLOGY_ENDPOINTS.REPORT_PDF_STATUS(reportId), {
			params,
			apiName: 'Get Numerology Report PDF Status',
		});
	},

	async listReports(params = {}) {
		return apiClient.get(NUMEROLOGY_ENDPOINTS.REPORTS_LIST, {
			params,
			apiName: 'List Saved Numerology Reports',
		});
	},

	async getCompoundNumber(compoundNumber, params = {}) {
		return apiClient.get(NUMEROLOGY_ENDPOINTS.COMPOUND_NUMBER(compoundNumber), {
			params,
			apiName: 'Get Chaldean Compound Number Info',
		});
	},
};

export default numerologyApi;
