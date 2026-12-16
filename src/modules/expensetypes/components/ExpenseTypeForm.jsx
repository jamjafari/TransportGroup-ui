import React, { memo, useCallback, useState } from "react";
import Stack from "@mui/material/Stack";

import { AppForm, AppFormActions, AppButton } from "@/components";
import { hasErrors, validate } from "@/validation";

import ExpenseTypeGeneralSection from "../sections/ExpenseTypeGeneralSection";

import expenseTypeSchema from "../validation/expenseTypeSchema";
import ConversationalEntryPanel from '@/modules/conversationalEntry/components/ConversationalEntryPanel';

const defaultValues = {
  code: "",
  title: "",

  isActive: false,
};

const ExpenseTypeForm = ({ initialValues = defaultValues, onSubmit }) => {
  const [errors, setErrors] = useState({});

  const handleValidatedSubmit = useCallback(
    (values) => {
      console.log("ExpenseTypeForm submit");
      console.log(values);
      const validationErrors = validate(expenseTypeSchema, values);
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
          <ConversationalEntryPanel formKey="expensetypes" setFieldValue={setFieldValue} />
          <ExpenseTypeGeneralSection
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

            <AppButton
              type="submit"
              variant="contained"
              labelKey="ذخیره"
            ></AppButton>
          </AppFormActions>
        </Stack>
      )}
    </AppForm>
  );
};

export default memo(ExpenseTypeForm);
