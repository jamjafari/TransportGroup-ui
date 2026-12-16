import React, { memo, useCallback, useState } from "react";
import Stack from "@mui/material/Stack";

import { AppForm, AppFormActions, AppButton } from "@/components";
import { hasErrors, validate } from "@/validation";

import ServiceTypeGeneralSection from "../sections/ServiceTypeGeneralSection";

import serviceTypeSchema from "../validation/serviceTypeSchema";
import ConversationalEntryPanel from '@/modules/conversationalEntry/components/ConversationalEntryPanel';

const defaultValues = {
  code: "",
  title: "",

  serviceIntervalKM: "",

  serviceIntervalDays: "",
};

const ServiceTypeForm = ({ initialValues = defaultValues, onSubmit }) => {
  const [errors, setErrors] = useState({});

  const handleValidatedSubmit = useCallback(
    (values) => {
      console.log("ServiceTypeForm submit");
      console.log(values);
      const validationErrors = validate(serviceTypeSchema, values);
      console.log("Validation errors:", validationErrors);
      setErrors(validationErrors);

      if (!hasErrors(validationErrors)) {
        console.log("Validation passed");
        onSubmit?.({
          ...values,
        });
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
          <ConversationalEntryPanel formKey="servicetypes" setFieldValue={setFieldValue} />
          <ServiceTypeGeneralSection
            values={values}
            errors={errors}
            onChange={handleChange}
            setFieldValue={setFieldValue}
            divider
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

export default memo(ServiceTypeForm);
