import { useCallback, useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import {
  Alert,
  Box,
  Button,
  Checkbox,
  CircularProgress,
  FormControlLabel,
  Grid,
  IconButton,
  MenuItem,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import RefreshIcon from '@mui/icons-material/Refresh';
import SendIcon from '@mui/icons-material/Send';

import axiosClient from '@/core/http/axiosClient';

import MarketingButton from '../components/MarketingButton';
import MarketingSeo from '../components/MarketingSeo';
import PageIntro from '../components/PageIntro';
import { MarketingSection } from '../components/MarketingSection';
import { MK } from '../theme/marketingPalette';

const EMPTY = {
  fullName: '', companyName: '', nationalId: '', phone: '', email: '', city: '', region: '',
  partnerType: 'Referral', experience: '', audience: '', note: '',
  userName: '', password: '', confirmPassword: '', source: '',
};

// ✅ فاز ۱۱: فرم عمومی درخواست همکاری. داوطلب ورود خودش را انتخاب می‌کند و تا تأیید، حسابش غیرفعال است.
const PartnerApplyPage = () => {
  const { t } = useTranslation();
  const [form, setForm] = useState(EMPTY);
  const [terms, setTerms] = useState(false);
  const [website, setWebsite] = useState('');
  const [captcha, setCaptcha] = useState(null);
  const [captchaAnswer, setCaptchaAnswer] = useState('');
  const [sending, setSending] = useState(false);
  const [error, setError] = useState(null);
  const [result, setResult] = useState(null);
  const [copied, setCopied] = useState(false);

  const loadCaptcha = useCallback(() => {
    setCaptchaAnswer('');
    return axiosClient.get('/auth/captcha')
      .then(({ data }) => setCaptcha(data))
      .catch(() => setCaptcha(null));
  }, []);

  useEffect(() => {
    let active = true;
    axiosClient.get('/auth/captcha')
      .then(({ data }) => active && setCaptcha(data))
      .catch(() => active && setCaptcha(null));
    return () => { active = false; };
  }, []);

  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const passwordOk = form.password.length >= 8 && form.password === form.confirmPassword;
  const valid = form.fullName.trim().length >= 2 && form.phone.trim() && form.userName.trim().length >= 3
    && passwordOk && terms && captchaAnswer.trim() && captcha;

  const send = async (e) => {
    e.preventDefault();
    setSending(true);
    setError(null);
    try {
      const { data } = await axiosClient.post('/public/partner-applications', {
        fullName: form.fullName,
        companyName: form.companyName || null,
        nationalId: form.nationalId || null,
        phone: form.phone,
        email: form.email || null,
        city: form.city || null,
        region: form.region || null,
        partnerType: form.partnerType,
        experience: form.experience || null,
        audience: form.audience || null,
        note: form.note || null,
        userName: form.userName,
        password: form.password,
        termsAccepted: terms,
        source: form.source || 'website',
        captchaId: captcha?.captchaId,
        captchaAnswer,
        website,
      });
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.message || t('ثبت درخواست انجام نشد. لطفاً دوباره تلاش کنید.'));
      loadCaptcha();
    } finally {
      setSending(false);
    }
  };

  if (result?.code) {
    return (
      <>
        <MarketingSeo title="درخواست همکاری ثبت شد" description="درخواست همکاری در فروش شما ثبت شد و در انتظار بررسی است." />
        <PageIntro eyebrow="همکاری در فروش" title="درخواست شما ثبت شد" description="همکاران ما درخواست را بررسی می‌کنند و نتیجه را از همین صفحه پیگیری می‌کنید." />
        <MarketingSection background="white">
          <Box sx={{ maxWidth: 720, mx: 'auto', textAlign: 'center' }}>
            <Alert severity="success" sx={{ fontSize: 17, mb: 3 }}>
              {t('درخواست همکاری شما با موفقیت ثبت شد و در انتظار تأیید است.')}
            </Alert>
            <Typography sx={{ color: MK.textMuted, mb: 1 }}>{t('کد پیگیری شما')}</Typography>
            <Stack direction="row" spacing={1} justifyContent="center" alignItems="center" sx={{ mb: 3 }}>
              <Typography sx={{ fontFamily: 'monospace', fontSize: 26, fontWeight: 800, color: MK.navy, letterSpacing: 2 }}>
                {result.code}
              </Typography>
              <Tooltip title={t('کپی کد')}>
                <IconButton
                  onClick={() => navigator.clipboard?.writeText(result.code).then(() => setCopied(true))}
                  aria-label={t('کپی کد')}
                >
                  <ContentCopyIcon fontSize="small" />
                </IconButton>
              </Tooltip>
            </Stack>
            {copied && <Typography variant="caption" sx={{ color: MK.textMuted }}>{t('کد کپی شد.')}</Typography>}
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="center" sx={{ mt: 2 }}>
              <MarketingButton to={`/partners/status?code=${encodeURIComponent(result.code)}`}>
                {t('پیگیری وضعیت')}
              </MarketingButton>
              <MarketingButton to="/partners/guide" tone="secondary">{t('راهنمای شروع کار')}</MarketingButton>
            </Stack>
            <Typography sx={{ color: MK.textMuted, mt: 4, fontSize: 15 }}>
              {t('این کد را نگه دارید؛ برای پیگیری وضعیت و تماس با پشتیبانی لازم است.')}
            </Typography>
          </Box>
        </MarketingSection>
      </>
    );
  }

  const fieldSx = { bgcolor: MK.white, borderRadius: 1 };

  return (
    <>
      <MarketingSeo title="درخواست همکاری در فروش" description="فرم معرفی بازاریاب/همکار فروش باتورو: اطلاعات خود را ثبت کنید و پس از تأیید، ورود شما فعال می‌شود." />
      <PageIntro
        eyebrow="همکاری در فروش"
        title="خودتان را معرفی کنید"
        description="فرم را کامل کنید؛ پس از تأیید تیم فروش، ورود شما فعال می‌شود و راهنمای کار، پورسانت و رقابت در پنل بازاریاب در دسترس است."
      />
      <MarketingSection background="white">
        <Box component="form" onSubmit={send} noValidate sx={{ maxWidth: 980, mx: 'auto' }}>
          <Stack spacing={2}>
            {error && <Alert severity="error">{error}</Alert>}

            <Typography sx={{ fontWeight: 800, color: MK.navy, fontSize: 20 }}>{t('اطلاعات شخصی')}</Typography>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField fullWidth required label={t('نام و نام خانوادگی')} value={form.fullName} onChange={set('fullName')} sx={fieldSx}
                  slotProps={{ htmlInput: { maxLength: 150, autoComplete: 'name' } }} />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField fullWidth label={t('نام شرکت (اختیاری)')} value={form.companyName} onChange={set('companyName')} sx={fieldSx}
                  slotProps={{ htmlInput: { maxLength: 150, autoComplete: 'organization' } }} />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField fullWidth label={t('کد ملی / شناسه ملی')} value={form.nationalId} onChange={set('nationalId')} sx={fieldSx}
                  slotProps={{ htmlInput: { dir: 'ltr', inputMode: 'numeric', maxLength: 11 } }} />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField fullWidth required label={t('شماره تماس')} value={form.phone} onChange={set('phone')} sx={fieldSx}
                  slotProps={{ htmlInput: { dir: 'ltr', inputMode: 'tel', autoComplete: 'tel', maxLength: 20 } }} />
              </Grid>
              <Grid size={{ xs: 12, md: 6 }}>
                <TextField fullWidth type="email" label={t('ایمیل')} value={form.email} onChange={set('email')} sx={fieldSx}
                  slotProps={{ htmlInput: { dir: 'ltr', autoComplete: 'email', maxLength: 150 } }} />
              </Grid>
              <Grid size={{ xs: 12, md: 3 }}>
                <TextField fullWidth label={t('شهر')} value={form.city} onChange={set('city')} sx={fieldSx}
                  slotProps={{ htmlInput: { maxLength: 100 } }} />
              </Grid>
              <Grid size={{ xs: 12, md: 3 }}>
                <TextField fullWidth label={t('منطقه')} value={form.region} onChange={set('region')} sx={fieldSx}
                  slotProps={{ htmlInput: { maxLength: 100 } }} />
              </Grid>
            </Grid>

            <Typography sx={{ fontWeight: 800, color: MK.navy, fontSize: 20, pt: 2 }}>{t('همکاری')}</Typography>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, md: 4 }}>
                <TextField select fullWidth label={t('نوع همکاری')} value={form.partnerType} onChange={set('partnerType')} sx={fieldSx}>
                  <MenuItem value="Referral">{t('معرف سرنخ')}</MenuItem>
                  <MenuItem value="SalesAgent">{t('نماینده فروش')}</MenuItem>
                </TextField>
              </Grid>
              <Grid size={{ xs: 12, md: 8 }}>
                <TextField fullWidth label={t('مخاطبی که می‌توانید معرفی کنید')} value={form.audience} onChange={set('audience')} sx={fieldSx}
                  placeholder={t('مثلاً: شرکت‌های حمل‌ونقل با بیش از ۲۰ خودرو')}
                  slotProps={{ htmlInput: { maxLength: 1000 } }} />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField fullWidth multiline minRows={3} label={t('تجربه‌ی شما در فروش یا صنعت حمل‌ونقل')}
                  value={form.experience} onChange={set('experience')} sx={fieldSx}
                  slotProps={{ htmlInput: { maxLength: 2000 } }} />
              </Grid>
              <Grid size={{ xs: 12 }}>
                <TextField fullWidth multiline minRows={2} label={t('توضیحات (اختیاری)')} value={form.note} onChange={set('note')} sx={fieldSx}
                  slotProps={{ htmlInput: { maxLength: 2000 } }} />
              </Grid>
            </Grid>

            <Typography sx={{ fontWeight: 800, color: MK.navy, fontSize: 20, pt: 2 }}>{t('حساب ورود شما')}</Typography>
            <Typography sx={{ color: MK.textMuted, fontSize: 15 }}>
              {t('پس از تأیید، با همین نام کاربری و رمز وارد پنل بازاریاب می‌شوید. رمز فقط به‌صورت هش‌شده ذخیره می‌شود.')}
            </Typography>
            <Grid container spacing={2}>
              <Grid size={{ xs: 12, md: 4 }}>
                <TextField fullWidth required label={t('نام کاربری')} value={form.userName} onChange={set('userName')} sx={fieldSx}
                  helperText={t('حروف انگلیسی، رقم، نقطه، خط تیره یا زیرخط (۳ تا ۵۰ نویسه)')}
                  slotProps={{ htmlInput: { dir: 'ltr', autoComplete: 'username', maxLength: 50 } }} />
              </Grid>
              <Grid size={{ xs: 12, md: 4 }}>
                <TextField fullWidth required type="password" label={t('رمز عبور')} value={form.password} onChange={set('password')} sx={fieldSx}
                  helperText={t('حداقل ۸ نویسه')}
                  slotProps={{ htmlInput: { dir: 'ltr', autoComplete: 'new-password', maxLength: 128 } }} />
              </Grid>
              <Grid size={{ xs: 12, md: 4 }}>
                <TextField fullWidth required type="password" label={t('تکرار رمز عبور')} value={form.confirmPassword}
                  onChange={set('confirmPassword')} sx={fieldSx}
                  error={form.confirmPassword.length > 0 && form.password !== form.confirmPassword}
                  slotProps={{ htmlInput: { dir: 'ltr', autoComplete: 'new-password', maxLength: 128 } }} />
              </Grid>
            </Grid>

            <FormControlLabel
              control={<Checkbox checked={terms} onChange={(e) => setTerms(e.target.checked)} />}
              label={<Typography sx={{ fontSize: 15, color: MK.text }}>
                {t('شرایط همکاری در فروش را می‌پذیرم؛ نرخ پورسانت و پرداخت فقط در قرارداد همکاری تعیین می‌شود.')}
              </Typography>}
            />

            <Grid container spacing={2} alignItems="flex-start">
              <Grid size={{ xs: 12, md: 6 }}>
                <Stack direction="row" spacing={1} alignItems="flex-start">
                  {captcha ? (
                    <Box component="img" src={captcha.image} alt={t('کد امنیتی')}
                      sx={{ height: 56, borderRadius: 1, border: `1px solid ${MK.border}`, bgcolor: MK.white }} />
                  ) : (
                    <Box sx={{ width: 120, height: 56, display: 'grid', placeItems: 'center' }}><CircularProgress size={20} /></Box>
                  )}
                  <Tooltip title={t('کد تازه')}>
                    <IconButton onClick={loadCaptcha} aria-label={t('کد تازه')}><RefreshIcon /></IconButton>
                  </Tooltip>
                  <TextField fullWidth required label={t('کد امنیتی')} value={captchaAnswer}
                    onChange={(e) => setCaptchaAnswer(e.target.value)} sx={fieldSx}
                    slotProps={{ htmlInput: { dir: 'ltr', autoComplete: 'off', maxLength: 10 } }} />
                </Stack>
              </Grid>
            </Grid>

            <Box aria-hidden="true" sx={{ position: 'absolute', insetInlineStart: -10000, width: 1, height: 1, overflow: 'hidden' }}>
              <input tabIndex={-1} autoComplete="off" name="website" value={website} onChange={(e) => setWebsite(e.target.value)} />
            </Box>

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }}>
              <Button type="submit" variant="contained" size="large" disabled={!valid || sending}
                startIcon={sending ? <CircularProgress size={18} color="inherit" /> : <SendIcon />}
                sx={{ bgcolor: MK.navy, '&:hover': { bgcolor: MK.navy }, borderRadius: 2, px: 4 }}>
                {t('ثبت درخواست')}
              </Button>
              <Typography variant="body2" sx={{ color: MK.textMuted }}>
                {t('وضعیت را می‌توانید با کد پیگیری، بدون ورود، ببینید.')}
              </Typography>
            </Stack>

            <Typography variant="body2" sx={{ color: MK.textMuted }}>
              {t('قبلاً درخواست داده‌اید؟')}{' '}
              <Box component={RouterLink} to="/partners/status" sx={{ color: MK.navy, fontWeight: 700 }}>
                {t('پیگیری وضعیت')}
              </Box>
            </Typography>
          </Stack>
        </Box>
      </MarketingSection>
    </>
  );
};

export default PartnerApplyPage;
