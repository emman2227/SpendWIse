import { useRouter } from 'expo-router';
import { ChevronLeft, LogOut, Moon, Smartphone, Sun } from 'lucide-react-native';
import { useState } from 'react';
import {
  ActivityIndicator,
  Alert,
  SafeAreaView,
  ScrollView,
  StyleSheet,
  Text,
  TouchableOpacity,
  View,
} from 'react-native';

import { Badge, SurfaceCard } from '../src/components/ui';
import { getApiBaseUrl } from '../src/lib/config/api-url';
import { useSessionStore } from '../src/store/session-store';
import { radii, spacing } from '../src/theme/tokens';
import { type ThemeMode, useTheme } from '../src/theme/use-theme';

export default function ProfileScreen() {
  const router = useRouter();
  const { user, logout } = useSessionStore();
  const { colors, isDark, mode, setThemeMode } = useTheme();
  const [isLoggingOut, setIsLoggingOut] = useState(false);

  const handleLogout = async () => {
    setIsLoggingOut(true);
    try {
      await logout();
    } catch {
      Alert.alert('Error', 'Failed to log out cleanly.');
    } finally {
      setIsLoggingOut(false);
    }
  };

  const getInitials = (name?: string) => {
    if (!name) return 'SW';
    return name
      .split(' ')
      .map((part) => part[0])
      .slice(0, 2)
      .join('')
      .toUpperCase();
  };

  const currentApiUrl = getApiBaseUrl();

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.bg }]}>
      {/* Compact Top Navigation Bar */}
      <View style={[styles.topBar, { borderBottomColor: colors.line }]}>
        <TouchableOpacity
          style={[styles.backBtn, { backgroundColor: colors.paper, borderColor: colors.line }]}
          onPress={() => router.back()}
          accessibilityLabel="Back"
        >
          <ChevronLeft size={20} color={colors.ink} />
        </TouchableOpacity>
        <Text style={[styles.topBarTitle, { color: colors.ink }]}>Profile</Text>
        <View style={styles.topBarSpacer} />
      </View>

      <ScrollView contentContainerStyle={styles.container}>
        {/* User Card */}
        <SurfaceCard tone="default" style={styles.userCard}>
          <View style={styles.userTop}>
            <View
              style={[
                styles.avatarBox,
                {
                  backgroundColor: isDark ? 'rgba(41, 184, 168, 0.2)' : 'rgba(15, 123, 113, 0.12)',
                  borderColor: colors.brand,
                },
              ]}
            >
              <Text style={[styles.avatarText, { color: colors.brand }]}>
                {getInitials(user?.name)}
              </Text>
            </View>
            <View style={{ flex: 1 }}>
              <Text style={[styles.userName, { color: colors.ink }]}>
                {user?.name ?? 'SpendWise Member'}
              </Text>
              <Text style={[styles.userEmail, { color: colors.inkSoft }]}>
                {user?.email ?? 'account@spendwise.app'}
              </Text>
            </View>
            <Badge variant={user?.emailVerified ? 'success' : 'neutral'}>
              {user?.emailVerified ? 'Verified' : 'Standard'}
            </Badge>
          </View>
        </SurfaceCard>

        {/* Appearance / Theme Switcher */}
        <SurfaceCard tone="default" style={styles.sectionCard}>
          <Text style={[styles.sectionTitle, { color: colors.ink }]}>Appearance</Text>
          <Text style={[styles.sectionDesc, { color: colors.inkSoft }]}>
            Choose Ivory Light, Midnight Dark, or match your phone.
          </Text>

          <View
            style={[
              styles.themeSwitchContainer,
              { backgroundColor: colors.surfaceMuted, borderColor: colors.line },
            ]}
          >
            {(['system', 'light', 'dark'] as ThemeMode[]).map((themeOption) => {
              const isSelected = mode === themeOption;
              const Icon =
                themeOption === 'light' ? Sun : themeOption === 'dark' ? Moon : Smartphone;
              const label =
                themeOption === 'system' ? 'System' : themeOption === 'light' ? 'Light' : 'Dark';

              return (
                <TouchableOpacity
                  key={themeOption}
                  style={[
                    styles.themeOptionBtn,
                    isSelected && {
                      backgroundColor: colors.paper,
                      ...colors.cardShadow,
                    },
                  ]}
                  onPress={() => setThemeMode(themeOption)}
                >
                  <Icon size={16} color={isSelected ? colors.brand : colors.inkSoft} />
                  <Text
                    style={[
                      styles.themeOptionText,
                      { color: isSelected ? colors.ink : colors.inkSoft },
                      isSelected && { fontWeight: '700' },
                    ]}
                  >
                    {label}
                  </Text>
                </TouchableOpacity>
              );
            })}
          </View>
        </SurfaceCard>

        {/* Account Details */}
        <SurfaceCard tone="default" style={styles.sectionCard}>
          <Text style={[styles.sectionTitle, { color: colors.ink }]}>Account</Text>

          <View style={styles.infoList}>
            <View style={[styles.infoRow, { borderBottomColor: colors.line }]}>
              <Text style={[styles.infoLabel, { color: colors.inkSoft }]}>Primary Currency</Text>
              <Text style={[styles.infoValue, { color: colors.ink }]}>
                {user?.currency ?? 'USD'}
              </Text>
            </View>

            <View style={[styles.infoRow, { borderBottomColor: colors.line }]}>
              <Text style={[styles.infoLabel, { color: colors.inkSoft }]}>Phone Number</Text>
              <Text style={[styles.infoValue, { color: colors.ink }]}>
                {user?.phone ?? 'Not set'}
              </Text>
            </View>

            <View style={[styles.infoRow, { borderBottomColor: colors.line }]}>
              <Text style={[styles.infoLabel, { color: colors.inkSoft }]}>Member Since</Text>
              <Text style={[styles.infoValue, { color: colors.ink }]}>
                {user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : 'Active Member'}
              </Text>
            </View>

            <View style={[styles.infoRow, { borderBottomWidth: 0 }]}>
              <Text style={[styles.infoLabel, { color: colors.inkSoft }]}>API Host</Text>
              <Text
                style={[styles.infoValue, { color: colors.brand, fontSize: 12, maxWidth: '62%' }]}
                numberOfLines={1}
              >
                {currentApiUrl}
              </Text>
            </View>
          </View>
        </SurfaceCard>

        {/* Sign Out Button */}
        <TouchableOpacity
          style={[
            styles.logoutButton,
            {
              backgroundColor: isDark ? 'rgba(226, 99, 77, 0.15)' : '#FEE2E2',
              borderColor: isDark ? 'rgba(226, 99, 77, 0.35)' : '#FCA5A5',
            },
            isLoggingOut && styles.buttonDisabled,
          ]}
          onPress={handleLogout}
          disabled={isLoggingOut}
        >
          {isLoggingOut ? (
            <ActivityIndicator color={colors.danger} />
          ) : (
            <View style={styles.logoutContent}>
              <LogOut size={18} color={colors.danger} />
              <Text style={[styles.logoutButtonText, { color: colors.danger }]}>Sign Out</Text>
            </View>
          )}
        </TouchableOpacity>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: {
    flex: 1,
  },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm + 2,
    borderBottomWidth: 1,
  },
  backBtn: {
    width: 36,
    height: 36,
    borderRadius: radii.full,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  topBarTitle: {
    fontSize: 17,
    fontWeight: '800',
  },
  topBarSpacer: {
    width: 36,
  },
  container: {
    padding: spacing.md + 2,
    gap: spacing.md,
    paddingBottom: spacing.xxl,
  },
  userCard: {
    padding: spacing.md + 2,
  },
  userTop: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  avatarBox: {
    width: 48,
    height: 48,
    borderRadius: radii.full,
    borderWidth: 1.5,
    alignItems: 'center',
    justifyContent: 'center',
  },
  avatarText: {
    fontSize: 18,
    fontWeight: '800',
  },
  userName: {
    fontSize: 17,
    fontWeight: '700',
  },
  userEmail: {
    fontSize: 13,
    marginTop: 2,
  },
  sectionCard: {
    gap: spacing.sm,
  },
  sectionTitle: {
    fontSize: 17,
    fontWeight: '700',
  },
  sectionDesc: {
    fontSize: 13,
    lineHeight: 18,
    marginBottom: spacing.xs,
  },
  themeSwitchContainer: {
    flexDirection: 'row',
    padding: 4,
    borderRadius: radii.xl,
    borderWidth: 1,
    gap: 4,
  },
  themeOptionBtn: {
    flex: 1,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: 6,
    paddingVertical: 10,
    borderRadius: radii.lg,
  },
  themeOptionText: {
    fontSize: 13,
    fontWeight: '600',
  },
  infoList: {
    marginTop: spacing.xs,
  },
  infoRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    alignItems: 'center',
    paddingVertical: 12,
    borderBottomWidth: 1,
  },
  infoLabel: {
    fontSize: 14,
  },
  infoValue: {
    fontSize: 14,
    fontWeight: '600',
  },
  logoutButton: {
    borderWidth: 1,
    borderRadius: radii.xl,
    paddingVertical: 14,
    alignItems: 'center',
    justifyContent: 'center',
    marginTop: spacing.xs,
  },
  buttonDisabled: {
    opacity: 0.6,
  },
  logoutContent: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
  },
  logoutButtonText: {
    fontSize: 15,
    fontWeight: '700',
  },
});
