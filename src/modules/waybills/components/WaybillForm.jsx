import { memo, useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import Grid from '@mui/material/Grid';
import Stack from '@mui/material/Stack';

import {
  AppAutocompleteform,
  AppButton,
  AppForm,
  AppFormActions,
  AppFormSection,
  AppJalaliDatePicker,
  AppSelectform,
  AppTextField,
} from '@/components';
import { hasErrors, validate } from '@/validation';
import { currencyName } from '@/utils';

import * as vehicleApi from '@/modules/fleet/vehicles/api/vehicleApi';
import * as driverApi from '@/modules/drivers/api/driverApi';
import useOpenMissions from '@/modules/fleet/accidents/hooks/useOpenMissions';

import { defaultWaybillValues, toWaybillPayload, waybillSchema, waybillStatusOptions } from '../constants';
import ConversationalEntryPanel from '@/modules/conversationalEntry/components/ConversationalEntryPanel';

const text = (name, label, values, onChange, props = {}) => (
  <AppTextField fullWidth label={label} name={name} value={values[name] ?? ''} onChange={onChange} {...props} />
);

// ✅ فرم بارنامه: مشخصات سند، فرستنده/گیرنده، بار و خودرو/راننده/مأموریت
const WaybillForm = ({ initialValues = defaultWaybillValues, onSubmit, vehicleMissing = false }) => {
  const { t } = useTranslation();
  const [errors, setErrors] = useState({});
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);
  const [vehiclesLoading, setVehiclesLoading] = useState(true);
  const [driversLoading, setDriversLoading] = useState(true);
  const { missions, loading: missionsLoading, loadOpenMissions } = useOpenMissions();

  useEffect(() => {
    vehicleApi
      .getVehicles()
      .then((response) => response?.success && setVehicles(response.data || []))
      .finally(() => setVehiclesLoading(false));
    driverApi
      .getDrivers()
      .then((response) => response?.success && setDrivers(response.data || []))
      .finally(() => setDriversLoading(false));
  }, []);

  // ویرایش: مأموریت‌های باز خودروی ذخیره‌شده
  useEffect(() => {
    if (initialValues.vehicleId) loadOpenMissions(initialValues.vehicleId);
  }, [initialValues.vehicleId, loadOpenMissions]);

  const handleValidatedSubmit = useCallback(
    (values) => {
      const validationErrors = validate(waybillSchema, values);
      setErrors(validationErrors);
      if (!hasErrors(validationErrors)) onSubmit?.(toWaybillPayload(values));
    },
    [onSubmit],
  );

  return (
    <AppForm initialValues={initialValues} onSubmit={handleValidatedSubmit} noValidate>
      {({ values, handleChange, setFieldValue, resetForm }) => {
        // مأموریت ذخیره‌شده ممکن است دیگر «باز» نباشد؛ در فهرست نگهش می‌داریم
        const missionOptions = missions.map((m) => ({ value: m.id, label: m.missionCode }));
        if (values.missionId && !missionOptions.some((o) => o.value === values.missionId) && values.missionCode) {
          missionOptions.push({ value: values.missionId, label: values.missionCode });
        }
        return (
          <Stack spacing={4}>
            <ConversationalEntryPanel formKey="waybills" setFieldValue={setFieldValue} />
            <AppFormSection title="مشخصات بارنامه" divider>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, md: 4 }}>
                  {text('waybillNumber', 'شماره بارنامه', values, handleChange, {
                    required: true,
                    error: !!errors.waybillNumber,
                    helperText: errors.waybillNumber,
                    inputProps: { maxLength: 50, dir: 'ltr' },
                  })}
                </Grid>
                <Grid size={{ xs: 12, md: 2 }}>
                  {text('serial', 'سری', values, handleChange, { inputProps: { maxLength: 30 } })}
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <AppJalaliDatePicker
                    required
                    label="تاریخ صدور"
                    value={values.issueDate}
                    onChange={(value) => setFieldValue('issueDate', value)}
                    error={!!errors.issueDate}
                    helperText={errors.issueDate}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  {text('carrierCompany', 'شرکت حمل‌ونقل صادرکننده', values, handleChange, { inputProps: { maxLength: 150 } })}
                </Grid>
                <Grid size={{ xs: 12, md: 3 }}>
                  <AppSelectform
                    fullWidth
                    required
                    label="وضعیت"
                    value={values.status}
                    options={waybillStatusOptions}
                    onChange={(value) => setFieldValue('status', value)}
                  />
                </Grid>
                {values.status === 'Delivered' && (
                  <Grid size={{ xs: 12, md: 3 }}>
                    <AppJalaliDatePicker
                      label="تاریخ تحویل"
                      value={values.deliveredAt}
                      onChange={(value) => setFieldValue('deliveredAt', value)}
                    />
                  </Grid>
                )}
              </Grid>
            </AppFormSection>

            <AppFormSection title="فرستنده و گیرنده" divider>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, md: 6 }}>{text('senderName', 'فرستنده', values, handleChange, { inputProps: { maxLength: 150 } })}</Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  {text('senderPhone', 'تلفن فرستنده', values, handleChange, { inputProps: { maxLength: 20, dir: 'ltr', inputMode: 'tel' } })}
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>{text('receiverName', 'گیرنده', values, handleChange, { inputProps: { maxLength: 150 } })}</Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  {text('receiverPhone', 'تلفن گیرنده', values, handleChange, { inputProps: { maxLength: 20, dir: 'ltr', inputMode: 'tel' } })}
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>{text('origin', 'مبدأ', values, handleChange, { inputProps: { maxLength: 150 } })}</Grid>
                <Grid size={{ xs: 12, md: 6 }}>{text('destination', 'مقصد', values, handleChange, { inputProps: { maxLength: 150 } })}</Grid>
              </Grid>
            </AppFormSection>

            <AppFormSection title="مشخصات بار" divider>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, md: 6 }}>{text('cargoType', 'نوع کالا', values, handleChange, { inputProps: { maxLength: 200 } })}</Grid>
                <Grid size={{ xs: 12, md: 3 }}>
                  {text('packageCount', 'تعداد بسته', values, handleChange, { inputProps: { inputMode: 'numeric', dir: 'ltr' } })}
                </Grid>
                <Grid size={{ xs: 12, md: 3 }}>{text('packagingType', 'نوع بسته‌بندی', values, handleChange, { inputProps: { maxLength: 100 } })}</Grid>
                <Grid size={{ xs: 12, md: 4 }}>
                  {text('weightKg', 'وزن (کیلوگرم)', values, handleChange, {
                    error: !!errors.weightKg,
                    helperText: errors.weightKg,
                    inputProps: { inputMode: 'decimal', dir: 'ltr' },
                  })}
                </Grid>
                <Grid size={{ xs: 12, md: 4 }}>
                  {text('declaredValue', t('ارزش کالا ({{unit}})', { unit: currencyName() }), values, handleChange, { inputProps: { inputMode: 'numeric', dir: 'ltr' } })}
                </Grid>
                <Grid size={{ xs: 12, md: 4 }}>
                  {text('freightAmount', t('کرایه ({{unit}})', { unit: currencyName() }), values, handleChange, { inputProps: { inputMode: 'numeric', dir: 'ltr' } })}
                </Grid>
              </Grid>
            </AppFormSection>

            <AppFormSection title="خودرو، راننده و مأموریت" divider>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, md: 4 }}>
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
                      loadOpenMissions(value?.id);
                    }}
                    error={!!errors.vehicleId}
                    helperText={errors.vehicleId || (vehicleMissing && !values.vehicleId ? 'پلاک سند در خودروها پیدا نشد؛ خودرو را انتخاب کنید' : undefined)}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 4 }}>
                  <AppAutocompleteform
                    fullWidth
                    label="راننده"
                    options={drivers}
                    loading={driversLoading}
                    value={drivers.find((d) => d.id === values.driverId) || null}
                    getOptionLabel={(option) => (option ? `${option.firstName} ${option.lastName}` : '')}
                    isOptionEqualToValue={(option, value) => option?.id === value?.id}
                    onChange={(event, value) => setFieldValue('driverId', value?.id || null)}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 4 }}>
                  <AppSelectform
                    fullWidth
                    label="مأموریت مرتبط (اختیاری)"
                    value={values.missionId || ''}
                    options={missionOptions}
                    onChange={(value) => setFieldValue('missionId', value || null)}
                    disabled={!values.vehicleId || missionsLoading}
                  />
                </Grid>
                <Grid size={{ xs: 12 }}>
                  {text('notes', 'توضیحات', values, handleChange, { multiline: true, minRows: 2, inputProps: { maxLength: 500 } })}
                </Grid>
              </Grid>
            </AppFormSection>

            <AppFormActions align="flex-end" spacing={2} divider>
              <AppButton
                variant="outlined"
                onClick={() => {
                  resetForm();
                  setErrors({});
                }}
                labelKey="انصراف"
              />
              <AppButton type="submit" variant="contained" labelKey="ذخیره" />
            </AppFormActions>
          </Stack>
        );
      }}
    </AppForm>
  );
};

export default memo(WaybillForm);
