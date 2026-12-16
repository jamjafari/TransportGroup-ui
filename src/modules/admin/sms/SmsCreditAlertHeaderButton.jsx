import { memo, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { IconButton, Tooltip } from '@mui/material';
import SmsFailedIcon from '@mui/icons-material/SmsFailed';

import { useAuth } from '@/hooks';

import { SMS_GATEWAY_PATH, getSmsAlert, smsAlertText } from './smsAlertApi';

// ✅ هشدار اعتبار کاوه‌نگار در نوار بالای مالک: فقط وقتی اعتبار رو به اتمام/تمام‌شده، حساب منقضی یا
// در آستانه‌ی انقضا، یا بررسی ناموفق است دیده می‌شود (هر ۵ دقیقه تازه می‌شود). کلیک ⇐ صفحه‌ی درگاه پیامک.
const SmsCreditAlertHeaderButton = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { can } = useAuth();
  const visible = can('Tenant.ManageAll');
  const [alert, setAlert] = useState(null);

  useEffect(() => {
    if (!visible) return undefined;
    let active = true;
    const tick = () => {
      if (!active || document.visibilityState !== 'visible') return;
      getSmsAlert().then((data) => active && setAlert(data)).catch(() => {});
    };
    tick();
    const timer = setInterval(tick, 5 * 60 * 1000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [visible]);

  if (!visible || !alert || alert.severity === 'none') return null;

  const hint = smsAlertText(alert, t) || t('هشدار درگاه پیامک');
  return (
    <Tooltip title={hint}>
      <IconButton
        aria-label={hint}
        onClick={() => navigate(SMS_GATEWAY_PATH)}
        sx={(theme) => ({ color: (theme.vars || theme).palette[alert.severity === 'error' ? 'error' : 'warning'].main })}
      >
        <SmsFailedIcon />
      </IconButton>
    </Tooltip>
  );
};

export default memo(SmsCreditAlertHeaderButton);
