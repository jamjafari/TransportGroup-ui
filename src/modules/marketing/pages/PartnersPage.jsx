import { memo } from 'react';

import { Box, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

import { formatNumber } from '@/utils';

import MarketingButton from '../components/MarketingButton';
import MarketingSeo from '../components/MarketingSeo';
import PageIntro from '../components/PageIntro';
import { Lead, MarketingSection, SectionHeading } from '../components/MarketingSection';
import FeatureShowcaseSection from '../components/FeatureShowcaseSection';
import { PARTNER_WORKSPACE } from '../content/partnerWorkspace';
import FinalCtaSection from '../sections/FinalCtaSection';
import PartnersSection from '../sections/PartnersSection';
import { PARTNER_STEPS as STEPS } from '../content/partners';
import { MK } from '../theme/marketingPalette';

// ✅ /partners — برنامه‌ی همکاری در فروش (بدون نرخ پورسانت یا درآمد تضمینی)
const PartnersPage = () => {
  const { t } = useTranslation();

  return (
    <>
      <MarketingSeo title="همکاری در فروش" description="برنامه‌ی همکاری در فروش باتورو: معرفی مشتری، ارجاع شرکت‌ها و نمایندگی فروش، با پنل و اپ اختصاصی بازاریاب و پورسانت طبق قرارداد همکاری." />
      <PageIntro
        eyebrow="همکاری در فروش"
        title="با Batoro، شریک رشد کسب‌وکارها شوید"
        description="شرکت‌ها، مشاوران و نمایندگانی که با ناوگان‌های سازمانی کار می‌کنند می‌توانند با معرفی باتورو همکار فروش ما شوند."
      >
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="center" sx={{ mt: 4 }}>
          <MarketingButton to="/partners/apply">{t('درخواست همکاری')}</MarketingButton>
          <MarketingButton to="/partners/guide" tone="secondary">{t('راهنمای شروع کار')}</MarketingButton>
          <MarketingButton to="/partners/status" tone="secondary">{t('پیگیری درخواست')}</MarketingButton>
        </Stack>
      </PageIntro>

      <PartnersSection withDetailsLink={false} />

      {/* ✅ فضای کار بازاریاب: تصاویر واقعی پنل و اپ بازاریاب */}
      <MarketingSection id="partner-workspace" background="light" labelledBy="partner-workspace-title" sx={{ pb: { xs: 2, md: 3 } }}>
        <SectionHeading id="partner-workspace-title" sx={{ color: MK.navy, textAlign: 'center' }}>
          فضای کار شما پس از همکاری
        </SectionHeading>
        <Lead color={MK.textMuted} sx={{ mx: 'auto', textAlign: 'center', fontSize: 17 }}>
          این تصاویر از پنل واقعی بازاریاب با داده‌ی نمونه است؛ اعداد آن نرخ یا درآمد واقعی نیستند.
        </Lead>
      </MarketingSection>
      {PARTNER_WORKSPACE.map((section) => (
        <FeatureShowcaseSection key={section.id} {...section} />
      ))}

      <MarketingSection id="partner-steps" background="white" labelledBy="partner-steps-title">
        <SectionHeading id="partner-steps-title" sx={{ color: MK.navy, textAlign: 'center' }}>
          همکاری چگونه شروع می‌شود؟
        </SectionHeading>
        <Box
          component="ol"
          sx={{ listStyle: 'none', p: 0, m: 0, mt: 5, display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(4, 1fr)' } }}
        >
          {STEPS.map((step, index) => (
            <Box component="li" key={step.title} sx={{ p: 3, borderRadius: 3, bgcolor: MK.light }}>
              <Box
                aria-hidden
                sx={{ width: 40, height: 40, borderRadius: '50%', bgcolor: MK.navy, color: MK.white, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 19, mb: 2 }}
              >
                {formatNumber(index + 1)}
              </Box>
              <Typography component="h3" sx={{ fontSize: 21, fontWeight: 800, color: MK.navy, mb: 1 }}>
                {t(step.title)}
              </Typography>
              <Typography sx={{ fontSize: 17, lineHeight: 1.65, color: MK.textMuted }}>{t(step.text)}</Typography>
            </Box>
          ))}
        </Box>
        <Lead color={MK.textMuted} sx={{ mx: 'auto', textAlign: 'center', mt: 5, fontSize: 17 }}>
          نرخ پورسانت و شرایط پرداخت فقط در قرارداد همکاری تعیین می‌شود؛ باتورو درآمد ثابت یا تضمینی وعده نمی‌دهد.
        </Lead>
      </MarketingSection>

      <FinalCtaSection />
    </>
  );
};

export default memo(PartnersPage);
