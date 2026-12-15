/**
 * ChatHistory Component
 * Session summary and management controls (New Chat, Clear History)
 */

import React from 'react';
import { View, Text, TouchableOpacity, StyleSheet, Modal } from 'react-native';
import colors from '../../../theme/colors';
import { fontFamily } from '../../../theme/typography';
import { rem, vw, vh } from '../../../theme/responsive';
import { useTranslation } from '../../../i18n';
import {
  POPUP_COLORS,
  VedicOrnamentalDivider,
  VedicPopupButton,
  VedicPopupFrame,
} from '../../../components/common/VedicPopupFrame';

export const ChatHistory = ({
  visible,
  onClose,
  sessionId,
  workspaceName,
  messageCount,
  onNewChat,
  onClearChat,
}) => {
  const { t } = useTranslation();

  return (
    <Modal
      visible={visible}
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={onClose}
    >
      <View style={styles.modalOverlay}>
        <TouchableOpacity
          style={StyleSheet.absoluteFill}
          activeOpacity={1}
          onPress={onClose}
        />
        <View style={styles.dialogWrap}>
          <VedicPopupFrame>
            {/* Header */}
            <View style={styles.headerRow}>
              <Text style={styles.title}>{t('bot.sessionManager')}</Text>
              <TouchableOpacity onPress={onClose} hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}>
                <Text style={styles.closeText}>✕</Text>
              </TouchableOpacity>
            </View>

            <VedicOrnamentalDivider />

            {/* Session Details */}
            <View style={styles.infoCard}>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>{t('bot.activeModule')}</Text>
                <Text style={styles.infoValue}>{workspaceName || t('bot.workspaces.general')}</Text>
              </View>
              <View style={styles.infoRow}>
                <Text style={styles.infoLabel}>{t('bot.totalMessages')}</Text>
                <Text style={styles.infoValue}>{messageCount}</Text>
              </View>
              {Boolean(sessionId) && (
                <View style={styles.infoRow}>
                  <Text style={styles.infoLabel}>{t('bot.sessionId')}</Text>
                  <Text style={styles.sessionIdText} numberOfLines={1} ellipsizeMode="middle">
                    {sessionId}
                  </Text>
                </View>
              )}
            </View>

            {/* Action Buttons */}
            <View style={styles.actionsContainer}>
              <VedicPopupButton
                label={`✨ ${t('bot.startNewChat')}`}
                variant="primary"
                style={styles.fullWidthBtn}
                onPress={() => {
                  onClose();
                  onNewChat();
                }}
              />
              <VedicPopupButton
                label={`🗑️ ${t('bot.clearConversation')}`}
                variant="destructive"
                style={styles.fullWidthBtn}
                onPress={() => {
                  onClose();
                  onClearChat();
                }}
              />
            </View>
          </VedicPopupFrame>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  modalOverlay: {
    flex: 1,
    backgroundColor: POPUP_COLORS.backdrop,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: vw(6),
  },
  dialogWrap: {
    width: '100%',
    maxWidth: rem(370),
  },
  headerRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: vh(0.2),
  },
  title: {
    flex: 1,
    marginRight: vw(2),
    fontFamily: fontFamily.title,
    fontSize: rem(20),
    fontWeight: '700',
    color: POPUP_COLORS.titleText,
    lineHeight: rem(26),
  },
  closeText: {
    fontSize: rem(18),
    color: POPUP_COLORS.titleText,
    fontWeight: '700',
  },
  infoCard: {
    backgroundColor: 'rgba(255, 250, 238, 0.72)',
    borderRadius: rem(10),
    borderWidth: 1,
    borderColor: 'rgba(138, 86, 40, 0.45)',
    padding: rem(14),
    marginBottom: vh(1.8),
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginVertical: vh(0.4),
  },
  infoLabel: {
    fontFamily: fontFamily.medium,
    fontSize: rem(13.5),
    fontWeight: '600',
    color: POPUP_COLORS.bodyText,
  },
  infoValue: {
    fontFamily: fontFamily.bold,
    fontSize: rem(14),
    fontWeight: '700',
    color: POPUP_COLORS.titleText,
  },
  sessionIdText: {
    fontFamily: fontFamily.regular,
    fontSize: rem(11.5),
    color: POPUP_COLORS.mutedText,
    maxWidth: '55%',
  },
  actionsContainer: {
    gap: vh(1.1),
  },
  fullWidthBtn: {
    width: '100%',
  },
});

export default ChatHistory;

