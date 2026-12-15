/**
 * Numerology Endpoints (Flow 11)
 */

export const NUMEROLOGY_ENDPOINTS = {
	CALCULATE: '/numerology/calculate',
	PROFILE: '/numerology/profile',
	DESTINY: (number) => `/numerology/destiny/${encodeURIComponent(number)}`,
	CORE_NUMBERS: '/numerology/core-numbers',
	CALCULATION_BREAKDOWN: '/numerology/calculation-breakdown',
	PERSONAL_CYCLES: '/numerology/personal-cycles',
	KUNDALI_ALIGNMENT: '/numerology/kundali-alignment',
	COMPATIBILITY: '/numerology/compatibility',

	// Complete 22-Section Chaldean Numerology Report Endpoints
	REPORT_GENERATE: '/numerology/report/generate',
	REPORT_GET: (reportId) => `/numerology/report/${encodeURIComponent(reportId)}`,
	REPORT_CORE_CALCULATIONS: (reportId) =>
		`/numerology/report/${encodeURIComponent(reportId)}/core-calculations`,
	REPORT_LIFE_PROFILE: (reportId) =>
		`/numerology/report/${encodeURIComponent(reportId)}/life-profile`,
	REPORT_CYCLES_OPTIMIZATION: (reportId) =>
		`/numerology/report/${encodeURIComponent(reportId)}/cycles-optimization`,
	REPORT_PDF_STATUS: (reportId) =>
		`/numerology/report/${encodeURIComponent(reportId)}/pdf/status`,
	REPORT_PDF_DOWNLOAD: (reportId) =>
		`/numerology/report/${encodeURIComponent(reportId)}/pdf/download`,
	REPORTS_LIST: '/numerology/reports',
	COMPOUND_NUMBER: (compoundNumber) =>
		`/numerology/compound-numbers/${encodeURIComponent(compoundNumber)}`,
};

export default NUMEROLOGY_ENDPOINTS;
