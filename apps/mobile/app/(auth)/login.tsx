import { Link } from 'expo-router';
import { Lock, Mail } from 'lucide-react-native';
import { useState } from 'react';
import {
  ActivityIndicator,
  KeyboardAvoidingView,
  Platform,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TextInput,
  TouchableOpacity,
  View,
} from 'react-native';

import { AppLogo, SurfaceCard } from '../../src/components/ui';
import { useSessionStore } from '../../src/store/session-store';
import { radii, spacing } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/use-theme';

export default function LoginScreen() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [localError, setLocalError] = useState<string | null>(null);

  const { login, status, error } = useSessionStore();
  const { colors, isDark } = useTheme();
  const isSubmitting = status === 'loading';

  const handleLogin = async () => {
    if (!email.trim() || !password) {
      setLocalError('Please enter both email and password.');
      return;
    }

    setLocalError(null);
    try {
      await login({ email: email.trim(), password });
    } catch {
      // Handled in store
    }
  };

  const displayError = localError || error;

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.bg }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView contentContainerStyle={styles.container}>
          {/* Brand Logo Header */}
          <View style={styles.header}>
            <AppLogo size={42} showText />
            <View style={styles.headerTextGroup}>
              <Text style={[styles.title, { color: colors.ink }]}>Welcome back</Text>
              <Text style={[styles.subtitle, { color: colors.inkSoft }]}>
                Sign in to your account to review live expenses, budgets, and AI insights.
              </Text>
            </View>
          </View>

          {/* Error Message */}
          {displayError ? (
            <View
              style={[
                styles.errorBox,
                {
                  backgroundColor: isDark ? 'rgba(226, 99, 77, 0.15)' : '#FEE2E2',
                  borderColor: isDark ? 'rgba(226, 99, 77, 0.4)' : '#F87171',
                },
              ]}
            >
              <Text style={[styles.errorText, { color: colors.danger }]}>{displayError}</Text>
            </View>
          ) : null}

          {/* Form Card */}
          <SurfaceCard tone="default" style={styles.formCard}>
            <View style={styles.field}>
              <Text style={[styles.label, { color: colors.inkSoft }]}>EMAIL ADDRESS</Text>
              <View
                style={[
                  styles.inputBox,
                  {
                    backgroundColor: colors.paperStrong,
                    borderColor: colors.line,
                  },
                ]}
              >
                <Mail size={18} color={colors.inkSoft} />
                <TextInput
                  style={[styles.input, { color: colors.ink }]}
                  value={email}
                  onChangeText={setEmail}
                  placeholder="name@example.com"
                  placeholderTextColor={colors.inkSoft}
                  autoCapitalize="none"
                  keyboardType="email-address"
                  editable={!isSubmitting}
                />
              </View>
            </View>

            <View style={styles.field}>
              <Text style={[styles.label, { color: colors.inkSoft }]}>PASSWORD</Text>
              <View
                style={[
                  styles.inputBox,
                  {
                    backgroundColor: colors.paperStrong,
                    borderColor: colors.line,
                  },
                ]}
              >
                <Lock size={18} color={colors.inkSoft} />
                <TextInput
                  style={[styles.input, { color: colors.ink }]}
                  value={password}
                  onChangeText={setPassword}
                  placeholder="••••••••"
                  placeholderTextColor={colors.inkSoft}
                  secureTextEntry
                  editable={!isSubmitting}
                />
              </View>
            </View>

            <TouchableOpacity
              style={[
                styles.button,
                { backgroundColor: colors.brand },
                isSubmitting && styles.buttonDisabled,
              ]}
              onPress={handleLogin}
              disabled={isSubmitting}
            >
              {isSubmitting ? (
                <ActivityIndicator color="#FFFFFF" />
              ) : (
                <Text style={styles.buttonText}>Sign In</Text>
              )}
            </TouchableOpacity>

            <View style={styles.footer}>
              <Text style={[styles.footerText, { color: colors.inkSoft }]}>
                {"Don't have an account? "}
              </Text>
              <Link href="/(auth)/register" asChild>
                <TouchableOpacity>
                  <Text style={[styles.linkText, { color: colors.brand }]}>Create one</Text>
                </TouchableOpacity>
              </Link>
            </View>
          </SurfaceCard>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  keyboardView: {
    flex: 1,
  },
  container: {
    padding: spacing.xl,
    justifyContent: 'center',
    gap: spacing.lg,
    flexGrow: 1,
  },
  header: {
    gap: spacing.md,
  },
  headerTextGroup: {
    gap: 6,
    marginTop: spacing.xs,
  },
  title: {
    fontSize: 30,
    fontWeight: '800',
    letterSpacing: -0.5,
  },
  subtitle: {
    fontSize: 14,
    lineHeight: 20,
  },
  errorBox: {
    borderWidth: 1,
    borderRadius: radii.lg,
    padding: spacing.md,
  },
  errorText: {
    fontSize: 13,
    fontWeight: '600',
  },
  formCard: {
    gap: spacing.md,
    padding: spacing.lg,
  },
  field: {
    gap: 6,
  },
  label: {
    fontSize: 11,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
  inputBox: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: radii.lg,
    paddingHorizontal: 14,
    height: 48,
  },
  input: {
    flex: 1,
    fontSize: 15,
    height: '100%',
  },
  button: {
    borderRadius: radii.lg,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.xs,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  buttonText: {
    color: '#FFFFFF',
    fontSize: 15,
    fontWeight: '700',
  },
  footer: {
    flexDirection: 'row',
    justifyContent: 'center',
    marginTop: spacing.xs,
  },
  footerText: {
    fontSize: 13,
  },
  linkText: {
    fontSize: 13,
    fontWeight: '700',
  },
});
