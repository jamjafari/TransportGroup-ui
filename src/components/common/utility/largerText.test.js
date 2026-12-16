import { describe, expect, it } from 'vitest';

import { scaleTypography } from './largerText';

const theme = {
  vars: { palette: { primary: { main: 'var(--x)' } } },
  direction: 'rtl',
  typography: {
    body1: { fontSize: 16 },
    body2: { fontSize: '0.875rem', lineHeight: 1.43 },
    caption: { fontSize: 12 },
    pageTitle: { fontSize: 30 },
    pxToRem: (px) => `${px / 16}rem`,
  },
};

describe('scaleTypography', () => {
  const scaled = scaleTypography(theme, 1.25);

  it('scales numeric and rem font sizes of the standard variants', () => {
    expect(scaled.typography.body1.fontSize).toBe(20);
    expect(scaled.typography.body2.fontSize).toBe('1.094rem');
    expect(scaled.typography.body2.lineHeight).toBe(1.43);
    expect(scaled.typography.caption.fontSize).toBe(15);
  });

  it('scales pxToRem used by chips, tooltips and inputs', () => {
    expect(scaled.typography.pxToRem(16)).toBe('1.25rem');
  });

  it('leaves custom variants, colours, CSS variables and direction untouched', () => {
    expect(scaled.typography.pageTitle.fontSize).toBe(30);
    expect(scaled.vars).toBe(theme.vars);
    expect(scaled.direction).toBe('rtl');
    expect(theme.typography.body1.fontSize).toBe(16); // تم اصلی تغییر نمی‌کند
  });
});
