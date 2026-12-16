import { memo, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Alert, Button, Chip } from '@mui/material';
import NotificationsActiveIcon from '@mui/icons-material/NotificationsActive';
import NotificationsOffIcon from '@mui/icons-material/NotificationsOff';

import { disablePush, enablePush, getPushState, refreshPushIfGranted } from '../push/pushClient';

const HINTS = {
  unsupported: 'این مرورگر اعلان را پشتیبانی نمی‌کند. در آیفون ابتدا اپ را به صفحه‌ی اصلی اضافه کنید.',
  'no-worker': 'اعلان فقط در اپ نصب‌شده روی سرور (HTTPS) فعال می‌شود.',
  unavailable: 'اعلان روی این سرور هنوز تنظیم نشده است.',
  denied: 'اجازه‌ی اعلان در تنظیمات مرورگر بسته شده است؛ از تنظیمات سایت آن را باز کنید.',
};

// ✅ روشن/خاموش کردن اعلان پیام تازه برای همین گوشی
// onLabel/offLabel: متن دکمه برای جاهای دیگر (مثلاً اعلان ثبت‌های راننده)؛ quiet: راهنمای «پشتیبانی نمی‌شود» نشان داده نشود
const PushToggle = ({ app, onLabel = 'اعلان پیام روشن است', offLabel = 'روشن کردن اعلان پیام', quiet = false }) => {
  const { t } = useTranslation();
  const [state, setState] = useState('checking');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    refreshPushIfGranted(app)
      .catch(() => {})
      .then(() => getPushState())
      .then((value) => active && setState(value))
      .catch(() => active && setState('unsupported'));
    return () => {
      active = false;
    };
  }, [app]);

  if (state === 'checking') return null;
  if (HINTS[state]) {
    if (quiet) return null;
    return <Alert severity="info" sx={{ py: 0 }}>{t(HINTS[state])}</Alert>;
  }

  const toggle = async () => {
    setBusy(true);
    try {
      setState(state === 'on' ? await disablePush() : await enablePush(app));
    } catch {
      setState('unsupported');
    } finally {
      setBusy(false);
    }
  };

  return state === 'on' ? (
    <Chip
      color="success"
      icon={<NotificationsActiveIcon />}
      label={t(onLabel)}
      onDelete={busy ? undefined : toggle}
      deleteIcon={<NotificationsOffIcon />}
    />
  ) : (
    <Button size="small" variant="outlined" startIcon={<NotificationsActiveIcon />} onClick={toggle} disabled={busy}>
      {t(offLabel)}
    </Button>
  );
};

export default memo(PushToggle);
