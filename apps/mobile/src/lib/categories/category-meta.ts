import {
  Car,
  Film,
  GraduationCap,
  HeartPulse,
  Home,
  type LucideIcon,
  PiggyBank,
  ShoppingBag,
  Sparkles,
  Tag,
  Utensils,
  Zap,
} from 'lucide-react-native';

import type { ThemeColors } from '../../theme/tokens';

export interface CategoryVisual {
  icon: LucideIcon;
  tintKey: 'brand' | 'emerald' | 'warning' | 'danger';
}

const CATEGORY_RULES: Array<{ keywords: string[]; visual: CategoryVisual }> = [
  {
    keywords: ['food', 'dining', 'restaurant', 'grocery', 'groceries', 'coffee'],
    visual: { icon: Utensils, tintKey: 'warning' },
  },
  {
    keywords: ['transport', 'travel', 'commute', 'fuel', 'gas', 'ride', 'grab', 'uber'],
    visual: { icon: Car, tintKey: 'brand' },
  },
  {
    keywords: ['utilit', 'electric', 'water', 'internet', 'bill', 'phone'],
    visual: { icon: Zap, tintKey: 'warning' },
  },
  {
    keywords: ['housing', 'rent', 'mortgage', 'home'],
    visual: { icon: Home, tintKey: 'emerald' },
  },
  {
    keywords: ['health', 'medical', 'pharmacy', 'doctor', 'fitness'],
    visual: { icon: HeartPulse, tintKey: 'danger' },
  },
  {
    keywords: ['personal', 'care', 'beauty', 'grooming'],
    visual: { icon: Sparkles, tintKey: 'brand' },
  },
  {
    keywords: ['education', 'course', 'school', 'book', 'tuition'],
    visual: { icon: GraduationCap, tintKey: 'brand' },
  },
  {
    keywords: ['entertain', 'movie', 'game', 'stream', 'music', 'subscription'],
    visual: { icon: Film, tintKey: 'danger' },
  },
  {
    keywords: ['shop', 'cloth', 'retail', 'apparel', 'mall'],
    visual: { icon: ShoppingBag, tintKey: 'warning' },
  },
  {
    keywords: ['saving', 'invest', 'fund', 'goal'],
    visual: { icon: PiggyBank, tintKey: 'emerald' },
  },
];

/**
 * Resolves a consistent mobile icon and theme color tint for a category label without requiring extra backend fields.
 */
export const getCategoryVisual = (
  categoryNameOrId: string,
  colors: ThemeColors,
  isDark: boolean,
): { icon: LucideIcon; color: string; bgColor: string } => {
  const normalized = categoryNameOrId.toLowerCase();
  const matched = CATEGORY_RULES.find((rule) =>
    rule.keywords.some((kw) => normalized.includes(kw)),
  );
  const visual = matched?.visual ?? { icon: Tag, tintKey: 'brand' as const };
  const color = colors[visual.tintKey];

  const bgByTint: Record<CategoryVisual['tintKey'], string> = {
    brand: isDark ? 'rgba(41, 184, 168, 0.16)' : 'rgba(15, 123, 113, 0.1)',
    emerald: isDark ? 'rgba(36, 161, 133, 0.16)' : 'rgba(21, 123, 99, 0.1)',
    warning: isDark ? 'rgba(217, 154, 56, 0.18)' : 'rgba(206, 152, 68, 0.14)',
    danger: isDark ? 'rgba(226, 99, 77, 0.16)' : 'rgba(199, 109, 88, 0.12)',
  };

  return {
    icon: visual.icon,
    color,
    bgColor: bgByTint[visual.tintKey],
  };
};
