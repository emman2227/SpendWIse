import { StyleSheet, Text, View } from 'react-native';

import { radii } from '../../theme/tokens';
import { useTheme } from '../../theme/use-theme';

export interface ProgressBarProps {
  value: number;
  label?: string;
  helper?: string;
  size?: 'sm' | 'md';
  status?: 'safe' | 'warning' | 'danger' | 'brand';
}

export const ProgressBar = ({
  value,
  label,
  helper,
  size = 'md',
  status = 'brand',
}: ProgressBarProps) => {
  const { colors } = useTheme();
  const clamped = Math.max(0, Math.min(100, Math.round(value)));

  const getFillColor = () => {
    switch (status) {
      case 'safe':
        return colors.emerald;
      case 'warning':
        return colors.warning;
      case 'danger':
        return colors.danger;
      case 'brand':
      default:
        return colors.brand;
    }
  };

  const trackHeight = size === 'sm' ? 6 : 10;

  return (
    <View style={styles.container}>
      {label || helper ? (
        <View style={styles.header}>
          {label ? <Text style={[styles.label, { color: colors.ink }]}>{label}</Text> : null}
          {helper ? <Text style={[styles.helper, { color: colors.inkSoft }]}>{helper}</Text> : null}
        </View>
      ) : null}

      <View
        style={[
          styles.track,
          {
            height: trackHeight,
            backgroundColor: colors.surfaceMuted,
            borderRadius: radii.full,
          },
        ]}
      >
        <View
          style={[
            styles.fill,
            {
              width: `${clamped}%`,
              backgroundColor: getFillColor(),
              borderRadius: radii.full,
            },
          ]}
        />
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    gap: 6,
    width: '100%',
  },
  header: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  label: {
    fontSize: 13,
    fontWeight: '600',
  },
  helper: {
    fontSize: 12,
    fontWeight: '500',
  },
  track: {
    width: '100%',
    overflow: 'hidden',
  },
  fill: {
    height: '100%',
  },
});
