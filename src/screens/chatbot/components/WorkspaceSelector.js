/**
 * WorkspaceSelector Component
 * Horizontal module switcher pills for the 5 AnythingLLM Vedic workspaces
 */

import React from 'react';
import { View, Text, TouchableOpacity, ScrollView, StyleSheet } from 'react-native';
import colors from '../../../theme/colors';
import { fontFamily } from '../../../theme/typography';
import { rem, vw, vh } from '../../../theme/responsive';
import { useTranslation } from '../../../i18n';

const WORKSPACE_ICONS = {
  kundali: '🔮',
  matchmaking: '❤️',
  astrology: '📜',
  graha: '🪐',
  general: '🪔',
};

export const WorkspaceSelector = ({
  workspaces = [],
  activeWorkspaceId,
  onSelectWorkspace,
}) => {
  const { t, td } = useTranslation();

  return (
    <View style={styles.container}>
      <ScrollView
        horizontal
        showsHorizontalScrollIndicator={false}
        contentContainerStyle={styles.scrollContent}
      >
        {workspaces.map((ws) => {
          const isActive = ws.id === activeWorkspaceId;
          const icon = WORKSPACE_ICONS[ws.id] || '✨';
          const label = t(`bot.workspaces.${ws.id}`, td(ws.name));

          return (
            <TouchableOpacity
              key={ws.id}
              style={[styles.pill, isActive && styles.pillActive]}
              onPress={() => onSelectWorkspace(ws.id)}
              activeOpacity={0.75}
              accessibilityRole="tab"
              accessibilityState={{ selected: isActive }}
            >
              <Text style={styles.icon}>{icon}</Text>
              <Text style={[styles.label, isActive && styles.labelActive]}>
                {label}
              </Text>
            </TouchableOpacity>
          );
        })}
      </ScrollView>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    marginBottom: vh(1.2),
  },
  scrollContent: {
    paddingHorizontal: vw(0.5),
    paddingVertical: vh(0.4),
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(251, 232, 185, 0.85)',
    borderRadius: rem(18),
    borderWidth: 1.2,
    borderColor: 'rgba(200, 157, 88, 0.45)',
    paddingVertical: vh(0.7),
    paddingHorizontal: vw(3.2),
    marginRight: vw(2),
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 1 },
    shadowOpacity: 0.08,
    shadowRadius: 2,
    elevation: 1,
  },
  pillActive: {
    backgroundColor: colors.primaryTeal,
    borderColor: colors.antiqueGold,
    shadowOpacity: 0.18,
    shadowRadius: 3,
    elevation: 3,
  },
  icon: {
    fontSize: rem(13),
    marginRight: vw(1.4),
  },
  label: {
    fontFamily: fontFamily.medium,
    fontSize: rem(12.5),
    color: colors.secondaryText,
  },
  labelActive: {
    fontFamily: fontFamily.bold,
    color: colors.white,
  },
});

export default WorkspaceSelector;

