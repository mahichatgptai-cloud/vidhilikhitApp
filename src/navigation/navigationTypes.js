/**
 * Navigation Screen Identifiers and Route Constants
 */

export const ROUTES = {
  // Flow 1: Launch & Onboarding
  SPLASH: 'Splash',
  LANGUAGE_SELECTION: 'LanguageSelection',
  BRAND_INTRO: 'BrandIntro',
  ONBOARDING: 'Onboarding',

  // Flow 2: Authentication & Setup
  AUTH_STACK: 'AuthStack',
  REGISTER: 'Register',
  LOGIN: 'Login',
  TELL_US_ABOUT_YOURSELF: 'TellUsAboutYourself',
  BIRTH_TIME_ACCURACY: 'BirthTimeAccuracy',
  BIRTH_DETAILS: 'BirthDetails',
  REVIEW_DETAILS: 'ReviewDetails',
  FORGOT_PASSWORD: 'ForgotPassword',
  RESET_PASSWORD: 'ResetPassword',

  // Main App Stack
  APP_STACK: 'AppStack',
  HOME: 'Home',
  MY_KUNDALI: 'MyKundali',
  MATCHMAKING: 'Matchmaking',
  PARTNER_DETAILS: 'PartnerDetails',
  COMPATIBILITY_REPORT: 'CompatibilityReport',
  COMPATIBILITY_DETAILS: 'CompatibilityDetails',
  MATCHMAKING_REPORT_VIEWER: 'MatchmakingReportViewer',
  DAILY_GUIDANCE: 'DailyGuidance',
  REPORTS: 'Reports',
  KUNDALI_REPORT_VIEWER: 'KundaliReportViewer',
  BOT: 'Bot',
  PROFILE: 'Profile',
  EDIT_PROFILE: 'EditProfile',
  NOTIFICATIONS: 'Notifications',
  MORE: 'More',

  // Flow 6: Numerology Module
  NUMEROLOGY_INTRO: 'NumerologyIntro',
  NUMEROLOGY_CALCULATE: 'NumerologyCalculate',
  NUMEROLOGY_PROFILE: 'NumerologyProfile',
  NUMEROLOGY_DESTINY_DETAIL: 'NumerologyDestinyDetail',
  NUMEROLOGY_CORE_NUMBERS: 'NumerologyCoreNumbers',
  NUMEROLOGY_CALCULATION_BREAKDOWN: 'NumerologyCalculationBreakdown',
  NUMEROLOGY_PERSONAL_CYCLES: 'NumerologyPersonalCycles',
  NUMEROLOGY_KUNDALI: 'NumerologyKundali',
  NUMEROLOGY_COMPATIBILITY: 'NumerologyCompatibility',
  NUMEROLOGY_REPORT_VIEWER: 'NumerologyReportViewer',
};

export const DEFAULT_SCREEN_OPTIONS = {
  headerShown: false,
  animation: 'slide_from_right',
};

export default {
  ROUTES,
  DEFAULT_SCREEN_OPTIONS,
};
