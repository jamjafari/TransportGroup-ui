import { useCallback, useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { Alert, Box, Button, Chip, CircularProgress, Stack, TextField, Typography } from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';

import axiosClient from '@/core/http/axiosClient';
import { formatDate } from '@/utils';

import MarketingSeo from '../components/MarketingSeo';
import PageIntro from '../components/PageIntro';
import { MarketingSection } from '../components/MarketingSection';
import { MK } from '../theme/marketingPalette';

const STATUS = {
  Pending: { label: 'در انتظار بررسی', color: 'warning' },
  Approved: { label: 'تأیید شده', color: 'success' },
  Rejected: { label: 'رد شده', color: 'error' },
};

// ✅ فاز ۱۱: پیگیری وضعیت درخواست همکاری با کد، بدون ورود
const PartnerStatusPage = () => {
  const { t } = useTranslation();
  const [params] = useSearchParams();
  const [code, setCode] = useState(() => params.get('code') ?? '');
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const search = useCallback(async (value) => {
    const query = (value ?? '').trim();
    if (!query) return;
    setLoading(true);
    setError(null);
    setResult(null);
    try {
      const { data } = await axiosClient.get('/public/partner-applications/status', { params: { code: query } });
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.message || t('درخواستی با این کد پیدا نشد.'));
    } finally {
      setLoading(false);
    }
  }, [t]);

  // کد موجود در لینک ⇐ جست‌وجوی خودکار پس از بارگذاری (بدون setState همزمان در بدنه‌ی effect)
  useEffect(() => {
    const initial = params.get('code');
    if (!initial) return undefined;
    const timer = setTimeout(() => search(initial), 0);
    return () => clearTimeout(timer);
  }, [params, search]);

  const status = result ? (STATUS[result.status] ?? { label: result.status, color: 'default' }) : null;

  return (
    <>
      <MarketingSeo title="پیگیری درخواست همکاری" description="وضعیت درخواست همکاری در فروش خود را با کد پیگیری ببینید." />
      <PageIntro
        eyebrow="همکاری در فروش"
        title="وضعیت درخواست خود را ببینید"
        description="کد پیگیری‌ای که پس از ثبت درخواست دریافت کردید را وارد کنید."
      />
      <MarketingSection background="white">
        <Box sx={{ maxWidth: 640, mx: 'auto' }}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
            <TextField fullWidth label={t('کد پیگیری')} value={code}
              onChange={(e) => setCode(e.target.value.toUpperCase())}
              placeholder="PA-XXXXXXXX"
              slotProps={{ htmlInput: { dir: 'ltr', maxLength: 20 } }} />
            <Button variant="contained" size="large" onClick={() => search(code)} disabled={loading || !code.trim()}
              startIcon={loading ? <CircularProgress size={18} color="inherit" /> : <SearchIcon />}
              sx={{ bgcolor: MK.navy, '&:hover': { bgcolor: MK.navy }, borderRadius: 2, px: 4, flexShrink: 0 }}>
              {t('بررسی')}
            </Button>
          </Stack>

          {error && <Alert severity="error" sx={{ mt: 3 }}>{error}</Alert>}

          {result && (
            <Box sx={{ mt: 4, p: 3, borderRadius: 3, border: `1px solid ${MK.border}`, bgcolor: MK.light }}>
              <Stack spacing={1.5}>
                <Stack direction="row" spacing={1.5} alignItems="center">
                  <Typography sx={{ fontWeight: 800, color: MK.navy }}>{result.code}</Typography>
                  <Chip label={t(status.label)} color={status.color} size="small" />
                </Stack>
                <Typography sx={{ color: MK.text }}>{t('نام متقاضی')}: {result.fullName}</Typography>
                <Typography sx={{ color: MK.textMuted, fontSize: 15 }}>
                  {t('تاریخ ارسال درخواست')}: {formatDate(result.createdAt)}
                  {result.reviewedAt ? ` — ${t('تاریخ بررسی')}: ${formatDate(result.reviewedAt)}` : ''}
                </Typography>
                {result.status === 'Pending' && (
                  <Alert severity="info">{t('درخواست شما در صف بررسی است. پس از تأیید می‌توانید وارد پنل بازاریاب شوید.')}</Alert>
                )}
                {result.status === 'Approved' && (
                  <Alert severity="success">
                    {t('درخواست شما تأیید شد. اکنون با نام کاربری و رمزی که انتخاب کردید وارد شوید.')}
                  </Alert>
                )}
                {result.status === 'Rejected' && result.reviewNote && (
                  <Alert severity="warning">{result.reviewNote}</Alert>
                )}
                {result.status === 'Approved' && (
                  <Box>
                    <Button variant="outlined" href="/login">{t('ورود به حساب')}</Button>
                  </Box>
                )}
              </Stack>
            </Box>
          )}
        </Box>
      </MarketingSection>
    </>
  );
};

export default PartnerStatusPage;
