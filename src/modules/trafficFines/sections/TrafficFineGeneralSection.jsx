import { memo, useEffect } from 'react';
import Grid from '@mui/material/Grid';

import {
  AppAutocompleteform,
  AppFormSection,
  AppJalaliDatePicker,
  AppSelectform,
  AppTextField,
  AppTimePicker,
} from '@/components';

import useOpenMissions from '@/modules/fleet/accidents/hooks/useOpenMissions';

import { violationTypeOptions } from '../constants';

// ✅ کجا، کی، کدام خودرو/راننده و چه تخلفی
const TrafficFineGeneralSection = ({ values, errors, onChange, setFieldValue, vehicles, vehiclesLoading, drivers, driversLoading }) => {
  const { missions, loading: missionsLoading, loadOpenMissions } = useOpenMissions();

  useEffect(() => {
    loadOpenMissions(values.vehicleId);
  }, [values.vehicleId, loadOpenMissions]);

  // مأموریت ذخیره‌شده ممکن است دیگر «باز» نباشد؛ در فهرست نگهش می‌داریم تا پاک نشود
  const missionOptions = missions.map((m) => ({ value: m.id, label: m.missionCode }));
  if (values.missionId && !missionOptions.some((o) => o.value === values.missionId) && values.missionCode) {
    missionOptions.push({ value: values.missionId, label: values.missionCode });
  }

  return (
    <AppFormSection title="اطلاعات تخلف" divider>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 6 }}>
          <AppAutocompleteform
            plate
            fullWidth
            required
            label="پلاک خودرو"
            options={vehicles}
            loading={vehiclesLoading}
            value={vehicles.find((v) => v.id === values.vehicleId) || null}
            getOptionLabel={(option) => option?.plateNumber || ''}
            isOptionEqualToValue={(option, value) => option?.id === value?.id}
            onChange={(event, value) => {
              setFieldValue('vehicleId', value?.id || null);
              setFieldValue('missionId', null);
            }}
            error={!!errors?.vehicleId}
            helperText={errors?.vehicleId}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <AppAutocompleteform
            fullWidth
            label="راننده"
            options={drivers}
            loading={driversLoading}
            value={drivers.find((d) => d.id === values.driverId) || null}
            getOptionLabel={(option) => (option ? `${option.firstName} ${option.lastName}` : '')}
            isOptionEqualToValue={(option, value) => option?.id === value?.id}
            onChange={(event, value) => setFieldValue('driverId', value?.id || null)}
            helperText="راننده‌ای که هنگام تخلف پشت فرمان بوده (اگر مشخص است)"
          />
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <AppSelectform
            fullWidth
            required
            label="نوع تخلف"
            value={values.violationType}
            options={violationTypeOptions}
            onChange={(value) => setFieldValue('violationType', value)}
            error={!!errors?.violationType}
            helperText={errors?.violationType}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <AppSelectform
            fullWidth
            label="مأموریت مرتبط (اختیاری)"
            value={values.missionId || ''}
            options={missionOptions}
            onChange={(value) => setFieldValue('missionId', value || null)}
            disabled={!values.vehicleId || missionsLoading}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <AppJalaliDatePicker
            required
            label="تاریخ تخلف"
            value={values.violationDate}
            onChange={(value) => setFieldValue('violationDate', value)}
            error={!!errors?.violationDate}
            helperText={errors?.violationDate}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <AppTimePicker
            fullWidth
            label="ساعت تخلف"
            value={values.violationTime ?? ''}
            onChange={(event) => setFieldValue('violationTime', event.target.value)}
          />
        </Grid>

        <Grid size={{ xs: 12 }}>
          <AppTextField
            fullWidth
            label="محل تخلف"
            name="location"
            value={values.location ?? ''}
            onChange={onChange}
            placeholder="مثلاً: تهران، بزرگراه همت، تقاطع شیخ فضل‌الله"
            inputProps={{ maxLength: 200 }}
          />
        </Grid>
      </Grid>
    </AppFormSection>
  );
};

export default memo(TrafficFineGeneralSection);
