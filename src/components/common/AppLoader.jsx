/**
 * AppLoader Component
 * Full-screen or inline loading spinner with backdrop & message
 * Styled with official Vidhilikhit brand colors
 */

import React from 'react';
import { View, ActivityIndicator, Text, StyleSheet } from 'react-native';
import colors from '../../theme/colors';
import { borderRadius, spacing } from '../../theme/spacing';
import { fontFamily } from '../../theme/typography';
import { rem } from '../../theme/responsive';

export const AppLoader = ({
  message = 'Loading...',
  fullScreen = true,
  size = 'large',
  color = colors.antiqueGold,
}) => {
  if (fullScreen) {
    return (
      <View style={styles.fullScreenOverlay}>
        <View style={styles.card}>
          <ActivityIndicator size={size} color={color} />
          {message ? <Text style={styles.messageText}>{message}</Text> : null}
        </View>
      </View>
    );
  }

  return (
    <View style={styles.inlineContainer}>
      <ActivityIndicator size={size} color={color} />
      {message ? <Text style={styles.inlineMessage}>{message}</Text> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  fullScreenOverlay: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: colors.modalBackdrop,
    justifyContent: 'center',
    alignItems: 'center',
    zIndex: 9999,
    elevation: 10,
  },
  card: {
    backgroundColor: colors.surface,
    paddingVertical: spacing.lg,
    paddingHorizontal: spacing.xl,
    borderRadius: borderRadius.lg,
    borderWidth: 1.2,
    borderColor: colors.antiqueGold,
    alignItems: 'center',
    justifyContent: 'center',
    minWidth: rem(160),
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 4 },
    shadowOpacity: 0.25,
    shadowRadius: 10,
    elevation: 8,
  },
  messageText: {
    fontFamily: fontFamily.bold,
    marginTop: spacing.md,
    fontSize: rem(14),
    color: colors.primaryText,
    fontWeight: '600',
    textAlign: 'center',
  },
  inlineContainer: {
    padding: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
  },
  inlineMessage: {
    fontFamily: fontFamily.regular,
    marginTop: spacing.sm,
    fontSize: rem(13.5),
    color: colors.secondaryText,
    textAlign: 'center',
  },
});

export default AppLoader;
