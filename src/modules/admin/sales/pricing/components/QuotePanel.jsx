import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Chip,
  Divider,
  FormControlLabel,
  Grid,
  InputAdornment,
  MenuItem,
  Stack,
  Switch,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import CalculateIcon from '@mui/icons-material/Calculate';

import { currencyName, formatMoneyExact, formatNumber } from '@/utils';

import { getQuote } from '../../api/salesApi';
import { kindLabel, quoteParams } from '../pricingLabels';

const money = (value) => formatMoneyExact(value);

// ✅ پیش‌فاکتور تعاملی: همه‌ی محاسبات سرور انجام می‌دهد؛ این پنل فقط نتیجه را نشان می‌دهد
const QuotePanel = ({ catalog }) => {
  const { t } = useTranslation();
  const pricedPlans = catalog.plans.filter((p) => p.isActive && !p.isCustomPriced);
  const [form, setForm] = useState(() => ({
    planId: pricedPlans[0]?.id ?? '',
    vehicleCount: pricedPlans[0]?.defaultVehicleCount || 10,
    periodMonths: catalog.periods.find((p) => p.months === 1)?.months ?? catalog.periods[0]?.months ?? 1,
    addOnCodes: [],
    requesters: '',
    extraDiscountPercent: 0,
    onboardingFee: catalog.defaultOnboardingFee || 0,
  }));
  const [quote, setQuote] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const toggleAddOn = (code) => (e) =>
    setForm((f) => ({ ...f, addOnCodes: e.target.checked ? [...f.addOnCodes.filter((c) => !(code === 'Combined' && c !== 'Combined')), code] : f.addOnCodes.filter((c) => c !== code) }));

  const calculate = async () => {
    setLoading(true);
    setError(null);
    try {
      setQuote(await getQuote(quoteParams(form)));
    } catch (err) {
      setError(err);
      setQuote(null);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
      <CardHeader title={<Typography variant="cardTitle">{t('محاسبه‌ی پیش‌فاکتور')}</Typography>}
        subheader={t('تعداد خودرو، دوره و افزونه‌ها را انتخاب کنید؛ همه‌ی مبالغ و تخفیف‌ها از نرخ‌های همین صفحه و تنظیمات محاسبه می‌شوند.')} />
      <Divider />
      <CardContent>
        <Stack spacing={2}>
          {error && <Alert severity="error">{error.message}</Alert>}
          {pricedPlans.length === 0 && <Alert severity="warning">{t('هنوز پلن قیمت‌دار فعالی تعریف نشده است.')}</Alert>}

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 3 }}>
              <TextField select fullWidth label={t('پلن')} value={form.planId} onChange={set('planId')}>
                {pricedPlans.map((p) => (
                  <MenuItem key={p.id} value={p.id}>
                    {p.name}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 6, md: 2 }}>
              <TextField fullWidth type="number" label={t('تعداد خودرو')} value={form.vehicleCount} onChange={set('vehicleCount')}
                slotProps={{ htmlInput: { min: 1, step: 1 } }} />
            </Grid>
            <Grid size={{ xs: 6, md: 2 }}>
              <TextField select fullWidth label={t('دوره‌ی پرداخت')} value={form.periodMonths} onChange={set('periodMonths')}>
                {catalog.periods.filter((p) => p.isActive).map((p) => (
                  <MenuItem key={p.id} value={p.months}>
                    {t('{{n}} ماه', { n: p.months })} — {t('تخفیف')} {formatNumber(p.discountPercent)}٪
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 6, md: 2 }}>
              <TextField fullWidth type="number" label={t('تخفیف اضافه (٪)')} value={form.extraDiscountPercent} onChange={set('extraDiscountPercent')}
                helperText={t('بیش از سقف، تأیید لازم دارد')} slotProps={{ htmlInput: { min: 0, max: 100, step: 0.01 } }} />
            </Grid>
            <Grid size={{ xs: 6, md: 3 }}>
              <TextField fullWidth type="number" label={t('هزینه‌ی راه‌اندازی')} value={form.onboardingFee} onChange={set('onboardingFee')}
                slotProps={{ htmlInput: { min: 0, step: 1 }, input: { endAdornment: <InputAdornment position="end">{currencyName()}</InputAdornment> } }} />
            </Grid>

            <Grid size={{ xs: 12 }}>
              <Typography variant="subtitle2">{t('افزونه‌ها')}</Typography>
              <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap>
                {catalog.addOns.filter((a) => a.isActive).map((a) => (
                  <FormControlLabel key={a.id}
                    control={<Switch checked={form.addOnCodes.includes(a.code)} onChange={toggleAddOn(a.code)} />}
                    label={`${t(kindLabel(a))}${a.currentPrice ? ` — ${money(a.currentPrice.monthlyPrice, t)}` : ` — ${t('بدون قیمت')}`}`} />
                ))}
                {form.addOnCodes.includes('VehicleRequests') && (
                  <TextField size="small" type="number" label={t('تعداد درخواست‌کننده')} value={form.requesters} onChange={set('requesters')}
                    helperText={t('بیش از ۱۰۰: بسته‌ی سازمانی')} slotProps={{ htmlInput: { min: 0, step: 1 } }} sx={{ width: 180 }} />
                )}
              </Stack>
            </Grid>
          </Grid>

          <Box>
            <Button variant="contained" startIcon={<CalculateIcon />} onClick={calculate} disabled={loading || !pricedPlans.length}>
              {t('محاسبه')}
            </Button>
          </Box>

          {quote && (
            <Stack spacing={2}>
              {quote.warnings?.map((w) => (
                <Alert key={w} severity={quote.requiresDiscountApproval ? 'warning' : 'info'}>{w}</Alert>
              ))}
              {quote.requiresDiscountApproval && <Chip color="warning" label={t('نیازمند تأیید تخفیف')} sx={{ alignSelf: 'flex-start' }} />}

              <Box sx={{ overflowX: 'auto' }}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>{t('شرح')}</TableCell>
                      <TableCell>{t('تعداد')}</TableCell>
                      <TableCell>{t('نرخ ماهانه')}</TableCell>
                      <TableCell>{t('مبلغ دوره')}</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {quote.lines.map((line, index) => (
                      <TableRow key={`${line.kind}-${line.code}-${index}`}>
                        <TableCell>{`${t(line.kind === 'Plan' ? 'اشتراک پایه' : 'افزونه')}: ${line.label ?? t(kindLabel({ code: line.code }))}`}</TableCell>
                        <TableCell>{formatNumber(line.quantity)}</TableCell>
                        <TableCell>{money(line.unitPrice, t)}</TableCell>
                        <TableCell>{money(line.amount * quote.periodMonths, t)}</TableCell>
                      </TableRow>
                    ))}
                    <TableRow>
                      <TableCell colSpan={3}>{t('جمع پایه و افزونه‌ها')}</TableCell>
                      <TableCell>{money(quote.baseAmount + quote.addOnsAmount, t)}</TableCell>
                    </TableRow>
                    {quote.onboardingFee > 0 && (
                      <TableRow>
                        <TableCell colSpan={3}>{t('هزینه‌ی راه‌اندازی')}</TableCell>
                        <TableCell>{money(quote.onboardingFee, t)}</TableCell>
                      </TableRow>
                    )}
                    <TableRow>
                      <TableCell colSpan={3}>
                        {t('تخفیف')} ({formatNumber(quote.periodDiscountPercent + quote.extraDiscountPercent)}٪)
                      </TableCell>
                      <TableCell>- {money(quote.totalDiscount, t)}</TableCell>
                    </TableRow>
                    <TableRow>
                      <TableCell colSpan={3}>
                        {t('مالیات بر ارزش افزوده')} ({formatNumber(quote.vatPercent)}٪)
                      </TableCell>
                      <TableCell>{money(quote.vatAmount, t)}</TableCell>
                    </TableRow>
                    <TableRow sx={{ '& td': { fontWeight: 700, fontSize: 16 } }}>
                      <TableCell colSpan={3}>{t('مبلغ نهایی قابل پرداخت')}</TableCell>
                      <TableCell>{money(quote.finalAmount, t)}</TableCell>
                    </TableRow>
                  </TableBody>
                </Table>
              </Box>
            </Stack>
          )}
        </Stack>
      </CardContent>
    </Card>
  );
};

export default QuotePanel;
