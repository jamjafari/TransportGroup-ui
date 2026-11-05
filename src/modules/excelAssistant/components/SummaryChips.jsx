import { memo } from 'react';
import { useTranslation } from 'react-i18next';

import { Chip, Stack } from '@mui/material';

// خلاصه‌ی وضعیت ردیف‌ها (همه‌جا یکسان)
const SummaryChips = ({ summary, showFiles = false }) => {
  const { t } = useTranslation();
  if (!summary) return null;

  return (
    <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
      {showFiles && <Chip label={t('فایل‌ها: {{count}}', { count: summary.totalFiles })} />}
      {showFiles && <Chip label={t('برگه‌ها: {{count}}', { count: summary.totalSheets })} />}
      <Chip label={t('کل رکوردها: {{count}}', { count: summary.totalRecords })} />
      <Chip color="success" variant="outlined" label={t('معتبر: {{count}}', { count: summary.validRecords })} />
      <Chip color={summary.invalidRecords ? 'error' : 'default'} variant="outlined" label={t('نامعتبر: {{count}}', { count: summary.invalidRecords })} />
      <Chip color={summary.duplicateRecords ? 'warning' : 'default'} variant="outlined" label={t('تکراری: {{count}}', { count: summary.duplicateRecords })} />
      <Chip color={summary.reviewRecords ? 'info' : 'default'} variant="outlined" label={t('نیاز به بررسی: {{count}}', { count: summary.reviewRecords })} />
      <Chip variant="outlined" label={t('کنار گذاشته: {{count}}', { count: summary.skippedRecords })} />
    </Stack>
  );
};

export default memo(SummaryChips);
