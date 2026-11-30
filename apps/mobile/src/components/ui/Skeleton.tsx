import { useEffect, useRef } from 'react';
import {
  Animated,
  type DimensionValue,
  type StyleProp,
  StyleSheet,
  View,
  type ViewStyle,
} from 'react-native';

import { radii, spacing } from '../../theme/tokens';
import { useTheme } from '../../theme/use-theme';

export interface SkeletonProps {
  width?: DimensionValue;
  height?: DimensionValue;
  borderRadius?: number;
  style?: StyleProp<ViewStyle>;
}

/**
 * Animated pulse skeleton block aligned with the active light/dark theme.
 */
export const Skeleton = ({
  width = '100%',
  height = 20,
  borderRadius = radii.md,
  style,
}: SkeletonProps) => {
  const { colors } = useTheme();
  const opacity = useRef(new Animated.Value(0.45)).current;

  useEffect(() => {
    const animation = Animated.loop(
      Animated.sequence([
        Animated.timing(opacity, {
          toValue: 0.9,
          duration: 750,
          useNativeDriver: true,
        }),
        Animated.timing(opacity, {
          toValue: 0.45,
          duration: 750,
          useNativeDriver: true,
        }),
      ]),
    );
    animation.start();
    return () => {
      animation.stop();
    };
  }, [opacity]);

  return (
    <Animated.View
      style={[
        {
          width,
          height,
          borderRadius,
          backgroundColor: colors.surfaceMuted,
          opacity,
        },
        style,
      ]}
    />
  );
};

export const HeroCardSkeleton = () => {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.cardBox,
        {
          backgroundColor: colors.paper,
          borderColor: colors.line,
          borderRadius: radii.xxl,
        },
      ]}
    >
      <View style={styles.rowBetween}>
        <Skeleton width={110} height={14} borderRadius={radii.sm} />
        <Skeleton width={76} height={24} borderRadius={radii.full} />
      </View>
      <Skeleton width={190} height={36} borderRadius={radii.md} />
      <Skeleton width="100%" height={10} borderRadius={radii.full} />
      <View style={styles.rowBetween}>
        <Skeleton width={95} height={14} borderRadius={radii.sm} />
        <Skeleton width={95} height={14} borderRadius={radii.sm} />
      </View>
    </View>
  );
};

export const ListRowSkeleton = () => {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.listRow,
        {
          backgroundColor: colors.paper,
          borderColor: colors.line,
          borderRadius: radii.xl,
        },
      ]}
    >
      <Skeleton width={40} height={40} borderRadius={radii.full} />
      <View style={styles.listRowText}>
        <Skeleton width="62%" height={15} borderRadius={radii.sm} />
        <Skeleton width="42%" height={12} borderRadius={radii.sm} />
      </View>
      <Skeleton width={68} height={16} borderRadius={radii.sm} />
    </View>
  );
};

export const BudgetRowSkeleton = () => {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.cardBox,
        {
          backgroundColor: colors.paper,
          borderColor: colors.line,
          borderRadius: radii.xl,
          padding: spacing.md,
          gap: 10,
        },
      ]}
    >
      <View style={styles.rowBetween}>
        <View style={styles.rowInline}>
          <Skeleton width={32} height={32} borderRadius={radii.full} />
          <Skeleton width={110} height={15} borderRadius={radii.sm} />
        </View>
        <Skeleton width={90} height={15} borderRadius={radii.sm} />
      </View>
      <Skeleton width="100%" height={6} borderRadius={radii.full} />
    </View>
  );
};

export const InsightCardSkeleton = () => {
  const { colors } = useTheme();
  return (
    <View
      style={[
        styles.cardBox,
        {
          backgroundColor: colors.paper,
          borderColor: colors.line,
          borderRadius: radii.xl,
          padding: spacing.md,
          gap: 10,
        },
      ]}
    >
      <View style={styles.rowBetween}>
        <Skeleton width={88} height={22} borderRadius={radii.full} />
        <Skeleton width={64} height={20} borderRadius={radii.full} />
      </View>
      <Skeleton width="78%" height={16} borderRadius={radii.sm} />
      <Skeleton width="100%" height={13} borderRadius={radii.sm} />
      <Skeleton width="70%" height={13} borderRadius={radii.sm} />
    </View>
  );
};

export const HomeSkeleton = () => (
  <View style={styles.sectionGap}>
    <HeroCardSkeleton />
    <View style={styles.quickActionSkeletonRow}>
      <Skeleton width="31%" height={42} borderRadius={radii.full} />
      <Skeleton width="31%" height={42} borderRadius={radii.full} />
      <Skeleton width="31%" height={42} borderRadius={radii.full} />
    </View>
    <Skeleton width="100%" height={76} borderRadius={radii.xl} />
    <View style={styles.rowsGap}>
      <ListRowSkeleton />
      <ListRowSkeleton />
      <ListRowSkeleton />
    </View>
  </View>
);

export const ExpensesSkeleton = () => (
  <View style={styles.sectionGap}>
    <Skeleton width="100%" height={56} borderRadius={radii.xl} />
    <Skeleton width={82} height={14} borderRadius={radii.sm} />
    <View style={styles.rowsGap}>
      <ListRowSkeleton />
      <ListRowSkeleton />
      <ListRowSkeleton />
      <ListRowSkeleton />
    </View>
  </View>
);

export const BudgetsSkeleton = () => (
  <View style={styles.sectionGap}>
    <HeroCardSkeleton />
    <View style={styles.rowsGap}>
      <BudgetRowSkeleton />
      <BudgetRowSkeleton />
      <BudgetRowSkeleton />
    </View>
  </View>
);

export const InsightsSkeleton = () => (
  <View style={styles.sectionGap}>
    <HeroCardSkeleton />
    <View style={styles.rowsGap}>
      <InsightCardSkeleton />
      <InsightCardSkeleton />
      <InsightCardSkeleton />
    </View>
  </View>
);

const styles = StyleSheet.create({
  sectionGap: {
    gap: spacing.md,
  },
  rowsGap: {
    gap: spacing.sm + 2,
  },
  cardBox: {
    padding: spacing.lg,
    borderWidth: 1,
    gap: 12,
  },
  listRow: {
    flexDirection: 'row',
    alignItems: 'center',
    padding: spacing.md,
    borderWidth: 1,
    gap: 12,
  },
  listRowText: {
    flex: 1,
    gap: 6,
  },
  rowBetween: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  rowInline: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
  },
  quickActionSkeletonRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    gap: spacing.sm,
  },
});
