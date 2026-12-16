import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router-dom';

import {
  Alert, Box, Button, Chip, CircularProgress, Dialog, DialogActions, DialogContent, DialogTitle, Divider, FormControlLabel,
  IconButton, LinearProgress, MenuItem, Paper, Stack, Switch, TextField, ToggleButton, ToggleButtonGroup, Typography,
} from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import CameraAltIcon from '@mui/icons-material/CameraAlt';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import EditNoteIcon from '@mui/icons-material/EditNote';
import RecordVoiceOverIcon from '@mui/icons-material/RecordVoiceOver';
import ReplayIcon from '@mui/icons-material/Replay';
import SaveIcon from '@mui/icons-material/Save';
import SkipNextIcon from '@mui/icons-material/SkipNext';

import { AppCard, AppLoader } from '@/components';
import { IranPlate } from '@/components/common/plate';
import toApiError from '@/services/apiError';
import { currencyName, formatDateTime, formatNumber } from '@/utils';
import { driverMessaging } from '@/modules/messaging/api/messagingApi';

import VoiceInputButton from '../components/VoiceInputButton';
import { readWaybillPhoto } from '../api/driverWaybillApi';
import useDriverWaybill, { newWaybillRequestId } from '../hooks/useDriverWaybill';
import useSpeechToText from '../hooks/useSpeechToText';
import { WAYBILL_QUESTIONS, parseAnswer } from '../utils/waybillSpeech';

const EMPTY = {
  waybillNumber: '', serial: '', carrierCompany: '', senderName: '', senderPhone: '', receiverName: '', receiverPhone: '',
  origin: '', destination: '', cargoType: '', packageCount: '', packagingType: '', weightKg: '', freightAmount: '',
  declaredValue: '', notes: '',
};

const FIELDS = [
  { key: 'waybillNumber', label: 'شماره بارنامه', ltr: true, required: true },
  { key: 'serial', label: 'سری' },
  { key: 'senderName', label: 'فرستنده' },
  { key: 'receiverName', label: 'گیرنده' },
  { key: 'origin', label: 'مبدأ' },
  { key: 'destination', label: 'مقصد' },
  { key: 'cargoType', label: 'نوع کالا' },
  { key: 'weightKg', label: 'وزن (کیلوگرم)', ltr: true, numeric: true },
  { key: 'packageCount', label: 'تعداد بسته', ltr: true, numeric: true },
  { key: 'packagingType', label: 'نوع بسته‌بندی' },
  // money ⇐ در برچسب، نام واحد پول (مبلغ دقیق، بدون ضریب) جایگزین {{unit}} می‌شود
  { key: 'freightAmount', label: 'کرایه ({{unit}})', ltr: true, numeric: true, money: true },
  { key: 'carrierCompany', label: 'شرکت حمل‌ونقل' },
  { key: 'senderPhone', label: 'تلفن فرستنده', ltr: true },
  { key: 'receiverPhone', label: 'تلفن گیرنده', ltr: true },
];

const toNumber = (value) => {
  const text = String(value ?? '').replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٬,\s]/g, '').replace('٫', '.');
  const number = Number(text);
  return text !== '' && Number.isFinite(number) ? number : null;
};

// پاسخ دستیار اسناد ⇐ فیلدهای فرم (مبالغ به تومان؛ پلاک برای انتخاب خودرو کافی نیست، خودرو را راننده دارد)
const fromReading = (result) => {
  if (result?.documentType?.value !== 'waybill') return {};
  const out = {};
  (result.fields ?? []).forEach((f) => {
    if (f.value == null || f.key === 'plate' || f.key === 'issueDate' || f.key === 'driverName') return;
    if (f.value && typeof f.value === 'object' && 'amount' in f.value) {
      out[f.key] = String(f.value.unit === 'rial' ? Math.round(f.value.amount / 10) : f.value.amount);
    } else if (typeof f.value !== 'object') {
      out[f.key] = String(f.value);
    }
  });
  return out;
};

// خواندن سؤال با صدای گوشی (اگر صدای فارسی نصب باشد)
const speak = (text) => {
  try {
    const synth = window.speechSynthesis;
    if (!synth) return;
    const voice = synth.getVoices().find((v) => v.lang?.toLowerCase().startsWith('fa'));
    if (!voice) return;
    synth.cancel();
    const utterance = new SpeechSynthesisUtterance(text);
    utterance.voice = voice;
    utterance.lang = voice.lang;
    synth.speak(utterance);
  } catch {
    // بدون صدا ادامه می‌دهیم؛ سؤال روی صفحه هست
  }
};

const STATUS_LABEL = { Issued: 'صادرشده', InTransit: 'در راه', Delivered: 'تحویل‌شده', Cancelled: 'ابطال‌شده' };
const STATUS_COLOR = { Issued: 'info', InTransit: 'warning', Delivered: 'success', Cancelled: 'default' };

// ✅ ثبت بارنامه توسط راننده در جاده: گفتگوی صوتی (سؤال به سؤال)، عکس بارنامه (خواندن با هوش مصنوعی) یا فرم؛
// همیشه با تأیید پیش از ثبت؛ بدون اینترنت در صف آفلاین می‌ماند. فقط برای سازمان‌هایی که افزونه‌ی بارنامه دارند.
const DriverWaybillPage = ({ embedded = false }) => {
  const { t } = useTranslation();
  const fieldLabel = (f) => (f.money ? t(f.label, { unit: currencyName() }) : t(f.label));
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const missionId = params.get('missionId');
  const { context, queue, loadError, loadContext, submit, flushQueue, discardQueued, delivered } = useDriverWaybill();

  const [vehicleId, setVehicleId] = useState('');
  const [form, setForm] = useState(EMPTY);
  const [mode, setMode] = useState('voice');
  const [requestId, setRequestId] = useState(newWaybillRequestId);
  const [speechAvailable, setSpeechAvailable] = useState(false);
  const [step, setStep] = useState(0);
  const [heard, setHeard] = useState(null); // { text, value }
  const [voicePrompts, setVoicePrompts] = useState(true);
  const [photo, setPhoto] = useState(null);
  const [reading, setReading] = useState(false);
  const [readInfo, setReadInfo] = useState(null);
  const [confirmOpen, setConfirmOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [result, setResult] = useState(null);
  const fileRef = useRef(null);

  useEffect(() => {
    let active = true;
    loadContext(missionId).then((data) => {
      if (active && data?.defaultVehicleId) setVehicleId(String(data.defaultVehicleId));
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
  }, [missionId, loadContext, flushQueue]);

  const vehicle = useMemo(
    () => context?.vehicles?.find((v) => String(v.vehicleId) === String(vehicleId)) ?? null,
    [context, vehicleId],
  );

  const question = WAYBILL_QUESTIONS[step] ?? null;
  const voiceDone = step >= WAYBILL_QUESTIONS.length;

  const onText = useCallback(
    (text) => {
      if (!question) return;
      setHeard({ text, value: parseAnswer(question.kind, text) });
    },
    [question],
  );
  const speech = useSpeechToText({ serverAvailable: speechAvailable, maxSeconds: 20, onText });

  // سؤال تازه ⇐ خواندن با صدا (اگر روشن و صدای فارسی موجود است)
  useEffect(() => {
    if (mode === 'voice' && question && voicePrompts) speak(t(question.question));
  }, [mode, question, voicePrompts, t]);

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }));

  const acceptAnswer = () => {
    if (question && heard) set(question.key, heard.value);
    setHeard(null);
    setStep((s) => s + 1);
  };
  const skipQuestion = () => {
    setHeard(null);
    setStep((s) => s + 1);
  };
  const restartVoice = () => {
    setHeard(null);
    setStep(0);
  };

  const onPhoto = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    setPhoto(file);
    setReading(true);
    setReadInfo(null);
    try {
      const response = await readWaybillPhoto(file);
      if (!response.success) throw toApiError(response, 'خواندن عکس بارنامه انجام نشد.');
      const values = fromReading(response.data);
      const filled = Object.values(values).filter(Boolean).length;
      setForm((prev) => ({ ...prev, ...Object.fromEntries(Object.entries(values).filter(([, v]) => v)) }));
      setReadInfo(
        filled > 0
          ? { severity: 'success', text: t('{{count}} مورد از عکس خوانده شد؛ لطفاً بررسی و کامل کنید.', { count: filled }) }
          : { severity: 'warning', text: t('اطلاعاتی از عکس خوانده نشد؛ موارد را با گفتگو یا فرم وارد کنید. عکس همراه بارنامه ذخیره می‌شود.') },
      );
    } catch (error) {
      setReadInfo({ severity: 'warning', text: `${error.message} ${t('عکس همراه بارنامه ذخیره می‌شود.')}` });
    } finally {
      setReading(false);
    }
  };

  const canSave = !!vehicle && form.waybillNumber.trim().length > 0;

  const save = async () => {
    setSaving(true);
    setResult(null);
    try {
      const payload = {
        clientRequestId: requestId,
        vehicleId: vehicle.vehicleId,
        missionId: vehicle.missionId ?? null,
        ...Object.fromEntries(Object.entries(form).map(([k, v]) => [k, typeof v === 'string' ? v.trim() || null : v])),
        weightKg: toNumber(form.weightKg),
        packageCount: toNumber(form.packageCount),
        freightAmount: toNumber(form.freightAmount),
        declaredValue: toNumber(form.declaredValue),
      };
      const outcome = await submit(payload, photo);
      setConfirmOpen(false);
      if (outcome.status === 'queued') {
        setResult({ severity: 'info', text: t('اینترنت در دسترس نیست؛ بارنامه در صف ماند و با برگشت اینترنت ثبت می‌شود.') });
      } else {
        setResult({
          severity: outcome.attached === false ? 'warning' : 'success',
          text: outcome.attached === false
            ? t('بارنامه ثبت شد ولی عکس آن بارگذاری نشد؛ دفتر می‌تواند سند را بعداً پیوست کند.')
            : t('بارنامه ثبت شد.'),
        });
        loadContext(missionId);
      }
      setForm(EMPTY);
      setPhoto(null);
      setReadInfo(null);
      setStep(0);
      setHeard(null);
      setRequestId(newWaybillRequestId());
    } catch (error) {
      setConfirmOpen(false);
      setResult({ severity: 'error', text: error.message });
    } finally {
      setSaving(false);
    }
  };

  const markDelivered = async (id) => {
    try {
      await delivered(id);
      setResult({ severity: 'success', text: t('تحویل بار ثبت شد.') });
      loadContext(missionId);
    } catch (error) {
      setResult({ severity: 'error', text: error.message });
    }
  };

  if (!context && !loadError) return <AppLoader />;

  const header = !embedded && (
    <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 2 }}>
      <IconButton onClick={() => navigate(-1)} aria-label={t('بازگشت')}><ArrowBackIcon /></IconButton>
      <Typography variant="h6" fontWeight={700}>{t('ثبت بارنامه')}</Typography>
    </Stack>
  );

  if (loadError) return <Box sx={{ p: 2 }}>{header}<Alert severity="error">{loadError}</Alert></Box>;
  if (!context.enabled) {
    return (
      <Box sx={{ p: 2 }}>
        {header}
        <Alert severity="info">{t('بارنامه برای سازمان شما فعال نیست.')}</Alert>
      </Box>
    );
  }

  return (
    <Box sx={{ p: embedded ? 2 : { xs: 2, md: 3 }, maxWidth: 720, mx: 'auto' }}>
      {header}

      {result && <Alert severity={result.severity} onClose={() => setResult(null)} sx={{ mb: 2 }}>{result.text}</Alert>}

      {context.vehicles.length === 0 ? (
        <Alert severity="warning">{t('خودرویی در مأموریت باز یا تخصیص فعلی شما نیست؛ بارنامه را دفتر ثبت می‌کند.')}</Alert>
      ) : (
        <Stack spacing={2}>
          <TextField
            select
            fullWidth
            label={t('خودرو')}
            value={vehicleId}
            onChange={(e) => setVehicleId(e.target.value)}
          >
            {context.vehicles.map((v) => (
              <MenuItem key={v.vehicleId} value={String(v.vehicleId)}>
                <Stack direction="row" spacing={1} alignItems="center">
                  <IranPlate value={v.plateNumber} />
                  <Typography variant="body2">{v.missionCode ? `${v.title} — ${v.missionCode}` : v.title}</Typography>
                </Stack>
              </MenuItem>
            ))}
          </TextField>

          <ToggleButtonGroup exclusive fullWidth value={mode} onChange={(_, v) => v && setMode(v)} size="large">
            <ToggleButton value="voice"><RecordVoiceOverIcon sx={{ mr: 1 }} />{t('گفتگو')}</ToggleButton>
            <ToggleButton value="photo"><CameraAltIcon sx={{ mr: 1 }} />{t('عکس بارنامه')}</ToggleButton>
            <ToggleButton value="form"><EditNoteIcon sx={{ mr: 1 }} />{t('فرم')}</ToggleButton>
          </ToggleButtonGroup>

          {mode === 'voice' && (
            <Paper variant="outlined" sx={{ p: 2 }}>
              {!speech.mode && (
                <Alert severity="info" sx={{ mb: 2 }}>{t('میکروفون در این گوشی در دسترس نیست؛ پاسخ را تایپ کنید.')}</Alert>
              )}
              {!voiceDone ? (
                <Stack spacing={2}>
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Chip size="small" label={t('سؤال {{n}} از {{total}}', { n: formatNumber(step + 1), total: formatNumber(WAYBILL_QUESTIONS.length) })} />
                    <FormControlLabel
                      control={<Switch size="small" checked={voicePrompts} onChange={(e) => setVoicePrompts(e.target.checked)} />}
                      label={<Typography variant="caption">{t('خواندن سؤال با صدا')}</Typography>}
                    />
                  </Stack>
                  <LinearProgress variant="determinate" value={(step / WAYBILL_QUESTIONS.length) * 100} />
                  <Typography variant="h6" fontWeight={700}>{t(question.question)}</Typography>
                  <Stack direction="row" spacing={2} alignItems="center">
                    <VoiceInputButton speech={speech} />
                    <TextField
                      fullWidth
                      size="small"
                      label={t('یا تایپ کنید')}
                      value={heard?.text ?? ''}
                      onChange={(e) => setHeard({ text: e.target.value, value: parseAnswer(question.kind, e.target.value) })}
                      onKeyDown={(e) => e.key === 'Enter' && heard && acceptAnswer()}
                    />
                  </Stack>
                  {speech.error && <Alert severity="warning">{speech.error}</Alert>}
                  {heard && (
                    <Alert severity={heard.value ? 'success' : 'warning'} icon={false}>
                      {heard.value
                        ? t('ثبت می‌شود: {{value}}', { value: heard.value })
                        : t('مقداری برداشت نشد؛ این مورد خالی می‌ماند.')}
                    </Alert>
                  )}
                  <Stack direction="row" spacing={1}>
                    <Button variant="contained" onClick={acceptAnswer} disabled={!heard} startIcon={<CheckCircleIcon />}>
                      {t('تأیید و سؤال بعد')}
                    </Button>
                    <Button onClick={() => setHeard(null)} disabled={!heard} startIcon={<ReplayIcon />}>{t('دوباره')}</Button>
                    <Button color="inherit" onClick={skipQuestion} startIcon={<SkipNextIcon />} disabled={question.required && !form[question.key]}>
                      {t('رد کردن')}
                    </Button>
                  </Stack>
                  {form[question.key] && !heard && (
                    <Typography variant="caption" color="text.secondary">
                      {t('مقدار فعلی: {{value}}', { value: form[question.key] })}
                    </Typography>
                  )}
                </Stack>
              ) : (
                <Stack spacing={1} alignItems="flex-start">
                  <Alert severity="success" sx={{ width: '100%' }}>{t('گفتگو تمام شد؛ مشخصات زیر را بررسی کنید و «ثبت بارنامه» را بزنید.')}</Alert>
                  <Button startIcon={<ReplayIcon />} onClick={restartVoice}>{t('شروع دوباره‌ی گفتگو')}</Button>
                </Stack>
              )}
            </Paper>
          )}

          {mode === 'photo' && (
            <Paper variant="outlined" sx={{ p: 2 }}>
              <input ref={fileRef} type="file" accept="image/*,application/pdf" capture="environment" hidden onChange={onPhoto} />
              <Stack spacing={2}>
                <Typography variant="body2" color="text.secondary">
                  {t('از بارنامه عکس بگیرید؛ هوش مصنوعی مشخصات را می‌خواند و عکس همراه بارنامه ذخیره می‌شود.')}
                </Typography>
                <Button variant="contained" size="large" startIcon={reading ? <CircularProgress size={20} color="inherit" /> : <CameraAltIcon />} onClick={() => fileRef.current?.click()} disabled={reading}>
                  {reading ? t('در حال خواندن عکس…') : photo ? t('عکس دیگر') : t('گرفتن عکس بارنامه')}
                </Button>
                {photo && <Typography variant="caption">{t('عکس: {{name}}', { name: photo.name })}</Typography>}
                {readInfo && <Alert severity={readInfo.severity}>{readInfo.text}</Alert>}
              </Stack>
            </Paper>
          )}

          <AppCard>
            <Typography variant="subtitle1" fontWeight={700} mb={1.5}>{t('مشخصات بارنامه')}</Typography>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' }, gap: 1.5 }}>
              {FIELDS.filter((f) => mode === 'form' || form[f.key] || f.required).map((f) => (
                <TextField
                  key={f.key}
                  size="small"
                  label={fieldLabel(f)}
                  required={f.required}
                  value={form[f.key]}
                  onChange={(e) => set(f.key, e.target.value)}
                  slotProps={{ htmlInput: { dir: f.ltr ? 'ltr' : undefined, inputMode: f.numeric ? 'decimal' : undefined } }}
                />
              ))}
            </Box>
            {mode !== 'form' && (
              <Button size="small" sx={{ mt: 1 }} onClick={() => setMode('form')}>{t('نمایش همه‌ی فیلدها')}</Button>
            )}
            {vehicle?.missionCode && (
              <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 1 }}>
                {t('به مأموریت {{code}} وصل می‌شود.', { code: vehicle.missionCode })}
              </Typography>
            )}
          </AppCard>

          <Button variant="contained" size="large" startIcon={<SaveIcon />} disabled={!canSave || saving} onClick={() => setConfirmOpen(true)}>
            {t('ثبت بارنامه')}
          </Button>
        </Stack>
      )}

      {queue.length > 0 && (
        <AppCard sx={{ mt: 2 }}>
          <Typography variant="subtitle2" fontWeight={700} mb={1}>{t('در صف ارسال')}</Typography>
          <Stack spacing={1} divider={<Divider flexItem />}>
            {queue.map((item) => (
              <Stack key={item.clientRequestId} direction="row" justifyContent="space-between" alignItems="center" spacing={1}>
                <Box>
                  <Typography variant="body2">{t('بارنامه {{number}}', { number: item.waybillNumber })}</Typography>
                  {item.lastError && <Typography variant="caption" color="error.main">{item.lastError}</Typography>}
                </Box>
                {item.lastError && (
                  <Button size="small" color="error" onClick={() => discardQueued(item.clientRequestId)}>{t('حذف')}</Button>
                )}
              </Stack>
            ))}
          </Stack>
        </AppCard>
      )}

      {context.recent?.length > 0 && (
        <AppCard sx={{ mt: 2 }}>
          <Typography variant="subtitle2" fontWeight={700} mb={1}>{t('بارنامه‌های اخیر من')}</Typography>
          <Stack spacing={1} divider={<Divider flexItem />}>
            {context.recent.map((w) => (
              <Stack key={w.id} direction="row" justifyContent="space-between" alignItems="center" spacing={1}>
                <Box>
                  <Typography variant="body2" fontWeight={600}>
                    {w.waybillNumber} {w.cargoType ? `— ${w.cargoType}` : ''}
                  </Typography>
                  <Typography variant="caption" color="text.secondary">
                    {[w.origin, w.destination].filter(Boolean).join(' ← ')} {w.deliveredAt ? `· ${t('تحویل: {{date}}', { date: formatDateTime(w.deliveredAt) })}` : ''}
                  </Typography>
                </Box>
                <Stack direction="row" spacing={1} alignItems="center">
                  <Chip size="small" color={STATUS_COLOR[w.status] ?? 'default'} label={t(STATUS_LABEL[w.status] ?? w.status)} />
                  {(w.status === 'InTransit' || w.status === 'Issued') && (
                    <Button size="small" variant="outlined" color="success" onClick={() => markDelivered(w.id)}>{t('تحویل شد')}</Button>
                  )}
                </Stack>
              </Stack>
            ))}
          </Stack>
        </AppCard>
      )}

      <Dialog open={confirmOpen} onClose={() => !saving && setConfirmOpen(false)} fullWidth maxWidth="xs">
        <DialogTitle>{t('ثبت بارنامه؟')}</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={0.75}>
            {vehicle && <IranPlate value={vehicle.plateNumber} />}
            {FIELDS.filter((f) => form[f.key]).map((f) => (
              <Typography key={f.key} variant="body2">
                <strong>{fieldLabel(f)}:</strong> {f.numeric && toNumber(form[f.key]) != null ? formatNumber(toNumber(form[f.key])) : form[f.key]}
              </Typography>
            ))}
            {photo && <Typography variant="body2">{t('عکس بارنامه پیوست می‌شود.')}</Typography>}
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setConfirmOpen(false)} disabled={saving}>{t('اصلاح')}</Button>
          <Button variant="contained" onClick={save} disabled={saving}>{saving ? t('در حال ثبت…') : t('ثبت')}</Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

export default memo(DriverWaybillPage);
