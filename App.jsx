/**
 * Vidhilikhit Mobile Application Root
 */

import React, { useEffect } from 'react';
import { Linking, StatusBar, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import RootNavigator from './src/navigation/RootNavigator';
import ToastMessage from './src/components/feedback/ToastMessage';
import VedicAlertModal from './src/components/common/VedicAlertModal';
import { installVedicAlertInterceptor } from './src/store/alertStore';
import { useLanguageStore } from './src/store/languageStore';
import { handleGoogleOAuthCallbackUrl } from './src/services/googleAuthService';
import colors from './src/theme/colors';

installVedicAlertInterceptor();

function App() {
  const initLanguage = useLanguageStore((state) => state.initLanguage);

  useEffect(() => {
    initLanguage?.();
  }, [initLanguage]);

  useEffect(() => {
    const processUrl = (url) => {
      if (url && url.includes('oauth')) {
        handleGoogleOAuthCallbackUrl(url).catch(() => {});
      }
    };
    Linking.getInitialURL().then(processUrl).catch(() => {});
    const sub = Linking.addEventListener('url', ({ url }) => processUrl(url));
    return () => sub?.remove?.();
  }, []);

  return (
    <SafeAreaProvider>
      <View style={styles.container}>
        <StatusBar
          barStyle="dark-content"
          backgroundColor={colors.background}
          translucent={false}
        />
        <RootNavigator />
        <VedicAlertModal />
        <ToastMessage />
      </View>
    </SafeAreaProvider>
  );
}

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.background,
  },
});

export default App;
