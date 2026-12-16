import { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router-dom';

import {
  Accordion, AccordionDetails, AccordionSummary, Alert, Box, Button, Checkbox, Dialog, DialogActions, DialogContent,
  DialogTitle, Divider, FormControlLabel, IconButton, InputAdornment, MenuItem, Paper, Stack, Switch, TextField, Typography,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import LocalGasStationIcon from '@mui/icons-material/LocalGasStation';
import SaveIcon from '@mui/icons-material/Save';

import { AppCard, AppJalaliDatePicker, AppLoader } from '@/components';
import { fuelTypeOptions } from '@/modules/fleet/vehicles/constants';
import { currencyName, formatDate, formatDateTime, formatMoney, formatMoneyExact, formatNumber } from '@/utils';

import { driverMessaging } from '@/modules/messaging/api/messagingApi';
import VoiceInputButton from '../components/VoiceInputButton';
import useDriverFuel, { newRequestId } from '../hooks/useDriverFuel';
import useSpeechToText from '../hooks/useSpeechToText';
import { countParsedFields, parseFuelSpeech } from '../utils/fuelSpeech';
import { IranPlate } from '@/components/common/plate';
import FuelGapAlerts from '../components/FuelGapAlerts';

const EMPTY = {
  odometerKM: '', fuelAmount: '', unitPrice: '', fullTank: false, fuelStationName: '', invoiceNumber: '', fuelDate: null,
};

const toNumber = (value) => {
  const text = String(value ?? '').replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٬,]/g, '').replace('٫', '.');
  const number = Number(text);
  return text.trim() !== '' && Number.isFinite(number) ? number : null;
};

const isToday = (date) => {
  if (!date) return true;
  const d = new Date(date);
  const now = new Date();
  return d.getUTCFullYear() === now.getFullYear() && d.getUTCMonth() === now.getMonth() && d.getUTCDate() === now.getDate();
};

// ✅ ثبت سوخت‌گیری توسط راننده: فرم یا گفتار («چهل لیتر، لیتری سه هزار، کیلومتر صد و بیست هزار»)،
// همیشه با تأیید پیش از ثبت؛ بدون اینترنت در صف آفلاین می‌ماند و با شناسه‌ی ثابت دوباره ارسال می‌شود.
const DriverFuelPage = ({ embedded = false }) => {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const missionId = params.get('missionId');
  const { context, queue, loadError, loadContext, submit, flushQueue, discardQueued } = useDriverFuel();

  const [vehicleId, setVehicleId] = useState('');
  const [form, setForm] = useState(EMPTY);
  const [requestId, setRequestId] = useState(newRequestId);
  const [speechAvailable, setSpeechAvailable] = useState(false);
  const [heard, setHeard] = useState(null); // { text, filled }
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState(null);
  // ✅ ثبت سوخت‌گیری جاافتاده برای یک هشدار (از «خودروی من» با ?gap= یا دکمه‌ی همین صفحه)
  const [gapId, setGapId] = useState(null);
  const gapParam = params.get('gap');

  const startGap = useCallback((gap) => {
    setGapId(gap.id);
    setVehicleId(String(gap.vehicleId));
    setForm({ ...EMPTY, fuelDate: new Date(gap.toDate) });
    setHeard(null);
    setResult(null);
    setRequestId(newRequestId());
  }, []);

  useEffect(() => {
    let active = true;
    loadContext(missionId).then((data) => {
      if (!active) return;
      const linked = gapParam ? data?.gaps?.find((g) => String(g.id) === gapParam) : null;
      if (linked) startGap(linked);
      else if (data?.defaultVehicleId) setVehicleId(String(data.defaultVehicleId));
    });
    driverMessaging.context().then((response) => {
      if (active && response.success) setSpeechAvailable(!!response.data?.serverSpeechAvailable);
    });
    flushQueue();
    const onOnline = () => {
      flushQueue().then((sent) => {
        if (sent > 0) loadContext(missionId);
      });
    };
    window.addEventListener('online', onOnline);
    return () => {
      active = false;
      window.removeEventListener('online', onOnline);
    };
  }, [missionId, loadContext, flushQueue, gapParam, startGap]);

  const vehicle = context?.vehicles?.find((v) => String(v.vehicleId) === String(vehicleId));
  const gap = gapId ? context?.gaps?.find((g) => g.id === gapId) ?? null : null;
  const stopGap = () => {
    setGapId(null);
    setForm(EMPTY);
    setRequestId(newRequestId());
  };
  const fuelLabel = fuelTypeOptions.find((o) => o.value === vehicle?.fuelType)?.label;

  // نرخ پیش‌فرض: آخرین نرخ همین راننده برای نوع سوخت این خودرو (فقط وقتی خالی است)
  const unitPrice = form.unitPrice === '' && vehicle?.lastUnitPrice ? String(vehicle.lastUnitPrice) : form.unitPrice;
  // ✅ آخرین کیلومتر معتبر خودرو؛ کمتر از آن پذیرفته نمی‌شود
  const lastKM = vehicle ? Math.max(vehicle.lastKM ?? 0, vehicle.currentKM ?? 0) : 0;

  // با انتخاب/تغییر خودرو، کیلومتر خالی با آخرین کیلومتر پر می‌شود تا راننده فقط آن را به‌روز کند
  useEffect(() => {
    if (!vehicle || gapId) return;   // سوخت‌گیری جاافتاده: کیلومترش بین دو ثبت قبلی است، نه آخرین کیلومتر
    setForm((current) => (current.odometerKM === '' ? { ...current, odometerKM: String(lastKM) } : current));
  }, [vehicle?.vehicleId, lastKM, gapId]); // eslint-disable-line react-hooks/exhaustive-deps

  const values = useMemo(() => ({
    odometerKM: toNumber(form.odometerKM),
    fuelAmount: toNumber(form.fuelAmount),
    unitPrice: toNumber(unitPrice),
  }), [form.odometerKM, form.fuelAmount, unitPrice]);
  const total = values.fuelAmount && values.unitPrice ? Math.round(values.fuelAmount * values.unitPrice) : null;

  const problems = [];
  const odometerTooLow = !gap && !!vehicle && values.odometerKM !== null && values.odometerKM < lastKM;
  if (odometerTooLow) {
    problems.push(t('کیلومتر نمی‌تواند کمتر از آخرین کیلومتر ثبت‌شده‌ی این خودرو ({{km}}) باشد.', { km: formatNumber(lastKM) }));
  }
  // سوخت‌گیری جاافتاده: کیلومتر و تاریخ بین دو سوخت‌گیری بازه‌ی هشدار
  const gapOdometerWrong = !!gap && values.odometerKM !== null
    && (values.odometerKM <= gap.fromOdometerKm || values.odometerKM >= gap.toOdometerKm);
  if (gapOdometerWrong) {
    problems.push(t('کیلومتر سوخت‌گیری جاافتاده باید بین {{from}} و {{to}} باشد.', { from: formatNumber(gap.fromOdometerKm), to: formatNumber(gap.toOdometerKm) }));
  }
  if (gap && String(gap.vehicleId) !== String(vehicleId)) {
    problems.push(t('این هشدار برای خودروی دیگری است.'));
  }
  if (gap) {
    const day = (value) => { const d = new Date(value); d.setHours(0, 0, 0, 0); return d.getTime(); };
    const picked = day(form.fuelDate ?? new Date());
    if (picked < day(gap.fromDate) || picked > day(gap.toDate)) {
      problems.push(t('تاریخ سوخت‌گیری جاافتاده باید بین {{from}} و {{to}} باشد.', { from: formatDate(gap.fromDate), to: formatDate(gap.toDate) }));
    }
  }
  const odometerError = odometerTooLow || gapOdometerWrong;
  const odometerHelper = !vehicle
    ? undefined
    : gap
      ? t('بین {{from}} و {{to}}', { from: formatNumber(gap.fromOdometerKm), to: formatNumber(gap.toOdometerKm) })
      : odometerTooLow
        ? t('کمتر از آخرین کیلومتر ({{km}}) پذیرفته نمی‌شود.', { km: formatNumber(lastKM) })
        : t('آخرین کیلومتر ثبت‌شده: {{km}}', { km: formatNumber(lastKM) });
  if (values.fuelAmount !== null && context && values.fuelAmount > context.maxLitersPerRecord) {
    problems.push(t('مقدار سوخت بیش از حد مجاز است ({{max}} لیتر).', { max: formatNumber(context.maxLitersPerRecord) }));
  }
  const ready = !!vehicle && values.odometerKM > 0 && values.fuelAmount > 0 && values.unitPrice > 0 && problems.length === 0;
  // ✅ دلیل غیرفعال بودن دکمه‌ی ثبت، تا راننده بداند چه چیزی مانده است
  const missing = [
    !vehicle && t('خودرو'),
    !(values.odometerKM > 0) && t('کیلومتر خودرو'),
    !(values.fuelAmount > 0) && t('مقدار (لیتر)'),
    !(values.unitPrice > 0) && t('قیمت هر لیتر'),
  ].filter(Boolean);

  const setField = (name) => (event) => {
    const value = event?.target ? (event.target.type === 'checkbox' ? event.target.checked : event.target.value) : event;
    setForm((current) => ({ ...current, [name]: value }));
  };

  const onSpeech = useCallback((text) => {
    const parsed = parseFuelSpeech(text);
    // قیمت برداشت‌شده (تومانِ دقیق) برای اطمینان راننده؛ عدد کوچک محاوره‌ای («سه تومن») به هزار تومان فرض شده
    setHeard({ text, filled: countParsedFields(parsed), unitPrice: parsed.unitPrice, assumedThousands: !!parsed.assumedThousands });
    setForm((current) => ({
      ...current,
      ...(parsed.fuelAmount !== undefined && { fuelAmount: String(parsed.fuelAmount) }),
      ...(parsed.unitPrice !== undefined && { unitPrice: String(parsed.unitPrice) }),
      ...(parsed.odometerKM !== undefined && { odometerKM: String(parsed.odometerKM) }),
      ...(parsed.fullTank && { fullTank: true }),
      ...(parsed.fuelStationName && { fuelStationName: parsed.fuelStationName }),
      ...(parsed.invoiceNumber && { invoiceNumber: parsed.invoiceNumber }),
    }));
  }, []);

  const speech = useSpeechToText({
    serverAvailable: speechAvailable,
    language: i18n.language?.startsWith('en') ? 'en' : 'fa',
    onText: onSpeech,
  });

  const handleSave = async () => {
    setSaving(true);
    setResult(null);
    try {
      const outcome = await submit({
        clientRequestId: requestId,
        missionId: vehicle?.missionId ?? (missionId ? Number(missionId) : null),
        vehicleId: vehicle.vehicleId,
        fuelDate: isToday(form.fuelDate) ? null : new Date(form.fuelDate).toISOString(),
        odometerKM: Math.round(values.odometerKM),
        fuelAmount: values.fuelAmount,
        unitPrice: values.unitPrice,
        fullTank: form.fullTank,
        fuelStationName: form.fuelStationName.trim() || null,
        invoiceNumber: form.invoiceNumber.trim() || null,
        gapAlertId: gap?.id ?? null,
      });
      setResult({
        severity: outcome.status === 'queued' ? 'warning' : 'success',
        text: outcome.status === 'queued'
          ? t('اینترنت در دسترس نیست؛ سوخت‌گیری در گوشی ذخیره شد و با اتصال دوباره خودکار ثبت می‌شود.')
          : gap ? t('سوخت‌گیری جاافتاده ثبت شد و هشدار بسته شد.') : t('سوخت‌گیری ثبت شد.'),
      });
      setGapId(null);
      setForm(EMPTY);
      setHeard(null);
      setRequestId(newRequestId());
      if (outcome.status !== 'queued') loadContext(missionId);
    } catch (error) {
      setResult({ severity: 'error', text: error.message });
    } finally {
      setSaving(false);
      setConfirmOpen(false);
    }
  };

  // مورد ردشده‌ی صف ⇒ دوباره در فرم (با همان شناسه تا تکراری ثبت نشود) و حذف از صف
  const editQueued = async (item) => {
    setVehicleId(String(item.vehicleId));
    setForm({
      odometerKM: String(item.odometerKM), fuelAmount: String(item.fuelAmount), unitPrice: String(item.unitPrice),
      fullTank: !!item.fullTank, fuelStationName: item.fuelStationName ?? '', invoiceNumber: item.invoiceNumber ?? '',
      fuelDate: item.fuelDate ? new Date(item.fuelDate) : null,
    });
    setRequestId(item.clientRequestId);
    await discardQueued(item.clientRequestId);
  };

  if (!context && !loadError) return <AppLoader />;

  const backTo = missionId ? `/driver/missions/${missionId}` : '/driver/missions';

  // ✅ هشدارهای فراموشی ثبت سوخت‌گیری؛ در حالت ثبت جاافتاده، فقط راهنمای همان بازه
  const gapSection = gap ? (
    <Alert
      severity="warning"
      action={<Button color="inherit" size="small" onClick={stopGap}>{t('انصراف')}</Button>}
    >
      <Typography variant="body2" fontWeight={700}>{t('ثبت سوخت‌گیری جاافتاده')}</Typography>
      <Typography variant="body2">
        {t('کیلومتر بین {{from}} و {{to}} و تاریخ بین {{fromDate}} و {{toDate}} را وارد کنید.', {
          from: formatNumber(gap.fromOdometerKm),
          to: formatNumber(gap.toOdometerKm),
          fromDate: formatDate(gap.fromDate),
          toDate: formatDate(gap.toDate),
        })}
      </Typography>
    </Alert>
  ) : context?.gaps?.length ? (
    <FuelGapAlerts gaps={context.gaps} onRecord={startGap} onChanged={() => loadContext(missionId)} />
  ) : null;

  // ✅ نسخه‌ی پایین‌کش اپ راننده: فرم فشرده، بخش‌های اختیاری جمع‌شونده و نوار ثابت «مبلغ + ثبت»
  const confirmDialog = (
    <Dialog open={confirmOpen} onClose={() => !saving && setConfirmOpen(false)} fullWidth maxWidth="xs">
      <DialogTitle>{t('ثبت این سوخت‌گیری؟')}</DialogTitle>
      <DialogContent>
        <Stack spacing={0.5}>
          <Stack direction="row" spacing={1} alignItems="center"><Typography variant="body2">{t('خودرو')}:</Typography><IranPlate value={vehicle?.plateNumber} /></Stack>
          <Typography variant="body2">{t('کیلومتر خودرو')}: {formatNumber(values.odometerKM ?? 0)}</Typography>
          <Typography variant="body2">{t('مقدار (لیتر)')}: {formatNumber(values.fuelAmount ?? 0)}</Typography>
          <Typography variant="body2">{t('قیمت هر لیتر')}: {formatMoneyExact(values.unitPrice ?? 0)}</Typography>
          <Typography variant="body2" fontWeight={700}>{t('مبلغ کل')}: {formatMoneyExact(total ?? 0)}</Typography>
          {form.fullTank && <Typography variant="body2">{t('باک پر شد')}</Typography>}
          {form.fuelStationName && <Typography variant="body2">{t('نام جایگاه')}: {form.fuelStationName}</Typography>}
          {form.invoiceNumber && <Typography variant="body2">{t('شماره فاکتور / رسید')}: {form.invoiceNumber}</Typography>}
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button variant="outlined" onClick={() => setConfirmOpen(false)} disabled={saving}>{t('انصراف')}</Button>
        <Button variant="contained" onClick={handleSave} disabled={saving} startIcon={<SaveIcon />}>
          {saving ? t('در حال ثبت…') : t('تأیید و ثبت')}
        </Button>
      </DialogActions>
    </Dialog>
  );

  if (embedded) {
    const accordionSx = { '&:before': { display: 'none' }, border: '1px solid', borderColor: 'divider', borderRadius: 2, boxShadow: 'none' };
    return (
      <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', minHeight: 0 }}>
        <Box sx={{ flexGrow: 1, minHeight: 0, overflow: 'auto', px: 2, pt: 1.5, pb: 2 }}>
          <Stack spacing={1.75}>
            {loadError && <Alert severity="error">{loadError}</Alert>}

            {queue.length > 0 && (
              <Alert severity={queue.some((q) => q.lastError) ? 'error' : 'warning'}>
                <Typography variant="body2" fontWeight={600}>{t('سوخت‌گیری‌های ذخیره‌شده در گوشی')}</Typography>
                {queue.map((item) => (
                  <Box key={item.clientRequestId} sx={{ mt: 0.5 }}>
                    <Typography variant="caption" display="block">
                      {t('{{liters}} لیتر — کیلومتر {{km}}', { liters: formatNumber(item.fuelAmount), km: formatNumber(item.odometerKM) })}
                      {' — '}{item.lastError || t('در انتظار اینترنت')}
                    </Typography>
                    {item.lastError && (
                      <Stack direction="row" spacing={1} sx={{ mt: 0.5 }}>
                        <Button size="small" variant="outlined" onClick={() => editQueued(item)}>{t('اصلاح در فرم')}</Button>
                        <Button size="small" color="error" onClick={() => discardQueued(item.clientRequestId)}>{t('حذف')}</Button>
                      </Stack>
                    )}
                  </Box>
                ))}
              </Alert>
            )}

            {gapSection}

            {context && context.vehicles.length === 0 ? (
              <Alert severity="info">
                {t('خودرویی در مأموریت باز یا تخصیص فعلی شما نیست؛ سوخت‌گیری را مدیر ناوگان ثبت می‌کند.')}
              </Alert>
            ) : context && (
              <>
                {/* خودرو: یک خودرو ⇐ کارت خلاصه؛ چند خودرو ⇐ انتخاب */}
                {context.vehicles.length > 1 ? (
                  <TextField select label={t('خودرو')} value={vehicleId} onChange={(e) => setVehicleId(e.target.value)} size="small" fullWidth>
                    {context.vehicles.map((v) => (
                      <MenuItem key={v.vehicleId} value={String(v.vehicleId)} sx={{ gap: 1 }}>
                        <IranPlate value={v.plateNumber} />
                        {v.title || v.missionCode ? <Typography variant="body2">{v.title ?? ''}{v.missionCode ? ` (${v.missionCode})` : ''}</Typography> : null}
                      </MenuItem>
                    ))}
                  </TextField>
                ) : vehicle && (
                  <Paper variant="outlined" sx={{ p: 1.25, borderRadius: 2, display: 'flex', alignItems: 'center', gap: 1.25 }}>
                    <LocalGasStationIcon color="primary" />
                    <Box sx={{ minWidth: 0, flexGrow: 1 }}>
                      <IranPlate value={vehicle.plateNumber} />
                      {vehicle.title && <Typography variant="body2" noWrap>{vehicle.title}</Typography>}
                      <Typography variant="caption" color="text.secondary">
                        {t(fuelLabel ?? '—')}{vehicle.missionCode ? ` · ${vehicle.missionCode}` : ''}
                      </Typography>
                    </Box>
                  </Paper>
                )}

                {/* گفتار: یک ردیف کوتاه */}
                {speech.mode && (
                  <Stack direction="row" spacing={1} alignItems="center">
                    <VoiceInputButton speech={speech} disabled={saving} />
                    <Typography variant="caption" color="text.secondary">
                      {t('بگویید: «چهل لیتر، لیتری سه هزار، کیلومتر ...، باک پر»')}
                    </Typography>
                  </Stack>
                )}
                {heard && (
                  <Alert severity={heard.filled ? 'info' : 'warning'} sx={{ py: 0 }}>
                    «{heard.text}» — {heard.filled
                      ? t('{{count}} مورد پر شد؛ پیش از ثبت بررسی کنید.', { count: heard.filled })
                      : t('موردی تشخیص داده نشد؛ دوباره بگویید یا فرم را پر کنید.')}
                    {heard.unitPrice !== undefined && (
                      <>
                        {' '}{t('قیمت هر لیتر')}: <b>{formatMoneyExact(heard.unitPrice)}</b>
                        {heard.assumedThousands && ` (${t('عدد به هزار تومان فرض شد')})`}
                      </>
                    )}
                  </Alert>
                )}
                {speech.error && <Alert severity="warning" onClose={speech.clearError}>{speech.error}</Alert>}

                <TextField
                  label={t('کیلومتر خودرو')} value={form.odometerKM} onChange={setField('odometerKM')} required fullWidth
                  inputProps={{ inputMode: 'numeric', dir: 'ltr', min: gap ? gap.fromOdometerKm : lastKM }}
                  error={odometerError}
                  helperText={odometerHelper}
                />
                <Stack direction="row" spacing={1.25}>
                  <TextField
                    label={t('مقدار (لیتر)')} value={form.fuelAmount} onChange={setField('fuelAmount')} required fullWidth
                    inputProps={{ inputMode: 'decimal', dir: 'ltr' }}
                  />
                  <TextField
                    label={t('قیمت هر لیتر')} value={unitPrice} onChange={setField('unitPrice')} required fullWidth
                    inputProps={{ inputMode: 'numeric', dir: 'ltr' }}
                    helperText={currencyName()}
                  />
                </Stack>
                <FormControlLabel
                  control={<Switch checked={form.fullTank} onChange={setField('fullTank')} />}
                  label={t('باک پر شد')}
                  sx={{ m: 0 }}
                />

                <Accordion disableGutters sx={accordionSx}>
                  <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                    <Typography variant="body2">{t('جزئیات بیشتر (اختیاری)')}</Typography>
                  </AccordionSummary>
                  <AccordionDetails>
                    <Stack spacing={1.5}>
                      <TextField label={t('نام جایگاه')} value={form.fuelStationName} onChange={setField('fuelStationName')} fullWidth size="small" />
                      <TextField
                        label={t('شماره فاکتور / رسید')} value={form.invoiceNumber} onChange={setField('invoiceNumber')} fullWidth size="small"
                        inputProps={{ dir: 'ltr' }}
                      />
                      <AppJalaliDatePicker
                        label="تاریخ سوخت‌گیری"
                        value={form.fuelDate ?? new Date()}
                        onChange={(value) => setForm((current) => ({ ...current, fuelDate: value }))}
                        helperText={t('برای سوخت‌گیری امروز تغییر ندهید؛ زمان ثبت همین لحظه است.')}
                      />
                    </Stack>
                  </AccordionDetails>
                </Accordion>

                {problems.map((problem) => <Alert key={problem} severity="error">{problem}</Alert>)}
                {result && <Alert severity={result.severity}>{result.text}</Alert>}

                {context?.recent?.length > 0 && (
                  <Accordion disableGutters sx={accordionSx}>
                    <AccordionSummary expandIcon={<ExpandMoreIcon />}>
                      <Typography variant="body2">{t('سوخت‌گیری‌های اخیر من')} ({formatNumber(context.recent.length)})</Typography>
                    </AccordionSummary>
                    <AccordionDetails sx={{ pt: 0 }}>
                      <Stack divider={<Divider flexItem />} spacing={1}>
                        {context.recent.map((record) => (
                          <Box key={record.id}>
                            <Stack direction="row" justifyContent="space-between">
                              <Typography variant="body2" fontWeight={600}>
                                {t('{{liters}} لیتر', { liters: formatNumber(record.fuelAmount) })}
                              </Typography>
                              <Typography variant="body2">{formatMoney(record.totalCost)}</Typography>
                            </Stack>
                            <Typography variant="caption" color="text.secondary">
                              {formatDateTime(record.fuelDate)} — {t('کیلومتر {{km}}', { km: formatNumber(record.odometerKM) })}
                            </Typography>
                          </Box>
                        ))}
                      </Stack>
                    </AccordionDetails>
                  </Accordion>
                )}
              </>
            )}
          </Stack>
        </Box>

        {/* نوار ثابت پایین: مبلغ کل + ثبت؛ همیشه دیده می‌شود */}
        {context && context.vehicles.length > 0 && (
          <Box sx={{ flexShrink: 0, px: 2, py: 1.25, borderTop: '1px solid', borderColor: 'divider', bgcolor: 'background.paper' }}>
            <Stack direction="row" spacing={1.5} alignItems="center">
              <Box sx={{ minWidth: 0, flexGrow: 1 }}>
                <Typography variant="caption" color="text.secondary" display="block">{t('مبلغ کل')}</Typography>
                <Typography variant="subtitle1" fontWeight={700} noWrap>
                  {total !== null ? formatMoneyExact(total) : '—'}
                </Typography>
              </Box>
              <Button
                variant="contained" size="large" startIcon={<SaveIcon />} sx={{ minWidth: 150 }}
                disabled={!ready || saving} onClick={() => setConfirmOpen(true)}
              >
                {t('ثبت سوخت‌گیری')}
              </Button>
            </Stack>
            {!ready && missing.length > 0 && (
              <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5 }}>
                {t('برای ثبت، این موارد را وارد کنید: {{items}}', { items: missing.join('، ') })}
              </Typography>
            )}
          </Box>
        )}
        {confirmDialog}
      </Box>
    );
  }

  return (
    <Box sx={{ maxWidth: 480, mx: 'auto', p: 2 }}>
      <Stack direction="row" alignItems="center" spacing={1} mb={embedded ? 1 : 2}>
        {!embedded && (
          <IconButton onClick={() => navigate(backTo)} aria-label={t('بازگشت')}>
            <ArrowBackIcon sx={{ transform: (theme) => (theme.direction === 'rtl' ? 'scaleX(-1)' : 'none') }} />
          </IconButton>
        )}
        <Typography variant={embedded ? 'subtitle2' : 'h6'} fontWeight={700}>{t('ثبت سوخت‌گیری')}</Typography>
      </Stack>

      {loadError && <Alert severity="error" sx={{ mb: 2 }}>{loadError}</Alert>}

      {queue.length > 0 && (
        <AppCard sx={{ p: 2, mb: 2 }}>
          <Typography variant="subtitle2" fontWeight={700} mb={1}>{t('سوخت‌گیری‌های ذخیره‌شده در گوشی')}</Typography>
          <Stack spacing={1} divider={<Divider flexItem />}>
            {queue.map((item) => (
              <Box key={item.clientRequestId}>
                <Typography variant="body2">
                  {t('{{liters}} لیتر — کیلومتر {{km}}', { liters: formatNumber(item.fuelAmount), km: formatNumber(item.odometerKM) })}
                </Typography>
                {item.lastError ? (
                  <>
                    <Alert severity="error" sx={{ my: 1 }}>{item.lastError}</Alert>
                    <Stack direction="row" spacing={1}>
                      <Button size="small" variant="outlined" onClick={() => editQueued(item)}>{t('اصلاح در فرم')}</Button>
                      <Button size="small" color="error" onClick={() => discardQueued(item.clientRequestId)}>{t('حذف')}</Button>
                    </Stack>
                  </>
                ) : (
                  <Typography variant="caption" color="text.secondary">{t('در انتظار اینترنت')}</Typography>
                )}
              </Box>
            ))}
          </Stack>
        </AppCard>
      )}

      {gapSection && <Box sx={{ mb: 2 }}>{gapSection}</Box>}

      {context && context.vehicles.length === 0 ? (
        <Alert severity="info">
          {t('خودرویی در مأموریت باز یا تخصیص فعلی شما نیست؛ سوخت‌گیری را مدیر ناوگان ثبت می‌کند.')}
        </Alert>
      ) : context && (
        <AppCard sx={{ p: 2, mb: 2, overflow: 'visible' }}>
          <Stack spacing={2}>
            <TextField select label={t('خودرو')} value={vehicleId} onChange={(e) => setVehicleId(e.target.value)} size="small" fullWidth>
              {context.vehicles.map((v) => (
                <MenuItem key={v.vehicleId} value={String(v.vehicleId)} sx={{ gap: 1 }}>
                  <IranPlate value={v.plateNumber} />
                  {v.title || v.missionCode ? <Typography variant="body2">{v.title ?? ''}{v.missionCode ? ` (${v.missionCode})` : ''}</Typography> : null}
                </MenuItem>
              ))}
            </TextField>
            {vehicle && (
              <Typography variant="caption" color="text.secondary">
                {t('نوع سوخت: {{fuel}} — کارکرد فعلی: {{km}} کیلومتر', { fuel: t(fuelLabel ?? '—'), km: formatNumber(vehicle.currentKM) })}
              </Typography>
            )}

            {/* ✅ گفتن به‌جای تایپ */}
            {speech.mode && (
              <Box sx={{ p: 1.5, borderRadius: 2, border: '1px dashed', borderColor: 'divider' }}>
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <VoiceInputButton speech={speech} disabled={saving} />
                  <Typography variant="body2" color="text.secondary">
                    {t('بگویید، مثلاً: «چهل لیتر زدم، لیتری سه هزار تومان، کیلومتر صد و بیست هزار، باک پر»')}
                    {' '}{t('مبلغ را با هر ضریبی بگویید: هزار، میلیون، تومان یا ریال.')}
                  </Typography>
                </Stack>
                {heard && (
                  <Alert severity={heard.filled ? 'info' : 'warning'} sx={{ mt: 1 }}>
                    «{heard.text}» — {heard.filled
                      ? t('{{count}} مورد پر شد؛ پیش از ثبت بررسی کنید.', { count: heard.filled })
                      : t('موردی تشخیص داده نشد؛ دوباره بگویید یا فرم را پر کنید.')}
                    {heard.unitPrice !== undefined && (
                      <>
                        {' '}{t('قیمت هر لیتر')}: <b>{formatMoneyExact(heard.unitPrice)}</b>
                        {heard.assumedThousands && ` (${t('عدد به هزار تومان فرض شد')})`}
                      </>
                    )}
                  </Alert>
                )}
                {speech.error && <Alert severity="warning" sx={{ mt: 1 }} onClose={speech.clearError}>{speech.error}</Alert>}
              </Box>
            )}

            <TextField
              label={t('کیلومتر خودرو')} value={form.odometerKM} onChange={setField('odometerKM')} required fullWidth
              inputProps={{ inputMode: 'numeric', dir: 'ltr', min: gap ? gap.fromOdometerKm : lastKM }}
              error={odometerError}
              helperText={odometerHelper}
            />
            <Stack direction="row" spacing={1}>
              <TextField
                label={t('مقدار (لیتر)')} value={form.fuelAmount} onChange={setField('fuelAmount')} required fullWidth
                inputProps={{ inputMode: 'decimal', dir: 'ltr' }}
              />
              <TextField
                label={t('قیمت هر لیتر')} value={unitPrice} onChange={setField('unitPrice')} required fullWidth
                inputProps={{ inputMode: 'numeric', dir: 'ltr' }}
                InputProps={{ endAdornment: <InputAdornment position="end">{currencyName()}</InputAdornment> }}
              />
            </Stack>
            {total !== null && (
              <Typography variant="body2" fontWeight={600}>
                {t('مبلغ کل')}: {formatMoneyExact(total)}
              </Typography>
            )}
            <FormControlLabel
              control={<Checkbox checked={form.fullTank} onChange={setField('fullTank')} />}
              label={t('باک پر شد')}
            />
            <TextField label={t('نام جایگاه')} value={form.fuelStationName} onChange={setField('fuelStationName')} fullWidth size="small" />
            <TextField
              label={t('شماره فاکتور / رسید')} value={form.invoiceNumber} onChange={setField('invoiceNumber')} fullWidth size="small"
              inputProps={{ dir: 'ltr' }}
            />
            <AppJalaliDatePicker
              label="تاریخ سوخت‌گیری"
              value={form.fuelDate ?? new Date()}
              onChange={(value) => setForm((current) => ({ ...current, fuelDate: value }))}
              helperText={t('برای سوخت‌گیری امروز تغییر ندهید؛ زمان ثبت همین لحظه است.')}
            />

            {problems.map((problem) => <Alert key={problem} severity="error">{problem}</Alert>)}
            {result && <Alert severity={result.severity}>{result.text}</Alert>}

            {/* ✅ دکمه‌ی ثبت همیشه پایین برگه دیده می‌شود (در پایین‌کش نیم‌صفحه پنهان نمی‌ماند) */}
            <Box
              sx={{
                position: 'sticky', bottom: 0, zIndex: 2, mx: -2, px: 2, py: 1.25,
                bgcolor: 'background.paper', borderTop: '1px solid', borderColor: 'divider',
              }}
            >
              <Button
                fullWidth variant="contained" size="large" startIcon={<SaveIcon />}
                disabled={!ready || saving} onClick={() => setConfirmOpen(true)}
              >
                {t('ثبت سوخت‌گیری')}
              </Button>
              {!ready && missing.length > 0 && (
                <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 0.5, textAlign: 'center' }}>
                  {t('برای ثبت، این موارد را وارد کنید: {{items}}', { items: missing.join('، ') })}
                </Typography>
              )}
            </Box>
          </Stack>
        </AppCard>
      )}

      {context?.recent?.length > 0 && (
        <>
          <Typography variant="subtitle2" fontWeight={700} mb={1}>{t('سوخت‌گیری‌های اخیر من')}</Typography>
          <Stack spacing={1}>
            {context.recent.map((record) => (
              <AppCard key={record.id} sx={{ p: 1.5 }}>
                <Stack direction="row" justifyContent="space-between">
                  <Typography variant="body2" fontWeight={600}>
                    <LocalGasStationIcon fontSize="inherit" sx={{ verticalAlign: 'middle', mr: 0.5 }} />
                    {t('{{liters}} لیتر', { liters: formatNumber(record.fuelAmount) })}
                  </Typography>
                  <Typography variant="body2">{formatMoney(record.totalCost)}</Typography>
                </Stack>
                <Typography variant="caption" color="text.secondary">
                  {formatDateTime(record.fuelDate)} — {t('کیلومتر {{km}}', { km: formatNumber(record.odometerKM) })}
                </Typography>
                <Typography component="div" sx={{ mt: 0.5 }}>
                  <IranPlate value={record.plateNumber} />
                </Typography>
              </AppCard>
            ))}
          </Stack>
        </>
      )}

      <Dialog open={confirmOpen} onClose={() => !saving && setConfirmOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle>{t('ثبت این سوخت‌گیری؟')}</DialogTitle>
        <DialogContent>
          <Stack spacing={0.5}>
            <Stack direction="row" spacing={1} alignItems="center"><Typography variant="body2">{t('خودرو')}:</Typography><IranPlate value={vehicle?.plateNumber} /></Stack>
            <Typography variant="body2">{t('کیلومتر خودرو')}: {formatNumber(values.odometerKM ?? 0)}</Typography>
            <Typography variant="body2">{t('مقدار (لیتر)')}: {formatNumber(values.fuelAmount ?? 0)}</Typography>
            <Typography variant="body2">{t('قیمت هر لیتر')}: {formatMoneyExact(values.unitPrice ?? 0)}</Typography>
            <Typography variant="body2" fontWeight={700}>{t('مبلغ کل')}: {formatMoneyExact(total ?? 0)}</Typography>
            {form.fullTank && <Typography variant="body2">{t('باک پر شد')}</Typography>}
            {form.fuelStationName && <Typography variant="body2">{t('نام جایگاه')}: {form.fuelStationName}</Typography>}
            {form.invoiceNumber && <Typography variant="body2">{t('شماره فاکتور / رسید')}: {form.invoiceNumber}</Typography>}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" onClick={() => setConfirmOpen(false)} disabled={saving}>{t('انصراف')}</Button>
          <Button variant="contained" onClick={handleSave} disabled={saving} startIcon={<SaveIcon />}>
            {saving ? t('در حال ثبت…') : t('تأیید و ثبت')}
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default memo(DriverFuelPage);
