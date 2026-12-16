import { memo, useCallback, useEffect, useRef, useState } from "react";
import Stack from "@mui/material/Stack";

import { AppForm, AppFormActions, AppButton } from "@/components";
import { hasErrors, validate } from "@/validation";

import MissionFormFields from "./MissionFormFields";

import useMissionVehicles from "../hooks/useMissionVehicles";
import useMissionDriver from "../hooks/useMissionDriver";

import missionSchema from "../Validation/missionSchema";
import { MISSION_TRIP_TYPE } from "../constants";
import toMissionPayload from "../utils/toMissionPayload";
import ConversationalEntryPanel from '@/modules/conversationalEntry/components/ConversationalEntryPanel';

const defaultValues = {
  vehicleId: null,
  driverId: null,
  // ✅ پیش‌فرض: رفت و برگشت (رایج‌ترین مأموریت سازمانی)
  tripType: MISSION_TRIP_TYPE.ROUND_TRIP,
  originLocationId: null,
  destinationLocationId: null,
  startDate: null,
  endDate: null,
  startTime: null,
  endTime: null,
  startOdometerKm: null,
  endOdometerKm: null,
  description: "",
  distanceKm: null,
  // مسیر انتخابی از گزینه‌های موتور مسیریابی (۰ = پیشنهادی)
  plannedRouteIndex: null,
  status: null,
};

const MissionForm = ({ initialValues = defaultValues, onSubmit }) => {
  const [errors, setErrors] = useState({});

  const {
    vehicles,
    loading: vehiclesLoading,
    getVehicles,
  } = useMissionVehicles();
  const { drivers, loading: driversLoading, getDrivers } = useMissionDriver();

  useEffect(() => {
    getVehicles();
    getDrivers();
  }, [getVehicles, getDrivers]);

  // اشکال خودرو/راننده‌ی انتخاب‌شده (در مأموریت دیگر، غیرفعال) — از MissionFormFields
  const resourceErrorsRef = useRef({});
  const handleResourceErrors = useCallback((value) => {
    resourceErrorsRef.current = value;
  }, []);

  const handleValidatedSubmit = useCallback(
    (values) => {
      const validationErrors = { ...validate(missionSchema, values), ...resourceErrorsRef.current };
      setErrors(validationErrors);

      if (!hasErrors(validationErrors)) {
        onSubmit?.(toMissionPayload(values));
      }
    },
    [onSubmit],
  );

  return (
    <AppForm
      initialValues={initialValues}
      onSubmit={handleValidatedSubmit}
      noValidate
    >
      {({ values, handleChange, setFieldValue, resetForm }) => (
        <Stack spacing={4}>
          <ConversationalEntryPanel formKey="missions" setFieldValue={setFieldValue} />
          <MissionFormFields
            values={values}
            errors={errors}
            handleChange={handleChange}
            setFieldValue={setFieldValue}
            vehicles={vehicles}
            vehiclesLoading={vehiclesLoading}
            drivers={drivers}
            driversLoading={driversLoading}
            onResourceErrors={handleResourceErrors}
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

export default memo(MissionForm);
