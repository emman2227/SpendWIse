import { Link, useRouter } from 'expo-router';
import { CheckCircle, Lock, Mail, Phone, User } from 'lucide-react-native';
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
import { api } from '../../src/lib/api/client';
import { radii, spacing } from '../../src/theme/tokens';
import { useTheme } from '../../src/theme/use-theme';

export default function RegisterScreen() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('+15551234567');
  const [password, setPassword] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState(false);

  const router = useRouter();
  const { colors, isDark } = useTheme();

  const handleRegister = async () => {
    if (!name.trim() || !email.trim() || !password) {
      setError('Please fill in all required fields.');
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      await api.post('/auth/register', {
        name: name.trim(),
        email: email.trim(),
        phone: phone.trim(),
        password,
      });

      setSuccess(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.bg }]}>
      <KeyboardAvoidingView
        behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
        style={styles.keyboardView}
      >
        <ScrollView contentContainerStyle={styles.container}>
          {/* Brand Header */}
          <View style={styles.header}>
            <AppLogo size={42} showText />
            <View style={styles.headerTextGroup}>
              <Text style={[styles.title, { color: colors.ink }]}>Create account</Text>
              <Text style={[styles.subtitle, { color: colors.inkSoft }]}>
                Join SpendWise to manage your money with autonomous intelligence.
              </Text>
            </View>
          </View>

          {/* Error Message */}
          {error ? (
            <View
              style={[
                styles.errorBox,
                {
                  backgroundColor: isDark ? 'rgba(226, 99, 77, 0.15)' : '#FEE2E2',
                  borderColor: isDark ? 'rgba(226, 99, 77, 0.4)' : '#F87171',
                },
              ]}
            >
              <Text style={[styles.errorText, { color: colors.danger }]}>{error}</Text>
            </View>
          ) : null}

          {/* Success Banner */}
          {success ? (
            <SurfaceCard tone="mint" style={styles.successCard}>
              <View style={styles.successTop}>
                <View
                  style={[
                    styles.successIconBox,
                    {
                      backgroundColor: isDark
                        ? 'rgba(41, 184, 168, 0.25)'
                        : 'rgba(15, 123, 113, 0.15)',
                    },
                  ]}
                >
                  <CheckCircle size={24} color={colors.brand} />
                </View>
                <Text style={[styles.successTitle, { color: colors.ink }]}>
                  Registration Successful!
                </Text>
              </View>
              <Text style={[styles.successDesc, { color: colors.inkSoft }]}>
                Your SpendWise account has been created. Please check your email to verify before
                signing in.
              </Text>
              <TouchableOpacity
                style={[styles.button, { backgroundColor: colors.brand }]}
                onPress={() => router.replace('/(auth)/login')}
              >
                <Text style={styles.buttonText}>Go to Sign In</Text>
              </TouchableOpacity>
            </SurfaceCard>
          ) : (
            <SurfaceCard tone="default" style={styles.formCard}>
              <View style={styles.field}>
                <Text style={[styles.label, { color: colors.inkSoft }]}>FULL NAME</Text>
                <View
                  style={[
                    styles.inputBox,
                    {
                      backgroundColor: colors.paperStrong,
                      borderColor: colors.line,
                    },
                  ]}
                >
                  <User size={18} color={colors.inkSoft} />
                  <TextInput
                    style={[styles.input, { color: colors.ink }]}
                    value={name}
                    onChangeText={setName}
                    placeholder="Jane Doe"
                    placeholderTextColor={colors.inkSoft}
                    editable={!isSubmitting}
                  />
                </View>
              </View>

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
                <Text style={[styles.label, { color: colors.inkSoft }]}>PHONE NUMBER</Text>
                <View
                  style={[
                    styles.inputBox,
                    {
                      backgroundColor: colors.paperStrong,
                      borderColor: colors.line,
                    },
                  ]}
                >
                  <Phone size={18} color={colors.inkSoft} />
                  <TextInput
                    style={[styles.input, { color: colors.ink }]}
                    value={phone}
                    onChangeText={setPhone}
                    placeholder="+15551234567"
                    placeholderTextColor={colors.inkSoft}
                    keyboardType="phone-pad"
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
                onPress={handleRegister}
                disabled={isSubmitting}
              >
                {isSubmitting ? (
                  <ActivityIndicator color="#FFFFFF" />
                ) : (
                  <Text style={styles.buttonText}>Create Account</Text>
                )}
              </TouchableOpacity>

              <View style={styles.footer}>
                <Text style={[styles.footerText, { color: colors.inkSoft }]}>
                  Already have an account?{' '}
                </Text>
                <Link href="/(auth)/login" asChild>
                  <TouchableOpacity>
                    <Text style={[styles.linkText, { color: colors.brand }]}>Sign In</Text>
                  </TouchableOpacity>
                </Link>
              </View>
            </SurfaceCard>
          )}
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
    gap: spacing.lg,
    flexGrow: 1,
  },
  header: {
    gap: spacing.md,
    marginTop: spacing.xs,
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
  successCard: {
    padding: spacing.xl,
    gap: spacing.md,
  },
  successTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
  },
  successIconBox: {
    width: 44,
    height: 44,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  successTitle: {
    fontSize: 18,
    fontWeight: '700',
    flex: 1,
  },
  successDesc: {
    fontSize: 14,
    lineHeight: 20,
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
