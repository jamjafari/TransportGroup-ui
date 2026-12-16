import { memo } from 'react';
import { Box, LinearProgress, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

import { DashboardCard } from '@/components';
import { formatMoney, formatNumber } from '@/utils';

// ✅ فهرست رتبه‌بندی‌شده با نوار افقی: همه‌ی برچسب‌ها خوانا می‌مانند
// (نمودار ستونی مشترک فقط هر سومین برچسب را نشان می‌دهد که برای ماه‌ها مناسب است، نه برای دسته‌ها)
const RankedBars = ({ title, subtitle, items = [], emptyText }) => {
  const { t } = useTranslation();
  const max = Math.max(0, ...items.map((i) => i.amount));

  return (
    <DashboardCard title={title} subtitle={subtitle}>
      {items.length === 0 ? (
        <Typography variant="body2" color="text.secondary" sx={{ py: 4, textAlign: 'center' }}>
          {t(emptyText)}
        </Typography>
      ) : (
        <Stack spacing={1.5} sx={{ py: 1 }}>
          {items.map((item) => (
            <Box key={item.key}>
              <Stack direction="row" justifyContent="space-between" spacing={1}>
                <Typography variant="body2" fontWeight={600} noWrap>
                  {item.label}
                </Typography>
                <Typography variant="body2" color="text.secondary" sx={{ flexShrink: 0 }}>
                  {t('{{amount}} · {{count}} مورد', {
                    amount: formatMoney(item.amount),
                    count: formatNumber(item.count),
                  })}
                </Typography>
              </Stack>
              <LinearProgress
                variant="determinate"
                value={max ? (item.amount / max) * 100 : 0}
                color={item.color ?? 'primary'}
                sx={{ height: 8, borderRadius: 4, mt: 0.5 }}
              />
            </Box>
          ))}
        </Stack>
      )}
    </DashboardCard>
  );
};

export default memo(RankedBars);
