import React, { memo } from 'react';

import { Box, Typography } from '@mui/material';

import { getPlatePalette, parsePlateNumber, toPersianDigits } from './plateColors';
import { usePlateColor } from './plateColorStore';

// ✅ اندازه‌ها بر حسب em ساخته شده‌اند؛ فقط fontSize ریشه عوض می‌شود.
const SIZES = { small: 13, medium: 18, large: 26 };

const STRIP_BLUE = '#1A3A8F';

// پرچم ساده‌ی سه‌رنگ (سبز/سفید/قرمز) — بدون فایل تصویر
const Flag = () => (
  <Box component="span" sx={{ width: '1.25em', height: '0.8em', display: 'flex', flexDirection: 'column', flexShrink: 0, border: '0.04em solid #fff' }}>
    <Box component="span" sx={{ flex: 1, bgcolor: '#239F40' }} />
    <Box component="span" sx={{ flex: 1, bgcolor: '#FFFFFF' }} />
    <Box component="span" sx={{ flex: 1, bgcolor: '#DA0000' }} />
  </Box>
);

/**
 * نمایش پلاک ایران به شکل واقعی: [نوار آبی I.R. IRAN] [۲ رقم، حرف، ۳ رقم] | [ایران / کد شهر]
 * @param {string} value  شماره پلاک با قالب «24ع315-11»
 * @param {number} color  رنگ پلاک (enum PlateColor، پیش‌فرض سفید)
 * @param {'small'|'medium'|'large'} size
 */
const IranPlate = ({ value, color, size = 'small', sx }) => {
  // رنگ صریح (مثلاً از DTO خودرو یا فرم) اولویت دارد؛ وگرنه از نقشه‌ی مشترک خوانده می‌شود
  const resolvedColor = usePlateColor(value, color);
  const parts = parsePlateNumber(value);

  // مقدار غیراستاندارد (پلاک قدیمی، مقدار ناقص) همان‌طور که هست نشان داده می‌شود
  if (!parts) {
    return (
      <Typography component="span" variant="bodyText" noWrap sx={sx}>
        {value || '-'}
      </Typography>
    );
  }

  const { bg, fg } = getPlatePalette(resolvedColor);
  const digits = (text) => toPersianDigits(text);
  const plateText = `${parts.part1} ${parts.letter} ${parts.part2} - ${parts.region}`;

  return (
    <Box component="span"
      dir="ltr"
      role="img"
      aria-label={plateText}
      title={plateText}
      sx={{
        fontSize: SIZES[size] ?? SIZES.small,
        display: 'inline-flex',
        alignItems: 'stretch',
        height: '2.3em',
        border: '0.1em solid #111',
        borderRadius: '0.25em',
        overflow: 'hidden',
        bgcolor: bg,
        color: fg,
        lineHeight: 1,
        verticalAlign: 'middle',
        userSelect: 'all',
        boxShadow: '0 0 0 0.05em rgba(0,0,0,0.15)',
        ...sx,
      }}
    >
      {/* نوار آبی کنار پلاک — در همه‌ی رنگ‌ها ثابت است */}
      <Box component="span"
        sx={{
          bgcolor: STRIP_BLUE,
          color: '#fff',
          width: '1.6em',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'space-between',
          py: '0.2em',
        }}
      >
        <Flag />
        <Box component="span" sx={{ fontSize: '0.36em', fontFamily: 'Arial, sans-serif', fontWeight: 700, textAlign: 'center', lineHeight: 1.05 }}>
          I.R.
          <br />
          IRAN
        </Box>
      </Box>

      {/* بخش اصلی: دو رقم، حرف، سه رقم (چپ به راست) */}
      <Box component="span"
        sx={{
          display: 'flex',
          alignItems: 'center',
          gap: '0.3em',
          px: '0.45em',
          fontSize: '1.45em',
          fontWeight: 800,
          whiteSpace: 'nowrap',
        }}
      >
        <span>{digits(parts.part1)}</span>
        <span dir="rtl">{parts.letter}</span>
        <span>{digits(parts.part2)}</span>
      </Box>

      {/* کادر «ایران» و کد شهر */}
      <Box component="span"
        sx={{
          borderInlineStart: '0.1em solid #111',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          px: '0.35em',
          minWidth: '2em',
        }}
      >
        <Box component="span" sx={{ fontSize: '0.5em', fontWeight: 700 }}>
          ایران
        </Box>
        <Box component="span" sx={{ fontSize: '1.2em', fontWeight: 800, mt: '0.05em' }}>
          {digits(parts.region)}
        </Box>
      </Box>
    </Box>
  );
};

export default memo(IranPlate);
