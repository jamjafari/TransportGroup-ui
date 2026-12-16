import React, { memo } from 'react';

import Grid from '@mui/material/Grid';

import RotationSuggestion from '@/modules/rotation/components/RotationSuggestion';
import {
  AppFormSection,
  AppAutocompleteform,
  AppTextField,
} from '@/components';

const MissionGeneralSection = ({
  values,
  errors,
  onChange,
  setFieldValue,
  vehicles,
  vehiclesLoading,
  drivers,
  driversLoading,
  vehicleHint,
  driverHint,
}) => {
  return (
    <AppFormSection title="اطلاعات پایه ماموریت">
      <Grid container spacing={2}>
        {/* ✅ پیشنهاد نوبت منصفانه (کمترین مسافت سه ماه اخیر)؛ فقط پیشنهاد است */}
        <Grid size={{ xs: 12 }}>
          <RotationSuggestion
            driverId={values.driverId}
            vehicleId={values.vehicleId}
            drivers={drivers}
            vehicles={vehicles}
            onPickDriver={(id) => setFieldValue('driverId', id)}
            onPickVehicle={(id) => setFieldValue('vehicleId', id)}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <AppAutocompleteform
            plate
            fullWidth
            required
            label="پلاک خودرو"
            name="vehicleId"
            options={vehicles}
            loading={vehiclesLoading}
            value={
              vehicles.find((vehicle) => vehicle.id === values.vehicleId) ||
              null
            }
            getOptionLabel={(option) => option?.plateNumber || ''}
            isOptionEqualToValue={(option, value) => option?.id === value?.id}
            onChange={(event, value) => {
              setFieldValue('vehicleId', value?.id || null);
            }}
            error={!!errors?.vehicleId}
            helperText={errors?.vehicleId || vehicleHint}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          {/* ✅ سرور راننده را الزامی می‌داند (CreateMissionValidator) */}
          <AppAutocompleteform
            fullWidth
            required
            label="نام راننده"
            name="driverId"
            options={drivers}
            loading={driversLoading}
            value={
              drivers.find((driver) => driver.id === values.driverId) || null
            }
            getOptionLabel={(option) =>
              option?.firstName && option?.lastName
                ? `${option.firstName} ${option.lastName}`
                : ''
            }
            isOptionEqualToValue={(option, value) => option?.id === value?.id}
            onChange={(event, value) => {
              setFieldValue('driverId', value?.id || null);
            }}
            error={!!errors?.driverId}
            helperText={errors?.driverId || driverHint}
          />
        </Grid>
        <Grid size={{ xs: 12, md: 12 }}>
          <AppTextField
            fullWidth

            label="موضوع ماموریت و افراد حاظر"
            name="description"
            value={values.description ?? ''}
            // ✅ قبلاً onChange نداشت و متن تایپ‌شده ذخیره نمی‌شد
            onChange={onChange}

            error={!!errors?.description}
            helperText={errors?.description}
          />
        </Grid>
      </Grid>
    </AppFormSection>
  );
};

export default memo(MissionGeneralSection);
