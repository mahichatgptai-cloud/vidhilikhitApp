/**
 * ScreenContainer Component
 * Unified screen layout wrapper with SafeArea support, optional scrolling,
 * and built-in parchment texture background asset integration.
 */

import React from 'react';
import {
  View,
  ScrollView,
  StyleSheet,
  StatusBar,
  ImageBackground,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import colors from '../../theme/colors';
import { images } from '../../assets/images';

export const ScreenContainer = ({
  children,
  scrollable = false,
  style,
  contentContainerStyle,
  backgroundColor = colors.parchment,
  useParchmentBg = true,
  backgroundImage,
  applyTopInset = true,
  applyBottomInset = true,
  barStyle = 'dark-content',
  ...restProps
}) => {
  const insets = useSafeAreaInsets();

  const containerPadding = {
    paddingTop: applyTopInset ? insets.top : 0,
    paddingBottom: applyBottomInset ? insets.bottom : 0,
    paddingLeft: insets.left,
    paddingRight: insets.right,
  };

  const bgSource = backgroundImage || (useParchmentBg ? (images.parchmentBg || images.image6) : null);

  const renderContent = () => {
    if (scrollable) {
      return (
        <ScrollView
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
          contentContainerStyle={[styles.scrollContent, contentContainerStyle]}
          {...restProps}
        >
          {children}
        </ScrollView>
      );
    }
    return children;
  };

  if (bgSource) {
    return (
      <View style={[styles.root, { backgroundColor }]}>
        <StatusBar barStyle={barStyle} backgroundColor="transparent" translucent />
        <ImageBackground
          source={bgSource}
          style={[styles.root, containerPadding, style]}
          resizeMode="cover"
         imageStyle={{ opacity: 0.45 }}>
          {renderContent()}
        </ImageBackground>
      </View>
    );
  }

  return (
    <View style={[styles.root, { backgroundColor }, containerPadding, style]} {...restProps}>
      <StatusBar barStyle={barStyle} backgroundColor={backgroundColor} />
      {renderContent()}
    </View>
  );
};

const styles = StyleSheet.create({
  root: {
    flex: 1,
  },
  scrollContent: {
    flexGrow: 1,
  },
});

export default ScreenContainer;
