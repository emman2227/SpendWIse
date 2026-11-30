import { AlertCircle, RotateCcw } from 'lucide-react-native';
import { StyleSheet, Text, TouchableOpacity, View } from 'react-native';

import { radii } from '../../theme/tokens';
import { useTheme } from '../../theme/use-theme';

export interface SheetErrorBannerProps {
  message: string;
  onRetry: () => void;
  disabled?: boolean;
}

export const SheetErrorBanner = ({ message, onRetry, disabled }: SheetErrorBannerProps) => {
  const { colors, isDark } = useTheme();

  return (
    <View
      style={[
        styles.banner,
        {
          backgroundColor: isDark ? 'rgba(226, 99, 77, 0.16)' : '#FEF2F2',
          borderColor: isDark ? 'rgba(226, 99, 77, 0.4)' : '#FECACA',
        },
      ]}
    >
      <AlertCircle size={16} color={colors.danger} />
      <Text style={[styles.text, { color: colors.danger }]}>{message}</Text>
      <TouchableOpacity onPress={onRetry} disabled={disabled} accessibilityLabel="Retry">
        <RotateCcw size={16} color={colors.danger} />
      </TouchableOpacity>
    </View>
  );
};

const styles = StyleSheet.create({
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    padding: 12,
    borderRadius: radii.lg,
    borderWidth: 1,
  },
  text: {
    flex: 1,
    fontSize: 12,
    fontWeight: '600',
  },
});
