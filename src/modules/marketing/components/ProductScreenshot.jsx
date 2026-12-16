import { memo, useState } from 'react';

import { Box, Typography } from '@mui/material';
import ImageOutlinedIcon from '@mui/icons-material/ImageOutlined';
import { useTranslation } from 'react-i18next';

import { SCREENSHOT_RATIO } from '../content/screenshots';
import { MK } from '../theme/marketingPalette';

// ✅ تصویر محصول در قاب مرورگر، با نسبت ثابت ۱۶:۱۰ (پرش صفحه هنگام بارگذاری ندارد).
// اگر فایل تصویر نبود، جای خالی با برچسب روشن «جایگاه تصویر» نمایش داده می‌شود
// تا هرگز چیزی شبیه تصویر واقعیِ یک قابلیت جعل نشود.
const ProductScreenshot = ({ image, eager = false, dark = false }) => {
  const { t } = useTranslation();
  const [loadFailed, setFailed] = useState(false);
  const failed = loadFailed || Boolean(image.pending);

  return (
    <Box
      component="figure"
      sx={{
        m: 0,
        borderRadius: 3,
        overflow: 'hidden',
        bgcolor: dark ? MK.navyDeep : MK.white,
        border: '1px solid',
        borderColor: dark ? 'rgba(255,255,255,.14)' : MK.border,
        boxShadow: dark ? '0 24px 60px rgba(0,0,0,.35)' : '0 24px 60px rgba(20,44,69,.14)',
      }}
    >
      {/* نوار بالای قاب مرورگر (تزئینی) */}
      <Box
        aria-hidden
        sx={{
          height: 28,
          display: 'flex',
          alignItems: 'center',
          gap: 0.75,
          px: 1.5,
          bgcolor: dark ? '#1A3550' : MK.light,
          borderBottom: '1px solid',
          borderColor: dark ? 'rgba(255,255,255,.1)' : MK.border,
          direction: 'ltr',
        }}
      >
        {['#F87171', '#FBBF24', '#34D399'].map((c) => (
          <Box key={c} sx={{ width: 10, height: 10, borderRadius: '50%', bgcolor: c, opacity: 0.85 }} />
        ))}
      </Box>

      <Box sx={{ position: 'relative', aspectRatio: SCREENSHOT_RATIO, bgcolor: dark ? '#10263B' : MK.paleBlue }}>
        {!failed ? (
          <Box
            component="img"
            src={image.src}
            alt={t(image.alt)}
            loading={eager ? 'eager' : 'lazy'}
            decoding="async"
            fetchPriority={eager ? 'high' : undefined}
            onError={() => setFailed(true)}
            sx={{ position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top center', display: 'block' }}
          />
        ) : (
          <Box
            role="img"
            aria-label={`${t('جایگاه تصویر')}: ${t(image.alt)}`}
            sx={{
              position: 'absolute',
              inset: 0,
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              gap: 1,
              p: 3,
              textAlign: 'center',
              color: dark ? MK.textOnDarkMuted : MK.textMuted,
              border: '2px dashed',
              borderColor: dark ? 'rgba(255,255,255,.25)' : MK.border,
            }}
          >
            <ImageOutlinedIcon sx={{ fontSize: 44 }} />
            <Typography sx={{ fontWeight: 700 }}>{t('جایگاه تصویر')}</Typography>
            <Typography sx={{ fontSize: 15, maxWidth: 360 }}>{t(image.alt)}</Typography>
          </Box>
        )}
      </Box>
    </Box>
  );
};

export default memo(ProductScreenshot);
