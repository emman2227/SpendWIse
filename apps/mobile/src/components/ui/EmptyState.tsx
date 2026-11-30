import type { LucideIcon } from 'lucide-react-native';
import type { ComponentType, ReactNode } from 'react';
import { type StyleProp, StyleSheet, Text, View, type ViewStyle } from 'react-native';

import { radii, spacing } from '../../theme/tokens';
import { useTheme } from '../../theme/use-theme';

export interface EmptyStateProps {
  icon: LucideIcon | ComponentType<{ size?: number; color?: string }>;
  title: string;
  description: string;
  action?: ReactNode;
  style?: StyleProp<ViewStyle>;
}

export const EmptyState = ({ icon: Icon, title, description, action, style }: EmptyStateProps) => {
  const { colors, isDark } = useTheme();

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.paper,
          borderColor: colors.line,
          borderRadius: radii.xxl,
          ...colors.cardShadow,
        },
        style,
      ]}
    >
      <View
        style={[
          styles.iconContainer,
          {
            backgroundColor: isDark ? 'rgba(41, 184, 168, 0.15)' : 'rgba(15, 123, 113, 0.1)',
          },
        ]}
      >
        <Icon size={24} color={colors.brand} />
      </View>

      <View style={styles.textContainer}>
        <Text style={[styles.title, { color: colors.ink }]}>{title}</Text>
        <Text style={[styles.description, { color: colors.inkSoft }]}>{description}</Text>
      </View>

      {action ? <View style={styles.actionContainer}>{action}</View> : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    padding: spacing.xl,
    borderWidth: 1,
    borderStyle: 'dashed',
    alignItems: 'center',
    gap: 12,
  },
  iconContainer: {
    width: 52,
    height: 52,
    borderRadius: radii.lg,
    alignItems: 'center',
    justifyContent: 'center',
    marginBottom: 4,
  },
  textContainer: {
    alignItems: 'center',
    gap: 6,
  },
  title: {
    fontSize: 17,
    fontWeight: '700',
    textAlign: 'center',
  },
  description: {
    fontSize: 13,
    lineHeight: 19,
    textAlign: 'center',
    maxWidth: 280,
  },
  actionContainer: {
    marginTop: 8,
  },
});
