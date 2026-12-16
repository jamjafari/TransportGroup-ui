import { memo } from 'react';

import { Box, Stack } from '@mui/material';
import { useTranslation } from 'react-i18next';

import { CONTACT_TOPICS, contactHref } from '../config/marketingConfig';
import MarketingButton from '../components/MarketingButton';
import { Lead, MarketingSection, SectionHeading } from '../components/MarketingSection';
import { MK } from '../theme/marketingPalette';

// ✅ بخش ۱۲ — فراخوان پایانی روی زمینه‌ی سرمه‌ای
const FinalCtaSection = () => {
  const { t } = useTranslation();

  return (
    <MarketingSection id="get-started" background="navy" labelledBy="final-cta-title">
      <Box sx={{ textAlign: 'center', maxWidth: 820, mx: 'auto' }}>
        <SectionHeading id="final-cta-title">آماده‌اید مدیریت ناوگان را متحول کنید؟</SectionHeading>
        <Lead color={MK.textOnDarkMuted} sx={{ mx: 'auto' }}>
          یک ماه رایگان باتورو را روی ناوگان خودتان امتحان کنید، یا با کارشناسان ما صحبت کنید تا راه‌اندازی را با هم شروع کنیم.
        </Lead>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} justifyContent="center" alignItems="center" sx={{ mt: 4.5 }}>
          <MarketingButton to={contactHref(CONTACT_TOPICS.TRIAL)} tone="light">
            {t('درخواست دوره‌ی آزمایشی رایگان')}
          </MarketingButton>
          <MarketingButton to={contactHref(CONTACT_TOPICS.DEMO)} tone="lightOutline">
            {t('درخواست دمو')}
          </MarketingButton>
          <MarketingButton to={contactHref(CONTACT_TOPICS.SALES)} tone="lightOutline">
            {t('تماس با فروش')}
          </MarketingButton>
        </Stack>
      </Box>
    </MarketingSection>
  );
};

export default memo(FinalCtaSection);
