import { memo, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';

import { Alert, Button } from '@mui/material';

import { SMS_GATEWAY_PATH, getSmsAlert, smsAlertText } from './smsAlertApi';

// ✅ نوار هشدار اعتبار کاوه‌نگار در داشبورد مالک (وقتی هشداری نیست چیزی نمایش نمی‌دهد)
const SmsCreditAlertBanner = ({ reloadKey }) => {
  const { t } = useTranslation();
  const [alert, setAlert] = useState(null);

  useEffect(() => {
    let active = true;
    getSmsAlert().then((data) => active && setAlert(data)).catch(() => {});
    return () => {
      active = false;
    };
  }, [reloadKey]);

  if (!alert || alert.severity === 'none') return null;
  return (
    <Alert
      severity={alert.severity === 'error' ? 'error' : 'warning'}
      sx={{ mb: 2 }}
      action={<Button color="inherit" size="small" component={RouterLink} to={SMS_GATEWAY_PATH}>{t('درگاه پیامک')}</Button>}
    >
      {smsAlertText(alert, t)}
    </Alert>
  );
};

export default memo(SmsCreditAlertBanner);
