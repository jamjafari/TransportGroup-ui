import React, { memo, useMemo } from 'react';

import Grid from '@mui/material/Grid';
import { Alert, Button } from '@mui/material';

import { datesSwapped } from '../utils/missionChecks';

import {
  AppFormSection,
  AppSelectform,
  AppTextField,
  AppJalaliDatePicker,
  AppTimePicker,
} from '@/components';

// ⚠️ فعلاً placeholder — باید با missionStatusOptions واقعی (بر اساس enum MissionStatus) جایگزین بشه
import { missionStatusOptions, isRoundTrip } from '../constants';
import i18n from '@/i18n';
import { formatNumber } from '@/utils';

const MissionStartEndSection = ({
  values,
  errors,
  onChange,
  setFieldValue,
  vehicles,
}) => {
  const selectedVehicle = useMemo(
    () => vehicles.find((v) => v.id === values.vehicleId) || null,
    [vehicles, values.vehicleId],
  );

  const currentKmHint = selectedVehicle
    ? i18n.t('کارکرد فعلی ثبت‌شده: {{km}} کیلومتر', { km: formatNumber(selectedVehicle.currentKM) })
    : i18n.t('ابتدا خودرو را از بخش اطلاعات پایه انتخاب کنید');

  const swapped = datesSwapped(values.startDate, values.endDate);
  const swapDates = () => {
    const { startDate, endDate } = values;
    setFieldValue('startDate', endDate);
    setFieldValue('endDate', startDate);
  };

  // ✅ در رفت و برگشت، «پایان» یعنی بازگشت به مبدأ و مسافت یعنی کل رفت و برگشت
  const roundTrip = isRoundTrip(values.tripType);
  const odometerDiff =
    values.startOdometerKm !== null && values.startOdometerKm !== '' && values.endOdometerKm !== null && values.endOdometerKm !== ''
      ? Number(values.endOdometerKm) - Number(values.startOdometerKm)
      : null;
  const distanceHint =
    !errors?.distanceKm && (values.distanceKm === null || values.distanceKm === '') && odometerDiff !== null && odometerDiff >= 0
      ? i18n.t('بر اساس کیلومتر شروع و پایان: {{km}} کیلومتر', { km: formatNumber(odometerDiff) })
      : errors?.distanceKm;

  return (
    <AppFormSection title="اطلاعات شروع و پایان">
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 6 }}>
          <AppJalaliDatePicker
            required
            label="تاریخ شروع ماموریت"
            name="startDate"
            value={values.startDate}
            onChange={(value) => setFieldValue('startDate', value)}
            error={!!errors?.startDate}
            helperText={errors?.startDate}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <AppJalaliDatePicker
            label={roundTrip ? "تاریخ بازگشت به مبدأ" : "تاریخ پایان ماموریت"}
            name="endDate"
            value={values.endDate}
            onChange={(value) => setFieldValue('endDate', value)}
            error={!!errors?.endDate}
            helperText={errors?.endDate}
          />
        </Grid>

        {/* ✅ تاریخ رفت و بازگشت جابه‌جا وارد شده ⇐ هشدار فوری با دکمه‌ی جابه‌جایی (بدون صبر تا ذخیره) */}
        {swapped && (
          <Grid size={12}>
            <Alert
              severity="error"
              action={
                <Button color="inherit" size="small" onClick={swapDates} sx={{ fontWeight: 700 }}>
                  {i18n.t('جابه‌جا کردن تاریخ‌ها')}
                </Button>
              }
            >
              {i18n.t('تاریخ بازگشت قبل از تاریخ رفت است؛ احتمالاً جابه‌جا وارد شده‌اند')}
            </Alert>
          </Grid>
        )}

        <Grid size={{ xs: 12, md: 6 }}>
          <AppTimePicker
            fullWidth
            label="زمان شروع مأموریت"
            name="startTime"
            value={values.startTime ?? ''}
            onChange={(event) => setFieldValue('startTime', event.target.value)}
            error={!!errors?.startTime}
            helperText={errors?.startTime}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <AppTimePicker
            fullWidth
            label={roundTrip ? "زمان بازگشت به مبدأ" : "زمان پایان مأموریت"}
            name="endTime"
            value={values.endTime ?? ''}
            onChange={(event) => setFieldValue('endTime', event.target.value)}
            error={!!errors?.endTime}
            helperText={errors?.endTime}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <AppTextField
            fullWidth
            type="number"
            label="کیلومتر خودرو در شروع"
            name="startOdometerKm"
            value={values.startOdometerKm}
            onChange={onChange}
            error={!!errors?.startOdometerKm}
            helperText={errors?.startOdometerKm || currentKmHint}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <AppTextField
            fullWidth
            type="number"
            label={roundTrip ? "کیلومتر خودرو در بازگشت به مبدأ" : "کیلومتر خودرو در پایان"}
            name="endOdometerKm"
            value={values.endOdometerKm}
            onChange={onChange}
            error={!!errors?.endOdometerKm}
            helperText={errors?.endOdometerKm}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <AppTextField
            fullWidth
            type="number"
            label={roundTrip ? "مسافت کل رفت و برگشت (کیلومتر)" : "مسافت مبدا و مقصد (کیلومتر)"}
            name="distanceKm"
            value={values.distanceKm}
            onChange={onChange}
            error={!!errors?.distanceKm}
            helperText={distanceHint}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <AppSelectform
            fullWidth
            required
            label="وضعیت ماموریت"
            name="status"
            value={values.status}
            options={missionStatusOptions}
            onChange={(value) => setFieldValue('status', value)}
            error={!!errors?.status}
            helperText={errors?.status}
          />
        </Grid>
      </Grid>
    </AppFormSection>
  );
};

export default memo(MissionStartEndSection);
