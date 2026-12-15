/**
 * SplashScreen Component
 * Screen 1: Displays the official high-resolution Vidhilikhit artwork
 * from src/assets/images/splash_screen.png edge-to-edge.
 * Features auto-advance to Brand Intro/Home after 2.8s, tap-to-continue,
 * and translucent status bar integration.
 */

import React, { useEffect, useRef, useCallback } from 'react';
import {
  View,
  Image,
  StyleSheet,
  Pressable,
  StatusBar,
} from 'react-native';
import colors from '../../theme/colors';
import { useAuthStore } from '../../store/authStore';
import { ROUTES } from '../../navigation/navigationTypes';
import { images } from '../../assets/images';

export const SplashScreen = ({ navigation }) => {
  const restoreSession = useAuthStore((state) => state.restoreSession);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const hasNavigated = useRef(false);

  const handleContinue = useCallback(() => {
    if (hasNavigated.current) return;
    hasNavigated.current = true;

    if (isAuthenticated) {
      navigation?.replace?.(ROUTES.APP_STACK);
    } else {
      navigation?.replace?.(ROUTES.LANGUAGE_SELECTION);
    }
  }, [isAuthenticated, navigation]);

  useEffect(() => {
    restoreSession();

    // Auto-advance after 2.8s
    const timer = setTimeout(() => {
      handleContinue();
    }, 2800);

    return () => clearTimeout(timer);
  }, [restoreSession, handleContinue]);

  return (
    <View style={styles.container}>
      <StatusBar
        translucent
        backgroundColor="transparent"
        barStyle="dark-content"
      />
      <Pressable
        style={styles.pressable}
        onPress={handleContinue}
        accessibilityLabel="Vidhilikhit Splash Screen"
        accessibilityRole="button"
      >
        <Image
          source={images.splashScreen}
          style={styles.splashImage}
          resizeMode="cover"
          fadeDuration={0}
        />
      </Pressable>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.parchment,
  },
  pressable: {
    flex: 1,
    width: '100%',
    height: '100%',
  },
  splashImage: {
    width: '100%',
    height: '100%',
  },
});

export default SplashScreen;
