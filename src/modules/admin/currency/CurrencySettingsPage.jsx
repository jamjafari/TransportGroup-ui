import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Alert, Button, Card, CardContent, CircularProgress, MenuItem, Paper, Stack, TextField, Typography,
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';
import RestartAltIcon from '@mui/icons-material/RestartAlt';

import axiosClient from '@/core/http/axiosClient';
import { CURRENCY_DEFAULTS, CURRENCY_SCALES, formatDateTime, formatNumber, setCurrency } from '@/utils';

const SCALE_LABELS = {
  1: 'بدون ضریب (عدد کامل)',
  1000: 'هزار',
  1000000: 'میلیون',
  1000000000: 'میلیارد',
};
const SCALE_WORD = { 1: '', 1000: 'هزار', 1000000: 'میلیون', 1000000000: 'میلیارد' };
const SCALE_WORD_EN = { 1: '', 1000: 'thousand', 1000000: 'million', 1000000000: 'billion' };

const call = async (request) => {
  try {
    return (await request()).data;
  } catch (error) {
    throw new Error(error.response?.data?.message || error.message, { cause: error });
  }
};

// پیش‌نمایش با مقادیر فرم (پیش از ذخیره)
const preview = (form, value, fa) => {
  const scale = Number(form.displayScale) || 1;
  const decimals = Number(form.displayDecimals) || 0;
  const scaled = value / scale;
  const digits = scaled !== 0 && Math.abs(scaled) < 1 && scale > 1 ? Math.min(6, Math.max(decimals, Math.ceil(-Math.log10(Math.abs(scaled))) + 1)) : decimals;
  const word = (fa ? SCALE_WORD : SCALE_WORD_EN)[scale];
  const name = fa ? form.nameFa : form.nameEn;
  return `${formatNumber(scaled, { maximumFractionDigits: digits })} ${[word, name].filter(Boolean).join(' ')}`;
};

// ✅ واحد پول (سوپرادمین؛ هر دو نسخه): نام پول و نحوه‌ی نمایش مبالغ در همه‌ی صفحه‌ها، نمودارها، دمو و سایت
const CurrencySettingsPage = () => {
  const { t, i18n } = useTranslation();
  const fa = !String(i18n.language || 'fa').startsWith('en');
  const [form, setForm] = useState(null);
  const [meta, setMeta] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  const load = useCallback(async () => {
    try {
      const data = await call(() => axiosClient.get('/currency-settings'));
      setForm({ nameFa: data.nameFa, nameEn: data.nameEn, displayScale: data.displayScale, displayDecimals: data.displayDecimals });
      setMeta(data);
    } catch (error) {
      setMessage({ severity: 'error', text: error.message });
    }
  }, []);

  useEffect(() => {
    const first = setTimeout(load, 0);
    return () => clearTimeout(first);
  }, [load]);

  const save = async () => {
    setSaving(true);
    setMessage(null);
    try {
      const saved = await call(() => axiosClient.put('/currency-settings', {
        nameFa: form.nameFa.trim(),
        nameEn: form.nameEn.trim(),
        displayScale: Number(form.displayScale),
        displayDecimals: Number(form.displayDecimals),
      }));
      setMeta(saved);
      setMessage({ severity: 'success', text: t('واحد پول ذخیره شد و در همه‌ی صفحه‌ها اعمال می‌شود.') });
      // همین مرورگر بی‌درنگ؛ بقیه‌ی کاربران با بارگذاری بعدی برنامه
      setCurrency(saved);
    } catch (error) {
      setMessage({ severity: 'error', text: error.message });
    } finally {
      setSaving(false);
    }
  };

  const set = (field) => (event) => setForm((prev) => ({ ...prev, [field]: event.target.value }));

  return (
    <Paper elevation={0} sx={{ p: { xs: 2, md: 3 }, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
      <Stack spacing={2.5}>
        <Stack spacing={0.5}>
          <Typography variant="pageTitle">{t('واحد پول')}</Typography>
          <Typography variant="pageSubtitle" color="text.secondary">
            {t('نام پول و نحوه‌ی نمایش مبالغ در همه‌ی صفحه‌ها، نمودارها، گزارش‌ها، اپ راننده، دمو و سایت')}
          </Typography>
        </Stack>

        {!form && !message && <CircularProgress size={28} />}
        {message && <Alert severity={message.severity} onClose={() => setMessage(null)}>{message.text}</Alert>}

        {form && (
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
            <CardContent>
              <Stack spacing={2.5}>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                  <TextField fullWidth label={t('نام پول (فارسی)')} value={form.nameFa} onChange={set('nameFa')}
                    slotProps={{ htmlInput: { maxLength: 30 } }} />
                  <TextField fullWidth label={t('نام پول (انگلیسی)')} value={form.nameEn} onChange={set('nameEn')}
                    slotProps={{ htmlInput: { maxLength: 30, dir: 'ltr' } }} />
                </Stack>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                  <TextField select fullWidth label={t('ضریب نمایش مبالغ')} value={form.displayScale} onChange={set('displayScale')}
                    helperText={t('برای نمودارها، شاخص‌ها، جدول‌ها و گزارش‌ها؛ مثلاً «میلیون» ⇐ ۲۵۰٬۰۰۰٬۰۰۰ به‌صورت ۲۵۰ میلیون')}>
                    {CURRENCY_SCALES.map((scale) => (
                      <MenuItem key={scale} value={scale}>{t(SCALE_LABELS[scale])}</MenuItem>
                    ))}
                  </TextField>
                  <TextField select fullWidth label={t('رقم اعشار')} value={form.displayDecimals} onChange={set('displayDecimals')}
                    helperText={t('بیشترین رقم اعشار در نمایش با ضریب؛ مبلغ کمتر از یک واحد ضریب صفر نمی‌شود')}>
                    {[0, 1, 2, 3].map((d) => <MenuItem key={d} value={d}>{formatNumber(d)}</MenuItem>)}
                  </TextField>
                </Stack>

                <Card variant="outlined" sx={{ bgcolor: 'action.hover' }}>
                  <CardContent sx={{ py: 1.5, '&:last-child': { pb: 1.5 } }}>
                    <Typography variant="subtitle2" fontWeight={700} gutterBottom>{t('پیش‌نمایش')}</Typography>
                    <Stack spacing={0.5}>
                      <Typography variant="body2">{t('هزینه‌ی ماهانه‌ی ناوگان')}: <b>{preview(form, 1_248_650_000, fa)}</b></Typography>
                      <Typography variant="body2">{t('یک سوخت‌گیری')}: <b>{preview(form, 2_350_000, fa)}</b></Typography>
                      <Typography variant="body2">{t('یک هزینه‌ی کوچک')}: <b>{preview(form, 45_000, fa)}</b></Typography>
                      <Typography variant="body2" color="text.secondary">
                        {t('مبلغ دقیق (ورود مبلغ، قیمت هر لیتر، فاکتور و صورت‌حساب)')}: <b>{`${formatNumber(3000)} ${fa ? form.nameFa : form.nameEn}`}</b>
                      </Typography>
                    </Stack>
                  </CardContent>
                </Card>

                <Alert severity="info">
                  {t('این تنظیم فقط نام و نحوه‌ی نمایش است؛ مبالغ همان‌طور که ثبت شده‌اند ذخیره می‌مانند و تبدیل نمی‌شوند. اگر نام پول را عوض می‌کنید (مثلاً ریال)، مبالغ ثبت‌شده را هم باید با همان واحد وارد کرده باشید.')}
                </Alert>

                <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                  <Button variant="contained" startIcon={saving ? <CircularProgress size={16} /> : <SaveIcon />}
                    disabled={saving || !form.nameFa.trim() || !form.nameEn.trim()} onClick={save}>
                    {t('ذخیره')}
                  </Button>
                  <Button startIcon={<RestartAltIcon />} disabled={saving}
                    onClick={() => setForm({ ...CURRENCY_DEFAULTS })}>
                    {t('مقدار اولیه (تومان، میلیون)')}
                  </Button>
                  {meta && (
                    <Typography variant="meta" color="text.secondary">
                      {meta.isDefault ? t('هنوز ذخیره نشده؛ مقدار اولیه فعال است.') : t('آخرین تغییر: {{date}}', { date: formatDateTime(meta.updatedAt) })}
                    </Typography>
                  )}
                </Stack>
              </Stack>
            </CardContent>
          </Card>
        )}
      </Stack>
    </Paper>
  );
};

export default CurrencySettingsPage;
