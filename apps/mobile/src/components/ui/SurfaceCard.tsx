import type { ReactNode } from 'react';
import { type StyleProp, StyleSheet, View, type ViewStyle } from 'react-native';

import { radii, spacing } from '../../theme/tokens';
import { useTheme } from '../../theme/use-theme';

export interface SurfaceCardProps {
  tone?: 'default' | 'muted' | 'mint' | 'inverse';
  style?: StyleProp<ViewStyle>;
  children?: ReactNode;
}

export const SurfaceCard = ({ tone = 'default', style, children }: SurfaceCardProps) => {
  const { colors, isDark } = useTheme();

  const getToneStyle = () => {
    switch (tone) {
      case 'muted':
        return {
          backgroundColor: colors.surfaceMuted,
          borderColor: colors.line,
        };
      case 'mint':
        return {
          backgroundColor: colors.surfaceMint,
          borderColor: isDark ? 'rgba(41, 184, 168, 0.25)' : 'rgba(15, 123, 113, 0.2)',
        };
      case 'inverse':
        return {
          backgroundColor: isDark ? '#1F242C' : colors.ink,
          borderColor: colors.lineStrong,
        };
      case 'default':
      default:
        return {
          backgroundColor: colors.paper,
          borderColor: colors.line,
        };
    }
  };

  return (
    <View
      style={[
        styles.card,
        {
          borderRadius: radii.xxl,
          borderWidth: 1,
          ...colors.cardShadow,
        },
        getToneStyle(),
        style,
      ]}
    >
      {children}
    </View>
  );
};

const styles = StyleSheet.create({
  card: {
    padding: spacing.lg,
    overflow: 'hidden',
  },
});
