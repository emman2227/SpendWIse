import { Wallet } from 'lucide-react-native';
import { StyleSheet, Text, View } from 'react-native';

import { radii } from '../../theme/tokens';
import { useTheme } from '../../theme/use-theme';

export interface AppLogoProps {
  size?: number;
  showText?: boolean;
}

export const AppLogo = ({ size = 32, showText = true }: AppLogoProps) => {
  const { colors, isDark } = useTheme();

  return (
    <View style={styles.container}>
      <View
        style={[
          styles.iconBox,
          {
            width: size,
            height: size,
            borderRadius: radii.md,
            backgroundColor: isDark ? 'rgba(41, 184, 168, 0.2)' : 'rgba(15, 123, 113, 0.12)',
            borderColor: isDark ? 'rgba(41, 184, 168, 0.35)' : 'rgba(15, 123, 113, 0.25)',
          },
        ]}
      >
        <Wallet size={size * 0.55} color={colors.brand} />
      </View>
      {showText ? (
        <View style={styles.textGroup}>
          <Text style={[styles.title, { color: colors.ink }]}>SpendWise</Text>
          <Text style={[styles.subtitle, { color: colors.brand }]}>AI INTELLIGENCE</Text>
        </View>
      ) : null}
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  iconBox: {
    alignItems: 'center',
    justifyContent: 'center',
    borderWidth: 1,
  },
  textGroup: {
    gap: 1,
  },
  title: {
    fontSize: 18,
    fontWeight: '800',
    letterSpacing: -0.3,
  },
  subtitle: {
    fontSize: 9,
    fontWeight: '800',
    letterSpacing: 1.2,
  },
});
