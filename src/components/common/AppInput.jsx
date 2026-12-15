/**
 * AppInput Component
 * Polished input field with label, error display, and password reveal toggle
 * Styled with official Vidhilikhit brand colors
 */

import React, { useState } from 'react';
import {
  View,
  TextInput,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import colors from '../../theme/colors';
import { fontFamily } from '../../theme/typography';
import { vw, vh, rem } from '../../theme/responsive';

export const AppInput = ({
  label,
  value,
  onChangeText,
  placeholder,
  error,
  helperText,
  secureTextEntry = false,
  keyboardType = 'default',
  autoCapitalize = 'none',
  leftIcon = null,
  rightIcon = null,
  containerStyle,
  inputStyle,
  editable = true,
  ...restProps
}) => {
  const [isFocused, setIsFocused] = useState(false);
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);

  const shouldHideText = secureTextEntry && !isPasswordVisible;

  return (
    <View style={[styles.container, containerStyle]}>
      {label ? <Text style={styles.label}>{label}</Text> : null}

      <View
        style={[
          styles.inputWrapper,
          isFocused && styles.inputWrapperFocused,
          error ? styles.inputWrapperError : null,
          !editable && styles.inputWrapperDisabled,
        ]}
      >
        {leftIcon ? <View style={styles.leftIconContainer}>{leftIcon}</View> : null}

        <TextInput
          value={value}
          onChangeText={onChangeText}
          placeholder={placeholder}
          placeholderTextColor={colors.mutedText}
          secureTextEntry={shouldHideText}
          keyboardType={keyboardType}
          autoCapitalize={autoCapitalize}
          editable={editable}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          style={[styles.input, inputStyle]}
          {...restProps}
        />

        {secureTextEntry ? (
          <TouchableOpacity
            style={styles.toggleButton}
            onPress={() => setIsPasswordVisible((prev) => !prev)}
            activeOpacity={0.7}
            hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
          >
            <Text style={styles.toggleText}>
              {isPasswordVisible ? 'Hide' : 'Show'}
            </Text>
          </TouchableOpacity>
        ) : rightIcon ? (
          <View style={styles.rightIconContainer}>{rightIcon}</View>
        ) : null}
      </View>

      {error ? (
        <Text style={styles.errorText}>{error}</Text>
      ) : helperText ? (
        <Text style={styles.helperText}>{helperText}</Text>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: vh(1.8),
    width: '100%',
  },
  label: {
    fontFamily: fontFamily.bold,
    fontSize: rem(14),
    fontWeight: '700',
    color: colors.primaryText,
    marginBottom: vh(0.6),
  },
  inputWrapper: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 250, 242, 0.75)',
    borderWidth: 1.2,
    borderColor: colors.border,
    borderRadius: rem(14),
    paddingHorizontal: vw(3.5),
    height: rem(50),
  },
  inputWrapperFocused: {
    borderColor: colors.primaryTeal,
    backgroundColor: 'rgba(255, 250, 242, 0.95)',
  },
  inputWrapperError: {
    borderColor: colors.error,
  },
  inputWrapperDisabled: {
    backgroundColor: colors.surfaceElevated,
    borderColor: colors.border,
    opacity: 0.7,
  },
  input: {
    flex: 1,
    fontFamily: fontFamily.regular,
    fontSize: rem(14.5),
    color: colors.primaryText,
    paddingVertical: 0,
  },
  leftIconContainer: {
    marginRight: vw(2.5),
  },
  rightIconContainer: {
    marginLeft: vw(2.5),
  },
  toggleButton: {
    paddingHorizontal: vw(1.5),
    paddingVertical: vh(0.5),
  },
  toggleText: {
    fontFamily: fontFamily.bold,
    fontSize: rem(13),
    color: colors.primaryTeal,
    fontWeight: '700',
  },
  errorText: {
    fontFamily: fontFamily.regular,
    fontSize: rem(12),
    color: colors.error,
    marginTop: 4,
    marginLeft: 2,
  },
  helperText: {
    fontFamily: fontFamily.regular,
    fontSize: rem(12),
    color: colors.secondaryText,
    marginTop: 4,
    marginLeft: 2,
  },
});

export default AppInput;
