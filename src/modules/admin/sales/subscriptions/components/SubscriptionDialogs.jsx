import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Alert,
  Autocomplete,
  Chip,
  Grid,
  InputAdornment,
  MenuItem,
  Stack,
  Switch,
  FormControlLabel,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';

import { AppJalaliDatePicker } from '@/components';
import { currencyName, formatMoneyExact, formatNumber, getTenantDisplayName } from '@/utils';

import FormDialog from '../../components/FormDialog';
import { toApiDate } from '../../partners/partnerLabels';
import { getCustomerTenants, getPricingCatalog, previewLegacyMigration, previewSubscription } from '../../api/salesApi';
import { kindLabel } from '../../pricing/pricingLabels';
import { CREATE_STATUSES } from '../subscriptionLabels';

const money = (value) => formatMoneyExact(value);

// ✅ ثبت اشتراک برای یک سازمان: پلن، تعداد خودرو، دوره، افزونه‌ها و پیش‌نمایش زنده‌ی پیش‌فاکتور.
// همه‌ی محاسبات سرور انجام می‌دهد؛ پس از ثبت، مبلغ Snapshot می‌شود.
export const SubscriptionDialog = ({ open, initialTenant, onClose, onSubmit }) => {
  const { t } = useTranslation();
  const [catalog, setCatalog] = useState(null);
  const [tenants, setTenants] = useState([]);
  const [tenant, setTenant] = useState(initialTenant ?? null);
  const [form, setForm] = useState({
    planId: '',
    vehicleCount: 10,
    periodMonths: 1,
    addOnCodes: [],
    requesters: '',
    extraDiscountPercent: 0,
    onboardingFee: '',
    startDate: null,
    status: 'Active',
    approveDiscount: false,
    note: '',
  });
  const [preview, setPreview] = useState(null);
  const [previewing, setPreviewing] = useState(false);
  const [previewError, setPreviewError] = useState(null);

  useEffect(() => {
    let active = true;
    getPricingCatalog(true)
      .then((c) => {
        if (!active) return;
        setCatalog(c);
        const first = c.plans.find((p) => !p.isCustomPriced) ?? c.plans[0];
        setForm((f) => ({
          ...f,
          planId: f.planId || first?.id || '',
          vehicleCount: f.vehicleCount || first?.defaultVehicleCount || 10,
          periodMonths: f.periodMonths || c.periods.find((p) => p.months === 1)?.months || c.periods[0]?.months || 1,
          onboardingFee: f.onboardingFee === '' ? c.defaultOnboardingFee ?? 0 : f.onboardingFee,
        }));
      })
      .catch(() => active && setCatalog(null));
    if (!initialTenant)
      getCustomerTenants().then((list) => active && setTenants(list)).catch(() => {});
    return () => {
      active = false;
    };
  }, [initialTenant]);

  const plans = useMemo(() => (catalog?.plans ?? []).filter((p) => p.isActive), [catalog]);
  const offerablePlans = useMemo(() => plans.filter((p) => !p.isCustomPriced), [plans]);
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const payload = () => ({
    tenantId: tenant?.id,
    planId: Number(form.planId),
    vehicleCount: Number(form.vehicleCount),
    periodMonths: Number(form.periodMonths),
    addOnCodes: form.addOnCodes,
    requesters: form.requesters === '' ? null : Number(form.requesters),
    extraDiscountPercent: Number(form.extraDiscountPercent) || 0,
    onboardingFee: form.onboardingFee === '' ? null : Number(form.onboardingFee),
    startDate: toApiDate(form.startDate),
    status: form.status,
    approveDiscount: form.approveDiscount,
    note: form.note || null,
  });

  const canPreview = tenant && form.planId && Number(form.vehicleCount) > 0;
  const previewNow = async () => {
    setPreviewing(true);
    setPreviewError(null);
    try {
      setPreview(await previewSubscription(payload()));
    } catch (err) {
      setPreview(null);
      setPreviewError(err);
    } finally {
      setPreviewing(false);
    }
  };

  const toggleAddOn = (code) => (e) =>
    setForm((f) => ({
      ...f,
      addOnCodes: e.target.checked
        ? [...f.addOnCodes.filter((c) => !(code === 'Combined' && c !== 'Combined') && !(code !== 'Combined' && c === 'Combined')), code]
        : f.addOnCodes.filter((c) => c !== code),
    }));

  return (
    <FormDialog open={open} maxWidth="lg" title="ثبت اشتراک سازمان" onClose={onClose}
      disabled={!canPreview || (preview?.requiresDiscountApproval && !form.approveDiscount) || (!form.startDate)}
      onSubmit={() => onSubmit(payload())}>
      {!catalog && <Alert severity="warning">{t('برای ثبت اشتراک، ابتدا پلن قیمت‌دار و دوره‌های پرداخت را در «پلن‌ها و قیمت» تعریف کنید.')}</Alert>}
      {catalog && offerablePlans.length === 0 && <Alert severity="warning">{t('هیچ پلن قیمت‌داری تعریف نشده است؛ پلن توافقی از این مسیر ثبت نمی‌شود.')}</Alert>}

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 4 }}>
          {initialTenant ? (
            <TextField fullWidth disabled label={t('سازمان')} value={getTenantDisplayName(initialTenant)} />
          ) : (
            <Autocomplete
              options={tenants}
              value={tenant}
              onChange={(_, v) => setTenant(v)}
              getOptionLabel={(o) => `${getTenantDisplayName(o)} (${o.slug})`}
              isOptionEqualToValue={(a, b) => a.id === b.id}
              renderInput={(params) => <TextField {...params} required label={t('سازمان مشتری')} />}
            />
          )}
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <TextField select fullWidth required label={t('پلن')} value={form.planId} onChange={set('planId')}>
            {offerablePlans.map((p) => (
              <MenuItem key={p.id} value={p.id}>
                {p.name}
              </MenuItem>
            ))}
          </TextField>
        </Grid>
        <Grid size={{ xs: 6, md: 2 }}>
          <TextField fullWidth required type="number" label={t('تعداد خودرو')} value={form.vehicleCount} onChange={set('vehicleCount')}
            slotProps={{ htmlInput: { min: 1, step: 1 } }} />
        </Grid>
        <Grid size={{ xs: 6, md: 2 }}>
          <TextField select fullWidth required label={t('دوره‌ی پرداخت')} value={form.periodMonths} onChange={set('periodMonths')}>
            {(catalog?.periods ?? []).filter((p) => p.isActive).map((p) => (
              <MenuItem key={p.id} value={p.months}>
                {t('{{n}} ماه', { n: p.months })} — {formatNumber(p.discountPercent)}٪
              </MenuItem>
            ))}
          </TextField>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <AppJalaliDatePicker label="تاریخ شروع" value={form.startDate} onChange={(v) => setForm({ ...form, startDate: v })} />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <TextField select fullWidth label={t('وضعیت اولیه')} value={form.status} onChange={set('status')}
            helperText={t('«در انتظار پرداخت» و «پیش‌نویس» محدودیت‌های سازمان را تغییر نمی‌دهند.')}>
            {CREATE_STATUSES.map((s) => (
              <MenuItem key={s.id} value={s.id}>
                {t(s.label)}
              </MenuItem>
            ))}
          </TextField>
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <TextField fullWidth type="number" label={t('هزینه‌ی راه‌اندازی')} value={form.onboardingFee} onChange={set('onboardingFee')}
            slotProps={{ htmlInput: { min: 0, step: 1 }, input: { endAdornment: <InputAdornment position="end">{currencyName()}</InputAdornment> } }} />
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <TextField fullWidth type="number" label={t('تخفیف اضافه (٪)')} value={form.extraDiscountPercent} onChange={set('extraDiscountPercent')}
            slotProps={{ htmlInput: { min: 0, max: 100, step: 0.01 } }} />
        </Grid>
        <Grid size={{ xs: 12, md: 9 }}>
          <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap alignItems="center">
            <Typography variant="body2">{t('افزونه‌ها')}:</Typography>
            {(catalog?.addOns ?? []).filter((a) => a.isActive).map((a) => (
              <FormControlLabel key={a.id}
                control={<Switch checked={form.addOnCodes.includes(a.code)} onChange={toggleAddOn(a.code)} />}
                label={`${t(kindLabel(a))}${a.currentPrice ? ` — ${money(a.currentPrice.monthlyPrice, t)}` : ''}`} />
            ))}
            {form.addOnCodes.includes('VehicleRequests') && (
              <TextField size="small" type="number" label={t('تعداد درخواست‌کننده')} value={form.requesters} onChange={set('requesters')}
                sx={{ width: 170 }} slotProps={{ htmlInput: { min: 0, step: 1 } }} />
            )}
          </Stack>
        </Grid>
        <Grid size={{ xs: 12 }}>
          <TextField fullWidth multiline minRows={2} label={t('یادداشت (اختیاری)')} value={form.note} onChange={set('note')}
            slotProps={{ htmlInput: { maxLength: 1000 } }} />
        </Grid>
      </Grid>

      <Stack direction="row" spacing={2} alignItems="center">
        <FormControlLabel control={<Switch checked={form.approveDiscount} onChange={(e) => setForm({ ...form, approveDiscount: e.target.checked })} />}
          label={t('تأیید تخفیف بیش از سقف')} />
        <Typography variant="caption" color="text.secondary">{t('پیش از ثبت، پیش‌فاکتور را محاسبه کنید.')}</Typography>
        <Chip clickable color="primary" label={previewing ? t('در حال محاسبه…') : t('محاسبه‌ی پیش‌نمایش')} onClick={previewNow} disabled={!canPreview || previewing} />
      </Stack>

      {previewError && <Alert severity="error">{previewError.message}</Alert>}
      {preview?.requiresDiscountApproval && <Alert severity="warning">{t('این پیش‌فاکتور تخفیف بیش از سقف دارد؛ برای ثبت، تأیید تخفیف را روشن کنید.')}</Alert>}
      {preview && (
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>{t('شرح')}</TableCell>
              <TableCell>{t('مبلغ')}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            <TableRow><TableCell>{t('اشتراک پایه')}</TableCell><TableCell>{money(preview.baseAmount, t)}</TableCell></TableRow>
            <TableRow><TableCell>{t('افزونه‌ها')}</TableCell><TableCell>{money(preview.addOnsAmount, t)}</TableCell></TableRow>
            <TableRow><TableCell>{t('هزینه‌ی راه‌اندازی')}</TableCell><TableCell>{money(preview.onboardingFee, t)}</TableCell></TableRow>
            <TableRow><TableCell>{t('تخفیف')}</TableCell><TableCell>- {money(preview.totalDiscount, t)}</TableCell></TableRow>
            <TableRow><TableCell>{t('مالیات بر ارزش افزوده')}</TableCell><TableCell>{money(preview.vatAmount, t)}</TableCell></TableRow>
            <TableRow sx={{ '& td': { fontWeight: 700 } }}><TableCell>{t('مبلغ نهایی')}</TableCell><TableCell>{money(preview.finalAmount, t)}</TableCell></TableRow>
          </TableBody>
        </Table>
      )}
    </FormDialog>
  );
};

// ✅ لغو اشتراک با دلیل
export const CancelSubscriptionDialog = ({ open, subscription, onClose, onSubmit }) => {
  const { t } = useTranslation();
  const [reason, setReason] = useState('');
  return (
    <FormDialog open={open} title="لغو اشتراک" submitLabel="لغو اشتراک" onClose={onClose} disabled={!reason.trim()}
      onSubmit={() => onSubmit({ reason: reason.trim() })}>
      <Alert severity="warning">
        {t('با لغو اشتراک «{{name}}»، نشست اشتراک فعلی سازمان باطل می‌شود و افزونه‌ها خاموش می‌شوند. سابقه و پیش‌فاکتور باقی می‌ماند.', { name: subscription?.tenantName })}
      </Alert>
      <TextField fullWidth required multiline minRows={2} label={t('دلیل لغو')} value={reason} onChange={(e) => setReason(e.target.value)}
        slotProps={{ htmlInput: { maxLength: 1000 } }} />
    </FormDialog>
  );
};

// ✅ مهاجرت مشتریان قدیمی: پیش‌نمایش و اجرا
export const LegacyMigrationDialog = ({ open, onClose, onMigrate }) => {
  const { t } = useTranslation();
  const [rows, setRows] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    previewLegacyMigration()
      .then((data) => active && setRows(data))
      .catch((err) => active && setError(err));
    return () => {
      active = false;
    };
  }, []);

  return (
    <FormDialog open={open} maxWidth="lg" title="مهاجرت مشتریان فعلی به اشتراک" submitLabel="ساخت اشتراک‌ها" onClose={onClose}
      disabled={!rows || rows.length === 0} onSubmit={onMigrate}>
      <Alert severity="info">
        {t('برای هر سازمان مشتری که اشتراک ندارد، از پلن، سقف خودرو و افزونه‌های فعلی‌اش یک اشتراک ساخته می‌شود. دوباره اجرا کردن چیزی را تکرار نمی‌کند.')}
      </Alert>
      {error && <Alert severity="error">{error.message}</Alert>}
      {rows && rows.length === 0 && <Alert severity="success">{t('همه‌ی سازمان‌ها اشتراک دارند؛ کاری لازم نیست.')}</Alert>}
      {rows && rows.length > 0 && (
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>{t('سازمان')}</TableCell>
              <TableCell>{t('پلن')}</TableCell>
              <TableCell>{t('خودرو')}</TableCell>
              <TableCell>{t('تا تاریخ')}</TableCell>
              <TableCell>{t('افزونه‌ها')}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.map((r) => (
              <TableRow key={r.tenantId}>
                <TableCell>{r.tenantName}</TableCell>
                <TableCell>
                  {r.planCode || '—'}
                  {!r.planMatched && r.planCode ? ` (${t('پلن پیش‌فرض')})` : ''}
                </TableCell>
                <TableCell>{formatNumber(r.vehicleCount)}</TableCell>
                <TableCell>
                  {new Date(r.endDate).toLocaleDateString()}
                  {r.willBeExpired ? ` — ${t('منقضی')}` : ''}
                </TableCell>
                <TableCell>{r.addOnCodes.length ? r.addOnCodes.map((c) => t(kindLabel({ code: c }))).join('، ') : '—'}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}
    </FormDialog>
  );
};
