import { useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Checkbox,
  FormControlLabel,
  Grid,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import AddShoppingCartIcon from '@mui/icons-material/AddShoppingCart';

import { formatDate, formatMoneyExact, formatNumber } from '@/utils';

import { orderMySubscription, quoteMySubscription } from '../../api/salesApi';

const money = (value) => formatMoneyExact(value ?? 0);

const useObjectByPlanId = (allowances) => {
  const map = {};
  (allowances ?? []).forEach((a) => { map[String(a.planId)] = a; });
  return map;
};

const QuoteRow = ({ label, value, strong }) => (
  <Stack direction="row" justifyContent="space-between" spacing={2}>
    <Typography variant={strong ? 'subtitle2' : 'body2'} color={strong ? 'text.primary' : 'text.secondary'}>{label}</Typography>
    <Typography variant={strong ? 'subtitle2' : 'body2'}>{value}</Typography>
  </Stack>
);

// ✅ خرید خودسرویس اشتراک: انتخاب پلن، تعداد خودرو، دوره و افزونه‌ها؛
// پیش‌فاکتور از سرور (موتور قیمت‌گذاری) و سپس ثبت سفارش + صدور فاکتور که پس از پرداخت فعال می‌شود.
const SubscriptionPurchase = ({ catalog, canPay, onOrdered }) => {
  const { t } = useTranslation();

  const plans = catalog?.plans ?? [];
  const periods = catalog?.periods ?? [];
  const addOns = catalog?.addOns ?? [];

  // حداقل هوش مصنوعیِ هر پلن (اکسل رایگان، تصویر ۱× خودرو، صدا ۳× خودرو — قابل تغییر در تنظیمات پلن)
  const aiByPlan = useObjectByPlanId(catalog?.aiAllowances);

  const [planId, setPlanId] = useState('');
  const [vehicleCount, setVehicleCount] = useState('');
  const [periodMonths, setPeriodMonths] = useState('');
  const [codes, setCodes] = useState([]);
  const [quote, setQuote] = useState(null);
  const [error, setError] = useState(null);
  const [quoting, setQuoting] = useState(false);
  const [ordering, setOrdering] = useState(false);
  const seq = useRef(0);

  // انتخاب اولیه: اولین پلن، تعداد پیش‌فرض همان پلن و کوتاه‌ترین دوره
  useEffect(() => {
    if (!plans.length || planId) return;
    const first = plans[0];
    setPlanId(String(first.id));
    setVehicleCount(String(first.defaultVehicleCount || 10));
    setPeriodMonths(String(periods[0]?.months ?? 1));
  }, [plans, periods, planId]);

  // پیش‌فاکتور زنده: هر تغییر انتخاب‌ها با تأخیر کوتاه از سرور محاسبه می‌شود
  useEffect(() => {
    if (!planId || !vehicleCount || !periodMonths) return undefined;
    const id = ++seq.current;
    setQuoting(true);
    setError(null);
    const timer = setTimeout(() => {
      quoteMySubscription({
        planId: Number(planId),
        vehicleCount: Number(vehicleCount),
        periodMonths: Number(periodMonths),
        addOnCodes: codes,
      })
        .then((value) => { if (seq.current === id) setQuote(value); })
        .catch((err) => { if (seq.current === id) { setQuote(null); setError(err); } })
        .finally(() => { if (seq.current === id) setQuoting(false); });
    }, 350);
    return () => clearTimeout(timer);
  }, [planId, vehicleCount, periodMonths, codes]);

  const toggleAddOn = (code) =>
    setCodes((prev) => (prev.includes(code) ? prev.filter((c) => c !== code) : [...prev, code]));

  const order = async () => {
    setOrdering(true);
    setError(null);
    try {
      await orderMySubscription({
        planId: Number(planId),
        vehicleCount: Number(vehicleCount),
        periodMonths: Number(periodMonths),
        addOnCodes: codes,
      });
      setQuote(null);
      onOrdered?.();
    } catch (err) {
      setError(err);
    } finally {
      setOrdering(false);
    }
  };

  if (!catalog) return null;

  const canOrder = canPay && quote && !quote.requiresDiscountApproval && !quoting && !ordering;

  return (
    <Stack spacing={2.5}>
      <Stack spacing={0.5}>
        <Typography variant="cardTitle">{t('خرید / تمدید اشتراک')}</Typography>
        <Typography variant="body2" color="text.secondary">
          {t('پلن، تعداد خودرو و دوره را انتخاب کنید؛ مبلغ از موتور قیمت‌گذاری محاسبه و فاکتور صادر می‌شود. پرداخت کامل فاکتور، اشتراک را فعال می‌کند.')}
        </Typography>
      </Stack>

      <Grid container spacing={2}>
        {plans.map((plan) => {
          const selected = String(plan.id) === planId;
          return (
            <Grid key={plan.id} size={{ xs: 12, sm: 6, md: 4 }}>
              <Card
                elevation={0}
                onClick={() => setPlanId(String(plan.id))}
                sx={{
                  cursor: 'pointer',
                  height: '100%',
                  border: '2px solid',
                  borderColor: selected ? 'primary.main' : 'divider',
                  bgcolor: selected ? 'action.selected' : 'background.paper',
                }}
              >
                <CardContent sx={{ py: 1.5 }}>
                  <Typography variant="subtitle1">{plan.name}</Typography>
                  {plan.description && (
                    <Typography variant="caption" color="text.secondary">{plan.description}</Typography>
                  )}
                  <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5 }}>
                    {t('پیش‌فرض: {{count}} خودرو', { count: formatNumber(plan.defaultVehicleCount ?? 0) })}
                  </Typography>
                  <Stack spacing={0.25} sx={{ mt: 1 }}>
                    {(plan.features ?? []).filter((f) => !String(f.featureKey).startsWith('Ai')).slice(0, 4).map((feature) => (
                      <Typography key={feature.featureKey} variant="body2">
                        • {feature.featureKey}: {feature.value}
                      </Typography>
                    ))}
                  </Stack>
                  {aiByPlan[String(plan.id)] && (
                    <Box sx={{ mt: 1 }}>
                      <Typography variant="caption" color="text.secondary">{t('هوش مصنوعی پلن (ماهانه):')}</Typography>
                      {(() => {
                        const ai = aiByPlan[String(plan.id)];
                        const vehicles = Number(vehicleCount) || 0;
                        return (
                          <Stack spacing={0.1}>
                            <Typography variant="caption">
                              • {ai.excelFree ? t('آپلود فایل اکسل رایگان') : t('آپلود اکسل با اعتبار')}
                            </Typography>
                            <Typography variant="caption">
                              • {t('خواندن تصویر: {{count}}', { count: formatNumber(vehicles * (ai.imageReadsPerVehicle ?? 0)) })}
                            </Typography>
                            <Typography variant="caption">
                              • {t('راهنمای صوتی: {{count}}', { count: formatNumber(vehicles * (ai.voicePerVehicle ?? 0)) })}
                            </Typography>
                          </Stack>
                        );
                      })()}
                    </Box>
                  )}
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        <TextField
          type="number"
          label={t('تعداد خودرو')}
          value={vehicleCount}
          onChange={(e) => setVehicleCount(e.target.value)}
          slotProps={{ htmlInput: { min: 1, step: 1 } }}
          sx={{ maxWidth: 200 }}
        />
        <TextField
          select
          label={t('دوره‌ی پرداخت')}
          value={periodMonths}
          onChange={(e) => setPeriodMonths(e.target.value)}
          sx={{ minWidth: 220 }}
        >
          {periods.map((period) => (
            <MenuItem key={period.id} value={String(period.months)}>
              {t('{{months}} ماهه', { months: formatNumber(period.months) })}
              {period.discountPercent > 0 ? ` — ${formatNumber(period.discountPercent)}٪ ${t('تخفیف')}` : ''}
            </MenuItem>
          ))}
        </TextField>
      </Stack>

      {addOns.length > 0 && (
        <Box>
          <Typography variant="subtitle2" sx={{ mb: 0.5 }}>{t('افزونه‌ها')}</Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={{ xs: 0, sm: 2 }} flexWrap="wrap" useFlexGap>
            {addOns.map((addOn) => (
              <FormControlLabel
                key={addOn.code}
                control={
                  <Checkbox
                    checked={codes.includes(addOn.code)}
                    onChange={() => toggleAddOn(addOn.code)}
                  />
                }
                label={`${addOn.name} — ${money(addOn.currentPrice?.monthlyPrice, t)}/${t('ماه')}`}
              />
            ))}
          </Stack>
        </Box>
      )}

      {/* ✅ تمدید و ارتقا/تغییر پلن هر دو از پایان اشتراک فعلی شروع می‌شوند */}
      {catalog.currentPlanId && catalog.currentEndDate && new Date(catalog.currentEndDate) > new Date() && planId && (
        <Alert severity="info">
          {String(catalog.currentPlanId) === planId
            ? t('تمدید زودهنگام: دوره‌ی جدید از {{date}} (پایان اشتراک فعلی) شروع می‌شود و روزهای باقی‌مانده حفظ می‌شود.', { date: formatDate(catalog.currentEndDate) })
            : t('تغییر پلن: پلن جدید از {{date}} (پایان اشتراک فعلی) شروع می‌شود؛ تا آن روز پلن و امکانات فعلی شما برقرار است.', { date: formatDate(catalog.currentEndDate) })}
        </Alert>
      )}

      {error && <Alert severity="error">{error.message}</Alert>}
      {quote?.requiresDiscountApproval && (
        <Alert severity="warning">
          {t('تخفیف این سفارش از سقف تخفیف بدون تأیید بیشتر است؛ برای خرید با تیم فروش تماس بگیرید.')}
        </Alert>
      )}

      {quote && (
        <Box sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 2, maxWidth: 520 }}>
          <Stack spacing={0.75}>
            <QuoteRow label={t('مبلغ پایه')} value={money(quote.baseAmount, t)} />
            {quote.addOnsAmount > 0 && <QuoteRow label={t('افزونه‌ها')} value={money(quote.addOnsAmount, t)} />}
            {quote.onboardingFee > 0 && <QuoteRow label={t('راه‌اندازی اولیه')} value={money(quote.onboardingFee, t)} />}
            {quote.periodDiscountAmount > 0 && (
              <QuoteRow
                label={t('تخفیف دوره ({{percent}}٪)', { percent: formatNumber(quote.periodDiscountPercent) })}
                value={`− ${money(quote.periodDiscountAmount, t)}`}
              />
            )}
            {quote.extraDiscountAmount > 0 && (
              <QuoteRow label={t('تخفیف')} value={`− ${money(quote.extraDiscountAmount, t)}`} />
            )}
            {quote.vatAmount > 0 && (
              <QuoteRow
                label={t('مالیات بر ارزش افزوده ({{percent}}٪)', { percent: formatNumber(quote.vatPercent) })}
                value={money(quote.vatAmount, t)}
              />
            )}
            <QuoteRow strong label={t('مبلغ نهایی')} value={money(quote.finalAmount, t)} />
            <Typography variant="caption" color="text.secondary">
              {t('ماهانه: {{amount}} — {{months}} ماه', {
                amount: money(quote.monthlyBase + quote.addOnsMonthly, t),
                months: formatNumber(quote.periodMonths),
              })}
            </Typography>
          </Stack>
        </Box>
      )}

      <Stack direction="row" spacing={2} alignItems="center">
        <Button
          variant="contained"
          startIcon={<AddShoppingCartIcon />}
          onClick={order}
          disabled={!canOrder}
        >
          {ordering ? t('در حال ثبت…') : t('ثبت سفارش و صدور فاکتور')}
        </Button>
        {quoting && <Typography variant="caption" color="text.secondary">{t('در حال محاسبه…')}</Typography>}
      </Stack>
    </Stack>
  );
};

export default SubscriptionPurchase;
