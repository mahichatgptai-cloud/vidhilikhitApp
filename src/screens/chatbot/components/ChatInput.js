/**
 * ChatInput Component
 * Vedic-styled input bar with attachment quick prompts and circular send button
 */

import React from 'react';
import { View, TextInput, TouchableOpacity, StyleSheet, ActivityIndicator } from 'react-native';
import colors from '../../../theme/colors';
import { fontFamily } from '../../../theme/typography';
import { rem, vw, vh } from '../../../theme/responsive';
import { IconPaperclip, IconSendPlane } from '../../../components/common/VedicIcons';
import { useTranslation } from '../../../i18n';

export const ChatInput = ({
  inputText,
  onChangeText,
  onSend,
  onAttachmentPress,
  disabled = false,
  placeholder,
}) => {
  const { t } = useTranslation();
  const resolvedPlaceholder = placeholder ?? t('bot.askQuestion');
  const canSend = !disabled && inputText.trim().length > 0;

  return (
    <View style={styles.container}>
      {/* Input capsule holding paperclip and text input */}
      <View style={styles.inputCapsule}>
        <TouchableOpacity
          style={styles.clipButton}
          onPress={onAttachmentPress}
          activeOpacity={0.7}
          accessibilityRole="button"
          accessibilityLabel="Quick Vedic prompts"
          hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
        >
          <IconPaperclip size={rem(21)} color={colors.secondaryText} />
        </TouchableOpacity>

        <TextInput
          style={styles.textInput}
          value={inputText}
          onChangeText={onChangeText}
          placeholder={resolvedPlaceholder}
          placeholderTextColor={colors.mutedText}
          returnKeyType="send"
          onSubmitEditing={() => {
            if (canSend) {
              onSend();
            }
          }}
          editable={!disabled}
          multiline={false}
        />
      </View>

      {/* Circular Teal Send Button */}
      <TouchableOpacity
        style={[styles.sendButton, !canSend && styles.sendButtonDisabled]}
        onPress={() => {
          if (canSend) {
            onSend();
          }
        }}
        activeOpacity={0.8}
        disabled={!canSend}
        accessibilityRole="button"
        accessibilityLabel="Send Vedic query"
      >
        {disabled ? (
          <ActivityIndicator size="small" color={colors.white} />
        ) : (
          <IconSendPlane size={rem(18)} color={colors.white} />
        )}
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: vh(0.8),
  },
  inputCapsule: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 248, 235, 0.95)',
    borderRadius: rem(26),
    borderWidth: 1.2,
    borderColor: colors.border,
    paddingHorizontal: vw(3.5),
    height: rem(50),
    marginRight: vw(2.5),
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 1.5 },
    shadowOpacity: 0.1,
    shadowRadius: 3,
    elevation: 2,
  },
  clipButton: {
    paddingRight: vw(2.2),
    alignItems: 'center',
    justifyContent: 'center',
  },
  textInput: {
    flex: 1,
    fontFamily: fontFamily.regular,
    fontSize: rem(14),
    color: colors.primaryText,
    paddingVertical: 0,
    includeFontPadding: false,
  },
  sendButton: {
    width: rem(50),
    height: rem(50),
    borderRadius: rem(25),
    backgroundColor: colors.primaryTeal,
    borderWidth: 1.5,
    borderColor: colors.antiqueGold,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 4,
    elevation: 4,
  },
  sendButtonDisabled: {
    opacity: 0.55,
    backgroundColor: colors.darkTeal,
  },
});

export default ChatInput;

