/**
 * Tests for VedicBottomNavBar and its integration across the Numerology section screens.
 */

jest.mock('@react-native-async-storage/async-storage', () => {
  const store = {};
  return {
    __esModule: true,
    default: {
      getItem: jest.fn(async (key) => (key in store ? store[key] : null)),
      setItem: jest.fn(async (key, value) => {
        store[key] = value;
      }),
      removeItem: jest.fn(async (key) => {
        delete store[key];
      }),
    },
  };
});

jest.mock('react-native-safe-area-context', () => ({
  useSafeAreaInsets: () => ({ top: 0, right: 0, bottom: 0, left: 0 }),
  SafeAreaProvider: ({ children }) => children,
}));

jest.mock('react-native-webview', () => ({
  WebView: 'WebView',
}));

import React from 'react';
import ReactTestRenderer from 'react-test-renderer';
import { Keyboard, TouchableOpacity } from 'react-native';
import VedicBottomNavBar from '../src/components/common/VedicBottomNavBar';
import { IconNumerologyTab } from '../src/components/common/VedicIcons';
import { ROUTES } from '../src/navigation/navigationTypes';
import colors from '../src/theme/colors';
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
} from '../src/screens/numerology';
import { useNumerologyStore } from '../src/store/numerologyStore';

describe('Numerology bottom navigation bar', () => {
  beforeEach(() => {
    jest.spyOn(Keyboard, 'addListener').mockImplementation(() => ({ remove: jest.fn() }));
    useNumerologyStore.setState({
      fetchProfile: jest.fn(),
      fetchCoreNumbers: jest.fn(),
      fetchDestinyAnalysis: jest.fn(),
      fetchCalculationBreakdown: jest.fn(),
      fetchPersonalCycles: jest.fn(),
      fetchKundaliAlignment: jest.fn(),
      isLoading: false,
      isCalculating: false,
      error: null,
    });
  });

  afterEach(() => {
    jest.restoreAllMocks();
  });

  test('shows all 5 tabs with Numerology selected and navigates properly', async () => {
    const navigation = { navigate: jest.fn(), canGoBack: () => true, goBack: jest.fn() };
    let renderer;

    await ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(
        <VedicBottomNavBar navigation={navigation} activeTab="Numerology" />
      );
    });

    const buttons = renderer.root.findAllByType(TouchableOpacity);
    expect(buttons).toHaveLength(5);
    expect(buttons.map((b) => b.props.accessibilityState)).toEqual([
      { selected: false },
      { selected: false },
      { selected: false },
      { selected: true },
      { selected: false },
    ]);

    const numerologyIcon = renderer.root.findByType(IconNumerologyTab);
    expect(numerologyIcon.props.color).toBe(colors.primaryTeal);

    // Pressing Numerology while already selected does not re-navigate
    buttons[3].props.onPress();
    expect(navigation.navigate).not.toHaveBeenCalled();

    // Pressing the other tabs navigates to the corresponding routes
    buttons[0].props.onPress();
    expect(navigation.navigate).toHaveBeenCalledWith(ROUTES.HOME);

    buttons[1].props.onPress();
    expect(navigation.navigate).toHaveBeenCalledWith(ROUTES.MY_KUNDALI);

    buttons[2].props.onPress();
    expect(navigation.navigate).toHaveBeenCalledWith(
      ROUTES.MATCHMAKING,
      expect.objectContaining({ userDetails: expect.any(Object) })
    );

    buttons[4].props.onPress();
    expect(navigation.navigate).toHaveBeenCalledWith(ROUTES.MORE);
  });

  test.each([
    ['NumerologyIntroScreen', NumerologyIntroScreen],
    ['CalculateNumerologyScreen', CalculateNumerologyScreen],
    ['NumerologyProfileScreen', NumerologyProfileScreen],
    ['DestinyDetailScreen', DestinyDetailScreen],
    ['CoreNumbersScreen', CoreNumbersScreen],
    ['CalculationBreakdownScreen', CalculationBreakdownScreen],
    ['PersonalCyclesScreen', PersonalCyclesScreen],
    ['NumerologyKundaliScreen', NumerologyKundaliScreen],
    ['NumerologyCompatibilityScreen', NumerologyCompatibilityScreen],
  ])('%s renders VedicBottomNavBar with Numerology selected', async (_name, ScreenComponent) => {
    const navigation = { navigate: jest.fn(), canGoBack: () => true, goBack: jest.fn() };
    let renderer;

    await ReactTestRenderer.act(() => {
      renderer = ReactTestRenderer.create(<ScreenComponent navigation={navigation} />);
    });

    const bottomNav = renderer.root.findByType(VedicBottomNavBar);
    expect(bottomNav.props.activeTab).toBe('Numerology');

    const numerologyIcon = bottomNav.findByType(IconNumerologyTab);
    expect(numerologyIcon.props.color).toBe(colors.primaryTeal);
  });
});
