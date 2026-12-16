import { memo } from 'react';

import { Box, Chip, Stack, Typography } from '@mui/material';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import { useTranslation } from 'react-i18next';

import { CONTACT_TOPICS, contactHref } from '../config/marketingConfig';
import { PLANS } from '../content/plans';
import { MK } from '../theme/marketingPalette';
import MarketingButton from './MarketingButton';

// ✅ طرح‌ها بر اساس اندازه‌ی ناوگان. قیمت ساخته نمی‌شود: «تماس برای دریافت قیمت».
// compact: صفحه‌ی اصلی (بدون فهرست قابلیت‌ها) | کامل: صفحه‌ی تعرفه‌ها
const PlanGrid = ({ compact = false }) => {
  const { t } = useTranslation();

  return (
    <Box
      component="ul"
      sx={{
        listStyle: 'none',
        p: 0,
        m: 0,
        display: 'grid',
        gap: 2.5,
        gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(5, 1fr)' },
      }}
    >
      {PLANS.map((plan) => (
        <Box
          component="li"
          key={plan.id}
          sx={{
            display: 'flex',
            flexDirection: 'column',
            p: 3,
            borderRadius: 3,
            bgcolor: MK.white,
            border: '2px solid',
            borderColor: plan.highlighted ? MK.blue : MK.border,
            position: 'relative',
          }}
        >
          {plan.highlighted && (
            <Chip
              label={t('رایج‌ترین انتخاب')}
              size="small"
              sx={{ position: 'absolute', top: -14, insetInlineStart: 20, bgcolor: MK.blue, color: MK.white, fontWeight: 700 }}
            />
          )}
          <Typography component="h3" sx={{ fontSize: 24, fontWeight: 800, color: MK.navy }}>
            {t(plan.title)}
          </Typography>
          <Typography sx={{ fontSize: 16, color: MK.textMuted, mt: 1, minHeight: { lg: 52 } }}>{t(plan.summary)}</Typography>

          <Typography sx={{ fontSize: 19, fontWeight: 800, color: MK.text, mt: 2.5, mb: compact ? 2.5 : 2 }}>
            {t('تماس برای دریافت قیمت')}
          </Typography>

          {!compact && (
            <Stack component="ul" spacing={1} sx={{ listStyle: 'none', p: 0, m: 0, mb: 3, flexGrow: 1 }}>
              {plan.features.map((feature) => (
                <Stack key={feature} component="li" direction="row" spacing={1} alignItems="flex-start">
                  <CheckRoundedIcon aria-hidden sx={{ color: MK.teal, fontSize: 20, mt: '3px', flexShrink: 0 }} />
                  <Typography component="span" sx={{ fontSize: 16, lineHeight: 1.6 }}>
                    {t(feature)}
                  </Typography>
                </Stack>
              ))}
            </Stack>
          )}

          <Box sx={{ mt: 'auto' }}>
            <MarketingButton
              to={contactHref(CONTACT_TOPICS.QUOTE)}
              tone={plan.highlighted ? 'primary' : 'secondary'}
              size="medium"
              fullWidth
              aria-label={`${t('درخواست پیش‌فاکتور')} — ${t(plan.title)}`}
            >
              {t('درخواست پیش‌فاکتور')}
            </MarketingButton>
          </Box>
        </Box>
      ))}
    </Box>
  );
};

export default memo(PlanGrid);
