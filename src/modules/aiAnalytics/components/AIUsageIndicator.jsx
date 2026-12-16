import { memo } from 'react';
import { useTranslation } from 'react-i18next';

import { Box, LinearProgress, Stack, Tooltip, Typography } from '@mui/material';

import { formatNumber } from '@/utils';

import { quotaColor } from '../utils/analytics';

// ✅ مصرف ماهانه‌ی سؤال از دستیار نسبت به سقف سازمان
const AIUsageIndicator = ({ quota, compact = false }) => {
  const { t } = useTranslation();
  if (!quota) return null;

  const color = quotaColor(quota);
  // unit = requests ⇐ نسخه‌ی اینترانت: سقف ماهانه‌ی پرسش (بدون اعتبار خریدنی)
  const requests = quota.unit === 'requests';
  const label = t(requests ? '{{used}} از {{limit}} پرسش این ماه' : '{{used}} از {{limit}} اعتبار این ماه', {
    used: formatNumber(quota.used),
    limit: formatNumber(quota.limit),
  });

  return (
    <Tooltip title={quota.exhausted
      ? t(requests ? 'سقف ماهانه‌ی پرسش از دستیار برای سازمان تمام شده است.' : 'اعتبار هوش مصنوعی سازمان تمام شده است.')
      : quota.warning ? t(requests ? 'به سقف ماهانه‌ی پرسش نزدیک شده‌اید.' : 'به پایان اعتبار نزدیک شده‌اید.') : ''}>
      <Box sx={{ minWidth: compact ? 160 : 240 }}>
        <Stack direction="row" justifyContent="space-between" spacing={1}>
          <Typography variant="meta" color={`${color}.main`}>
            {label}
          </Typography>
          {!compact && (
            <Typography variant="meta" color="text.secondary">
              {formatNumber(quota.usedPercent, { maximumFractionDigits: 0 })}
              {t('٪')}
            </Typography>
          )}
        </Stack>
        <LinearProgress
          variant="determinate"
          color={color}
          value={Math.min(100, Number(quota.usedPercent) || 0)}
          sx={{ height: 6, borderRadius: 3, mt: 0.5 }}
        />
      </Box>
    </Tooltip>
  );
};

export default memo(AIUsageIndicator);
