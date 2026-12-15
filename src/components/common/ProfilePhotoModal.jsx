/**
 * ProfilePhotoModal Component
 * Lets the user capture a live photo via Camera or select a photo from device Gallery.
 */

import React from 'react';
import {
  Modal,
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
} from 'react-native';
import colors from '../../theme/colors';
import { fontFamily } from '../../theme/typography';
import { vw, vh, rem } from '../../theme/responsive';
import { useTranslation } from '../../i18n';
import { IconCamera, IconPhoto, IconTrash, IconCloseCircle } from './VedicIcons';
import {
  POPUP_COLORS,
  VedicOrnamentalDivider,
  VedicPopupButton,
  VedicPopupFrame,
} from './VedicPopupFrame';

export const ProfilePhotoModal = ({
  visible,
  hasExistingPhoto = false,
  onClose,
  onSelectCamera,
  onSelectGallery,
  onRemovePhoto,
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
      <View style={styles.backdrop}>
        <View style={styles.dialogWrap}>
          <VedicPopupFrame>
            <View style={styles.headerRow}>
              <Text style={styles.title}>{t('profile.changePhoto')}</Text>
              <TouchableOpacity
                onPress={onClose}
                hitSlop={{ top: 10, bottom: 10, left: 10, right: 10 }}
                accessibilityRole="button"
                accessibilityLabel={t('common.close')}
              >
                <IconCloseCircle size={rem(22)} color={POPUP_COLORS.titleText} />
              </TouchableOpacity>
            </View>

            <VedicOrnamentalDivider />

            <Text style={styles.subtitle}>{t('profile.choosePhotoOption')}</Text>

            <TouchableOpacity
              style={styles.optionBtn}
              activeOpacity={0.82}
              onPress={onSelectCamera}
              accessibilityRole="button"
            >
              <View style={styles.optionIconBox}>
                <IconCamera size={rem(20)} color={colors.primaryTeal} />
              </View>
              <Text style={styles.optionText}>{t('profile.takePhoto')}</Text>
            </TouchableOpacity>

            <TouchableOpacity
              style={styles.optionBtn}
              activeOpacity={0.82}
              onPress={onSelectGallery}
              accessibilityRole="button"
            >
              <View style={styles.optionIconBox}>
                <IconPhoto size={rem(20)} color={colors.antiqueGold} />
              </View>
              <Text style={styles.optionText}>{t('profile.chooseGallery')}</Text>
            </TouchableOpacity>

            {hasExistingPhoto && onRemovePhoto ? (
              <TouchableOpacity
                style={[styles.optionBtn, styles.removeBtn]}
                activeOpacity={0.82}
                onPress={onRemovePhoto}
                accessibilityRole="button"
              >
                <View style={[styles.optionIconBox, styles.removeIconBox]}>
                  <IconTrash size={rem(18)} color={colors.error} />
                </View>
                <Text style={[styles.optionText, styles.removeText]}>
                  {t('profile.removePhoto')}
                </Text>
              </TouchableOpacity>
            ) : null}

            <View style={styles.footerActions}>
              <VedicPopupButton
                label={t('common.cancel')}
                variant="secondary"
                onPress={onClose}
              />
            </View>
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
    paddingHorizontal: vw(6),
  },
  dialogWrap: {
    width: '100%',
    maxWidth: rem(370),
  },
  headerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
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
  subtitle: {
    fontFamily: fontFamily.subtitle,
    fontSize: rem(14.5),
    fontWeight: '600',
    color: POPUP_COLORS.bodyText,
    marginBottom: vh(1.5),
    lineHeight: rem(20),
  },
  optionBtn: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(255, 250, 238, 0.72)',
    borderRadius: rem(12),
    borderWidth: 1.2,
    borderColor: 'rgba(138, 86, 40, 0.45)',
    paddingHorizontal: vw(3.6),
    paddingVertical: vh(1.3),
    marginBottom: vh(1),
  },
  removeBtn: {
    borderColor: 'rgba(163, 59, 46, 0.45)',
    backgroundColor: 'rgba(163, 59, 46, 0.08)',
  },
  optionIconBox: {
    width: rem(36),
    height: rem(36),
    borderRadius: rem(18),
    backgroundColor: 'rgba(117, 70, 30, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: vw(3),
  },
  removeIconBox: {
    backgroundColor: 'rgba(163, 59, 46, 0.12)',
  },
  optionText: {
    fontFamily: fontFamily.title,
    fontSize: rem(15.5),
    fontWeight: '700',
    color: POPUP_COLORS.titleText,
  },
  removeText: {
    color: colors.error,
  },
  footerActions: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginTop: vh(0.8),
  },
});

export default ProfilePhotoModal;
