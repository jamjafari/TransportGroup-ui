import { memo, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Alert, Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField, Typography } from '@mui/material';

import axiosClient from '@/core/http/axiosClient';

// ✅ «فراموشی نام کاربری یا رمز»: درخواست با پیامک برای مدیر سازمان فرستاده می‌شود تا رمز را بازنشانی کند.
// پاسخ سرور همیشه یکسان است (وجود یا نبود نام کاربری لو نمی‌رود).
const ForgotPasswordDialog = ({ open, initialUserName = '', onClose }) => {
  const { t } = useTranslation();
  const [userName, setUserName] = useState(initialUserName);
  const [sending, setSending] = useState(false);
  const [result, setResult] = useState(null);

  useEffect(() => {
    if (!open) return;
    setUserName(initialUserName);
    setResult(null);
  }, [open, initialUserName]);

  const send = async () => {
    setSending(true);
    try {
      const response = await axiosClient.post('/auth/forgot-password', { userName });
      setResult({ severity: 'success', text: response.data?.message });
    } catch (error) {
      setResult({
        severity: 'error',
        text: error.response?.status === 429
          ? t('درخواست‌های زیادی فرستاده شده؛ چند دقیقه‌ی دیگر دوباره تلاش کنید.')
          : error.response?.data?.message || t('ارتباط با سرور انجام نشد.'),
      });
    } finally {
      setSending(false);
    }
  };

  return (
    <Dialog open={open} onClose={() => !sending && onClose()} fullWidth maxWidth="xs">
      <DialogTitle>{t('فراموشی نام کاربری یا رمز عبور')}</DialogTitle>
      <DialogContent dividers>
        <Stack spacing={2}>
          <Typography variant="body2" color="text.secondary">
            {t('نام کاربری خود را وارد کنید تا با پیامک برای مدیر سازمانتان فرستاده شود. مدیر رمز شما را بازنشانی می‌کند و رمز موقت به موبایل شما پیامک می‌شود. اگر نام کاربری را هم فراموش کرده‌اید، مستقیم با مدیر سازمان تماس بگیرید.')}
          </Typography>
          {result?.severity === 'success' ? (
            <Alert severity="success">{result.text}</Alert>
          ) : (
            <>
              <TextField
                autoFocus
                label={t('نام کاربری')}
                value={userName}
                onChange={(e) => setUserName(e.target.value)}
                slotProps={{ htmlInput: { dir: 'ltr', maxLength: 100, autoComplete: 'username' } }}
              />
              {result && <Alert severity={result.severity}>{result.text}</Alert>}
            </>
          )}
        </Stack>
      </DialogContent>
      <DialogActions>
        {result?.severity === 'success' ? (
          <Button variant="contained" onClick={onClose}>{t('بستن')}</Button>
        ) : (
          <>
            <Button variant="outlined" onClick={onClose} disabled={sending}>{t('انصراف')}</Button>
            <Button variant="contained" onClick={send} disabled={sending || userName.trim().length < 2}>
              {sending ? t('در حال ارسال…') : t('ارسال درخواست به مدیر')}
            </Button>
          </>
        )}
      </DialogActions>
    </Dialog>
  );
};

export default memo(ForgotPasswordDialog);
