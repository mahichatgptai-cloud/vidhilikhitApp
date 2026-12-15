/**
 * ProfileScreen Component ("Switch Profile & Family Management")
 * Flow 2: Multiple Profiles & Family Switcher
 * - 2.1 List All Profiles (GET /profiles)
 * - 2.2 Create Family Profile (+ Add New Profile -> POST /profiles)
 * - 2.3 Switch Active Profile (Tap card -> POST /profiles/:id/activate)
 * - 2.4 Update Profile Details (Pencil icon -> PUT /profiles/:id)
 * - 2.5 Delete Profile (Trash icon -> DELETE /profiles/:id)
 * - Same Vedic background & parchment aesthetics
 */

import React, { useState, useCallback } from 'react';
import { useFocusEffect } from '@react-navigation/native';
import {
  View,
  Text,
  TouchableOpacity,
  StyleSheet,
  Image,
  ImageBackground,
  RefreshControl,
  ScrollView,
  StatusBar,
  Alert,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { images } from '../../assets/images';
import { fontFamily } from '../../theme/typography';
import colors from '../../theme/colors';
import { vw, vh, rem } from '../../theme/responsive';
import { ROUTES } from '../../navigation/navigationTypes';
import { useAuthStore } from '../../store/authStore';
import { useProfileStore } from '../../store/profileStore';
import { useKundaliStore } from '../../store/kundaliStore';
import { formatLocationForDisplay } from '../../utils/birthDetailsHelper';
import profilePhotoService from '../../services/profilePhotoService';
import ProfilePhotoModal from '../../components/common/ProfilePhotoModal';
import { useTranslation } from '../../i18n';
import {
  IconHomeFilled,
  IconChakra,
  IconHeart,
  IconNumerologyTab,
  IconMenuTab,
  IconPencil,
  IconTrash,
  IconPlus,
  IconCheck,
  IconCamera,
} from '../../components/common/VedicIcons';

const DEFAULT_PROFILES = [
  {
    id: 'self',
    name: 'Mahesh Appasaheb Bajbale',
    relationship: 'self',
    gender: 'Male',
    dob: '25 Aug 1995',
    tob: '09:00 AM',
    pob: 'Miraj, Maharashtra, India',
    datePlaceStr: '25 Aug 1995 • Miraj',
    avatar: images.avatarAarav,
    isActive: true,
  },
];

export const ProfileScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { t, td } = useTranslation();
  const user = useAuthStore((state) => state.user);
  const updateUser = useAuthStore((state) => state.updateUser);
  const storeProfiles = useProfileStore((state) => state.profiles);
  const activeProfileId = useProfileStore((state) => state.activeProfileId);
  const fetchProfiles = useProfileStore((state) => state.fetchProfiles);
  const switchActiveProfile = useProfileStore((state) => state.switchActiveProfile);
  const deleteProfile = useProfileStore((state) => state.deleteProfile);
  const setProfilePhoto = useProfileStore((state) => state.setProfilePhoto);
  const isLoading = useProfileStore((state) => state.isLoading);

  const [refreshing, setRefreshing] = useState(false);
  const [photoTargetProfile, setPhotoTargetProfile] = useState(null);

  useFocusEffect(
    useCallback(() => {
      fetchProfiles().catch(() => { });
    }, [fetchProfiles])
  );

  const onRefresh = async () => {
    setRefreshing(true);
    await fetchProfiles().catch(() => { });
    setRefreshing(false);
  };

  const profiles = storeProfiles && storeProfiles.length > 0
    ? storeProfiles.map((p) => {
      const id = p.id || p._id;
      const isActive = id === activeProfileId || Boolean(p.isActive);
      const rel = p.relationship || 'family';
      const cleanPob = formatLocationForDisplay(p.pob);
      return {
        ...p,
        id,
        relationship: rel,
        isActive,
        avatar: p.photoUri
          ? { uri: p.photoUri }
          : (p.gender === 'female' ? images.avatarRiya : images.avatarAarav),
        datePlaceStr: p.datePlaceStr || `${p.dobFormatted || p.dob} • ${cleanPob.split(',')[0] || ''}`,
      };
    })
    : DEFAULT_PROFILES;

  const handleBack = () => {
    if (navigation?.canGoBack?.()) {
      navigation.goBack();
    } else {
      navigation.navigate(ROUTES.HOME);
    }
  };

  const handleSelectProfile = async (profile) => {
    if (profile.isActive) {
      return;
    }

    const pId = profile.id || profile._id;
    if (pId) {
      await switchActiveProfile(pId);
      // Immediately refresh calculations for this active profile
      useKundaliStore.getState().fetchAllKundaliData?.(pId)?.catch(() => { });
    }

    if (updateUser && user) {
      updateUser({
        ...user,
        fullName: profile.name,
        gender: profile.gender ? profile.gender.toLowerCase() : 'male',
        birthDetails: {
          date: profile.dob,
          time: profile.tob,
          place: formatLocationForDisplay(profile.pob),
        },
      });
    }

    Alert.alert(
      profile.name,
      t('profile.switchedMsg', { name: profile.name })
    );
  };

  const handleEditProfile = (profile) => {
    navigation.navigate(ROUTES.EDIT_PROFILE, { profile });
  };

  const handleProfilePhotoAction = async (mode) => {
    const target = photoTargetProfile;
    setPhotoTargetProfile(null);
    if (!target?.id) return;

    try {
      if (mode === 'remove') {
        await setProfilePhoto(target.id, null);
        return;
      }
      const uri =
        mode === 'camera'
          ? await profilePhotoService.captureFromCamera()
          : await profilePhotoService.pickFromGallery();
      if (uri) {
        await setProfilePhoto(target.id, uri);
      }
    } catch (err) {
      if (err?.code === 'E_CANCELLED') return;
      Alert.alert(t('common.error'), err?.message || t('profile.photoError'));
    }
  };

  const handleDeleteProfile = (profile) => {
    const isSelf = profile.relationship === 'self' || profile.id === useAuthStore.getState().activeProfileId && profiles.length === 1;
    if (isSelf) {
      Alert.alert(t('profile.cannotDeleteTitle'), t('profile.cannotDeleteSelf'));
      return;
    }

    Alert.alert(
      t('profile.deleteFamilyTitle'),
      t('profile.deleteFamilyConfirm', { name: profile.name }),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: async () => {
            const res = await deleteProfile(profile.id);
            if (res.success) {
              Alert.alert(t('profile.deletedTitle'), t('profile.deletedMsg', { name: profile.name }));
            } else {
              Alert.alert(t('common.error'), res.error || t('profile.deleteFailed'));
            }
          },
        },
      ]
    );
  };

  const handleAddNewProfile = () => {
    const newProfile = {
      name: '',
      relationship: 'spouse',
      gender: 'female',
      dob: '1996-08-22',
      tob: '14:15',
      pob: 'Pune, Maharashtra, India',
      latitude: 18.5204,
      longitude: 73.8567,
      timeZone: 'Asia/Kolkata',
      avatar: images.avatarRiya,
      isActive: false,
      isNew: true,
    };
    navigation.navigate(ROUTES.EDIT_PROFILE, { profile: newProfile });
  };

  return (
    <View style={styles.container}>
      <StatusBar translucent backgroundColor="transparent" barStyle="dark-content" />

      <ImageBackground
        source={images.homeBg}
        style={styles.backgroundImage}
        resizeMode="cover"
        imageStyle={{ opacity: 0.45 }}>
        <View style={styles.parchmentScrim} pointerEvents="none" />

        <View
          style={[
            styles.mainContent,
            {
              paddingTop: Math.max(insets.top, vh(1.8)),
              paddingBottom: vh(7.4) + Math.max(insets.bottom, vh(1.2)),
            },
          ]}
        >
          {/* Top Header Bar: Circular Back Button & Title */}
          <View style={styles.headerBar}>
            <TouchableOpacity
              style={styles.backButtonCircle}
              onPress={handleBack}
              activeOpacity={0.75}
              hitSlop={{ top: 14, bottom: 14, left: 14, right: 14 }}
              accessibilityRole="button"
              accessibilityLabel={t('common.back')}
            >
              <Text style={styles.backButtonText}>←</Text>
            </TouchableOpacity>

            <Text style={styles.headerTitle}>{t('profile.title')}</Text>

            <TouchableOpacity
              style={styles.headerAddBtn}
              onPress={handleAddNewProfile}
              activeOpacity={0.75}
            >
              <IconPlus size={rem(18)} color={colors.primaryTeal} />
            </TouchableOpacity>
          </View>

          {/* Subtitle description */}
          <Text style={styles.headerSubtitle}>
            {t('profile.subtitle')}
          </Text>

          {/* Scrollable Profiles List */}
          <ScrollView
            style={styles.scrollView}
            contentContainerStyle={styles.scrollContent}
            showsVerticalScrollIndicator={false}
            refreshControl={
              <RefreshControl
                refreshing={refreshing}
                onRefresh={onRefresh}
                colors={[colors.antiqueGold, colors.primaryTeal]}
                tintColor={colors.antiqueGold}
              />
            }
          >
            {profiles.map((item) => {
              const isSelf = item.relationship === 'self';
              return (
                <TouchableOpacity
                  key={item.id}
                  style={[
                    styles.profileCard,
                    item.isActive && styles.profileCardActive,
                  ]}
                  activeOpacity={0.88}
                  onPress={() => handleSelectProfile(item)}
                >
                  {/* Circular Avatar with quick photo attach button */}
                  <TouchableOpacity
                    style={styles.avatarBox}
                    activeOpacity={0.8}
                    onPress={() => setPhotoTargetProfile(item)}
                    accessibilityRole="button"
                    accessibilityLabel={t('profile.changePhoto')}
                  >
                    <Image
                      source={item.avatar}
                      style={styles.avatarImage}
                      resizeMode="cover"
                    />
                    <View style={styles.avatarCameraBadge}>
                      <IconCamera size={rem(10)} color={colors.white} />
                    </View>
                    {item.isActive && <View style={styles.avatarActiveDot} />}
                  </TouchableOpacity>

                  {/* Middle Info Column */}
                  <View style={styles.infoCol}>
                    <View style={styles.nameRelRow}>
                      <Text style={styles.profileName} numberOfLines={1}>
                        {item.name}
                      </Text>
                      <View style={[styles.relBadge, isSelf && styles.relBadgeSelf]}>
                        <Text style={[styles.relText, isSelf && styles.relTextSelf]}>
                          {td(item.relationship)?.toUpperCase() || 'FAMILY'}
                        </Text>
                      </View>
                    </View>

                    <Text style={styles.profileDetails} numberOfLines={1}>
                      {item.datePlaceStr}
                    </Text>

                    {item.isActive ? (
                      <Text style={styles.activeLabel}>{t('profile.activeChart')}</Text>
                    ) : (
                      <Text style={styles.tapToActivateText}>{t('profile.tapToCalculate')}</Text>
                    )}
                  </View>

                  {/* Actions Column: Edit Pencil & Delete Trash */}
                  <View style={styles.cardActionsCol}>
                    {item.isActive && (
                      <View style={styles.activeCheckBadge}>
                        <IconCheck size={rem(14)} color={colors.white} />
                      </View>
                    )}

                    <TouchableOpacity
                      style={styles.actionIconBtn}
                      onPress={() => handleEditProfile(item)}
                      hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                      accessibilityLabel="Edit profile"
                    >
                      <IconPencil size={rem(15)} color={colors.primaryText} />
                    </TouchableOpacity>

                    {!isSelf && (
                      <TouchableOpacity
                        style={styles.actionIconBtn}
                        onPress={() => handleDeleteProfile(item)}
                        hitSlop={{ top: 8, bottom: 8, left: 8, right: 8 }}
                        accessibilityLabel="Delete profile"
                      >
                        <IconTrash size={rem(15)} color="#C0392B" />
                      </TouchableOpacity>
                    )}
                  </View>
                </TouchableOpacity>
              );
            })}

            {/* "+ Add New Profile" Button */}
            <TouchableOpacity
              style={styles.addProfileButton}
              activeOpacity={0.85}
              onPress={handleAddNewProfile}
            >
              <View style={styles.addPlusCircle}>
                <Text style={styles.addProfilePlus}>+</Text>
              </View>
              <View style={styles.addTextCol}>
                <Text style={styles.addProfileText}>{t('profile.addFamilyMember')}</Text>
                <Text style={styles.addSubText}>
                  {t('profile.addFamilySub')}
                </Text>
              </View>
            </TouchableOpacity>
          </ScrollView>
        </View>

        {/* Fixed Vedic Bottom Navigation Bar */}
        <ProfilePhotoModal
          visible={Boolean(photoTargetProfile)}
          hasExistingPhoto={Boolean(photoTargetProfile?.photoUri)}
          onClose={() => setPhotoTargetProfile(null)}
          onSelectCamera={() => handleProfilePhotoAction('camera')}
          onSelectGallery={() => handleProfilePhotoAction('gallery')}
          onRemovePhoto={() => handleProfilePhotoAction('remove')}
        />
        <View
          style={[
            styles.bottomNavBar,
            { paddingBottom: Math.max(insets.bottom, rem(8)) + 4 },
          ]}
        >
          {/* Tab 1: Home */}
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => navigation.navigate(ROUTES.HOME)}
            activeOpacity={0.7}
          >
            <IconHomeFilled size={rem(21)} color={colors.secondaryText} />
            <Text style={styles.navTabLabel}>{t('nav.home')}</Text>
          </TouchableOpacity>

          {/* Tab 2: Kundali */}
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => navigation.navigate(ROUTES.MY_KUNDALI)}
            activeOpacity={0.7}
          >
            <IconChakra size={rem(21)} color={colors.secondaryText} />
            <Text style={styles.navTabLabel}>{t('nav.kundali')}</Text>
          </TouchableOpacity>

          {/* Tab 3: Match */}
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => navigation.navigate(ROUTES.MATCHMAKING)}
            activeOpacity={0.7}
          >
            <IconHeart size={rem(21)} color={colors.secondaryText} />
            <Text style={styles.navTabLabel}>{t('nav.match')}</Text>
          </TouchableOpacity>

          {/* Tab 4: Numerology */}
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => navigation.navigate(ROUTES.NUMEROLOGY_INTRO)}
            activeOpacity={0.7}
          >
            <IconNumerologyTab size={rem(21)} color={colors.secondaryText} />
            <Text style={styles.navTabLabel} numberOfLines={1} adjustsFontSizeToFit minimumFontScale={0.72}>
              {t('nav.numerology')}
            </Text>
          </TouchableOpacity>

          {/* Tab 5: More */}
          <TouchableOpacity
            style={styles.navTab}
            onPress={() => navigation.navigate(ROUTES.MORE)}
            activeOpacity={0.7}
          >
            <IconMenuTab size={rem(19)} color={colors.secondaryText} />
            <Text style={styles.navTabLabel}>{t('nav.more')}</Text>
          </TouchableOpacity>
        </View>
      </ImageBackground>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.surface,
  },
  backgroundImage: {
    width: '100%',
    height: '100%',
  },
  parchmentScrim: {
    ...StyleSheet.absoluteFillObject,
    backgroundColor: 'rgba(255, 248, 235, 0.05)',
  },
  mainContent: {
    flex: 1,
    paddingHorizontal: vw(4.5),
  },

  // ==================== HEADER BAR ====================
  headerBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    marginBottom: vh(0.8),
    paddingHorizontal: vw(0.5),
  },
  backButtonCircle: {
    width: rem(42),
    height: rem(42),
    borderRadius: rem(21),
    backgroundColor: 'rgba(248, 238, 222, 0.92)',
    borderWidth: 1.2,
    borderColor: 'rgba(212, 168, 83, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 1.5 },
    shadowOpacity: 0.12,
    shadowRadius: 3,
    elevation: 2,
  },
  backButtonText: {
    fontFamily: fontFamily.bold,
    fontSize: rem(22),
    fontWeight: '700',
    color: colors.primaryText,
    marginTop: -2,
  },
  headerTitle: {
    fontFamily: fontFamily.title,
    fontSize: rem(22.5),
    fontWeight: '700',
    color: colors.primaryText,
    letterSpacing: 0.2,
    textAlign: 'center',
  },
  headerAddBtn: {
    width: rem(42),
    height: rem(42),
    borderRadius: rem(21),
    backgroundColor: 'rgba(248, 238, 222, 0.92)',
    borderWidth: 1.2,
    borderColor: 'rgba(212, 168, 83, 0.5)',
    alignItems: 'center',
    justifyContent: 'center',
  },
  headerSubtitle: {
    fontFamily: fontFamily.subtitle,
    fontSize: rem(14.5),
    fontWeight: '600',
    color: colors.secondaryText,
    marginBottom: vh(1.6),
    paddingHorizontal: vw(1),
    lineHeight: rem(20),
  },

  // ==================== SCROLL VIEW ====================
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: rem(95),
  },

  // ==================== PROFILE CARD ====================
  profileCard: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: colors.lightParchment,
    borderRadius: rem(16),
    borderWidth: 1.2,
    borderColor: colors.antiqueGold,
    paddingHorizontal: vw(3.5),
    paddingVertical: vh(1.4),
    marginBottom: vh(1.2),
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 1.5 },
    shadowOpacity: 0.08,
    shadowRadius: 3,
    elevation: 2,
  },
  profileCardActive: {
    borderColor: colors.antiqueGold,
    backgroundColor: colors.surface,
    borderLeftWidth: 3.5,
    borderLeftColor: colors.primaryTeal,
  },
  avatarBox: {
    width: rem(52),
    height: rem(52),
    borderRadius: rem(26),
    backgroundColor: colors.parchment,
    borderWidth: 1.5,
    borderColor: 'rgba(212, 168, 83, 0.65)',
    overflow: 'visible',
    marginRight: vw(3.2),
    position: 'relative',
  },
  avatarImage: {
    width: '100%',
    height: '100%',
    borderRadius: rem(26),
  },
  avatarCameraBadge: {
    position: 'absolute',
    bottom: -2,
    left: -2,
    width: rem(19),
    height: rem(19),
    borderRadius: rem(9.5),
    backgroundColor: colors.primaryTeal,
    borderWidth: 1.5,
    borderColor: colors.white,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarActiveDot: {
    position: 'absolute',
    bottom: -1,
    right: -1,
    width: 12,
    height: 12,
    borderRadius: 6,
    backgroundColor: '#27AE60',
    borderWidth: 2,
    borderColor: colors.white,
  },
  infoCol: {
    flex: 1,
    justifyContent: 'center',
  },
  nameRelRow: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: vw(2),
    marginBottom: 2,
  },
  profileName: {
    fontFamily: fontFamily.title,
    fontSize: rem(15.5),
    fontWeight: '700',
    color: colors.primaryText,
    letterSpacing: 0.2,
    flexShrink: 1,
  },
  relBadge: {
    backgroundColor: 'rgba(38, 70, 83, 0.09)',
    paddingHorizontal: vw(2),
    paddingVertical: 1,
    borderRadius: rem(6),
  },
  relBadgeSelf: {
    backgroundColor: 'rgba(212, 168, 83, 0.2)',
  },
  relText: {
    fontFamily: fontFamily.bold,
    fontSize: rem(9.5),
    fontWeight: '700',
    color: colors.primaryTeal,
  },
  relTextSelf: {
    color: '#8B6508',
  },
  profileDetails: {
    fontFamily: fontFamily.subtitle,
    fontSize: rem(13.5),
    fontWeight: '600',
    color: colors.secondaryText,
    marginTop: 2,
  },
  activeLabel: {
    fontFamily: fontFamily.bold,
    fontSize: rem(12.5),
    fontWeight: '700',
    color: colors.primaryTeal,
    marginTop: 3,
  },
  tapToActivateText: {
    fontFamily: fontFamily.body,
    fontSize: rem(12.5),
    fontWeight: '600',
    color: colors.mutedText,
    marginTop: 3,
  },
  cardActionsCol: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: vw(2),
  },
  activeCheckBadge: {
    width: rem(24),
    height: rem(24),
    borderRadius: rem(12),
    backgroundColor: colors.primaryTeal,
    alignItems: 'center',
    justifyContent: 'center',
  },
  actionIconBtn: {
    width: rem(32),
    height: rem(32),
    borderRadius: rem(16),
    backgroundColor: colors.surface,
    borderWidth: 0.8,
    borderColor: colors.antiqueGold,
    alignItems: 'center',
    justifyContent: 'center',
  },

  // ==================== ADD PROFILE BUTTON ====================
  addProfileButton: {
    flexDirection: 'row',
    alignItems: 'center',
    backgroundColor: 'rgba(251, 232, 185, 0.82)',
    borderRadius: rem(16),
    borderWidth: 1.5,
    borderStyle: 'dashed',
    borderColor: 'rgba(212, 168, 83, 0.65)',
    paddingHorizontal: vw(4),
    paddingVertical: vh(1.6),
    marginTop: vh(1),
  },
  addPlusCircle: {
    width: rem(42),
    height: rem(42),
    borderRadius: rem(21),
    backgroundColor: 'rgba(38, 70, 83, 0.1)',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: vw(3.5),
  },
  addProfilePlus: {
    fontFamily: fontFamily.title,
    fontSize: rem(24),
    fontWeight: '600',
    color: colors.primaryTeal,
    marginTop: -2,
  },
  addTextCol: {
    flex: 1,
  },
  addProfileText: {
    fontFamily: fontFamily.title,
    fontSize: rem(15.5),
    fontWeight: '700',
    color: colors.primaryTeal,
  },
  addSubText: {
    fontFamily: fontFamily.subtitle,
    fontSize: rem(13.2),
    fontWeight: '600',
    color: colors.secondaryText,
    marginTop: 2,
    lineHeight: rem(18),
  },

  // ==================== BOTTOM NAVIGATION BAR ====================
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

export default ProfileScreen;
