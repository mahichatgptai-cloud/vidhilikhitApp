/**
 * VedicBottomNavBar Component
 * Fixed bottom navigation bar matching the Kundali and Matchmaking sections.
 */

import React, { useEffect, useState } from 'react';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Keyboard,
  Platform,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { ROUTES } from '../../navigation/navigationTypes';
import { useTranslation } from '../../i18n';
import { useAuthStore } from '../../store/authStore';
import { useProfileStore } from '../../store/profileStore';
import { useKundaliStore } from '../../store/kundaliStore';
import { formatLocationForDisplay } from '../../utils/birthDetailsHelper';
import colors from '../../theme/colors';
import { fontFamily } from '../../theme/typography';
import { rem } from '../../theme/responsive';
import {
  IconHomeFilled,
  IconChakra,
  IconHeart,
  IconNumerologyTab,
  IconMenuTab,
} from './VedicIcons';

export const VedicBottomNavBar = ({
  navigation,
  activeTab = 'Numerology',
  hideOnKeyboard = true,
}) => {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const [keyboardVisible, setKeyboardVisible] = useState(false);

  useEffect(() => {
    if (!hideOnKeyboard) {
      setKeyboardVisible(false);
      return undefined;
    }
    const showEvt = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvt = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const showSub = Keyboard.addListener(showEvt, () => setKeyboardVisible(true));
    const hideSub = Keyboard.addListener(hideEvt, () => setKeyboardVisible(false));
    return () => {
      showSub.remove();
      hideSub.remove();
    };
  }, [hideOnKeyboard]);

  if (hideOnKeyboard && keyboardVisible) {
    return null;
  }

  const buildMatchmakingParams = () => {
    const user = useAuthStore.getState().user;
    const activeProf = useProfileStore.getState().activeProfile;
    const userBirth = user?.birthDetails || {};
    const kundaliProf = useKundaliStore.getState().overview?.profile || {};
    return {
      userDetails: {
        name:
          activeProf?.name ||
          activeProf?.fullName ||
          kundaliProf.fullName ||
          kundaliProf.name ||
          user?.fullName ||
          user?.name ||
          '',
        dob:
          activeProf?.dobFormatted ||
          activeProf?.dob ||
          userBirth.dobFormatted ||
          userBirth.dob ||
          kundaliProf.birthDate ||
          '',
        tob:
          activeProf?.tobFormatted ||
          activeProf?.tob ||
          userBirth.tobFormatted ||
          userBirth.tobTime ||
          userBirth.tob ||
          kundaliProf.birthTime ||
          '',
        pob:
          formatLocationForDisplay(
            activeProf?.pob ||
              userBirth.pob ||
              userBirth.place ||
              kundaliProf.birthPlace
          ) || '',
      },
    };
  };

  const isHome = activeTab === 'Home';
  const isKundali = activeTab === 'Kundali';
  const isMatch = activeTab === 'Match';
  const isNumerology = activeTab === 'Numerology';
  const isMore = activeTab === 'More';

  return (
    <View
      style={[
        styles.bottomNavBar,
        { paddingBottom: Math.max(insets.bottom, rem(8)) + 4 },
      ]}
    >
      {/* Tab 1: Home */}
      <TouchableOpacity
        style={styles.navTab}
        onPress={() => {
          if (!isHome) navigation.navigate(ROUTES.HOME);
        }}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityState={{ selected: isHome }}
      >
        <IconHomeFilled
          size={rem(21)}
          color={isHome ? colors.primaryTeal : colors.secondaryText}
        />
        <Text style={[styles.navTabLabel, isHome && styles.navTabLabelActive]}>
          {t('nav.home')}
        </Text>
      </TouchableOpacity>

      {/* Tab 2: Kundali */}
      <TouchableOpacity
        style={styles.navTab}
        onPress={() => {
          if (!isKundali) navigation.navigate(ROUTES.MY_KUNDALI);
        }}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityState={{ selected: isKundali }}
      >
        <IconChakra
          size={rem(21)}
          color={isKundali ? colors.primaryTeal : colors.secondaryText}
        />
        <Text style={[styles.navTabLabel, isKundali && styles.navTabLabelActive]}>
          {t('nav.kundali')}
        </Text>
      </TouchableOpacity>

      {/* Tab 3: Match */}
      <TouchableOpacity
        style={styles.navTab}
        onPress={() => {
          if (!isMatch) navigation.navigate(ROUTES.MATCHMAKING, buildMatchmakingParams());
        }}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityState={{ selected: isMatch }}
      >
        <IconHeart
          size={rem(21)}
          color={isMatch ? colors.primaryTeal : colors.secondaryText}
          filled={isMatch}
        />
        <Text style={[styles.navTabLabel, isMatch && styles.navTabLabelActive]}>
          {t('nav.match')}
        </Text>
      </TouchableOpacity>

      {/* Tab 4: Numerology */}
      <TouchableOpacity
        style={styles.navTab}
        onPress={() => {
          if (!isNumerology) navigation.navigate(ROUTES.NUMEROLOGY_INTRO);
        }}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityState={{ selected: isNumerology }}
      >
        <IconNumerologyTab
          size={rem(21)}
          color={isNumerology ? colors.primaryTeal : colors.secondaryText}
        />
        <Text
          style={[styles.navTabLabel, isNumerology && styles.navTabLabelActive]}
          numberOfLines={1}
          adjustsFontSizeToFit
          minimumFontScale={0.72}
        >
          {t('nav.numerology')}
        </Text>
      </TouchableOpacity>

      {/* Tab 5: More */}
      <TouchableOpacity
        style={styles.navTab}
        onPress={() => {
          if (!isMore) navigation.navigate(ROUTES.MORE);
        }}
        activeOpacity={0.7}
        accessibilityRole="button"
        accessibilityState={{ selected: isMore }}
      >
        <IconMenuTab
          size={rem(19)}
          color={isMore ? colors.primaryTeal : colors.secondaryText}
        />
        <Text style={[styles.navTabLabel, isMore && styles.navTabLabelActive]}>
          {t('nav.more')}
        </Text>
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  bottomNavBar: {
    position: 'absolute',
    bottom: 0,
    left: 0,
    right: 0,
    width: '100%',
    backgroundColor: colors.surface,
    borderTopWidth: 1.2,
    borderTopColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-around',
    paddingTop: rem(8),
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: -2 },
    shadowOpacity: 0.08,
    shadowRadius: 4,
    elevation: 8,
  },
  navTab: {
    alignItems: 'center',
    justifyContent: 'center',
    flex: 1,
  },
  navTabLabel: {
    fontFamily: fontFamily.bold,
    fontSize: rem(10.8),
    color: colors.secondaryText,
    marginTop: 2,
  },
  navTabLabelActive: {
    color: colors.primaryTeal,
    fontWeight: '700',
  },
});

export default VedicBottomNavBar;
