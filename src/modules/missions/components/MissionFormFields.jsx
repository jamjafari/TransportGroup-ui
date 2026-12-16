import { memo, useEffect, useMemo } from 'react';

import { Alert, Stack } from '@mui/material';
import { useTranslation } from 'react-i18next';

import MissionGeneralSection from '../sections/MissionGeneralSection';
import MissionLocationSection from '../sections/MissionLocationSection';
import MissionStartEndSection from '../sections/MissionStartEndSection';
import useMissionAvailability from '../hooks/useMissionAvailability';
import {
  driverProblem,
  missionWarnings,
  selectableDrivers,
  selectableVehicles,
  vehicleProblem,
} from '../utils/missionChecks';

// ✅ بخش‌های فرم مأموریت + ارزیابی خودرو، راننده و تاریخ‌ها.
// (جدا از MissionForm چون hook دسترس‌پذیری به values فرم نیاز دارد که فقط داخل AppForm است.)
//   • خودروهای غیرفعال یا درگیر مأموریت دیگر در همان بازه در فهرست انتخاب نیستند
//   • راننده‌های غیرفعال یا درگیر مأموریت دیگر هم نیستند
//   • اشکال خودرو/راننده‌ی انتخاب‌شده (مثلاً بعد از تغییر تاریخ) روی همان فیلد نمایش داده و ذخیره متوقف می‌شود
//   • هشدارهای تاریخ (شروع خیلی قدیمی، مأموریت خیلی طولانی، اعتبار گواهینامه) مانع ذخیره نیستند
const MissionFormFields = ({
  values,
  errors,
  handleChange,
  setFieldValue,
  vehicles,
  vehiclesLoading,
  drivers,
  driversLoading,
  onResourceErrors,
}) => {
  const { t } = useTranslation();
  const { busyVehicles, busyDrivers } = useMissionAvailability({
    startDate: values.startDate,
    endDate: values.endDate,
    missionId: values.id,
  });

  const vehicleOptions = useMemo(
    () => selectableVehicles(vehicles, busyVehicles, values.vehicleId),
    [vehicles, busyVehicles, values.vehicleId],
  );
  const driverOptions = useMemo(
    () => selectableDrivers(drivers, busyDrivers, values.driverId),
    [drivers, busyDrivers, values.driverId],
  );

  const selectedVehicle = vehicles.find((v) => v.id === values.vehicleId);
  const selectedDriver = drivers.find((d) => d.id === values.driverId);
  const vehicleIssue = vehicleProblem(selectedVehicle, busyVehicles.get(values.vehicleId));
  const driverIssue = driverProblem(selectedDriver, busyDrivers.get(values.driverId));
  // متن پیام (رشته) ⇐ وابستگی پایدار برای useMemo
  const vehicleError = vehicleIssue ? t(vehicleIssue.key, vehicleIssue.params) : '';
  const driverError = driverIssue ? t(driverIssue.key, driverIssue.params) : '';

  const resourceErrors = {
    ...(vehicleError ? { vehicleId: vehicleError } : null),
    ...(driverError ? { driverId: driverError } : null),
  };

  // MissionForm هنگام ذخیره این خطاها را هم بررسی می‌کند (وابستگی‌ها رشته‌اند ⇐ فقط با تغییر پیام اجرا می‌شود)
  useEffect(() => {
    onResourceErrors?.({
      ...(vehicleError ? { vehicleId: vehicleError } : null),
      ...(driverError ? { driverId: driverError } : null),
    });
  }, [vehicleError, driverError, onResourceErrors]);

  const hiddenVehicles = vehicles.length - vehicleOptions.length;
  const hiddenDrivers = drivers.length - driverOptions.length;
  const warnings = missionWarnings({ startDate: values.startDate, endDate: values.endDate, driver: selectedDriver });

  return (
    <Stack spacing={4}>
      <MissionGeneralSection
        values={values}
        errors={{ ...errors, ...resourceErrors }}
        onChange={handleChange}
        setFieldValue={setFieldValue}
        vehicles={vehicleOptions}
        vehiclesLoading={vehiclesLoading}
        drivers={driverOptions}
        driversLoading={driversLoading}
        vehicleHint={hiddenVehicles > 0 ? t('{{n}} خودرو به‌دلیل مأموریت دیگر در این بازه یا غیرفعال بودن نمایش داده نمی‌شود', { n: hiddenVehicles }) : undefined}
        driverHint={hiddenDrivers > 0 ? t('{{n}} راننده به‌دلیل مأموریت دیگر در این بازه یا غیرفعال بودن نمایش داده نمی‌شود', { n: hiddenDrivers }) : undefined}
        divider
      />

      <MissionLocationSection values={values} errors={errors} onChange={handleChange} setFieldValue={setFieldValue} />

      <MissionStartEndSection
        values={values}
        errors={errors}
        onChange={handleChange}
        setFieldValue={setFieldValue}
        vehicles={vehicles}
      />

      {warnings.length > 0 && (
        <Alert severity="warning" sx={{ '& .MuiAlert-message': { typography: 'bodyText' } }}>
          {warnings.map((w) => (
            <div key={w.key}>{t(w.key, w.params)}</div>
          ))}
        </Alert>
      )}
    </Stack>
  );
};

export default memo(MissionFormFields);
