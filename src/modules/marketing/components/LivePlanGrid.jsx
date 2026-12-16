import { memo } from 'react';

import { Box, Stack, Typography } from '@mui/material';
import CheckRoundedIcon from '@mui/icons-material/CheckRounded';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import { useTranslation } from 'react-i18next';

import { featureLabel } from '@/modules/admin/sales/pricing/pricingLabels';
import { currencyName, formatNumber } from '@/utils';

import { CONTACT_TOPICS, contactHref } from '../config/marketingConfig';
import { planName, startingPrice } from '../hooks/usePublicCatalog';
import { MK } from '../theme/marketingPalette';
import MarketingButton from './MarketingButton';

const tierText = (tier, t) =>
  tier.toVehicle == null
    ? t('از {{from}} خودرو به بالا', { from: formatNumber(tier.fromVehicle) })
    : t('{{from}} تا {{to}} خودرو', { from: formatNumber(tier.fromVehicle), to: formatNumber(tier.toVehicle) });

const featureText = (feature, t) => {
  const value = String(feature.value ?? '').trim();
  const label = t(featureLabel(feature.key));
  if (!value || value.toLowerCase() === 'true') return label;
  return `${label}: ${value}`;
};

// ✅ طرح‌ها از کاتالوگ زنده‌ی قیمت (مالک در «قیمت‌گذاری» تعیین می‌کند؛ هیچ قیمتی در کد نیست).
// compact: صفحه‌ی اصلی (قیمت شروع و هوش مصنوعی) | کامل: پله‌های قیمت و حقوق طرح هم نمایش داده می‌شوند.
const LivePlanGrid = ({ catalog, compact = false }) => {
  const { t, i18n } = useTranslation();
  const plans = catalog.plans;

  return (
    <Box
      component="ul"
      sx={{
        listStyle: 'none',
        p: 0,
        m: 0,
        display: 'grid',
        gap: 2.5,
        gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: `repeat(${Math.min(plans.length, 4)}, 1fr)` },
      }}
    >
      {plans.map((plan) => {
        const from = startingPrice(plan);
        return (
          <Box
            component="li"
            key={plan.code}
            sx={{ display: 'flex', flexDirection: 'column', p: 3, borderRadius: 3, bgcolor: MK.white, border: '2px solid', borderColor: MK.border }}
          >
            <Typography component="h3" sx={{ fontSize: 24, fontWeight: 800, color: MK.navy }}>
              {planName(plan, i18n.language)}
            </Typography>
            {/* توضیح پلن فقط فارسی تعریف می‌شود؛ در نسخه‌ی انگلیسی نمایش داده نمی‌شود */}
            {plan.description && i18n.language !== 'en' && (
              <Typography sx={{ fontSize: 16, color: MK.textMuted, mt: 1 }}>{plan.description}</Typography>
            )}

            <Box sx={{ mt: 2.5, mb: 2 }}>
              {plan.isCustomPriced || from == null ? (
                <Typography sx={{ fontSize: 19, fontWeight: 800, color: MK.text }}>{t('تماس برای دریافت قیمت')}</Typography>
              ) : (
                <>
                  <Typography sx={{ fontSize: 14, color: MK.textMuted }}>{t('هر خودرو در ماه، از')}</Typography>
                  <Typography sx={{ fontSize: 26, fontWeight: 800, color: MK.navy, lineHeight: 1.3 }}>
                    {formatNumber(from)} <Box component="span" sx={{ fontSize: 16, fontWeight: 600 }}>{currencyName()}</Box>
                  </Typography>
                </>
              )}
            </Box>

            {!compact && plan.tiers.length > 0 && (
              <Box component="table" sx={{ width: '100%', borderCollapse: 'collapse', mb: 2, fontSize: 15 }}>
                <caption style={{ position: 'absolute', width: 1, height: 1, overflow: 'hidden', clip: 'rect(0 0 0 0)' }}>
                  {t('قیمت ماهانه‌ی هر خودرو بر اساس تعداد خودرو')}
                </caption>
                <tbody>
                  {plan.tiers.map((tier) => (
                    <Box component="tr" key={tier.fromVehicle} sx={{ borderTop: `1px solid ${MK.border}` }}>
                      <Box component="td" sx={{ py: 0.75, color: MK.textMuted }}>{tierText(tier, t)}</Box>
                      <Box component="td" sx={{ py: 0.75, textAlign: 'end', fontWeight: 700 }}>{formatNumber(tier.unitPrice)}</Box>
                    </Box>
                  ))}
                </tbody>
              </Box>
            )}

            <Stack component="ul" spacing={1} sx={{ listStyle: 'none', p: 0, m: 0, mb: 3, flexGrow: 1 }}>
              {!compact && plan.features.map((feature) => (
                <Stack key={feature.key} component="li" direction="row" spacing={1} alignItems="flex-start">
                  <CheckRoundedIcon aria-hidden sx={{ color: MK.teal, fontSize: 20, mt: '3px', flexShrink: 0 }} />
                  <Typography component="span" sx={{ fontSize: 16, lineHeight: 1.6 }}>{featureText(feature, t)}</Typography>
                </Stack>
              ))}
              <Stack component="li" direction="row" spacing={1} alignItems="flex-start">
                <AutoAwesomeIcon aria-hidden sx={{ color: MK.blue, fontSize: 20, mt: '3px', flexShrink: 0 }} />
                <Typography component="span" sx={{ fontSize: 15, lineHeight: 1.6 }}>
                  {t('هوش مصنوعی رایگان هر ماه: {{excel}}، {{images}} خواندن تصویر و {{voice}} راهنمای صوتی به‌ازای هر خودرو', {
                    excel: plan.ai.excelFree ? t('اکسل رایگان') : t('اکسل با اعتبار'),
                    images: formatNumber(plan.ai.imageReadsPerVehicle),
                    voice: formatNumber(plan.ai.voicePerVehicle),
                  })}
                </Typography>
              </Stack>
            </Stack>

            <Box sx={{ mt: 'auto' }}>
              <MarketingButton
                to={contactHref(plan.isCustomPriced ? CONTACT_TOPICS.QUOTE : CONTACT_TOPICS.TRIAL)}
                tone="secondary"
                size="medium"
                fullWidth
                aria-label={`${t(plan.isCustomPriced ? 'درخواست پیش‌فاکتور' : 'شروع با دوره‌ی آزمایشی')} — ${planName(plan, i18n.language)}`}
              >
                {t(plan.isCustomPriced ? 'درخواست پیش‌فاکتور' : 'شروع با دوره‌ی آزمایشی')}
              </MarketingButton>
            </Box>
          </Box>
        );
      })}
    </Box>
  );
};

export default memo(LivePlanGrid);

// یادداشت زیر طرح‌ها: تخفیف دوره‌ها و مالیات
export const PricingNotes = memo(({ catalog }) => {
  const { t } = useTranslation();
  const discounts = catalog.periods.filter((p) => Number(p.discountPercent) > 0);
  return (
    <Stack spacing={0.75} sx={{ textAlign: 'center', mt: 3, color: MK.textMuted, fontSize: 15 }}>
      {discounts.length > 0 && (
        <Typography sx={{ fontSize: 15, color: MK.teal, fontWeight: 700 }}>
          {discounts
            .map((p) => t('پرداخت {{months}} ماهه: {{percent}}٪ تخفیف', { months: formatNumber(p.months), percent: formatNumber(p.discountPercent) }))
            .join(' · ')}
        </Typography>
      )}
      <Typography sx={{ fontSize: 15 }}>
        {Number(catalog.vatPercent) > 0
          ? t('قیمت‌ها به {{unit}} و بدون مالیات بر ارزش افزوده ({{vat}}٪) است. مبلغ دقیق پس از انتخاب تعداد خودرو و دوره در بخش «اشتراک و صورت‌حساب» سامانه محاسبه می‌شود.', { vat: formatNumber(catalog.vatPercent), unit: currencyName() })
          : t('قیمت‌ها به {{unit}} است. مبلغ دقیق پس از انتخاب تعداد خودرو و دوره در بخش «اشتراک و صورت‌حساب» سامانه محاسبه می‌شود.', { unit: currencyName() })}
      </Typography>
    </Stack>
  );
});
PricingNotes.displayName = 'PricingNotes';

// جای خالی هم‌اندازه تا پیش از رسیدن تعرفه‌ی زنده، طرح‌های ثابت لحظه‌ای نمایش داده نشوند
export const PlanGridPlaceholder = memo(() => (
  <Box aria-busy="true" sx={{ display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, 1fr)', lg: 'repeat(3, 1fr)' } }}>
    {[0, 1, 2].map((i) => (
      <Box key={i} sx={{ height: 360, borderRadius: 3, bgcolor: MK.white, border: '2px solid', borderColor: MK.border, opacity: 0.6 }} />
    ))}
  </Box>
));
PlanGridPlaceholder.displayName = 'PlanGridPlaceholder';
