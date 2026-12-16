import React, { memo } from 'react';

import { Button, Dialog, DialogActions, DialogContent, DialogTitle, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

// ✅ هشدار دقیقه‌ی آخر پیش از خروج خودکار
const IdleWarningDialog = ({ remainingMs, onStay, onLogout }) => {
  const { t } = useTranslation();
  const seconds = Math.max(0, Math.ceil((remainingMs ?? 0) / 1000));

  return (
    <Dialog open={remainingMs != null} onClose={onStay} maxWidth="xs" fullWidth>
      <DialogTitle>{t('خروج خودکار')}</DialogTitle>
      <DialogContent>
        <Typography>
          {t('به‌دلیل عدم فعالیت، تا {{seconds}} ثانیه‌ی دیگر از سامانه خارج می‌شوید.', { seconds })}
        </Typography>
      </DialogContent>
      <DialogActions>
        <Button onClick={onLogout}>{t('خروج')}</Button>
        <Button variant="contained" onClick={onStay} autoFocus>
          {t('ادامه‌ی کار')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default memo(IdleWarningDialog);
