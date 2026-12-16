import { memo, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Alert, Button, Stack, Typography } from '@mui/material';

import { useAuth } from '@/hooks';
import { formatNumber } from '@/utils';

import { getRotation } from '../api/rotationApi';
import { IranPlate } from '@/components/common/plate';

// ✅ پیشنهاد نوبت در فرم مأموریت: اولین راننده و خودروی آماده با کمترین مسافت؛ فقط پیشنهاد (انتخاب با کاربر)
const RotationSuggestion = ({ driverId, vehicleId, drivers = [], vehicles = [], onPickDriver, onPickVehicle }) => {
  const { t } = useTranslation();
  const { can } = useAuth();
  const allowed = can('Rotation.View');
  const [data, setData] = useState(null);

  useEffect(() => {
    if (!allowed) return undefined;
    let active = true;
    getRotation(3).then((d) => active && setData(d)).catch(() => {});
    return () => { active = false; };
  }, [allowed]);

  if (!allowed || !data) return null;

  // فقط گزینه‌هایی که در فهرست فرم هم هستند پیشنهاد می‌شوند
  // پاسخ ناقص سرور نباید فرم مأموریت را از کار بیندازد
  const driver = (Array.isArray(data.drivers) ? data.drivers : []).find((r) => r.rank && drivers.some((d) => d.id === r.id));
  const vehicle = (Array.isArray(data.vehicles) ? data.vehicles : []).find((r) => r.rank && vehicles.some((v) => v.id === r.id));
  if (!driver && !vehicle) return null;

  return (
    <Alert severity="info" icon={false}>
      <Typography variant="body2" fontWeight={700} sx={{ mb: 0.5 }}>{t('پیشنهاد نوبت (کمترین مسافت سه ماه اخیر)')}</Typography>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5}>
        {driver && (
          <Stack direction="row" spacing={1} alignItems="center">
            <Typography variant="body2">
              {t('راننده: {{name}} ({{km}} کیلومتر)', { name: driver.title, km: formatNumber(driver.distanceKm) })}
            </Typography>
            {driverId !== driver.id && (
              <Button size="small" variant="outlined" onClick={() => onPickDriver?.(driver.id)}>{t('انتخاب')}</Button>
            )}
          </Stack>
        )}
        {vehicle && (
          <Stack direction="row" spacing={1} alignItems="center">
            <Typography variant="body2">{t('خودرو')}:</Typography>
            <IranPlate value={vehicle.title} />
            <Typography variant="body2">({t('{{km}} کیلومتر', { km: formatNumber(vehicle.distanceKm) })})</Typography>
            {vehicleId !== vehicle.id && (
              <Button size="small" variant="outlined" onClick={() => onPickVehicle?.(vehicle.id)}>{t('انتخاب')}</Button>
            )}
          </Stack>
        )}
      </Stack>
    </Alert>
  );
};

export default memo(RotationSuggestion);
