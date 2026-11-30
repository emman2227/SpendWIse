import type { LucideIcon } from 'lucide-react-native';
import type { ComponentType } from 'react';
import { type StyleProp, StyleSheet, Text, View, type ViewStyle } from 'react-native';

import { radii, spacing } from '../../theme/tokens';
import { useTheme } from '../../theme/use-theme';
import { Badge } from './Badge';

export interface MetricCardProps {
  label: string;
  value: string;
  helper: string;
  delta?: string;
  icon?: LucideIcon | ComponentType<{ size?: number; color?: string }>;
  tone?: 'default' | 'mint' | 'ink';
  style?: StyleProp<ViewStyle>;
}

export const MetricCard = ({
  label,
  value,
  helper,
  delta,
  icon: Icon,
  tone = 'default',
  style,
}: MetricCardProps) => {
  const { colors, isDark } = useTheme();

  const isInk = tone === 'ink';
  const isMint = tone === 'mint';

  const cardBg = isInk
    ? isDark
      ? '#1F242C'
      : colors.ink
    : isMint
      ? colors.surfaceMint
      : colors.paper;

  const cardBorder = isInk
    ? colors.lineStrong
    : isMint
      ? isDark
        ? 'rgba(41, 184, 168, 0.25)'
        : 'rgba(15, 123, 113, 0.2)'
      : colors.line;

  const labelColor = isInk ? 'rgba(255, 255, 255, 0.7)' : colors.inkSoft;
  const valueColor = isInk ? '#FFFFFF' : colors.ink;
  const helperColor = isInk ? 'rgba(255, 255, 255, 0.7)' : colors.inkSoft;
  const iconColor = isInk ? colors.brand : colors.brand;
  const iconBg = isInk ? (isDark ? '#2A303A' : '#1F344F') : colors.paperStrong;

  return (
    <View
      style={[
        styles.card,
        {
          backgroundColor: cardBg,
          borderColor: cardBorder,
          borderRadius: radii.xxl,
          ...colors.cardShadow,
        },
        style,
      ]}
    >
      <View style={styles.topRow}>
        <Text style={[styles.label, { color: labelColor }]} numberOfLines={1}>
          {label}
        </Text>
        {Icon ? (
          <View style={[styles.iconContainer, { backgroundColor: iconBg }]}>
            <Icon size={18} color={iconColor} />
          </View>
        ) : null}
      </View>

      <Text style={[styles.value, { color: valueColor }]} numberOfLines={1}>
        {value}
      </Text>

      <View style={styles.footerRow}>
        <Text style={[styles.helper, { color: helperColor }]} numberOfLines={1}>
          {helper}
        </Text>
        {delta ? <Badge variant={isInk ? 'info' : 'info'}>{delta}</Badge> : null}
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: spacing.md + 2,
    borderWidth: 1,
    gap: 8,
    overflow: 'hidden',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    minHeight: 28,
  },
  label: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 1.2,
    textTransform: 'uppercase',
    flex: 1,
    paddingRight: 8,
  },
  iconContainer: {
    width: 34,
    height: 34,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  value: {
    fontSize: 24,
    fontWeight: '700',
    letterSpacing: -0.5,
    marginTop: 2,
  },
  footerRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: 8,
    marginTop: 4,
  },
  helper: {
    fontSize: 12,
    flex: 1,
  },
});
