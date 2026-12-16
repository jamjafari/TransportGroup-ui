import { forwardRef, memo } from 'react';

import { Button } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';

import { scrollToTop } from '../utils/scrollToTop';

import { MK } from '../theme/marketingPalette';

// ✅ دکمه‌های فراخوان صفحه‌ی تجاری (CTA).
//   to      ⇒ پیوند داخلی (React Router)
//   href    ⇒ پیوند بیرونی (tel:, mailto:)
// tone: primary (آبی پررنگ) | secondary (حاشیه‌دار) | light (روی زمینه‌ی تیره) | ghost
const TONES = {
  primary: {
    variant: 'contained',
    sx: { bgcolor: MK.blue, color: MK.white, '&:hover': { bgcolor: MK.blueHover } },
  },
  secondary: {
    variant: 'outlined',
    sx: { color: MK.navy, borderColor: MK.navy, '&:hover': { borderColor: MK.navy, bgcolor: 'rgba(20,44,69,.06)' } },
  },
  light: {
    variant: 'contained',
    sx: { bgcolor: MK.white, color: MK.navy, '&:hover': { bgcolor: '#E7EEF5' } },
  },
  lightOutline: {
    variant: 'outlined',
    sx: { color: MK.white, borderColor: 'rgba(255,255,255,.7)', '&:hover': { borderColor: MK.white, bgcolor: 'rgba(255,255,255,.08)' } },
  },
  ghost: {
    variant: 'text',
    sx: { color: MK.navy, '&:hover': { bgcolor: 'rgba(20,44,69,.06)' } },
  },
};

const MarketingButton = forwardRef(({ to, href, tone = 'primary', size = 'large', children, sx, onClick, ...rest }, ref) => {
  const style = TONES[tone] ?? TONES.primary;
  const linkProps = to ? { component: RouterLink, to } : href ? { href } : {};
  // پیوند داخلی ⇐ صفحه‌ی مقصد از بالا (حتی اگر همان صفحه باشد)
  const handleClick = (event) => {
    onClick?.(event);
    if (to) scrollToTop(to)(event);
  };

  return (
    <Button
      ref={ref}
      disableElevation
      variant={style.variant}
      size={size}
      {...linkProps}
      onClick={handleClick}
      {...rest}
      sx={{
        height: 'auto',
        minHeight: size === 'large' ? 52 : 42,
        px: size === 'large' ? 3.5 : 2.5,
        borderRadius: 2,
        fontSize: size === 'large' ? 19 : 17,
        fontWeight: 700,
        whiteSpace: 'nowrap',
        transition: 'transform .15s ease, background-color .15s ease',
        '&:hover': { transform: 'translateY(-1px)' },
        '&:focus-visible': { outline: `3px solid ${MK.focus}`, outlineOffset: 2 },
        '@media (prefers-reduced-motion: reduce)': { transition: 'none', '&:hover': { transform: 'none' } },
        ...style.sx,
        ...sx,
      }}
    >
      {children}
    </Button>
  );
});

MarketingButton.displayName = 'MarketingButton';

export default memo(MarketingButton);
