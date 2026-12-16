import { memo } from 'react';

import { Box, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

import { CONTENT_MAX, PARAGRAPH_MAX, toneOf } from '../theme/marketingPalette';

// ✅ ظرف تمام‌عرض یک بخش (پس‌زمینه‌ی مخصوص بخش + فاصله‌گذاری یکسان عمودی).
export const MarketingSection = memo(({ id, background = 'white', children, labelledBy, sx, innerSx }) => {
  const tone = toneOf(background);
  return (
    <Box
      component="section"
      id={id}
      aria-labelledby={labelledBy}
      sx={{ bgcolor: tone.bg, color: tone.fg, py: { xs: 7, md: 11 }, scrollMarginTop: 80, ...sx }}
    >
      <Box sx={{ maxWidth: CONTENT_MAX, mx: 'auto', px: { xs: 2, sm: 3, md: 4 }, ...innerSx }}>{children}</Box>
    </Box>
  );
});
MarketingSection.displayName = 'MarketingSection';

// برچسب کوچک بالای عنوان
export const Eyebrow = memo(({ children, color }) => {
  const { t } = useTranslation();
  return (
    <Typography
      component="p"
      sx={{ fontSize: 18, fontWeight: 700, letterSpacing: 0.4, color, mb: 1.5 }}
    >
      {t(children)}
    </Typography>
  );
});
Eyebrow.displayName = 'Eyebrow';

// عنوان بزرگ واکنش‌گرا
export const SectionHeading = memo(({ id, children, component = 'h2', size = 'section', sx }) => {
  const { t } = useTranslation();
  const fontSize =
    size === 'hero'
      ? { xs: 38, sm: 48, md: 60 }
      : { xs: 32, sm: 38, md: 46 };
  return (
    <Typography
      id={id}
      component={component}
      sx={{ fontSize, fontWeight: 800, lineHeight: 1.2, letterSpacing: -0.3, mb: 2.5, ...sx }}
    >
      {typeof children === 'string' ? t(children) : children}
    </Typography>
  );
});
SectionHeading.displayName = 'SectionHeading';

// پاراگراف با عرض محدود (خوانایی)
export const Lead = memo(({ children, color, sx }) => {
  const { t } = useTranslation();
  return (
    <Typography
      component="p"
      sx={{ fontSize: { xs: 19, md: 21 }, lineHeight: 1.75, color, maxWidth: PARAGRAPH_MAX, ...sx }}
    >
      {typeof children === 'string' ? t(children) : children}
    </Typography>
  );
});
Lead.displayName = 'Lead';
