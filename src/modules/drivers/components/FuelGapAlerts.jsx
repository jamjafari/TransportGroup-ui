import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Alert, AlertTitle, Button, Dialog, DialogActions, DialogContent, DialogTitle, Stack, TextField, Tooltip, Typography,
} from '@mui/material';

import toApiError from '@/services/apiError';
import { formatDate, formatDateTime, formatNumber } from '@/utils';

import { dismissFuelGap, extendFuelGap } from '../api/driverFuelApi';

const l100 = (value) => formatNumber(value, { maximumFractionDigits: 1 });

/**
 * ✅ هشدار «فراموشی ثبت سوخت‌گیری» برای راننده (در «خودروی من» و صفحه‌ی سوخت‌گیری).
 * مصرف بین دو سوخت‌گیری آخر خیلی کمتر از معمول است ⇒ احتمالاً یک سوخت‌گیری ثبت نشده.
 * راننده تا مهلت (۲ روز، یک بار قابل تمدید) آن را ثبت می‌کند یا می‌گوید چیزی جا نیفتاده؛
 * تا حل نشدن، این بازه در میانگین مصرف حساب نمی‌شود.
 */
// readOnly: دموی عمومی — همان کارت با دکمه‌های غیرفعال
const FuelGapAlerts = ({ gaps, onRecord, onChanged, readOnly = false }) => {
  const { t } = useTranslation();
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState(null);
  const [dismissing, setDismissing] = useState(null);
  const [note, setNote] = useState('');

  if (!gaps?.length) return null;

  const run = async (id, action, fallback) => {
    setBusy(id);
    setError(null);
    try {
      const response = await action();
      if (!response.success) throw toApiError(response, fallback);
      setDismissing(null);
      setNote('');
      onChanged?.();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(null);
    }
  };

  return (
    <Stack spacing={1}>
      {error && <Alert severity="error" onClose={() => setError(null)}>{error}</Alert>}
      {gaps.map((gap, index) => (
        <Alert key={gap.id ?? index} severity="warning" variant="outlined" sx={{ '& .MuiAlert-message': { width: '100%' } }}>
          <AlertTitle sx={{ fontWeight: 700 }}>{t('سوخت‌گیری جاافتاده؟')}</AlertTitle>
          <Typography variant="body2">
            {t('مصرف بین کیلومتر {{from}} ({{fromDate}}) و {{to}} ({{toDate}}) فقط {{observed}} لیتر در ۱۰۰ کیلومتر شده؛ مصرف معمول این خودرو حدود {{expected}} است. احتمالاً یک سوخت‌گیری بین این دو ثبت نشده است.', {
              from: formatNumber(gap.fromOdometerKm),
              fromDate: formatDate(gap.fromDate),
              to: formatNumber(gap.toOdometerKm),
              toDate: formatDate(gap.toDate),
              observed: l100(gap.observedL100),
              expected: l100(gap.expectedL100),
            })}
          </Typography>
          <Typography variant="body2" fontWeight={700} sx={{ mt: 0.5 }}>
            {t('مهلت ثبت: {{due}}', { due: formatDateTime(gap.dueAt) })}
          </Typography>
          <Typography variant="caption" color="text.secondary" display="block">
            {t('اگر تا این مهلت ثبت نشود، این بازه در میانگین مصرف سوخت حساب نمی‌شود.')}
          </Typography>
          <Tooltip title={readOnly ? t('در دمو غیرفعال است؛ در اپ واقعی راننده کار می‌کند.') : ''}>
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap sx={{ mt: 1 }}>
            <Button size="small" variant="contained" color="warning" onClick={() => onRecord?.(gap)} disabled={readOnly || busy === gap.id}>
              {t('ثبت سوخت‌گیری جاافتاده')}
            </Button>
            {gap.canExtend && (
              <Button
                size="small"
                variant="outlined"
                disabled={readOnly || busy === gap.id}
                onClick={() => run(gap.id, () => extendFuelGap(gap.id), 'تمدید مهلت انجام نشد.')}
              >
                {t('تمدید ۲ روز')}
              </Button>
            )}
            <Button size="small" color="inherit" disabled={readOnly || busy === gap.id} onClick={() => setDismissing(gap)}>
              {t('چیزی جا نیفتاده')}
            </Button>
          </Stack>
          </Tooltip>
          {!gap.canExtend && (
            <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5 }}>
              {t('مهلت یک بار تمدید شده است؛ برای فرصت بیشتر با دفتر تماس بگیرید.')}
            </Typography>
          )}
        </Alert>
      ))}

      <Dialog open={!!dismissing} onClose={() => !busy && setDismissing(null)} fullWidth maxWidth="xs">
        <DialogTitle>{t('چیزی جا نیفتاده؟')}</DialogTitle>
        <DialogContent>
          <Typography variant="body2" sx={{ mb: 1.5 }}>
            {t('هشدار بسته می‌شود ولی این بازه در میانگین مصرف حساب نمی‌شود و پاسخ شما برای دفتر نمایش داده می‌شود.')}
          </Typography>
          <TextField
            label={t('توضیح (اختیاری)')}
            placeholder={t('مثلاً: باک را کامل پر نکرده بودم')}
            value={note}
            onChange={(e) => setNote(e.target.value)}
            inputProps={{ maxLength: 300 }}
            multiline
            minRows={2}
            fullWidth
          />
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setDismissing(null)} disabled={!!busy}>{t('انصراف')}</Button>
          <Button
            variant="contained"
            disabled={!!busy}
            onClick={() => run(dismissing.id, () => dismissFuelGap(dismissing.id, note.trim()), 'ثبت پاسخ انجام نشد.')}
          >
            {t('تأیید')}
          </Button>
        </DialogActions>
      </Dialog>
    </Stack>
  );
};

export default FuelGapAlerts;
