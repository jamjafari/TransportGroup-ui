import { memo, useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Accordion, AccordionDetails, AccordionSummary, Alert, Box, Button, Chip, Divider, Stack, Typography,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';

import { IranPlate } from '@/components/common/plate';
import { useAuth } from '@/hooks';
import { apiClient } from '@/services';
import toApiError from '@/services/apiError';
import { formatDate, formatDateTime, formatNumber } from '@/utils';

// وضعیت مؤثر از سرور: 0 باز، 1 حل‌شده، 2 «چیزی جا نیفتاده»، 3 منقضی
const STATUS = {
  0: { label: 'منتظر راننده', color: 'warning' },
  1: { label: 'سوخت‌گیری ثبت شد', color: 'success' },
  2: { label: 'راننده: چیزی جا نیفتاده', color: 'info' },
  3: { label: 'مهلت گذشت', color: 'error' },
};

const l100 = (v) => formatNumber(v, { maximumFractionDigits: 1 });

/**
 * ✅ دفتر: هشدارهای «فراموشی ثبت سوخت‌گیری» راننده‌ها (مصرف بین دو سوخت‌گیری خیلی کمتر از معمول).
 * بازه‌های حل‌نشده (باز، پاسخ «چیزی جا نیفتاده»، منقضی) در میانگین مصرف گزارش‌ها حساب نمی‌شوند.
 * راننده یک بار ۲ روز تمدید می‌کند؛ بعد از آن تمدید (حتی پس از انقضا) از اینجا.
 */
const FuelGapOfficePanel = () => {
  const { t } = useTranslation();
  const { can } = useAuth();
  const [gaps, setGaps] = useState([]);
  const [busy, setBusy] = useState(null);
  const [error, setError] = useState(null);

  const load = useCallback(async () => {
    const response = await apiClient.get('/fuel-gaps');
    if (response.success) setGaps(response.data ?? []);
  }, []);

  useEffect(() => {
    let active = true;
    apiClient.get('/fuel-gaps').then((response) => {
      if (active && response.success) setGaps(response.data ?? []);
    });
    return () => { active = false; };
  }, []);

  const extend = async (id) => {
    setBusy(id);
    setError(null);
    try {
      const response = await apiClient.post(`/fuel-gaps/${id}/extend`);
      if (!response.success) throw toApiError(response, 'تمدید مهلت انجام نشد.');
      await load();
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(null);
    }
  };

  if (gaps.length === 0) return null;
  const open = gaps.filter((g) => g.status === 0).length;

  return (
    <Accordion
      defaultExpanded={open > 0}
      disableGutters
      sx={{ mb: 2, border: '1px solid', borderColor: 'divider', borderRadius: 2, boxShadow: 'none', '&:before': { display: 'none' } }}
    >
      <AccordionSummary expandIcon={<ExpandMoreIcon />}>
        <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
          <Typography variant="subtitle2" fontWeight={700}>{t('هشدارهای فراموشی ثبت سوخت‌گیری')}</Typography>
          {open > 0 && <Chip size="small" color="warning" label={t('{{count}} باز', { count: formatNumber(open) })} />}
        </Stack>
      </AccordionSummary>
      <AccordionDetails>
        <Typography variant="caption" color="text.secondary" display="block" sx={{ mb: 1 }}>
          {t('مصرف بین دو سوخت‌گیری پشت سر هم کمتر از ۶۰٪ مصرف معمول همان خودرو بوده است. راننده ۲ روز فرصت دارد سوخت‌گیری جاافتاده را ثبت کند (یک بار قابل تمدید). تا حل نشدن، این بازه در میانگین مصرف گزارش‌ها حساب نمی‌شود.')}
        </Typography>
        {error && <Alert severity="error" sx={{ mb: 1 }} onClose={() => setError(null)}>{error}</Alert>}
        <Stack divider={<Divider flexItem />} spacing={1}>
          {gaps.map((gap) => {
            const status = STATUS[gap.status] ?? STATUS[0];
            const canExtend = can('FuelRecord.Edit') && (gap.status === 0 || gap.status === 3);
            return (
              <Stack key={gap.id} direction={{ xs: 'column', md: 'row' }} spacing={1.5} alignItems={{ md: 'center' }}>
                <Box sx={{ minWidth: 150 }}>
                  <IranPlate value={gap.plateNumber} />
                  {gap.driverName && <Typography variant="caption" color="text.secondary" display="block">{gap.driverName}</Typography>}
                </Box>
                <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                  <Typography variant="body2">
                    {t('کیلومتر {{from}} ← {{to}} ({{fromDate}} تا {{toDate}}): {{observed}} لیتر/۱۰۰ک‌م؛ معمول {{expected}}', {
                      from: formatNumber(gap.fromOdometerKm),
                      to: formatNumber(gap.toOdometerKm),
                      fromDate: formatDate(gap.fromDate),
                      toDate: formatDate(gap.toDate),
                      observed: l100(gap.observedL100),
                      expected: l100(gap.expectedL100),
                    })}
                  </Typography>
                  <Typography variant="caption" color="text.secondary" display="block">
                    {t('مهلت: {{due}}', { due: formatDateTime(gap.dueAt) })}
                    {gap.extensionCount > 0 && ` · ${t('{{count}} بار تمدید', { count: formatNumber(gap.extensionCount) })}`}
                    {gap.excludedFromAverage && ` · ${t('بیرون از میانگین مصرف')}`}
                  </Typography>
                  {gap.driverNote && (
                    <Typography variant="caption" display="block">{t('پاسخ راننده: {{note}}', { note: gap.driverNote })}</Typography>
                  )}
                </Box>
                <Stack direction="row" spacing={1} alignItems="center">
                  <Chip size="small" color={status.color} label={t(status.label)} />
                  {canExtend && (
                    <Button size="small" variant="outlined" disabled={busy === gap.id} onClick={() => extend(gap.id)}>
                      {t('تمدید ۲ روز')}
                    </Button>
                  )}
                </Stack>
              </Stack>
            );
          })}
        </Stack>
      </AccordionDetails>
    </Accordion>
  );
};

export default memo(FuelGapOfficePanel);
