/**
 * EditProfileScreen Component
 * Flow 2: Multiple Profiles & Family Switcher
 * - 2.2 Create Family Profile (POST /profiles)
 * - 2.4 Update Profile Details (PUT /profiles/:id)
 * - 2.5 Delete Profile (DELETE /profiles/:id)
 * - Same Vedic background & parchment aesthetics
 */

import React, { useState, useEffect, useRef } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  KeyboardAvoidingView,
  Keyboard,
  StyleSheet,
  Image,
  ImageBackground,
  ScrollView,
  StatusBar,
  Alert,
  Platform,
  ActivityIndicator,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { images } from '../../assets/images';
import { fontFamily } from '../../theme/typography';
import colors from '../../theme/colors';
import { vw, vh, rem } from '../../theme/responsive';
import { ROUTES } from '../../navigation/navigationTypes';
import {
  formatBirthTime,
  formatBirthDate,
  formatLocationForDisplay,
} from '../../utils/birthDetailsHelper';
import { useAuthStore } from '../../store/authStore';
import { useProfileStore } from '../../store/profileStore';
import { useKundaliStore } from '../../store/kundaliStore';
import userApi from '../../api/managers/userApi';
import { normalizeRelationship } from '../../api/managers/profileApi';
import {
  IconHomeFilled,
  IconChakra,
  IconHeart,
  IconNumerologyTab,
  IconMenuTab,
  IconChevronRight,
  IconCalendar,
  IconCamera,
  IconTrash,
} from '../../components/common/VedicIcons';
import VedicDatePickerModal from '../../components/common/VedicDatePickerModal';
import VedicTimePickerModal from '../../components/common/VedicTimePickerModal';
import VedicLocationPickerModal from '../../components/common/VedicLocationPickerModal';
import ProfilePhotoModal from '../../components/common/ProfilePhotoModal';
import profilePhotoService from '../../services/profilePhotoService';
import { useTranslation } from '../../i18n';

const RELATIONSHIP_KEYS = {
  self: 'profile.relSelf',
  spouse: 'profile.relSpouse',
  father: 'profile.relFather',
  mother: 'profile.relMother',
  child: 'profile.relChild',
  other: 'profile.relOther',
};

export const EditProfileScreen = ({ navigation, route }) => {
  const insets = useSafeAreaInsets();
  const { t } = useTranslation();
  const getRelationshipLabel = (rel) => {
    if (!rel) return t('profile.relSpouse');
    const key = rel.toLowerCase();
    return RELATIONSHIP_KEYS[key] ? t(RELATIONSHIP_KEYS[key]) : rel.charAt(0).toUpperCase() + rel.slice(1);
  };
  const user = useAuthStore((state) => state.user);
  const updateUser = useAuthStore((state) => state.updateUser);
  const createProfile = useProfileStore((state) => state.createProfile);
  const updateProfile = useProfileStore((state) => state.updateProfile);
  const deleteProfile = useProfileStore((state) => state.deleteProfile);
  const setProfilePhoto = useProfileStore((state) => state.setProfilePhoto);
  const isStoreLoading = useProfileStore((state) => state.isLoading);

  // Incoming profile data
  const incoming = route?.params?.profile || {};
  const birth = user?.birthDetails || {};

  const isCreatingNew = Boolean(incoming.isNew);
  const isSelfProfile =
    !isCreatingNew &&
    (!incoming.id ||
      incoming.relationship === 'self' ||
      incoming.id === useAuthStore.getState().activeProfileId);

  const [name, setName] = useState(
    incoming.name || (isCreatingNew ? '' : user?.fullName || user?.name || '')
  );
  const [relationship, setRelationship] = useState(
    incoming.relationship || (isCreatingNew ? 'spouse' : 'self')
  );
  const [gender, setGender] = useState(incoming.gender || 'Female');
  const [dob, setDob] = useState(
    incoming.dob || (isCreatingNew ? '22 Aug 1996' : birth.dob || birth.date || user?.dob || '25 Aug 1995')
  );
  const [tob, setTob] = useState(
    incoming.tob || (isCreatingNew ? '02:15 PM' : birth.tob || birth.time || user?.tob || '09:00 AM')
  );
  const [pob, setPob] = useState(
    formatLocationForDisplay(incoming.pob || birth.pob || birth.place || user?.pob) || 'Pune, Maharashtra, India'
  );
  const [coords, setCoords] = useState({
    latitude: Number(incoming.latitude || birth.latitude || 18.5204),
    longitude: Number(incoming.longitude || birth.longitude || 73.8567),
    timeZone: (incoming.timeZone || birth.timeZone || 'Asia/Kolkata').split(' ')[0].trim(),
  });

  const avatarSource =
    gender?.toLowerCase() === 'female' ? images.avatarRiya : images.avatarAarav;

  const [photoUri, setPhotoUri] = useState(incoming.photoUri || null);
  const [photoModalVisible, setPhotoModalVisible] = useState(false);
  const [keyboardVisible, setKeyboardVisible] = useState(false);
  const scrollViewRef = useRef(null);

  useEffect(() => {
    const showEvt = Platform.OS === 'ios' ? 'keyboardWillShow' : 'keyboardDidShow';
    const hideEvt = Platform.OS === 'ios' ? 'keyboardWillHide' : 'keyboardDidHide';
    const subShow = Keyboard.addListener(showEvt, () => setKeyboardVisible(true));
    const subHide = Keyboard.addListener(hideEvt, () => setKeyboardVisible(false));
    return () => {
      subShow.remove();
      subHide.remove();
    };
  }, []);

  // Picker modals state
  const [datePickerVisible, setDatePickerVisible] = useState(false);
  const [timePickerVisible, setTimePickerVisible] = useState(false);
  const [locationPickerVisible, setLocationPickerVisible] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);

  const handleBack = () => {
    if (navigation.canGoBack()) {
      navigation.goBack();
    } else {
      navigation.navigate(ROUTES.PROFILE);
    }
  };

  const handleRelationshipToggle = () => {
    if (isSelfProfile) {
      Alert.alert(t('profile.primaryProfile'), t('profile.primaryProfileMsg'));
      return;
    }
    Alert.alert(t('profile.selectRelationship'), t('profile.chooseRelation'), [
      { text: t('profile.relSpouse'), onPress: () => setRelationship('spouse') },
      { text: t('profile.relFather'), onPress: () => setRelationship('father') },
      { text: t('profile.relMother'), onPress: () => setRelationship('mother') },
      { text: t('profile.relChild'), onPress: () => setRelationship('child') },
      { text: t('profile.relOther'), onPress: () => setRelationship('other') },
      { text: t('common.cancel'), style: 'cancel' },
    ]);
  };

  const handleGenderToggle = () => {
    Alert.alert(t('profile.selectGender'), t('profile.chooseGender'), [
      { text: t('onboarding.male'), onPress: () => setGender('Male') },
      { text: t('onboarding.female'), onPress: () => setGender('Female') },
      { text: t('common.cancel'), style: 'cancel' },
    ]);
  };

  const handleCameraPress = () => {
    setPhotoModalVisible(true);
  };

  const handlePhotoAction = async (mode) => {
    setPhotoModalVisible(false);
    try {
      if (mode === 'remove') {
        setPhotoUri(null);
        if (!isCreatingNew && incoming.id) {
          await setProfilePhoto(incoming.id, null);
        }
        return;
      }

      const uri =
        mode === 'camera'
          ? await profilePhotoService.captureFromCamera()
          : await profilePhotoService.pickFromGallery();

      if (uri) {
        setPhotoUri(uri);
        if (!isCreatingNew && incoming.id) {
          await setProfilePhoto(incoming.id, uri);
        }
      }
    } catch (err) {
      if (err?.code === 'E_CANCELLED') return;
      Alert.alert(t('common.error'), err?.message || t('profile.photoError'));
    }
  };

  const handleDeleteProfile = () => {
    if (isSelfProfile) {
      Alert.alert(t('profile.cannotDeleteTitle'), t('profile.cannotDeleteSelf'));
      return;
    }

    Alert.alert(
      t('profile.deleteProfile'),
      t('profile.deleteFamilyConfirm', { name: name.trim() }),
      [
        { text: t('common.cancel'), style: 'cancel' },
        {
          text: t('common.delete'),
          style: 'destructive',
          onPress: async () => {
            setIsSubmitting(true);
            const res = await deleteProfile(incoming.id);
            setIsSubmitting(false);
            if (res.success) {
              Alert.alert(t('common.success'), t('profile.deletedMsg', { name: name.trim() }), [
                {
                  text: t('common.ok'),
                  onPress: () => navigation.navigate(ROUTES.PROFILE),
                },
              ]);
            } else {
              Alert.alert(t('common.error'), res.error || t('profile.deleteFailed'));
            }
          },
        },
      ]
    );
  };

  const handleSaveChanges = async () => {
    if (!name.trim()) {
      Alert.alert(t('profile.validationError'), t('profile.enterValidName'));
      return;
    }

    const formattedTob = formatBirthTime(tob).substring(0, 5);
    const formattedDob = formatBirthDate(dob);
    const formattedTobTime = `${formattedTob}:00`;
    const cleanPob = formatLocationForDisplay(pob).trim() || 'Pune, Maharashtra, India';

    setIsSubmitting(true);

    try {
      const cleanRelationship = normalizeRelationship(relationship);
      const cleanGender = gender.toLowerCase() === 'female' ? 'female' : 'male';

      if (isCreatingNew) {
        // 2.2 Create Family Profile
        const createPayload = {
          name: name.trim(),
          relationship: cleanRelationship,
          gender: cleanGender,
          dob: formattedDob,
          tob: formattedTob,
          tobChoice: 'exact',
          pob: cleanPob,
          latitude: Number(coords.latitude || 18.5204),
          longitude: Number(coords.longitude || 73.8567),
          timeZone: coords.timeZone || 'Asia/Kolkata',
          photoUri,
        };

        const res = await createProfile(createPayload);
        setIsSubmitting(false);

        if (res.success) {
          Alert.alert(
            t('profile.profileCreated'),
            t('profile.profileCreatedMsg', {
              name: name.trim(),
              rel: getRelationshipLabel(cleanRelationship),
            }),
            [
              {
                text: t('common.ok'),
                onPress: () => navigation.navigate(ROUTES.PROFILE),
              },
            ]
          );
        } else {
          Alert.alert(t('common.error'), res.error || t('profile.saveError'));
        }
        return;
      }

      // 1. Update user profile API if self profile (Flow 1.6)
      if (isSelfProfile) {
        try {
          await userApi.updateProfile({
            fullName: name.trim(),
            gender: cleanGender,
            dob: formattedDob,
            tobChoice: 'exact',
            tobTime: formattedTobTime,
            pob: cleanPob,
          });
        } catch (uErr) {
          console.warn('[EditProfileScreen] userApi update warning:', uErr.message);
        }
      }

      // 2. Update family profile in profile store (Flow 2.4)
      const updatePayload = {
        name: name.trim(),
        relationship: cleanRelationship,
        gender: cleanGender,
        tob: formattedTob,
        tobChoice: 'exact',
        pob: cleanPob,
        latitude: Number(coords.latitude || incoming.latitude || 19.076),
        longitude: Number(coords.longitude || incoming.longitude || 72.8777),
        timeZone: coords.timeZone || 'Asia/Kolkata',
        photoUri,
      };

      if (incoming.id) {
        await updateProfile(incoming.id, updatePayload);
      }

      // 3. Synchronize local user auth state
      if (updateUser && isSelfProfile) {
        await updateUser({
          fullName: name.trim(),
          gender: gender.toLowerCase(),
          birthDetails: {
            dob: formattedDob,
            date: dob,
            time: tob,
            tobTime: formattedTobTime,
            place: cleanPob,
          },
        });
      }

      // 4. Refresh Kundali calculations from server
      const currentActiveId = incoming.id || useAuthStore.getState().activeProfileId;
      if (currentActiveId) {
        useKundaliStore.getState().fetchAllKundaliData?.(currentActiveId)?.catch(() => {});
      }

      setIsSubmitting(false);

      Alert.alert(
        t('common.success'),
        t('profile.profileSavedMsg', { name: name.trim() }),
        [
          {
            text: t('common.ok'),
            onPress: () => {
              if (navigation.canGoBack()) {
                navigation.goBack();
              } else {
                navigation.navigate(ROUTES.PROFILE);
              }
            },
          },
        ]
      );
    } catch (err) {
      setIsSubmitting(false);
      Alert.alert(t('common.error'), err.message || t('profile.saveError'));
    }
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

        <KeyboardAvoidingView
          style={styles.keyboardContainer}
          behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        >
          <View
            style={[
              styles.mainContent,
              {
                paddingTop: Math.max(insets.top, vh(1.8)),
                paddingBottom: keyboardVisible
                  ? vh(1.2)
                  : vh(7.4) + Math.max(insets.bottom, vh(1.2)),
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

              <Text style={styles.headerTitle}>
                {isCreatingNew ? t('profile.addTitle') : t('profile.editTitle')}
              </Text>

              <View style={styles.cornerFlourishBox}>
                <Text style={styles.flourishText}>❧</Text>
              </View>
            </View>

            {/* Subtitle description */}
            <Text style={styles.headerSubtitle}>
              {isCreatingNew
                ? t('profile.addSubtitle')
                : t('profile.editSubtitle')}
            </Text>

            {/* Scrollable Form Content */}
            <ScrollView
              ref={scrollViewRef}
              style={styles.scrollView}
              contentContainerStyle={styles.scrollContent}
              showsVerticalScrollIndicator={false}
              keyboardShouldPersistTaps="handled"
            >
              {/* Hero Avatar with Camera Badge */}
              <View style={styles.avatarSection}>
                <TouchableOpacity
                  style={styles.avatarWrapper}
                  onPress={handleCameraPress}
                  activeOpacity={0.85}
                  accessibilityRole="button"
                  accessibilityLabel={t('profile.changePhoto')}
                >
                  <Image
                    source={photoUri ? { uri: photoUri } : avatarSource}
                    style={styles.heroAvatarImage}
                    resizeMode="cover"
                  />
                  <View style={styles.cameraBadgeButton}>
                    <IconCamera size={rem(15)} color={colors.white} />
                  </View>
                </TouchableOpacity>
              </View>

              {/* Field 1: Name */}
              <View style={styles.formCard}>
                <Text style={styles.fieldLabel}>{t('profile.fullNameLabel')}</Text>
                <TextInput
                  style={styles.fieldInput}
                  value={name}
                  onChangeText={setName}
                  placeholder={t('profile.enterFullName')}
                  placeholderTextColor={colors.mutedText}
                />
              </View>

              {/* Field 2: Relationship */}
              <TouchableOpacity
                style={styles.formCardRow}
                onPress={handleRelationshipToggle}
                activeOpacity={0.82}
              >
                <View style={styles.fieldCol}>
                  <Text style={styles.fieldLabel}>{t('profile.relationshipLabel')}</Text>
                  <Text style={styles.fieldValueText}>
                    {getRelationshipLabel(relationship)}
                  </Text>
                </View>
                <IconChevronRight size={rem(16)} color={colors.goldDark} strokeWidth={2.2} />
              </TouchableOpacity>

              {/* Field 3: Gender */}
              <TouchableOpacity
                style={styles.formCardRow}
                onPress={handleGenderToggle}
                activeOpacity={0.82}
              >
                <View style={styles.fieldCol}>
                  <Text style={styles.fieldLabel}>{t('profile.genderLabel')}</Text>
                  <Text style={styles.fieldValueText}>
                    {gender?.toLowerCase() === 'female' ? t('onboarding.female') : gender?.toLowerCase() === 'other' ? t('onboarding.other') : t('onboarding.male')}
                  </Text>
                </View>
                <IconChevronRight size={rem(16)} color={colors.goldDark} strokeWidth={2.2} />
              </TouchableOpacity>

              {/* Field 4 & 5: Date of Birth & Time of Birth */}
              <View style={styles.doubleRow}>
                {/* Date of Birth Card */}
                <TouchableOpacity
                  style={[styles.formCardHalf, styles.halfMarginRight]}
                  onPress={() => setDatePickerVisible(true)}
                  activeOpacity={0.82}
                >
                  <Text style={styles.fieldLabel}>{t('profile.dobLabel')}</Text>
                  <Text style={styles.fieldValueTextSmall}>{dob}</Text>
                </TouchableOpacity>

                {/* Time of Birth Card */}
                <TouchableOpacity
                  style={styles.formCardHalf}
                  onPress={() => setTimePickerVisible(true)}
                  activeOpacity={0.82}
                >
                  <View style={styles.timeTextCol}>
                    <Text style={styles.fieldLabel}>{t('profile.tobLabel')}</Text>
                    <Text style={styles.fieldValueTextSmall}>{tob}</Text>
                  </View>
                  <View style={styles.calendarIconBox}>
                    <IconCalendar size={rem(18)} color={colors.lightTeal} />
                  </View>
                </TouchableOpacity>
              </View>

              {/* Field 6: Place of Birth */}
              <TouchableOpacity
                style={styles.formCardRow}
                onPress={() => setLocationPickerVisible(true)}
                activeOpacity={0.82}
              >
                <View style={styles.fieldCol}>
                  <Text style={styles.fieldLabel}>{t('profile.pobLabel')}</Text>
                  <Text style={styles.fieldValueText}>{formatLocationForDisplay(pob)}</Text>
                </View>
                <IconChevronRight size={rem(16)} color={colors.goldDark} strokeWidth={2.2} />
              </TouchableOpacity>

              {/* "Save Changes" / "Create Profile" Button */}
              <TouchableOpacity
                style={[styles.saveChangesButton, isSubmitting && { opacity: 0.75 }]}
                activeOpacity={0.85}
                onPress={handleSaveChanges}
                disabled={isSubmitting}
                accessibilityRole="button"
              >
                {isSubmitting ? (
                  <ActivityIndicator size="small" color={colors.white} />
                ) : (
                  <Text style={styles.saveChangesText}>
                    {isCreatingNew ? t('profile.createFamilyProfile') : t('profile.saveChanges')}
                  </Text>
                )}
              </TouchableOpacity>

              {/* Delete Profile button (Non-self profiles only) */}
              {!isCreatingNew && !isSelfProfile && (
                <TouchableOpacity
                  style={styles.deleteProfileButton}
                  activeOpacity={0.85}
                  onPress={handleDeleteProfile}
                  disabled={isSubmitting}
                >
                  <IconTrash size={rem(16)} color="#C0392B" />
                  <Text style={styles.deleteProfileText}>{t('profile.deleteProfile')}</Text>
                </TouchableOpacity>
              )}
            </ScrollView>
          </View>
        </KeyboardAvoidingView>

        {/* Date, Time, Location Picker Modals */}
        <VedicDatePickerModal
          visible={datePickerVisible}
          onClose={() => setDatePickerVisible(false)}
          onSelect={(selected) => setDob(selected)}
          initialDate={dob}
        />

        <VedicTimePickerModal
          visible={timePickerVisible}
          onClose={() => setTimePickerVisible(false)}
          onSelect={(selected) => setTob(selected)}
          initialTime={tob}
        />

        <VedicLocationPickerModal
          visible={locationPickerVisible}
          onClose={() => setLocationPickerVisible(false)}
          onSelect={(selected) => {
            const locName = formatLocationForDisplay(selected);
            setPob(locName);
            if (typeof selected === 'object' && selected !== null) {
              setCoords({
                latitude: Number(selected.lat || selected.latitude || 19.076),
                longitude: Number(selected.lon || selected.longitude || 72.8777),
                timeZone: selected.timeZone ? selected.timeZone.split(' ')[0].trim() : 'Asia/Kolkata',
              });
            }
            setLocationPickerVisible(false);
          }}
          initialLocation={formatLocationForDisplay(pob)}
        />

        <ProfilePhotoModal
          visible={photoModalVisible}
          hasExistingPhoto={Boolean(photoUri)}
          onClose={() => setPhotoModalVisible(false)}
          onSelectCamera={() => handlePhotoAction('camera')}
          onSelectGallery={() => handlePhotoAction('gallery')}
          onRemovePhoto={() => handlePhotoAction('remove')}
        />

        {/* Fixed Vedic Bottom Navigation Bar with More tab */}
        {!keyboardVisible && (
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
        )}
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
  keyboardContainer: {
    flex: 1,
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
    fontSize: rem(22),
    fontWeight: '700',
    color: colors.primaryText,
    letterSpacing: 0.2,
    textAlign: 'center',
  },
  cornerFlourishBox: {
    width: rem(42),
    height: rem(42),
    alignItems: 'center',
    justifyContent: 'center',
  },
  flourishText: {
    fontSize: rem(24),
    color: colors.antiqueGold,
  },
  headerSubtitle: {
    fontFamily: fontFamily.subtitle,
    fontSize: rem(14.5),
    fontWeight: '600',
    color: colors.secondaryText,
    marginBottom: vh(1.4),
    paddingHorizontal: vw(1),
    lineHeight: rem(20),
  },

  // ==================== SCROLL FORM ====================
  scrollView: {
    flex: 1,
  },
  scrollContent: {
    paddingBottom: vh(4),
  },
  avatarSection: {
    alignItems: 'center',
    justifyContent: 'center',
    marginVertical: vh(1),
  },
  avatarWrapper: {
    position: 'relative',
    width: rem(96),
    height: rem(96),
  },
  heroAvatarImage: {
    width: rem(96),
    height: rem(96),
    borderRadius: rem(48),
    borderWidth: 2.5,
    borderColor: colors.antiqueGold,
    backgroundColor: colors.parchment,
  },
  cameraBadgeButton: {
    position: 'absolute',
    bottom: 2,
    right: 2,
    width: rem(30),
    height: rem(30),
    borderRadius: rem(15),
    backgroundColor: colors.primaryTeal,
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 2,
    borderColor: colors.white,
    elevation: 3,
  },

  // Form Cards
  formCard: {
    backgroundColor: colors.lightParchment,
    borderRadius: rem(14),
    borderWidth: 1.2,
    borderColor: colors.antiqueGold,
    paddingHorizontal: vw(4),
    paddingVertical: vh(1.2),
    marginBottom: vh(1.1),
  },
  formCardRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.lightParchment,
    borderRadius: rem(14),
    borderWidth: 1.2,
    borderColor: colors.antiqueGold,
    paddingHorizontal: vw(4),
    paddingVertical: vh(1.3),
    marginBottom: vh(1.1),
  },
  fieldCol: {
    flex: 1,
  },
  fieldLabel: {
    fontFamily: fontFamily.title,
    fontSize: rem(13.5),
    fontWeight: '700',
    color: colors.primaryTeal,
    letterSpacing: 0.3,
    marginBottom: 3,
  },
  fieldValueText: {
    fontFamily: fontFamily.body,
    fontSize: rem(15.5),
    fontWeight: '600',
    color: colors.primaryText,
  },
  fieldValueTextSmall: {
    fontFamily: fontFamily.body,
    fontSize: rem(14.5),
    fontWeight: '600',
    color: colors.primaryText,
  },
  fieldInput: {
    fontFamily: fontFamily.body,
    fontSize: rem(15.5),
    fontWeight: '600',
    color: colors.primaryText,
    paddingVertical: 2,
  },

  doubleRow: {
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: vh(1.1),
  },
  formCardHalf: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    backgroundColor: colors.lightParchment,
    borderRadius: rem(14),
    borderWidth: 1.2,
    borderColor: colors.antiqueGold,
    paddingHorizontal: vw(3.5),
    paddingVertical: vh(1.3),
  },
  halfMarginRight: {
    marginRight: vw(2.2),
  },
  timeTextCol: {
    flex: 1,
  },
  calendarIconBox: {
    marginLeft: vw(1.5),
  },

  // Save / Delete Buttons
  saveChangesButton: {
    backgroundColor: colors.primaryTeal,
    borderRadius: rem(15),
    paddingVertical: vh(1.6),
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: vh(1.5),
    shadowColor: colors.primaryText,
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.2,
    shadowRadius: 3,
    elevation: 3,
  },
  saveChangesText: {
    fontFamily: fontFamily.bold,
    fontSize: rem(15),
    fontWeight: '700',
    color: colors.white,
    letterSpacing: 0.3,
  },
  deleteProfileButton: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: vw(2),
    backgroundColor: 'rgba(192, 57, 43, 0.08)',
    borderWidth: 1.2,
    borderColor: '#C0392B',
    borderRadius: rem(15),
    paddingVertical: vh(1.3),
    marginTop: vh(1.2),
  },
  deleteProfileText: {
    fontFamily: fontFamily.bold,
    fontSize: rem(13.5),
    fontWeight: '700',
    color: '#C0392B',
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

export default EditProfileScreen;
