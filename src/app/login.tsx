import { Redirect, useRouter } from 'expo-router';
import { useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { KeyboardAvoidingView, Platform, ScrollView, View, type TextInput } from 'react-native';
import { LanguagePill } from '@/components/LanguagePill';
import { ThemePill } from '@/components/ThemePill';
import { TopoBackground } from '@/components/TopoBackground';
import { AppText, Button, Card, Icon, Screen, TextField } from '@/components/ui';
import { DEMO_CREDENTIALS, validateLogin, type LoginFieldErrors } from '@/features/auth/mockAuth';
import { requestPushPermission } from '@/features/notifications/localPush';
import { useAuthStore } from '@/store/authStore';
import { useSettingsStore } from '@/store/settingsStore';
import { radii, spacing, useResponsive, useThemedStyles } from '@/theme';

export default function LoginScreen() {
  const { t } = useTranslation();
  const router = useRouter();
  const { gutter } = useResponsive();
  const session = useAuthStore((s) => s.session);
  const signIn = useAuthStore((s) => s.signIn);

  const styles = useThemedStyles((colors) => ({
    flex: { flex: 1 },
    scroll: {
      flexGrow: 1,
      paddingTop: spacing.md,
      paddingBottom: spacing.xxxl,
      gap: spacing.xl,
    },
    topBar: { flexDirection: 'row', justifyContent: 'flex-end', alignItems: 'center', gap: spacing.sm },
    brand: { alignItems: 'center', gap: spacing.xs, marginTop: spacing.lg, marginBottom: spacing.sm },
    tagline: { fontWeight: '400' },
    formCard: { gap: spacing.lg, backgroundColor: colors.surfaceGlass },
    errorBanner: {
      flexDirection: 'row',
      alignItems: 'center',
      gap: spacing.sm,
      backgroundColor: colors.redSoft,
      borderRadius: radii.input,
      padding: spacing.md,
    },
    signInBtn: { borderRadius: radii.button, marginTop: spacing.xs },
    demoCard: { marginTop: 'auto', gap: spacing.md, backgroundColor: colors.surfaceGlass },
    demoBtn: { borderRadius: radii.pill },
  }));

  const [identifier, setIdentifier] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<LoginFieldErrors>({});
  const [authError, setAuthError] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);

  const passwordRef = useRef<TextInput>(null);

  if (session) return <Redirect href="/assignments" />;

  const handleSubmit = async () => {
    setAuthError(null);
    const fieldErrors = validateLogin(identifier, password);
    setErrors(fieldErrors);
    if (Object.keys(fieldErrors).length > 0) return;

    setSubmitting(true);
    const ok = await signIn(identifier, password);
    setSubmitting(false);

    if (!ok) {
      setAuthError(t('login.errors.invalidCredentials'));
      return;
    }
    if (useSettingsStore.getState().notificationsEnabled) {
      requestPushPermission().catch(() => {});
    }
    router.replace('/assignments');
  };

  const fillDemo = () => {
    setIdentifier(DEMO_CREDENTIALS.identifier);
    setPassword(DEMO_CREDENTIALS.password);
    setErrors({});
    setAuthError(null);
  };

  return (
    <Screen>
      <TopoBackground />
      <KeyboardAvoidingView style={styles.flex} behavior={Platform.OS === 'ios' ? 'padding' : undefined}>
        <ScrollView
          contentContainerStyle={[styles.scroll, { paddingHorizontal: gutter }]}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.topBar}>
            <ThemePill />
            <LanguagePill />
          </View>

          <View style={styles.brand}>
            <AppText variant="display" align="center">
              49x
            </AppText>
            <AppText variant="title" color="textSecondary" align="center" style={styles.tagline}>
              {t('login.tagline')}
            </AppText>
          </View>

          <Card style={styles.formCard}>
            <TextField
              label={t('login.identifierLabel')}
              placeholder={t('login.identifierPlaceholder')}
              value={identifier}
              onChangeText={(v) => {
                setIdentifier(v);
                if (errors.identifier) setErrors((e) => ({ ...e, identifier: undefined }));
                if (authError) setAuthError(null);
              }}
              error={errors.identifier ? t(`login.errors.${errors.identifier}`) : undefined}
              autoCapitalize="none"
              autoCorrect={false}
              keyboardType="email-address"
              returnKeyType="next"
              onSubmitEditing={() => passwordRef.current?.focus()}
              clearable
              onClear={() => setIdentifier('')}
            />

            <TextField
              ref={passwordRef}
              label={t('login.passwordLabel')}
              placeholder={t('login.passwordPlaceholder')}
              value={password}
              onChangeText={(v) => {
                setPassword(v);
                if (errors.password) setErrors((e) => ({ ...e, password: undefined }));
                if (authError) setAuthError(null);
              }}
              error={errors.password ? t(`login.errors.${errors.password}`) : undefined}
              secureToggle
              returnKeyType="done"
              onSubmitEditing={handleSubmit}
            />

            {authError ? (
              <View style={styles.errorBanner} accessibilityRole="alert">
                <Icon name="alert" size={18} color="red" />
                <AppText variant="label" color="red" style={styles.flex}>
                  {authError}
                </AppText>
              </View>
            ) : null}

            <Button
              label={t('login.signIn')}
              iconRight="forward"
              onPress={handleSubmit}
              loading={submitting}
              size="lg"
              haptic
              style={styles.signInBtn}
            />
          </Card>

          <Card style={styles.demoCard}>
            <AppText variant="title" align="center">
              {t('login.demoTitle')}
            </AppText>
            <Button label={t('login.demoFill')} variant="secondary" onPress={fillDemo} haptic style={styles.demoBtn} />
            <AppText variant="caption" color="textTertiary" align="center" tabular>
              {t('login.demoHint', {
                email: DEMO_CREDENTIALS.identifier,
                password: DEMO_CREDENTIALS.password,
              })}
            </AppText>
          </Card>
        </ScrollView>
      </KeyboardAvoidingView>
    </Screen>
  );
}
