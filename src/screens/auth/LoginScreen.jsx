/**
 * LoginScreen Component
 * "Sign In" with matching celestial Sun & Moon motif, parchment inputs, and social auth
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
  IconLock,
  IconEye,
  IconGoogle,
  IconApple,
} from '../../components/common/VedicIcons';

export const LoginScreen = ({ navigation, route }) => {
  const insets = useSafeAreaInsets();
  const { login, isLoading, error } = useAuth();
  const { t } = useTranslation();

  const [identifier, setIdentifier] = useState(route?.params?.prefillEmail || '');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [formError, setFormError] = useState('');
  const [isGoogleLoading, setIsGoogleLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState(route?.params?.successMessage || '');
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

  React.useEffect(() => {
    if (route?.params?.prefillEmail) {
      setIdentifier(route.params.prefillEmail);
    }
    if (route?.params?.successMessage) {
      setSuccessMessage(route.params.successMessage);
    }
  }, [route?.params?.prefillEmail, route?.params?.successMessage]);

  const handleLogin = async () => {
    setFormError('');
    if (!identifier.trim()) {
      setFormError(t('auth.enterMobileOrEmailError'));
      return;
    }
    if (!password) {
      setFormError(t('auth.enterPasswordError'));
      return;
    }

    const trimmedIdentifier = identifier.trim();
    let credentials;
    if (trimmedIdentifier.includes('@')) {
      credentials = { email: trimmedIdentifier, password };
    } else {
      const normalizedMobile = trimmedIdentifier.replace(/[\s-]/g, '');
      const digitCount = normalizedMobile.replace(/\D/g, '').length;
      if (digitCount < 7) {
        setFormError(t('auth.enterMobileOrEmailError'));
        return;
      }
      credentials = { mobileNumber: normalizedMobile, password };
    }

    const result = await login(credentials);

    if (result?.success) {
      useProfileStore.getState().fetchProfiles?.().catch(() => {});
    } else {
      setFormError(result?.error || t('auth.loginFailed'));
    }
  };

  const handleGoogleLogin = async () => {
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

  const handleBack = () => {
    if (navigation?.canGoBack?.()) {
      navigation.goBack();
    } else {
      navigation.navigate(ROUTES.REGISTER);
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
              paddingTop: Math.max(insets.top, 16) + 8,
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
            <Text style={styles.title}>{t('auth.welcomeBack')}</Text>
            <Text style={styles.subtitle}>{t('auth.signInSubtitle')}</Text>
          </View>

          {/* Success Banner */}
          {successMessage ? (
            <View style={styles.successBanner}>
              <Text style={styles.successText}>{successMessage}</Text>
            </View>
          ) : null}

          {/* Error Banner */}
          {(formError || error) ? (
            <View style={styles.errorBanner}>
              <Text style={styles.errorText}>{formError || error}</Text>
            </View>
          ) : null}

          {/* Form Fields */}
          <View style={styles.formContainer}>
            {/* Mobile Number or Email */}
            <View style={styles.inputCard}>
              <View style={styles.inputIconBox}>
                <IconUser size={18} color={colors.mutedText} />
              </View>
              <TextInput
                style={styles.input}
                placeholder={t('auth.mobileOrEmailPlaceholder')}
                placeholderTextColor={colors.mutedText}
                value={identifier}
                onChangeText={setIdentifier}
                autoCapitalize="none"
              />
            </View>

            {/* Password */}
            <View style={styles.inputCard}>
              <View style={styles.inputIconBox}>
                <IconLock size={18} color={colors.mutedText} />
              </View>
              <TextInput
                style={styles.input}
                placeholder={t('auth.enterPasswordPlaceholder')}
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

            {/* Forgot Password */}
            <View style={styles.forgotPasswordContainer}>
              <TouchableOpacity
                onPress={() => navigation.navigate(ROUTES.FORGOT_PASSWORD)}
                activeOpacity={0.7}
              >
                <Text style={styles.forgotPasswordText}>{t('auth.forgotPassword')}</Text>
              </TouchableOpacity>
            </View>

            {/* Action Button: Sign In → */}
            <TouchableOpacity
              style={styles.signInButton}
              onPress={handleLogin}
              activeOpacity={0.85}
              disabled={isLoading}
            >
              <View style={styles.buttonContent}>
                <Text style={styles.signInButtonText}>
                  {isLoading ? t('auth.signingIn') : t('auth.signIn')}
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
              onPress={handleGoogleLogin}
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

          {/* Footer: Don't have an account? Sign Up */}
          <View style={styles.footerRow}>
            <Text style={styles.footerPrompt}>{t('auth.noAccount')}</Text>
            <TouchableOpacity
              onPress={() => navigation.navigate(ROUTES.REGISTER)}
              activeOpacity={0.7}
            >
              <Text style={styles.signUpLink}>{t('auth.signUp')}</Text>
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
  celestialIllustrationContainer: {
    width: '100%',
    alignItems: 'center',
    justifyContent: 'center',
    height: vh(14),
    marginTop: -vh(1),
  },
  celestialImage: {
    width: vw(68),
    height: '100%',
  },
  titleSection: {
    alignItems: 'center',
    marginTop: vh(18),
    marginBottom: vh(2.2),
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
    marginTop: vh(0.5),
    textShadowColor: 'rgba(251, 232, 185, 0.85)',
    textShadowOffset: { width: 0, height: 1.5 },
    textShadowRadius: 2,
  },
  successBanner: {
    width: '100%',
    backgroundColor: 'rgba(76, 175, 80, 0.15)',
    borderWidth: 1,
    borderColor: colors.success,
    borderRadius: rem(8),
    padding: vw(2.5),
    marginBottom: vh(1.2),
  },
  successText: {
    fontFamily: fontFamily.regular,
    color: colors.success,
    fontSize: rem(12.5),
    textAlign: 'center',
    fontWeight: '600',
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
    gap: vh(1.4),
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
  forgotPasswordContainer: {
    alignItems: 'flex-end',
    marginTop: vh(0.4),
    marginBottom: vh(0.6),
  },
  forgotPasswordText: {
    fontFamily: fontFamily.bold,
    fontSize: rem(13),
    fontWeight: '700',
    color: colors.primaryTeal,
  },
  signInButton: {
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
    marginTop: vh(0.6),
  },
  buttonContent: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: vw(2),
  },
  signInButtonText: {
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
  signUpLink: {
    fontFamily: fontFamily.bold,
    fontSize: rem(13.5),
    fontWeight: '700',
    color: colors.primaryTeal,
    textDecorationLine: 'underline',
  },
});

export default LoginScreen;
