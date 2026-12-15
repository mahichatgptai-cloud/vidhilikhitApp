/**
 * EmptyChatWelcome Component
 * Welcome greeting with ancient Sage artwork and quick suggested Vedic questions
 */

import React from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import colors from '../../../theme/colors';
import { fontFamily } from '../../../theme/typography';
import { rem, vw, vh } from '../../../theme/responsive';
import { images } from '../../../assets/images';
import { useTranslation } from '../../../i18n';

export const EmptyChatWelcome = ({
  workspace,
  onSelectPrompt,
}) => {
  const { t, td } = useTranslation();
  const prompts = workspace?.suggestedPrompts || [
    'What does my 10th house say about my career?',
    'How do I balance planetary energies in my chart?',
    'What is the astrological significance of this month?',
  ];
  const localizedWorkspaceName = workspace?.id
    ? t(`bot.workspaces.${workspace.id}`, workspace?.name || '')
    : (workspace?.name || '');

  return (
    <View style={styles.container}>
      {/* Top Hero Sage Avatar & Welcome Speech Bubble */}
      <View style={styles.heroRow}>
        <View style={styles.avatarBox}>
          <Image
            source={images.botSageAvatar}
            style={styles.avatarImage}
            resizeMode="cover"
          />
        </View>

        <View style={styles.bubble}>
          <Text style={styles.welcomeTitle}>
            {t('bot.welcomeTitle')}
          </Text>
          <Text style={styles.welcomeDesc}>
            {workspace?.description
              ? td(workspace.description)
              : t('bot.welcomeDesc')}
          </Text>
        </View>
      </View>

      {/* Suggested Questions Section */}
      <View style={styles.suggestionsBox}>
        <Text style={styles.suggestionsTitle}>
          {t('bot.suggestedInquiries', { workspace: localizedWorkspaceName || 'Vedic' })}
        </Text>

        <View style={styles.promptsList}>
          {prompts.map((promptText, idx) => (
            <TouchableOpacity
              key={`prompt_${idx}`}
              style={styles.promptPill}
              onPress={() => onSelectPrompt(promptText)}
              activeOpacity={0.75}
            >
              <Text style={styles.promptBullet}>✦</Text>
              <Text style={styles.promptText}>{td(promptText)}</Text>
            </TouchableOpacity>
          ))}
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: vh(2),
  },
  heroRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginBottom: vh(2),
  },
  avatarBox: {
    width: rem(68),
    height: rem(68),
    borderRadius: rem(34),
    borderWidth: 2,
    borderColor: colors.antiqueGold,
    overflow: 'hidden',
    backgroundColor: colors.darkTeal,
    marginRight: vw(3),
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.16,
    shadowRadius: 4,
    elevation: 3,
  },
  avatarImage: {
    width: '100%',
    height: '100%',
  },
  bubble: {
    flex: 1,
    backgroundColor: 'rgba(251, 232, 185, 0.95)',
    borderRadius: rem(16),
    borderWidth: 1.2,
    borderColor: colors.border,
    paddingVertical: vh(1.4),
    paddingHorizontal: vw(4),
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 1.5 },
    shadowOpacity: 0.12,
    shadowRadius: 3,
    elevation: 2,
  },
  welcomeTitle: {
    fontFamily: fontFamily.title,
    fontSize: rem(17.5),
    fontWeight: '700',
    color: colors.primaryTeal,
    marginBottom: vh(0.4),
  },
  welcomeDesc: {
    fontFamily: fontFamily.regular,
    fontSize: rem(13.8),
    fontWeight: '600',
    color: colors.secondaryText,
    lineHeight: rem(19.5),
  },

  suggestionsBox: {
    marginTop: vh(0.5),
  },
  suggestionsTitle: {
    fontFamily: fontFamily.medium,
    fontSize: rem(13),
    fontWeight: '700',
    color: colors.mutedText,
    textTransform: 'uppercase',
    letterSpacing: 0.6,
    marginBottom: vh(1),
    paddingHorizontal: vw(1),
  },
  promptsList: {
    gap: vh(0.9),
  },
  promptPill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.lightParchment,
    borderRadius: rem(12),
    borderWidth: 1.1,
    borderColor: colors.antiqueGold,
    paddingVertical: vh(1.1),
    paddingHorizontal: vw(3.5),
  },
  promptBullet: {
    fontSize: rem(11),
    color: colors.antiqueGold,
    marginRight: vw(2.2),
  },
  promptText: {
    flex: 1,
    fontFamily: fontFamily.medium,
    fontSize: rem(13.8),
    fontWeight: '600',
    color: colors.primaryText,
    lineHeight: rem(19.5),
  },
});

export default EmptyChatWelcome;

