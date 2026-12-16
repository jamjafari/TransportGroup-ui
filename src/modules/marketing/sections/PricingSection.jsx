import { memo } from 'react';

import { Box, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

import { CONTACT_TOPICS, contactHref } from '../config/marketingConfig';
import MarketingButton from '../components/MarketingButton';
import PlanGrid from '../components/PlanGrid';
import LivePlanGrid, { PlanGridPlaceholder, PricingNotes } from '../components/LivePlanGrid';
import usePublicCatalog from '../hooks/usePublicCatalog';
import Reveal from '../components/Reveal';
import { Eyebrow, Lead, MarketingSection, SectionHeading } from '../components/MarketingSection';
import { MK } from '../theme/marketingPalette';

// ✅ بخش ۱۰ — تعرفه‌ها: از کاتالوگ زنده‌ی قیمت مالک؛ اگر در دسترس نبود، طرح‌های ثابت «تماس برای قیمت»
const PricingSection = () => {
  const { t } = useTranslation();
  const { catalog, loading } = usePublicCatalog();

  return (
    <MarketingSection id="pricing" background="warm" labelledBy="pricing-title">
      <Reveal>
        <Box sx={{ textAlign: 'center', maxWidth: 760, mx: 'auto', mb: { xs: 5, md: 7 } }}>
          <Eyebrow color={MK.teal}>تعرفه‌ها</Eyebrow>
          <SectionHeading id="pricing-title" sx={{ color: MK.navy }}>
            یک طرح متناسب با اندازه ناوگان شما
          </SectionHeading>
          <Lead color={MK.textMuted} sx={{ mx: 'auto' }}>
            همه‌ی طرح‌ها قابلیت‌های اصلی مدیریت ناوگان، اپ راننده و اپ دیسپچ را دارند و قیمت بر اساس تعداد خودرو است. هر طرح سهم رایگان ماهانه از هوش مصنوعی دارد؛ دستیار هوش مصنوعی و درخواست خودرو افزونه‌ی اختیاری‌اند.
          </Lead>
        </Box>
      </Reveal>

      <Reveal delay={100}>
        {loading ? <PlanGridPlaceholder /> : catalog ? <LivePlanGrid catalog={catalog} compact /> : <PlanGrid compact />}
      </Reveal>

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} justifyContent="center" alignItems="center" sx={{ mt: 5 }}>
        <MarketingButton to="/pricing" tone="secondary">
          {t('مقایسه‌ی کامل طرح‌ها')}
        </MarketingButton>
        <MarketingButton to={contactHref(CONTACT_TOPICS.SALES)} tone="ghost">
          {t('درخواست مشاوره')}
        </MarketingButton>
      </Stack>

      {loading ? null : catalog ? (
        <PricingNotes catalog={catalog} />
      ) : (
        <Typography sx={{ textAlign: 'center', mt: 3, color: MK.textMuted, fontSize: 15 }}>
          {t('قیمت‌ها پس از بررسی نیاز ناوگان شما اعلام می‌شوند.')}
        </Typography>
      )}
    </MarketingSection>
  );
};

export default memo(PricingSection);
