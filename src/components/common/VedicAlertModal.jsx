/**
 * VedicAlertModal
 * App-wide antique parchment alert modal replacing plain native Alert.alert
 * UI dialogs while preserving all alert callbacks, options, and button behaviors.
 */

import React, { useEffect } from 'react';
import {
  Modal,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';
import {
  installVedicAlertInterceptor,
  resetVedicAlertInterceptor,
  useAlertStore,
} from '../../store/alertStore';
import { fontFamily } from '../../theme/typography';
import { rem, vh, vw } from '../../theme/responsive';
import {
  POPUP_COLORS,
  VedicOrnamentalDivider,
  VedicPopupButton,
  VedicPopupFrame,
} from './VedicPopupFrame';

export { installVedicAlertInterceptor, resetVedicAlertInterceptor };

export const VedicAlertModal = () => {
  const queue = useAlertStore((state) => state.queue);
  const dismissCurrent = useAlertStore((state) => state.dismissCurrent);
  const setMounted = useAlertStore((state) => state.setMounted);

  useEffect(() => {
    installVedicAlertInterceptor();
    setMounted(true);
    return () => {
      setMounted(false);
    };
  }, [setMounted]);

  const currentAlert = queue[0] || null;
  if (!currentAlert) {
    return null;
  }

  const rawButtons = currentAlert.buttons;
  const resolvedButtons =
    Array.isArray(rawButtons) && rawButtons.length > 0
      ? rawButtons
      : [{ text: 'OK', style: 'default' }];

  const isCancelable = currentAlert.options?.cancelable !== false;
  const isStacked = resolvedButtons.length > 2;

  const handlePressButton = (btn) => {
    dismissCurrent();
    if (typeof btn?.onPress === 'function') {
      setTimeout(() => {
        btn.onPress();
      }, 0);
    }
  };

  const handleRequestClose = () => {
    if (!isCancelable) return;
    const cancelBtn = resolvedButtons.find((b) => b?.style === 'cancel');
    dismissCurrent();
    if (typeof cancelBtn?.onPress === 'function') {
      setTimeout(() => {
        cancelBtn.onPress();
      }, 0);
    }
  };

  // Place cancel buttons before primary/destructive buttons on 2-button horizontal row
  const orderedHorizontalButtons =
    !isStacked && resolvedButtons.length === 2 && resolvedButtons[1]?.style === 'cancel'
      ? [resolvedButtons[1], resolvedButtons[0]]
      : resolvedButtons;

  return (
    <Modal
      visible
      transparent
      animationType="fade"
      statusBarTranslucent
      onRequestClose={handleRequestClose}
    >
      <View style={styles.backdrop}>
        <TouchableOpacity
          style={StyleSheet.absoluteFill}
          activeOpacity={1}
          onPress={handleRequestClose}
        />

        <View style={styles.dialogWrap}>
          <VedicPopupFrame>
            {/* Title Header */}
            {Boolean(currentAlert.title) && (
              <View style={styles.titleRow}>
                <Text style={styles.titleText}>{currentAlert.title}</Text>
              </View>
            )}

            {Boolean(currentAlert.title) && <VedicOrnamentalDivider />}

            {/* Message Body */}
            {Boolean(currentAlert.message) && (
              <ScrollView
                style={styles.messageScroll}
                contentContainerStyle={styles.messageScrollContent}
                showsVerticalScrollIndicator={false}
              >
                <Text style={styles.messageText}>{currentAlert.message}</Text>
              </ScrollView>
            )}

            {/* Action Buttons */}
            {isStacked ? (
              <View style={styles.stackedActions}>
                {resolvedButtons.map((btn, idx) => {
                  const isCancel = btn?.style === 'cancel';
                  const isDestructive = btn?.style === 'destructive';
                  return (
                    <VedicPopupButton
                      key={`alert-btn-${idx}`}
                      label={btn?.text || 'OK'}
                      variant={
                        isCancel
                          ? 'secondary'
                          : isDestructive
                          ? 'destructive'
                          : 'primary'
                      }
                      style={styles.stackedButton}
                      onPress={() => handlePressButton(btn)}
                    />
                  );
                })}
              </View>
            ) : (
              <View style={styles.actionsRow}>
                {orderedHorizontalButtons.map((btn, idx) => {
                  const isCancel = btn?.style === 'cancel';
                  const isDestructive = btn?.style === 'destructive';
                  return (
                    <VedicPopupButton
                      key={`alert-btn-${idx}`}
                      label={btn?.text || 'OK'}
                      variant={
                        isCancel
                          ? 'secondary'
                          : isDestructive
                          ? 'destructive'
                          : 'primary'
                      }
                      onPress={() => handlePressButton(btn)}
                    />
                  );
                })}
              </View>
            )}
          </VedicPopupFrame>
        </View>
      </View>
    </Modal>
  );
};

const styles = StyleSheet.create({
  backdrop: {
    flex: 1,
    backgroundColor: POPUP_COLORS.backdrop,
    justifyContent: 'center',
    alignItems: 'center',
    paddingHorizontal: vw(7),
  },
  dialogWrap: {
    width: '100%',
    maxWidth: rem(370),
  },
  titleRow: {
    width: '100%',
  },
  titleText: {
    fontFamily: fontFamily.title,
    fontSize: rem(19.5),
    fontWeight: '700',
    color: POPUP_COLORS.titleText,
    lineHeight: rem(26),
    letterSpacing: 0.2,
  },
  messageScroll: {
    maxHeight: vh(46),
  },
  messageScrollContent: {
    paddingVertical: vh(0.4),
  },
  messageText: {
    fontFamily: fontFamily.body,
    fontSize: rem(15.5),
    fontWeight: '500',
    color: POPUP_COLORS.bodyText,
    lineHeight: rem(23),
  },
  actionsRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'flex-end',
    flexWrap: 'wrap',
    gap: vw(2.5),
    marginTop: vh(1.8),
  },
  stackedActions: {
    marginTop: vh(1.4),
    gap: vh(1),
  },
  stackedButton: {
    width: '100%',
  },
});

export default VedicAlertModal;
