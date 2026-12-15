/**
 * ChatMessage Component
 * Renders individual user and bot chat bubbles with Vedic styling & document citations
 */

import React, { useState } from 'react';
import { View, Text, StyleSheet, Image, TouchableOpacity } from 'react-native';
import colors from '../../../theme/colors';
import { fontFamily } from '../../../theme/typography';
import { rem, vw, vh } from '../../../theme/responsive';
import { images } from '../../../assets/images';
import { useTranslation } from '../../../i18n';

export const ChatMessage = ({ message }) => {
  const { t } = useTranslation();
  const [sourcesExpanded, setSourcesExpanded] = useState(false);
  const isUser = message.sender === 'user';
  const hasSources = Array.isArray(message.sources) && message.sources.length > 0;

  // Format time display
  const displayTime = message.time || (message.timestamp ? formatMessageTime(message.timestamp) : '');

  if (isUser) {
    return (
      <View style={styles.userRow}>
        <View style={styles.userBubble}>
          <Text style={styles.userText}>{message.text}</Text>
          {displayTime ? <Text style={styles.userTimestamp}>{displayTime}</Text> : null}
        </View>
      </View>
    );
  }

  // Bot message
  return (
    <View style={styles.botRow}>
      {/* Bot Circular Sage Avatar */}
      <View style={styles.avatarContainer}>
        <Image
          source={images.botSageAvatar}
          style={styles.avatarImage}
          resizeMode="cover"
        />
      </View>

      <View style={styles.botContentContainer}>
        <View style={styles.botBubble}>
          <Text style={styles.botText}>{message.text}</Text>

          {/* Sources / Citations Accordion */}
          {hasSources && (
            <View style={styles.sourcesContainer}>
              <TouchableOpacity
                style={styles.sourcesHeader}
                onPress={() => setSourcesExpanded((prev) => !prev)}
                activeOpacity={0.7}
              >
                <Text style={styles.sourcesHeaderIcon}>📜</Text>
                <Text style={styles.sourcesHeaderText}>
                  {t('bot.verifiedSources', { count: message.sources.length })}
                </Text>
                <Text style={styles.sourcesToggleIcon}>
                  {sourcesExpanded ? '▲' : '▼'}
                </Text>
              </TouchableOpacity>

              {sourcesExpanded && (
                <View style={styles.sourcesList}>
                  {message.sources.map((src, idx) => (
                    <View key={`src_${idx}`} style={styles.sourceCard}>
                      <View style={styles.sourceTitleRow}>
                        <Text style={styles.sourceTitle} numberOfLines={1}>
                          {src.title || 'Vedic Knowledge Document'}
                        </Text>
                        {typeof src.score === 'number' && (
                          <View style={styles.scoreBadge}>
                            <Text style={styles.scoreText}>
                              {t('bot.matchPct', { pct: Math.round(src.score * 100) })}
                            </Text>
                          </View>
                        )}
                      </View>
                      {Boolean(src.text) && (
                        <Text style={styles.sourceSnippet} numberOfLines={3}>
                          "{src.text.trim()}"
                        </Text>
                      )}
                    </View>
                  ))}
                </View>
              )}
            </View>
          )}

          {displayTime ? <Text style={styles.botTimestamp}>{displayTime}</Text> : null}
        </View>
      </View>
    </View>
  );
};

const formatMessageTime = (isoString) => {
  try {
    const date = new Date(isoString);
    if (isNaN(date.getTime())) {
      return '';
    }
    let hours = date.getHours();
    const minutes = date.getMinutes();
    const ampm = hours >= 12 ? 'PM' : 'AM';
    hours = hours % 12 || 12;
    const strMinutes = minutes < 10 ? `0${minutes}` : minutes;
    return `${hours}:${strMinutes} ${ampm}`;
  } catch {
    return '';
  }
};

const styles = StyleSheet.create({
  // User bubble
  userRow: {
    flexDirection: 'row',
    justifyContent: 'flex-end',
    marginBottom: vh(1.4),
    paddingLeft: vw(12),
  },
  userBubble: {
    backgroundColor: colors.primaryTeal,
    borderRadius: rem(18),
    borderBottomRightRadius: rem(4),
    paddingVertical: vh(1.3),
    paddingHorizontal: vw(4.2),
    maxWidth: '88%',
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 1.5 },
    shadowOpacity: 0.16,
    shadowRadius: 3,
    elevation: 2,
    borderWidth: 1,
    borderColor: 'rgba(23, 107, 105, 0.6)',
  },
  userText: {
    fontFamily: fontFamily.regular,
    fontSize: rem(14.5),
    color: colors.white,
    lineHeight: rem(21),
    letterSpacing: 0.1,
  },
  userTimestamp: {
    fontFamily: fontFamily.regular,
    fontSize: rem(10.5),
    color: colors.lightParchment,
    opacity: 0.85,
    marginTop: vh(0.4),
    alignSelf: 'flex-end',
  },

  // Bot bubble
  botRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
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
    marginTop: rem(2),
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
  botContentContainer: {
    flex: 1,
  },
  botBubble: {
    backgroundColor: 'rgba(251, 232, 185, 0.94)',
    borderRadius: rem(18),
    borderTopLeftRadius: rem(4),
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
  botText: {
    fontFamily: fontFamily.regular,
    fontSize: rem(14.5),
    color: colors.primaryText,
    lineHeight: rem(21.5),
    letterSpacing: 0.1,
  },
  botTimestamp: {
    fontFamily: fontFamily.regular,
    fontSize: rem(10.5),
    color: colors.mutedText,
    marginTop: vh(0.6),
    alignSelf: 'flex-start',
  },

  // Sources accordion
  sourcesContainer: {
    marginTop: vh(1.2),
    paddingTop: vh(1),
    borderTopWidth: 1,
    borderTopColor: 'rgba(200, 157, 88, 0.35)',
  },
  sourcesHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    paddingVertical: vh(0.4),
  },
  sourcesHeaderIcon: {
    fontSize: rem(13),
    marginRight: vw(1.5),
  },
  sourcesHeaderText: {
    flex: 1,
    fontFamily: fontFamily.medium,
    fontSize: rem(13),
    fontWeight: '600',
    color: colors.secondaryText,
  },
  sourcesToggleIcon: {
    fontSize: rem(10),
    color: colors.mutedText,
  },
  sourcesList: {
    marginTop: vh(0.8),
  },
  sourceCard: {
    backgroundColor: colors.lightParchment,
    borderRadius: rem(8),
    borderLeftWidth: 3,
    borderLeftColor: colors.antiqueGold,
    padding: rem(8),
    marginBottom: vh(0.6),
  },
  sourceTitleRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    marginBottom: 2,
  },
  sourceTitle: {
    flex: 1,
    fontFamily: fontFamily.bold,
    fontSize: rem(12),
    color: colors.primaryTeal,
  },
  scoreBadge: {
    backgroundColor: 'rgba(89, 120, 75, 0.15)',
    paddingHorizontal: rem(6),
    paddingVertical: 1,
    borderRadius: rem(10),
    marginLeft: 6,
  },
  scoreText: {
    fontFamily: fontFamily.medium,
    fontSize: rem(10),
    color: colors.success,
  },
  sourceSnippet: {
    fontFamily: fontFamily.regular,
    fontSize: rem(11),
    color: colors.secondaryText,
    lineHeight: rem(15),
    fontStyle: 'italic',
  },
});

export default ChatMessage;

