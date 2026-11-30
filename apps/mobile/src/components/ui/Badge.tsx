import type { ReactNode } from 'react';
import {
  type StyleProp,
  StyleSheet,
  Text,
  type TextStyle,
  View,
  type ViewStyle,
} from 'react-native';

import { radii } from '../../theme/tokens';
import { useTheme } from '../../theme/use-theme';

export type BadgeVariant = 'neutral' | 'info' | 'success' | 'warning' | 'danger';

export interface BadgeProps {
  variant?: BadgeVariant;
  children: ReactNode;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
}

export const Badge = ({ variant = 'neutral', children, style, textStyle }: BadgeProps) => {
  const { colors, isDark } = useTheme();

  const getVariantStyles = (): { bg: string; text: string } => {
    switch (variant) {
      case 'info':
        return {
          bg: isDark ? 'rgba(41, 184, 168, 0.2)' : 'rgba(15, 123, 113, 0.12)',
          text: colors.brand,
        };
      case 'success':
        return {
          bg: isDark ? 'rgba(36, 161, 133, 0.2)' : 'rgba(21, 123, 99, 0.12)',
          text: colors.emerald,
        };
      case 'warning':
        return {
          bg: isDark ? 'rgba(217, 154, 56, 0.22)' : 'rgba(206, 152, 68, 0.15)',
          text: colors.warning,
        };
      case 'danger':
        return {
          bg: isDark ? 'rgba(226, 99, 77, 0.2)' : 'rgba(199, 109, 88, 0.12)',
          text: colors.danger,
        };
      case 'neutral':
      default:
        return {
          bg: colors.surfaceMuted,
          text: colors.inkSoft,
        };
    }
  };

  const { bg, text } = getVariantStyles();

  return (
    <View style={[styles.badge, { backgroundColor: bg }, style]}>
      {typeof children === 'string' ? (
        <Text style={[styles.text, { color: text }, textStyle]}>{children}</Text>
      ) : (
        children
      )}
    </View>
  );
};

const styles = StyleSheet.create({
  badge: {
    alignSelf: 'flex-start',
    borderRadius: radii.full,
    paddingHorizontal: 10,
    paddingVertical: 4,
    flexDirection: 'row',
    alignItems: 'center',
    gap: 4,
  },
  text: {
    fontSize: 11,
    fontWeight: '700',
    letterSpacing: 0.3,
  },
});
