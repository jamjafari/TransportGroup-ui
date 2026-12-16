import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Alert, Box, Button, CircularProgress, Grid, IconButton, Stack, TextField, Tooltip, Typography } from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import SendIcon from '@mui/icons-material/Send';

import axiosClient from '@/core/http/axiosClient';

import { MK } from '../theme/marketingPalette';
import { getReferral, normalizeCode } from '../utils/referral';

const EMPTY = { companyName: '', contactName: '', phone: '', email: '', city: '', fleetSizeEstimate: '', message: '', referralCode: '', website: '' };

// ✅ فرم ثبت درخواست سایت عمومی ⇐ سرنخ فروش (POST /api/public/leads).
// همیشه کد امنیتی می‌خواهد؛ سرور هم نرخ درخواست هر IP را محدود می‌کند. کد معرفی از لینک بازاریاب خودکار پر می‌شود.
const LeadRequestForm = ({ topic }) => {
  const { t } = useTranslation();
  const [form, setForm] = useState(() => ({ ...EMPTY, referralCode: getReferral() ?? '' }));
  const [captcha, setCaptcha] = useState(null);
  const [captchaAnswer, setCaptchaAnswer] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const [sent, setSent] = useState(false);

  const loadCaptcha = useCallback(() => {
    setCaptchaAnswer('');
    return axiosClient
      .get('/auth/captcha')
      .then(({ data }) => setCaptcha(data))
      .catch(() => setCaptcha(null));
  }, []);

  useEffect(() => {
    let active = true;
    axiosClient
      .get('/auth/captcha')
      .then(({ data }) => active && setCaptcha(data))
      .catch(() => active && setCaptcha(null));
    return () => {
      active = false;
    };
  }, []);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const valid = form.companyName.trim() && form.contactName.trim() && form.phone.trim() && captchaAnswer.trim() && captcha;

  const send = async (e) => {
    e.preventDefault();
    setSending(true);
    setError(null);
    try {
      await axiosClient.post('/public/leads', {
        companyName: form.companyName,
        contactName: form.contactName,
        phone: form.phone,
        email: form.email || null,
        city: form.city || null,
        fleetSizeEstimate: form.fleetSizeEstimate === '' ? null : Number(form.fleetSizeEstimate),
        message: form.message || null,
        topic,
        referralCode: form.referralCode ? normalizeCode(form.referralCode) : null,
        captchaId: captcha?.captchaId,
        captchaAnswer,
        website: form.website,
      });
      setSent(true);
    } catch (err) {
      setError(err.response?.data?.message || t('ارسال انجام نشد. لطفاً دوباره تلاش کنید.'));
      loadCaptcha();
    } finally {
      setSending(false);
    }
  };

  if (sent) {
    return (
      <Alert severity="success" sx={{ fontSize: 17 }}>
        {t('درخواست شما ثبت شد. همکاران ما به‌زودی با شما تماس می‌گیرند.')}
      </Alert>
    );
  }

  const fieldSx = { bgcolor: MK.white, borderRadius: 1 };

  return (
    <Box component="form" onSubmit={send} noValidate>
      <Stack spacing={2}>
        {error && <Alert severity="error">{error}</Alert>}
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField fullWidth required label={t('نام شرکت یا سازمان')} value={form.companyName} onChange={set('companyName')} sx={fieldSx}
              slotProps={{ htmlInput: { maxLength: 150, autoComplete: 'organization' } }} />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField fullWidth required label={t('نام شما')} value={form.contactName} onChange={set('contactName')} sx={fieldSx}
              slotProps={{ htmlInput: { maxLength: 100, autoComplete: 'name' } }} />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField fullWidth required label={t('شماره تماس')} value={form.phone} onChange={set('phone')} sx={fieldSx}
              slotProps={{ htmlInput: { dir: 'ltr', inputMode: 'tel', autoComplete: 'tel', maxLength: 20 } }} />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField fullWidth type="email" label={t('ایمیل')} value={form.email} onChange={set('email')} sx={fieldSx}
              slotProps={{ htmlInput: { dir: 'ltr', autoComplete: 'email', maxLength: 150 } }} />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField fullWidth label={t('شهر')} value={form.city} onChange={set('city')} sx={fieldSx} slotProps={{ htmlInput: { maxLength: 100 } }} />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField fullWidth type="number" label={t('تعداد تقریبی خودرو')} value={form.fleetSizeEstimate} onChange={set('fleetSizeEstimate')} sx={fieldSx}
              slotProps={{ htmlInput: { min: 0, step: 1 } }} />
          </Grid>
          <Grid size={{ xs: 12 }}>
            <TextField fullWidth multiline minRows={3} label={t('توضیحات')} value={form.message} onChange={set('message')} sx={fieldSx}
              slotProps={{ htmlInput: { maxLength: 2000 } }} />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField fullWidth label={t('کد معرفی (اختیاری)')} value={form.referralCode} onChange={set('referralCode')} sx={fieldSx}
              helperText={t('اگر یکی از همکاران فروش شما را معرفی کرده است.')} slotProps={{ htmlInput: { dir: 'ltr', maxLength: 20 } }} />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <Stack direction="row" spacing={1} alignItems="flex-start">
              {captcha ? (
                <Box component="img" src={captcha.image} alt={t('کد امنیتی')} sx={{ height: 56, borderRadius: 1, border: `1px solid ${MK.border}`, bgcolor: MK.white }} />
              ) : (
                <Box sx={{ width: 120, height: 56, display: 'grid', placeItems: 'center' }}><CircularProgress size={20} /></Box>
              )}
              <Tooltip title={t('کد تازه')}>
                <IconButton onClick={loadCaptcha} aria-label={t('کد تازه')}><RefreshIcon /></IconButton>
              </Tooltip>
              <TextField fullWidth required label={t('کد امنیتی')} value={captchaAnswer} onChange={(e) => setCaptchaAnswer(e.target.value)} sx={fieldSx}
                slotProps={{ htmlInput: { dir: 'ltr', autoComplete: 'off', maxLength: 10 } }} />
            </Stack>
          </Grid>
        </Grid>

        {/* فیلد تله برای ربات‌ها: برای انسان نمایش داده نمی‌شود */}
        <Box aria-hidden="true" sx={{ position: 'absolute', insetInlineStart: -10000, width: 1, height: 1, overflow: 'hidden' }}>
          <input tabIndex={-1} autoComplete="off" name="website" value={form.website} onChange={set('website')} />
        </Box>

        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }}>
          <Button type="submit" variant="contained" size="large" disabled={!valid || sending}
            startIcon={sending ? <CircularProgress size={18} color="inherit" /> : <SendIcon />}
            sx={{ bgcolor: MK.navy, '&:hover': { bgcolor: MK.navy }, borderRadius: 2, px: 4 }}>
            {t('ثبت درخواست')}
          </Button>
          <Typography variant="body2" sx={{ color: MK.textMuted }}>
            {t('اطلاعات شما فقط برای تماس تیم فروش استفاده می‌شود.')}
          </Typography>
        </Stack>
      </Stack>
    </Box>
  );
};

export default LeadRequestForm;
