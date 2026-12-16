import { memo } from 'react';
import { Alert, Button, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

// ✅ نوار هشدار بالای فهرست: چند رکورد را راننده ثبت کرده و منتظر بررسی/تکمیل مدارک اپراتور است
// note: توضیح اضافه زیر هشدار (مثلاً در دمو: «تکمیل شد» ذخیره نمی‌شود)
const DriverEntryReviewBar = ({ count, filtering, onToggle, error, note }) => {
  const { t } = useTranslation();
  if (!count && !error) return null;

  return (
    <Stack spacing={1} sx={{ mb: 2 }}>
      {count > 0 && (
        <Alert
          severity="warning"
          action={
            <Button color="inherit" size="small" onClick={onToggle}>
              {filtering ? t('نمایش همه') : t('فقط موارد نیازمند تکمیل')}
            </Button>
          }
        >
          {t(
            '{{count}} رکورد را راننده ثبت کرده است (ردیف‌های برجسته). رکورد و مدارک را بررسی و کامل کنید، سپس «تکمیل شد» را بزنید.',
            { count },
          )}
          {note && (
            <Typography variant="caption" component="div" sx={{ mt: 0.5, opacity: 0.85 }}>
              {t(note)}
            </Typography>
          )}
        </Alert>
      )}
      {error && <Alert severity="error">{t(error)}</Alert>}
    </Stack>
  );
};

export default memo(DriverEntryReviewBar);
