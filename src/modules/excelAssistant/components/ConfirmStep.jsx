import { memo } from 'react';
import { useTranslation } from 'react-i18next';

import { Alert, Box, LinearProgress, Stack, Table, TableBody, TableCell, TableRow, Typography } from '@mui/material';

import SummaryChips from './SummaryChips';

// ✅ مرحله‌ی ۸: خلاصه‌ی نهایی پیش از تأیید صریح کاربر (دکمه‌ی تأیید + پنجره‌ی تأیید در صفحه‌ی اصلی)
const ConfirmStep = ({ validation, relationships, provider, busy }) => {
  const { t } = useTranslation();
  if (!validation) return null;

  const toImport = validation.sheets.filter((s) => s.summary.validRecords > 0);

  return (
    <Stack spacing={2}>
      <Alert severity={validation.canConfirm ? 'info' : 'warning'}>
        {validation.canConfirm
          ? t('با تأیید، همه‌ی ردیف‌های معتبر در یک مرحله و به ترتیب وابستگی ذخیره می‌شوند. اگر در حین ذخیره خطایی رخ دهد، هیچ رکوردی ذخیره نمی‌شود.')
          : t('این ورود هنوز آماده‌ی تأیید نیست؛ به مرحله‌ی بررسی برگردید.')}
      </Alert>

      <SummaryChips summary={validation.summary} showFiles />

      <Box>
        <Typography fontWeight={700} sx={{ mb: 1 }}>
          {t('اطلاعاتی که ذخیره می‌شود')}
        </Typography>
        <Table size="small" sx={{ maxWidth: 640 }}>
          <TableBody>
            {toImport.map((s) => (
              <TableRow key={s.sheetKey}>
                <TableCell>
                  <bdi>{s.fileName}</bdi> › <bdi>{s.sheetName}</bdi>
                </TableCell>
                <TableCell>{s.entityTitle}</TableCell>
                <TableCell align="right">{t('{{count}} رکورد', { count: s.summary.validRecords })}</TableCell>
                <TableCell align="right">
                  {s.summary.skippedRecords > 0 && t('{{count}} کنار گذاشته', { count: s.summary.skippedRecords })}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Box>

      {relationships?.length > 0 && (
        <Typography variant="body2" color="text.secondary">
          {t('{{count}} رابطه بین فایل‌ها بررسی شد.', { count: relationships.length })}
        </Typography>
      )}

      <Typography variant="caption" color="text.secondary">
        {t('منبع نگاشت: {{provider}}', { provider: provider ?? '—' })}
      </Typography>

      {busy && (
        <Box>
          <Typography variant="body2" sx={{ mb: 1 }}>{t('در حال ذخیره‌ی اطلاعات...')}</Typography>
          <LinearProgress />
        </Box>
      )}
    </Stack>
  );
};

export default memo(ConfirmStep);
