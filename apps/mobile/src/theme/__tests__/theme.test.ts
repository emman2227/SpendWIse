import { describe, expect, it } from 'vitest';

import { darkColors, lightColors, radii, spacing } from '../tokens';

describe('Theme Tokens', () => {
  it('defines matching color tokens for both light and dark modes', () => {
    expect(lightColors.bg).toBe('#F8F5ED');
    expect(lightColors.brand).toBe('#0F7B71');
    expect(lightColors.ink).toBe('#13263F');

    expect(darkColors.bg).toBe('#111418');
    expect(darkColors.brand).toBe('#29B8A8');
    expect(darkColors.ink).toBe('#F0F3F5');
  });

  it('provides comprehensive layout tokens', () => {
    expect(spacing.md).toBe(16);
    expect(radii.xxl).toBe(24);
    expect(lightColors.cardShadow.shadowColor).toBeDefined();
    expect(darkColors.cardShadow.shadowColor).toBeDefined();
  });
});
