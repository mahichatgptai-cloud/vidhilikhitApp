/**
 * RegisterScreen Component
 * "Create Your Account" with celestial Sun & Moon motif, parchment styling, and social auth
 */

import React, { useState, useEffect } from 'react';
import {
  View,
  Text,
  TextInput,
  TouchableOpacity,
  StyleSheet,
  Image,
  ImageBackground,
  ScrollView,
  Dimensions,
  StatusBar,
  Keyboard,
} from 'react-native';
import { useSafeAreaInsets } from 'react-native-safe-area-context';
import { images } from '../../assets/images';
import { fontFamily } from '../../theme/typography';
import colors from '../../theme/colors';
import { ROUTES } from '../../navigation/navigationTypes';
import { useAuth } from '../../hooks/useAuth';
import { useProfileStore } from '../../store/profileStore';
import { signInWithGoogle } from '../../services/googleAuthService';
import { vw, vh, rem } from '../../theme/responsive';
import { useTranslation } from '../../i18n';
import {
  IconArrowLeft,
  IconArrowRight,
  IconUser,
  IconMail,
  IconLock,
  IconEye,
  IconGoogle,
  IconApple,
} from '../../components/common/VedicIcons';

export const RegisterScreen = ({ navigation }) => {
  const insets = useSafeAreaInsets();
  const { register, isLoading, error } = useAuth();
  const { t } = useTranslation();

  const [name, setName] = useState('');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [agreeTerms, setAgreeTerms] = useState(true);
  const [formError, setFormError] = useState('');
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [keyboardHeight, setKeyboardHeight] = useState(0);

  useEffect(() => {
    const showSub = Keyboard.addListener('keyboardDidShow', (e) => {
      setKeyboardHeight(e?.endCoordinates?.height || 0);
    });
    const hideSub = Keyboard.addListener('keyboardDidHide', () => {
      setKeyboardHeight(0);
    });
    return () => {
      showSub?.remove?.();
      hideSub?.remove?.();
    };
  }, []);

  const handleRegister = async () => {
    setFormError('');
    if (!name.trim()) {
      setFormError(t('auth.enterFullNameError'));
      return;
    }
    if (!phone.trim()) {
      setFormError(t('auth.enterMobileError'));
      return;
    }
    if (!password || password.length < 6) {
      setFormError(t('auth.passwordMinError'));
      return;
    }
    if (!agreeTerms) {
      setFormError(t('auth.acceptTermsError'));
      return;
    }

    const cleanPhone = phone.trim();
    const formattedPhone = cleanPhone.startsWith('+') ? cleanPhone : `+91${cleanPhone}`;
    const formattedEmail = email.trim() || `${cleanPhone.replace(/\D/g, '')}@vidhilikhit.com`;

    const registrationData = {
      fullName: name.trim(),
      email: formattedEmail,
      mobileNumber: formattedPhone,
      password,
      termsAccepted: agreeTerms,
    };

    // Proceed to Birth Details setup step where birth details are completed and account created
    navigation.navigate(ROUTES.BIRTH_DETAILS, { registrationData });
  };

  const handleBack = () => {
    if (navigation?.canGoBack?.()) {
      navigation.goBack();
    } else {
      navigation.navigate(ROUTES.ONBOARDING);
    }
  };

  const handleGoogleSignUp = async () => {
    if (isLoading || isGoogleLoading) return;
    setFormError('');
    setIsGoogleLoading(true);
    try {
      const result = await signInWithGoogle();
      if (result?.cancelled) return;
      if (result?.success) {
        if (result.mode !== 'browser_redirect') {
          useProfileStore.getState().fetchProfiles?.().catch(() => {});
        }
      } else {
        setFormError(result?.error || t('auth.loginFailed'));
      }
    } catch (err) {
      setFormError(err?.message || t('auth.loginFailed'));
    } finally {
      setIsGoogleLoading(false);
    }
  };

  return (
    <View style={styles.container}>
      <StatusBar translucent backgroundColor="transparent" barStyle="dark-content" />
      <ImageBackground
        source={images.loginBg}
        style={styles.backgroundImage}
        resizeMode="cover"
       imageStyle={{ opacity: 0.45 }}>
        <ScrollView
          style={styles.scroll}
          contentContainerStyle={[
            styles.scrollContent,
            {
              paddingTop: Math.max(insets.top, 12) + 8,
              paddingBottom:
                keyboardHeight > 0
                  ? keyboardHeight + 24
                  : Math.max(insets.bottom, 20) + 20,
            },
          ]}
          showsVerticalScrollIndicator={false}
          keyboardShouldPersistTaps="handled"
        >
          {/* Header Bar: Back Button */}
          <View style={styles.headerBar}>
            <TouchableOpacity
              style={styles.backButton}
              onPress={handleBack}
              activeOpacity={0.7}
              hitSlop={{ top: 16, bottom: 16, left: 16, right: 16 }}
              accessibilityRole="button"
              accessibilityLabel={t('common.back')}
            >
              <IconArrowLeft size={22} color={colors.primaryText} />
            </TouchableOpacity>
          </View>

          

          {/* Title & Subtitle */}
          <View style={styles.titleSection}>
            <Text style={styles.title}>{t('auth.createAccountTitle')}</Text>
            <Text style={styles.subtitle}>{t('auth.createAccountSubtitle')}</Text>
          </View>

          {/* Error Banner if any */}
          {(formError || error) ? (
            <View style={styles.errorBanner}>
              <Text style={styles.errorText}>{formError || error}</Text>
            </View>
          ) : null}

          {/* Form Fields */}
          <View style={styles.formContainer}>
            {/* Full Name */}
            <View style={styles.inputCard}>
              <View style={styles.inputIconBox}>
                <IconUser size={18} color={colors.mutedText} />
              </View>
              <TextInput
                style={styles.input}
                placeholder={t('auth.fullNamePlaceholder')}
                placeholderTextColor={colors.mutedText}
                value={name}
                onChangeText={setName}
                autoCapitalize="words"
              />
            </View>

            {/* Mobile Number with +91 Country Box */}
            <View style={styles.inputCard}>
              <View style={styles.countryCodeBox}>
                <Text style={styles.flagText}>🇮🇳</Text>
                <Text style={styles.countryCodeText}>+91</Text>
                <Text style={styles.chevronText}>▾</Text>
              </View>
              <View style={styles.verticalDivider} />
              <TextInput
                style={styles.input}
                placeholder={t('auth.mobilePlaceholder')}
                placeholderTextColor={colors.mutedText}
                value={phone}
                onChangeText={setPhone}
                keyboardType="phone-pad"
                maxLength={12}
              />
            </View>

            {/* Email Address (Optional) */}
            <View style={styles.inputCard}>
              <View style={styles.inputIconBox}>
                <IconMail size={18} color={colors.mutedText} />
              </View>
              <TextInput
                style={styles.input}
                placeholder={t('auth.emailOptionalPlaceholder')}
                placeholderTextColor={colors.mutedText}
                value={email}
                onChangeText={setEmail}
                keyboardType="email-address"
                autoCapitalize="none"
              />
            </View>

            {/* Create Password */}
            <View style={styles.inputCard}>
              <View style={styles.inputIconBox}>
                <IconLock size={18} color={colors.mutedText} />
              </View>
              <TextInput
                style={styles.input}
                placeholder={t('auth.createPasswordPlaceholder')}
                placeholderTextColor={colors.mutedText}
                value={password}
                onChangeText={setPassword}
                secureTextEntry={!showPassword}
              />
              <TouchableOpacity
                style={styles.passwordToggle}
                onPress={() => setShowPassword((prev) => !prev)}
                activeOpacity={0.7}
                hitSlop={{ top: 12, bottom: 12, left: 12, right: 12 }}
              >
                <IconEye size={18} color={colors.mutedText} crossed={!showPassword} />
              </TouchableOpacity>
            </View>

            {/* Agreement / Terms Checkbox */}
            <TouchableOpacity
              style={styles.termsRow}
              onPress={() => setAgreeTerms((prev) => !prev)}
              activeOpacity={0.8}
            >
              <View style={[styles.checkbox, agreeTerms && styles.checkboxActive]}>
                {agreeTerms && <Text style={styles.checkmark}>✓</Text>}
              </View>
              <Text style={styles.termsText}>
                {t('auth.agreePrefix')}
                <Text style={styles.termsLink}>{t('auth.termsConditions')}</Text>
                {' '}{t('auth.and')}{' '}
                <Text style={styles.termsLink}>{t('auth.privacyPolicy')}</Text>
              </Text>
            </TouchableOpacity>

            {/* Action Button: Create Account → */}
            <TouchableOpacity
              style={styles.createButton}
              onPress={handleRegister}
              activeOpacity={0.85}
              disabled={isLoading}
            >
              <View style={styles.buttonContent}>
                <Text style={styles.createButtonText}>
                  {isLoading ? t('auth.creatingAccount') : t('auth.createAccount')}
                </Text>
                <IconArrowRight size={18} color={colors.lightParchment} />
              </View>
            </TouchableOpacity>
          </View>

          {/* Divider: or continue with */}
          <View style={styles.dividerRow}>
            <View style={styles.dividerLine} />
            <Text style={styles.dividerText}>{t('auth.orContinueWith')}</Text>
            <View style={styles.dividerLine} />
          </View>

          {/* Social Auth Buttons */}
          <View style={styles.socialRow}>
            {/* Google */}
            <TouchableOpacity
              style={styles.socialButton}
              activeOpacity={0.8}
              onPress={handleGoogleSignUp}
              disabled={isLoading || isGoogleLoading}
            >
              <IconGoogle size={18} />
              <Text style={styles.socialButtonText}>
                {isGoogleLoading ? t('auth.signingIn') : t('auth.google')}
              </Text>
            </TouchableOpacity>

            {/* Apple */}
            <TouchableOpacity style={styles.socialButton} activeOpacity={0.8}>
              <IconApple size={18} />
              <Text style={styles.socialButtonText}>{t('auth.apple')}</Text>
            </TouchableOpacity>
          </View>

          {/* Footer: Already have an account? Sign In */}
          <View style={styles.footerRow}>
            <Text style={styles.footerPrompt}>{t('auth.haveAccount')}</Text>
            <TouchableOpacity
              onPress={() => navigation.navigate(ROUTES.LOGIN)}
              activeOpacity={0.7}
            >
              <Text style={styles.signInLink}>{t('auth.signIn')}</Text>
            </TouchableOpacity>
          </View>
        </ScrollView>
      </ImageBackground>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flex: 1,
    backgroundColor: colors.parchment,
  },
  backgroundImage: {
    width: '100%',
    height: '100%',
  },
  scroll: {
    flex: 1,
  },
  scrollContent: {
    paddingHorizontal: vw(6),
    alignItems: 'center',
  },
  headerBar: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    marginBottom: vh(0.5),
    zIndex: 10,
  },
  backButton: {
    width: Math.max(rem(40), 40),
    height: Math.max(rem(40), 40),
    justifyContent: 'center',
    alignItems: 'flex-start',
  },
  celestialImage: {
    width: vw(68),
    height: '100%',
  },
  titleSection: {
    alignItems: 'center',
    marginTop: vh(14),
    marginBottom: vh(1.8),
  },
  title: {
    fontFamily: fontFamily.title,
    fontSize: rem(25),
    fontWeight: '700',
    color: colors.primaryText,
    textAlign: 'center',
    letterSpacing: 0.3,
    textShadowColor: 'rgba(251, 232, 185, 0.85)',
    textShadowOffset: { width: 0, height: 1.5 },
    textShadowRadius: 3,
  },
  subtitle: {
    fontFamily: fontFamily.subtitle,
    fontSize: rem(14.5),
    fontWeight: '600',
    color: colors.primaryText,
    textAlign: 'center',
    marginTop: vh(0.4),
    textShadowColor: 'rgba(251, 232, 185, 0.85)',
    textShadowOffset: { width: 0, height: 1.5 },
    textShadowRadius: 2,
  },
  errorBanner: {
    width: '100%',
    backgroundColor: 'rgba(217, 83, 79, 0.15)',
    borderWidth: 1,
    borderColor: colors.error,
    borderRadius: rem(8),
    padding: vw(2.5),
    marginBottom: vh(1.2),
  },
  errorText: {
    fontFamily: fontFamily.regular,
    color: colors.error,
    fontSize: rem(12.5),
    textAlign: 'center',
  },
  formContainer: {
    width: '100%',
    gap: vh(1.2),
  },
  inputCard: {
    width: '100%',
    height: vh(6),
    minHeight: rem(46),
    borderRadius: rem(12),
    backgroundColor: 'rgba(255, 250, 242, 0.65)',
    borderWidth: 1.2,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    paddingHorizontal: vw(3.5),
  },
  inputIconBox: {
    width: vw(6.5),
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: vw(2),
  },
  countryCodeBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
    marginRight: vw(2.5),
  },
  flagText: {
    fontSize: rem(15),
  },
  countryCodeText: {
    fontFamily: fontFamily.bold,
    fontSize: rem(14),
    fontWeight: '700',
    color: colors.primaryText,
  },
  chevronText: {
    fontFamily: fontFamily.regular,
    fontSize: rem(11),
    color: colors.secondaryText,
  },
  verticalDivider: {
    width: 1,
    height: vh(2.8),
    backgroundColor: colors.border,
    marginRight: vw(2.5),
  },
  input: {
    flex: 1,
    fontFamily: fontFamily.regular,
    fontSize: rem(14),
    color: colors.primaryText,
    paddingVertical: 0,
  },
  passwordToggle: {
    width: vw(7.5),
    alignItems: 'center',
    justifyContent: 'center',
  },
  termsRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    marginTop: vh(0.4),
    marginBottom: vh(0.4),
    paddingHorizontal: 2,
  },
  checkbox: {
    width: rem(17),
    height: rem(17),
    borderRadius: rem(4),
    borderWidth: 1.4,
    borderColor: colors.darkTeal,
    backgroundColor: 'transparent',
    alignItems: 'center',
    justifyContent: 'center',
    marginRight: vw(2.2),
    marginTop: 1.5,
  },
  checkboxActive: {
    backgroundColor: colors.darkTeal,
  },
  checkmark: {
    fontFamily: fontFamily.bold,
    color: colors.goldLight,
    fontSize: rem(11),
    fontWeight: '800',
    marginTop: -2,
  },
  termsText: {
    flex: 1,
    fontFamily: fontFamily.regular,
    fontSize: rem(13),
    fontWeight: '600',
    color: colors.secondaryText,
    lineHeight: rem(18.5),
  },
  termsLink: {
    fontFamily: fontFamily.bold,
    color: colors.primaryTeal,
    fontWeight: '700',
    textDecorationLine: 'underline',
  },
  createButton: {
    width: '100%',
    height: vh(6.2),
    minHeight: rem(48),
    borderRadius: rem(26),
    backgroundColor: colors.darkTeal,
    borderWidth: 1.5,
    borderColor: colors.antiqueGold,
    alignItems: 'center',
    justifyContent: 'center',
    shadowColor: colors.antiqueGold,
    shadowOffset: { width: 0, height: 3 },
    shadowOpacity: 0.28,
    shadowRadius: 8,
    elevation: 6,
    marginTop: vh(0.8),
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: vw(2),
  },
  createButtonText: {
    fontFamily: fontFamily.bold,
    color: colors.lightParchment,
    fontSize: rem(16.5),
    fontWeight: '700',
    letterSpacing: 0.4,
  },
  dividerRow: {
    width: '100%',
    flexDirection: 'row',
    alignItems: 'center',
    marginVertical: vh(2),
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  dividerText: {
    fontFamily: fontFamily.regular,
    fontSize: rem(13),
    fontWeight: '600',
    color: colors.secondaryText,
    marginHorizontal: vw(3),
  },
  socialRow: {
    width: '100%',
    flexDirection: 'row',
    gap: vw(3),
  },
  socialButton: {
    flex: 1,
    height: vh(5.6),
    minHeight: rem(44),
    borderRadius: rem(22),
    backgroundColor: 'rgba(255, 250, 242, 0.75)',
    borderWidth: 1.2,
    borderColor: colors.border,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: vw(2),
  },
  socialButtonText: {
    fontFamily: fontFamily.bold,
    fontSize: rem(14),
    fontWeight: '700',
    color: colors.primaryText,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: vh(2.5),
  },
  footerPrompt: {
    fontFamily: fontFamily.regular,
    fontSize: rem(14.5),
    fontWeight: '600',
    color: colors.secondaryText,
  },
  signInLink: {
    fontFamily: fontFamily.bold,
    fontSize: rem(13.5),
    fontWeight: '700',
    color: colors.primaryTeal,
    textDecorationLine: 'underline',
  },
});

export default RegisterScreen;
