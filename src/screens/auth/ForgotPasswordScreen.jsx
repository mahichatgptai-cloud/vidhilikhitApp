/**
 * ForgotPasswordScreen Component
 * Password recovery request interface
 */

import React, { useEffect, useState } from 'react';
import { View, Text, StyleSheet } from 'react-native';
import ScreenContainer from '../../components/layout/ScreenContainer';
import KeyboardWrapper from '../../components/layout/KeyboardWrapper';
import AppHeader from '../../components/common/AppHeader';
import AppInput from '../../components/common/AppInput';
import AppButton from '../../components/common/AppButton';
import ErrorMessage from '../../components/feedback/ErrorMessage';
import authApi from '../../api/managers/authApi';
import validators from '../../utils/validators';
import { APP_ROUTES } from '../../utils/constants';
import colors from '../../theme/colors';
import { spacing, borderRadius } from '../../theme/spacing';
import { fontFamily } from '../../theme/typography';
import { vw, vh, rem } from '../../theme/responsive';
import { useTranslation } from '../../i18n';

export const ForgotPasswordScreen = ({ navigation, route }) => {
  const { t } = useTranslation();
  const [email, setEmail] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const [isSubmitted, setIsSubmitted] = useState(false);
  const [token, setToken] = useState(route?.params?.token || '');
  const [newPassword, setNewPassword] = useState('');
  const [resetSuccess, setResetSuccess] = useState(false);
  const [showResetForm, setShowResetForm] = useState(Boolean(route?.params?.token));

  useEffect(() => {
    if (route?.params?.token) {
      setToken(route.params.token);
      setIsSubmitted(true);
      setShowResetForm(true);
    }
  }, [route?.params?.token]);

  const handleSubmit = async () => {
    setError(null);
    if (!validators.isNotEmpty(email)) {
      setError(t('auth.enterEmailError'));
      return;
    }
    if (!validators.isValidEmail(email)) {
      setError(t('auth.validEmailError'));
      return;
    }

    try {
      setLoading(true);
      const res = await authApi.forgotPassword(email.trim());
      setIsSubmitted(true);
      const devToken = res?.data?.devDebug?.rawToken;
      if (devToken) {
        setToken(devToken);
        setShowResetForm(true);
      }
    } catch (err) {
      setError(err.message || t('auth.resetDispatchError'));
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async () => {
    setError(null);
    if (!token.trim()) {
      setError(t('auth.enterTokenError'));
      return;
    }
    if (!newPassword || newPassword.length < 6) {
      setError(t('auth.newPasswordMinError'));
      return;
    }

    try {
      setLoading(true);
      await authApi.resetPassword({
        token: token.trim(),
        newPassword,
      });
      setResetSuccess(true);
    } catch (err) {
      setError(err.message || t('auth.resetPasswordError'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <ScreenContainer scrollable>
      <AppHeader
        title={t('auth.resetPasswordTitle')}
        onPressBack={() => navigation.goBack()}
      />
      <KeyboardWrapper>
        <View style={styles.content}>
          {resetSuccess ? (
            <View style={styles.successContainer}>
              <View style={styles.successIconBadge}>
                <Text style={styles.successIcon}>✓</Text>
              </View>
              <Text style={styles.successTitle}>{t('auth.resetSuccessTitle')}</Text>
              <Text style={styles.successMessage}>
                {t('auth.resetSuccessMsg')}
              </Text>
              <AppButton
                title={t('auth.backToSignIn')}
                onPress={() =>
                  navigation.navigate(APP_ROUTES.LOGIN, {
                    prefillEmail: email.trim() || undefined,
                    successMessage: t('auth.resetSuccessMsg'),
                  })
                }
                style={styles.backBtn}
              />
            </View>
          ) : isSubmitted ? (
            <View style={styles.successContainer}>
              <View style={styles.successIconBadge}>
                <Text style={styles.successIcon}>✓</Text>
              </View>
              <Text style={styles.successTitle}>{t('auth.checkInboxTitle')}</Text>
              <Text style={styles.successMessage}>
                {t('auth.checkInboxMsg', { email })}
              </Text>

              {showResetForm ? (
                <View style={[styles.formContainer, { marginTop: spacing.md }]}>
                  {error ? (
                    <ErrorMessage message={error} onDismiss={() => setError(null)} />
                  ) : null}

                  <AppInput
                    label={t('auth.resetTokenLabel')}
                    placeholder={t('auth.resetTokenPlaceholder')}
                    value={token}
                    onChangeText={(txt) => {
                      setToken(txt);
                      if (error) setError(null);
                    }}
                    autoCapitalize="none"
                  />

                  <AppInput
                    label={t('auth.newPasswordLabel')}
                    placeholder={t('auth.newPasswordPlaceholder')}
                    value={newPassword}
                    onChangeText={(p) => {
                      setNewPassword(p);
                      if (error) setError(null);
                    }}
                    secureTextEntry
                  />

                  <AppButton
                    title={t('auth.setNewPasswordBtn')}
                    onPress={handleResetPassword}
                    loading={loading}
                    style={styles.submitBtn}
                  />
                </View>
              ) : (
                <AppButton
                  title={t('auth.haveTokenBtn')}
                  onPress={() => setShowResetForm(true)}
                  variant="outline"
                  style={[styles.backBtn, { marginBottom: spacing.sm }]}
                />
              )}

              <AppButton
                title={t('auth.backToSignIn')}
                onPress={() => navigation.navigate(APP_ROUTES.LOGIN)}
                variant="ghost"
                style={styles.backBtn}
              />
            </View>
          ) : (
            <View style={styles.formContainer}>
              <Text style={styles.title}>{t('auth.forgotPasswordTitle')}</Text>
              <Text style={styles.subtitle}>
                {t('auth.forgotPasswordSubtitle')}
              </Text>

              {error ? (
                <ErrorMessage message={error} onDismiss={() => setError(null)} />
              ) : null}

              <AppInput
                label={t('auth.emailLabel')}
                placeholder={t('auth.emailPlaceholder')}
                value={email}
                onChangeText={(text) => {
                  setEmail(text);
                  if (error) setError(null);
                }}
                keyboardType="email-address"
                autoCapitalize="none"
              />

              <AppButton
                title={t('auth.sendResetBtn')}
                onPress={handleSubmit}
                loading={loading}
                style={styles.submitBtn}
              />

              <AppButton
                title={t('auth.haveTokenBtn')}
                onPress={() => {
                  setIsSubmitted(true);
                  setShowResetForm(true);
                }}
                variant="outline"
                style={styles.cancelBtn}
              />

              <AppButton
                title={t('auth.backToSignIn')}
                onPress={() => navigation.goBack()}
                variant="ghost"
                style={styles.cancelBtn}
              />
            </View>
          )}
        </View>
      </KeyboardWrapper>
    </ScreenContainer>
  );
};

const styles = StyleSheet.create({
  content: {
    flex: 1,
    paddingHorizontal: vw(6),
    paddingVertical: vh(3),
    justifyContent: 'center',
  },
  formContainer: {
    width: '100%',
  },
  title: {
    fontFamily: fontFamily.title,
    fontSize: rem(24),
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: vh(0.8),
  },
  subtitle: {
    fontFamily: fontFamily.subtitle,
    fontSize: rem(15),
    fontWeight: '600',
    color: colors.textSecondary,
    marginBottom: vh(2.5),
    lineHeight: rem(21),
  },
  submitBtn: {
    marginTop: vh(1),
  },
  cancelBtn: {
    marginTop: vh(0.8),
  },
  successContainer: {
    alignItems: 'center',
    paddingHorizontal: vw(4),
  },
  successIconBadge: {
    width: vw(16),
    height: vw(16),
    borderRadius: vw(8),
    backgroundColor: colors.successLight,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: vh(2),
  },
  successIcon: {
    fontFamily: fontFamily.bold,
    fontSize: rem(30),
    color: colors.success,
    fontWeight: 'bold',
  },
  successTitle: {
    fontFamily: fontFamily.title,
    fontSize: rem(22),
    fontWeight: '700',
    color: colors.textPrimary,
    marginBottom: vh(1),
  },
  successMessage: {
    fontFamily: fontFamily.regular,
    fontSize: rem(15),
    fontWeight: '600',
    color: colors.textSecondary,
    textAlign: 'center',
    lineHeight: rem(22),
    marginBottom: vh(3),
  },
  boldEmail: {
    fontFamily: fontFamily.bold,
    fontWeight: '700',
    color: colors.textPrimary,
  },
  backBtn: {
    width: '100%',
  },
});

export default ForgotPasswordScreen;
