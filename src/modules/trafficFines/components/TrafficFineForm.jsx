import { memo, useCallback, useEffect, useState } from 'react';
import Stack from '@mui/material/Stack';

import { AppButton, AppForm, AppFormActions } from '@/components';
import { hasErrors, validate } from '@/validation';
import { sanitizeNumericFields } from '@/utils';

import * as vehicleApi from '@/modules/fleet/vehicles/api/vehicleApi';
import * as driverApi from '@/modules/drivers/api/driverApi';

import TrafficFineGeneralSection from '../sections/TrafficFineGeneralSection';
import TrafficFineDetailsSection from '../sections/TrafficFineDetailsSection';
import trafficFineSchema from '../schemas/trafficFineSchema';
import { defaultFineValues } from '../constants';
import ConversationalEntryPanel from '@/modules/conversationalEntry/components/ConversationalEntryPanel';

// ساعت خالی ⇒ null تا سرور TimeSpan نامعتبر نگیرد
const toPayload = (values) => {
  const numeric = sanitizeNumericFields(values, ['amount', 'negativePoints']);
  return { ...numeric, violationTime: values.violationTime || null };
};

const TrafficFineForm = ({ initialValues = defaultFineValues, onSubmit }) => {
  const [errors, setErrors] = useState({});
  const [vehicles, setVehicles] = useState([]);
  const [drivers, setDrivers] = useState([]);
  // از ابتدا «در حال بارگذاری»؛ دریافت فقط یک بار هنگام باز شدن فرم انجام می‌شود
  const [vehiclesLoading, setVehiclesLoading] = useState(true);
  const [driversLoading, setDriversLoading] = useState(true);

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

  const handleValidatedSubmit = useCallback(
    (values) => {
      const validationErrors = validate(trafficFineSchema, values);
      setErrors(validationErrors);
      if (!hasErrors(validationErrors)) onSubmit?.(toPayload(values));
    },
    [onSubmit],
  );

  return (
    <AppForm initialValues={initialValues} onSubmit={handleValidatedSubmit} noValidate>
      {({ values, handleChange, setFieldValue, resetForm }) => (
        <Stack spacing={4}>
          <ConversationalEntryPanel formKey="trafficfines" setFieldValue={setFieldValue} />
          <TrafficFineGeneralSection
            values={values}
            errors={errors}
            onChange={handleChange}
            setFieldValue={setFieldValue}
            vehicles={vehicles}
            vehiclesLoading={vehiclesLoading}
            drivers={drivers}
            driversLoading={driversLoading}
          />

          <TrafficFineDetailsSection
            values={values}
            errors={errors}
            onChange={handleChange}
            setFieldValue={setFieldValue}
          />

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
      )}
    </AppForm>
  );
};

export default memo(TrafficFineForm);
