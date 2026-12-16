import React from 'react';

import { Skeleton, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

import { DashboardSection } from '@/components';

import { AppAlertItem } from '@/components/common/alerts';

import useDashboardAlerts from '@/pages/dashboard/hooks/useDashboardAlerts';

// ✅ هشدارها به‌صورت ستونی (مثل پنل هشدارهای دمو)
const DashboardAlerts = () => {
  const { t } = useTranslation();
  const widget = useDashboardAlerts();

  return (
    <DashboardSection title={widget.title}>
      <Stack spacing={1.5} sx={{ maxHeight: { lg: '48vh' }, overflowY: 'auto' }}>
        {widget.loading &&
          [0, 1, 2].map((i) => <Skeleton key={i} variant="rounded" height={64} />)}

        {!widget.loading && widget.rows.length === 0 && (
          <Typography variant="body2" color="text.secondary">
            {t('هشدار فعالی وجود ندارد.')}
          </Typography>
        )}

        {!widget.loading &&
          widget.rows.map((item) => (
            <AppAlertItem
              key={item.id}
              severity={item.severity}
              title={item.title}
              description={item.description}
            />
          ))}
      </Stack>
    </DashboardSection>
  );
};

export default DashboardAlerts;
