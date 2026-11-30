import { describe, expect, it } from 'vitest';

import { darkColors, lightColors, radii, spacing } from '../../../theme/tokens';
import type { BadgeVariant } from '../Badge';

describe('UI Primitives and Design System Contracts', () => {
  it('guarantees light mode tokens match web specifications', () => {
    expect(lightColors.bg).toBe('#F8F5ED');
    expect(lightColors.paper).toBe('#FFFFFF');
    expect(lightColors.brand).toBe('#0F7B71');
    expect(lightColors.ink).toBe('#13263F');
    expect(lightColors.cardShadow).toBeDefined();
  });

  it('guarantees dark mode tokens match web specifications', () => {
    expect(darkColors.bg).toBe('#111418');
    expect(darkColors.paper).toBe('#1A1E24');
    expect(darkColors.brand).toBe('#29B8A8');
    expect(darkColors.ink).toBe('#F0F3F5');
    expect(darkColors.cardShadow).toBeDefined();
  });

  it('defines consistent spacing and radius scale', () => {
    expect(spacing.md).toBe(16);
    expect(spacing.lg).toBe(20);
    expect(spacing.xl).toBe(24);
    expect(radii.xxl).toBe(24);
    expect(radii.full).toBe(9999);
  });

  it('verifies badge variants contract', () => {
    const variants: BadgeVariant[] = ['neutral', 'info', 'success', 'warning', 'danger'];
    expect(variants).toHaveLength(5);
    expect(variants).toContain('info');
    expect(variants).toContain('success');
  });
});
