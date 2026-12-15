/**
 * AppNavigator Component
 * Main application stack navigator (Home, Profile, Notifications, etc.)
 */

import React from 'react';
import { createNativeStackNavigator } from '@react-navigation/native-stack';
import { ROUTES, DEFAULT_SCREEN_OPTIONS } from './navigationTypes';
import TellUsAboutYourselfScreen from '../screens/onboarding/TellUsAboutYourselfScreen';
import BirthTimeAccuracyScreen from '../screens/onboarding/BirthTimeAccuracyScreen';
import BirthDetailsScreen from '../screens/onboarding/BirthDetailsScreen';
import ReviewDetailsScreen from '../screens/onboarding/ReviewDetailsScreen';
import HomeScreen from '../screens/home/HomeScreen';
import MyKundaliScreen from '../screens/kundali/MyKundaliScreen';
import MatchmakingIntroScreen from '../screens/matchmaking/MatchmakingIntroScreen';
import PartnerDetailsScreen from '../screens/matchmaking/PartnerDetailsScreen';
import CompatibilityReportScreen from '../screens/matchmaking/CompatibilityReportScreen';
import CompatibilityDetailsScreen from '../screens/matchmaking/CompatibilityDetailsScreen';
import MatchmakingReportViewerScreen from '../screens/matchmaking/MatchmakingReportViewerScreen';
import DailyGuidanceScreen from '../screens/guidance/DailyGuidanceScreen';
import ReportsScreen from '../screens/reports/ReportsScreen';
import KundaliReportViewerScreen from '../screens/reports/KundaliReportViewerScreen';
import BotScreen from '../screens/bot/BotScreen';
import ProfileScreen from '../screens/profile/ProfileScreen';
import EditProfileScreen from '../screens/profile/EditProfileScreen';
import NotificationScreen from '../screens/notifications/NotificationScreen';
import MoreScreen from '../screens/more/MoreScreen';
import {
  NumerologyIntroScreen,
  CalculateNumerologyScreen,
  NumerologyProfileScreen,
  DestinyDetailScreen,
  CoreNumbersScreen,
  CalculationBreakdownScreen,
  PersonalCyclesScreen,
  NumerologyKundaliScreen,
  NumerologyCompatibilityScreen,
  NumerologyReportViewerScreen,
} from '../screens/numerology';
import { useAuthStore } from '../store/authStore';

const Stack = createNativeStackNavigator();

export const AppNavigator = () => {
  const activeProfileId = useAuthStore((state) => state.activeProfileId);
  const user = useAuthStore((state) => state.user);
  const hasProfile = Boolean(activeProfileId || user?.birthDetails || user?.dob);

  return (
    <Stack.Navigator
      screenOptions={DEFAULT_SCREEN_OPTIONS}
      initialRouteName={hasProfile ? ROUTES.HOME : ROUTES.TELL_US_ABOUT_YOURSELF}
    >
      <Stack.Screen name={ROUTES.HOME} component={HomeScreen} />
      <Stack.Screen name={ROUTES.TELL_US_ABOUT_YOURSELF} component={TellUsAboutYourselfScreen} />
      <Stack.Screen name={ROUTES.BIRTH_TIME_ACCURACY} component={BirthTimeAccuracyScreen} />
      <Stack.Screen name={ROUTES.BIRTH_DETAILS} component={BirthDetailsScreen} />
      <Stack.Screen name={ROUTES.REVIEW_DETAILS} component={ReviewDetailsScreen} />
      <Stack.Screen name={ROUTES.MY_KUNDALI} component={MyKundaliScreen} />
      <Stack.Screen name={ROUTES.MATCHMAKING} component={MatchmakingIntroScreen} />
      <Stack.Screen name={ROUTES.PARTNER_DETAILS} component={PartnerDetailsScreen} />
      <Stack.Screen name={ROUTES.COMPATIBILITY_REPORT} component={CompatibilityReportScreen} />
      <Stack.Screen name={ROUTES.COMPATIBILITY_DETAILS} component={CompatibilityDetailsScreen} />
      <Stack.Screen name={ROUTES.MATCHMAKING_REPORT_VIEWER} component={MatchmakingReportViewerScreen} />
      <Stack.Screen name={ROUTES.DAILY_GUIDANCE} component={DailyGuidanceScreen} />
      <Stack.Screen name={ROUTES.REPORTS} component={ReportsScreen} />
      <Stack.Screen name={ROUTES.KUNDALI_REPORT_VIEWER} component={KundaliReportViewerScreen} />
      <Stack.Screen name={ROUTES.BOT} component={BotScreen} />
      <Stack.Screen name={ROUTES.PROFILE} component={ProfileScreen} />
      <Stack.Screen name={ROUTES.EDIT_PROFILE} component={EditProfileScreen} />
      <Stack.Screen name={ROUTES.NOTIFICATIONS} component={NotificationScreen} />
      <Stack.Screen name={ROUTES.MORE} component={MoreScreen} />
      <Stack.Screen name={ROUTES.NUMEROLOGY_INTRO} component={NumerologyIntroScreen} />
      <Stack.Screen name={ROUTES.NUMEROLOGY_CALCULATE} component={CalculateNumerologyScreen} />
      <Stack.Screen name={ROUTES.NUMEROLOGY_PROFILE} component={NumerologyProfileScreen} />
      <Stack.Screen name={ROUTES.NUMEROLOGY_DESTINY_DETAIL} component={DestinyDetailScreen} />
      <Stack.Screen name={ROUTES.NUMEROLOGY_CORE_NUMBERS} component={CoreNumbersScreen} />
      <Stack.Screen name={ROUTES.NUMEROLOGY_CALCULATION_BREAKDOWN} component={CalculationBreakdownScreen} />
      <Stack.Screen name={ROUTES.NUMEROLOGY_PERSONAL_CYCLES} component={PersonalCyclesScreen} />
      <Stack.Screen name={ROUTES.NUMEROLOGY_KUNDALI} component={NumerologyKundaliScreen} />
      <Stack.Screen name={ROUTES.NUMEROLOGY_COMPATIBILITY} component={NumerologyCompatibilityScreen} />
      <Stack.Screen name={ROUTES.NUMEROLOGY_REPORT_VIEWER} component={NumerologyReportViewerScreen} />
    </Stack.Navigator>
  );
};

export default AppNavigator;
