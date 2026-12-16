import { memo } from 'react';

import { Alert, Stack, Typography } from '@mui/material';

import i18n from '@/i18n';
import { IranPlate } from '@/components/common/plate';

// ✅ هشدارهای عملیاتی — همه از روی داده‌ی سازمان نمونه و شرایط تاریخ/کیلومتر در سرور ساخته می‌شوند
const DemoAlertsPanel = ({ alerts, failed, onOpenVehicle }) => {
  if (failed) {
    return <Alert severity="warning">{i18n.t('دریافت هشدارها ممکن نشد.')}</Alert>;
  }

  if (!alerts.length) {
    return (
      <Typography variant="body2" color="text.secondary">
        {i18n.t('هشداری وجود ندارد.')}
      </Typography>
    );
  }

  return (
    <Stack spacing={1}>
      {alerts.map((alert) => (
        <Alert
          key={alert.id}
          severity={alert.severity}
          variant="outlined"
          onClick={alert.fleetCode ? () => onOpenVehicle(alert.fleetCode) : undefined}
          sx={{ cursor: alert.fleetCode ? 'pointer' : 'default', '& .MuiAlert-message': { width: '100%' } }}
        >
          <Typography variant="body2" fontWeight={600}>
            {alert.message}
          </Typography>
          <Typography variant="caption" color="text.secondary">
            {alert.type === 'license' && (
              <>
                {i18n.t('راننده')}: {alert.driverName} ({alert.personnelCode})
                {alert.fleetCode ? ' · ' : ''}
              </>
            )}
            {alert.fleetCode && (
              <>
                {alert.fleetCode} · <IranPlate value={alert.plateNumber} color={alert.plateColor ?? 1} />
              </>
            )}
          </Typography>
        </Alert>
      ))}
    </Stack>
  );
};

export default memo(DemoAlertsPanel);
