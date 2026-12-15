/**
 * TypingIndicator Component
 * Animated Vedic consulting indicator with pulsing golden dots and Sage avatar
 */

import React, { useEffect, useRef } from 'react';
import { View, Text, StyleSheet, Image, Animated } from 'react-native';
import colors from '../../../theme/colors';
import { fontFamily } from '../../../theme/typography';
import { rem, vw, vh } from '../../../theme/responsive';
import { images } from '../../../assets/images';
import { useTranslation } from '../../../i18n';

export const TypingIndicator = () => {
  const { t } = useTranslation();
  const dot1 = useRef(new Animated.Value(0.3)).current;
  const dot2 = useRef(new Animated.Value(0.3)).current;
  const dot3 = useRef(new Animated.Value(0.3)).current;

  useEffect(() => {
    const pulse = (anim, delay) => {
      return Animated.loop(
        Animated.sequence([
          Animated.delay(delay),
          Animated.timing(anim, {
            toValue: 1,
            duration: 400,
            useNativeDriver: true,
          }),
          Animated.timing(anim, {
            toValue: 0.3,
            duration: 400,
            useNativeDriver: true,
          }),
        ])
      );
    };

    const anim1 = pulse(dot1, 0);
    const anim2 = pulse(dot2, 200);
    const anim3 = pulse(dot3, 400);

    anim1.start();
    anim2.start();
    anim3.start();

    return () => {
      anim1.stop();
      anim2.stop();
      anim3.stop();
    };
  }, [dot1, dot2, dot3]);

  return (
    <View style={styles.container}>
      {/* Bot Avatar */}
      <View style={styles.avatarContainer}>
        <Image
          source={images.botSageAvatar}
          style={styles.avatarImage}
          resizeMode="cover"
        />
      </View>

      {/* Typing Bubble */}
      <View style={styles.bubble}>
        <Text style={styles.text}>{t('bot.consulting')}</Text>
        <View style={styles.dotsRow}>
          <Animated.View style={[styles.dot, { opacity: dot1 }]} />
          <Animated.View style={[styles.dot, { opacity: dot2 }]} />
          <Animated.View style={[styles.dot, { opacity: dot3 }]} />
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: vh(1.6),
    paddingRight: vw(6),
  },
  avatarContainer: {
    width: rem(36),
    height: rem(36),
    borderRadius: rem(18),
    borderWidth: 1.5,
    borderColor: colors.antiqueGold,
    overflow: 'hidden',
    backgroundColor: colors.darkTeal,
    marginRight: vw(2.5),
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.14,
    shadowRadius: 2,
    elevation: 2,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  bubble: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(251, 232, 185, 0.95)',
    borderRadius: rem(18),
    borderTopLeftRadius: rem(4),
    borderWidth: 1.2,
    borderColor: colors.border,
    paddingVertical: vh(1.2),
    paddingHorizontal: vw(4),
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.1,
    shadowRadius: 2,
    elevation: 1,
  },
  text: {
    fontFamily: fontFamily.medium,
    fontSize: rem(13),
    color: colors.secondaryText,
    fontStyle: 'italic',
    marginRight: vw(2),
  },
  dotsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    width: rem(26),
    justifyContent: 'space-between',
  },
  dot: {
    width: rem(6),
    height: rem(6),
    borderRadius: rem(3),
    backgroundColor: colors.antiqueGold,
  },
});

export default TypingIndicator;

