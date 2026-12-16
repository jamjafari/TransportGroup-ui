import { memo } from 'react';

import { Box, Stack, Typography } from '@mui/material';
import AddCircleOutlineIcon from '@mui/icons-material/AddCircleOutline';
import { useTranslation } from 'react-i18next';

import { CONTACT_TOPICS, contactHref } from '../config/marketingConfig';
import MarketingButton from '../components/MarketingButton';
import MarketingSeo from '../components/MarketingSeo';
import PageIntro from '../components/PageIntro';
import PlanGrid from '../components/PlanGrid';
import LivePlanGrid, { PlanGridPlaceholder, PricingNotes } from '../components/LivePlanGrid';
import usePublicCatalog, { planName } from '../hooks/usePublicCatalog';
import { formatMoneyExact, formatNumber } from '@/utils';
import { MarketingSection, SectionHeading } from '../components/MarketingSection';
import { PLAN_ADDONS } from '../content/plans';
import FinalCtaSection from '../sections/FinalCtaSection';
import { MK } from '../theme/marketingPalette';

// ✅ /pricing — طرح‌ها و افزونه‌ها از کاتالوگ زنده‌ی قیمت مالک (بدون قیمت در کد)؛ اگر در دسترس نبود، طرح‌های ثابت «تماس برای قیمت»
const PricingPage = () => {
  const { t, i18n } = useTranslation();
  const { catalog, loading } = usePublicCatalog();
  // افزونه‌ها: از کاتالوگ با قیمت ماهانه؛ اتصال GPS افزونه‌ی قیمت‌دار نیست و همیشه به‌صورت متن نمایش داده می‌شود
  const addons = catalog
    ? [
        ...catalog.addOns.map((a) => ({
          id: a.code,
          title: planName(a, i18n.language),
          text: i18n.language === 'en' ? null : a.description, // توضیح افزونه فقط فارسی تعریف می‌شود
          price: t('ماهانه {{price}}', { price: formatMoneyExact(a.monthlyPrice) })
            + (a.includedCredits > 0 ? ` · ${t('شامل {{count}} اعتبار', { count: formatNumber(a.includedCredits) })}` : ''),
        })),
        ...PLAN_ADDONS.filter((a) => a.id === 'gps'),
      ]
    : PLAN_ADDONS;

  return (
    <>
      <MarketingSeo title="تعرفه‌ها" description="طرح‌ها و تعرفه‌ی اشتراک باتورو بر اساس تعداد خودروی ناوگان، با سهم رایگان هوش مصنوعی، افزونه‌ها و دوره‌ی آزمایشی رایگان." />
      <PageIntro
        eyebrow="تعرفه‌ها"
        title="یک طرح متناسب با اندازه ناوگان شما"
        description="همه‌ی طرح‌ها قابلیت‌های اصلی مدیریت ناوگان و اپ راننده را دارند. قیمت بر اساس تعداد خودرو است و پیش از خرید می‌توانید یک ماه رایگان امتحان کنید."
      />

      <MarketingSection id="plans" background="warm" labelledBy="plans-title">
        <SectionHeading id="plans-title" sx={{ color: MK.navy, textAlign: 'center', mb: 6 }}>
          طرح‌ها
        </SectionHeading>
        {loading ? <PlanGridPlaceholder /> : catalog ? <LivePlanGrid catalog={catalog} /> : <PlanGrid />}
        {catalog && <PricingNotes catalog={catalog} />}
      </MarketingSection>

      <MarketingSection id="addons" background="white" labelledBy="addons-title">
        <SectionHeading id="addons-title" sx={{ color: MK.navy, textAlign: 'center', mb: 5 }}>
          افزونه‌های اختیاری
        </SectionHeading>
        <Box sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', md: '1fr 1fr' }, maxWidth: 960, mx: 'auto' }}>
          {addons.map((addon) => (
            <Stack key={addon.id} direction="row" spacing={2} sx={{ p: 3, borderRadius: 3, bgcolor: MK.palePurple }}>
              <AddCircleOutlineIcon aria-hidden sx={{ color: MK.blue, fontSize: 32, flexShrink: 0 }} />
              <Box>
                <Typography component="h3" sx={{ fontSize: 21, fontWeight: 800, color: MK.navy, mb: 0.75 }}>
                  {t(addon.title)}
                </Typography>
                {addon.text && <Typography sx={{ fontSize: 17, lineHeight: 1.65, color: MK.textMuted }}>{t(addon.text)}</Typography>}
                {addon.price && <Typography sx={{ fontSize: 17, fontWeight: 800, color: MK.navy, mt: 1 }}>{addon.price}</Typography>}
              </Box>
            </Stack>
          ))}
        </Box>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} justifyContent="center" alignItems="center" sx={{ mt: 5 }}>
          <MarketingButton to={contactHref(CONTACT_TOPICS.TRIAL)}>{t('درخواست دوره‌ی آزمایشی رایگان')}</MarketingButton>
          <MarketingButton to={contactHref(CONTACT_TOPICS.QUOTE)} tone="secondary">{t('درخواست پیش‌فاکتور')}</MarketingButton>
          <MarketingButton to={contactHref(CONTACT_TOPICS.SALES)} tone="ghost">
            {t('درخواست مشاوره')}
          </MarketingButton>
        </Stack>
      </MarketingSection>

      <FinalCtaSection />
    </>
  );
};

export default memo(PricingPage);
