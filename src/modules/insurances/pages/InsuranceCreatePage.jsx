import { useState, memo, useCallback } from "react";

import Box from "@mui/material/Box";

import Typography from "@mui/material/Typography";

import { useNavigate } from "react-router-dom";

import InsuranceForm from "../components/InsuranceForm";

import useInsurance from "../hooks/useInsurance";
import { AppAlert, AppCard } from "@/components";
import { useTranslation } from "react-i18next";
import { FormSaveErrorProvider } from "@/components/common/forms/FormSaveError";
import { ATTACHMENT_OWNER_TYPE } from "@/constants/attachmentTypes";
import {
  attachPendingDocument,
  clearPendingDocument,
  continueToExpense,
  EXPENSE_TYPE_CODE,
  peekPendingDocument,
} from "@/modules/documentAssistant/pendingDocument";

// ✅ سند خوانده‌شده توسط «دستیار هوش مصنوعی» (اگر کاربر از آن‌جا «ثبت … جدید» زده باشد):
// فرم با مقادیر سند پر می‌شود و پس از ذخیره، خودِ سند به رکورد تازه پیوست می‌شود.
const InsuranceCreatePage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const { createInsurance } = useInsurance();

  const [saveError, setSaveError] = useState(null);

  const [pending] = useState(() => peekPendingDocument("insurances"));

  const handleSubmit = useCallback(
    async (values) => {
      console.log("Submit clicked");
      console.log(values);
      try {
        setSaveError(null);

        const createdId = await createInsurance(values);

        if (pending) {
          try {
            await attachPendingDocument(pending, ATTACHMENT_OWNER_TYPE.INSURANCE, createdId);
          } catch {
            // رکورد ساخته شده؛ سند را کاربر می‌تواند در صفحه‌ی ویرایش دوباره بارگذاری کند
          }
          clearPendingDocument();
          // ✅ هزینه‌ی همین سند: فرم «افزودن هزینه» با مقادیر آن باز می‌شود
          await continueToExpense(pending, {
            vehicleId: values.vehicleId,
            vendorId: values.vendorId,
            amount: values.premiumAmount,
            expenseDate: values.startDate,
            invoiceNumber: values.policyNumber,
            typeCode: EXPENSE_TYPE_CODE.insurance,
          }, {
            label: "بیمه‌نامه",
            path: `/insurances/edit/${createdId}`,
          });
          navigate("/expenses/create");
          return;
        }
        navigate(`/insurances/edit/${createdId}`);
      } catch (error) {
        setSaveError(error);
      }
    },
    [createInsurance, navigate, pending],
  );

  return (
    <Box sx={{ maxWidth: 900, mx: "auto", py: 3 }}>
      <Typography variant="h5" fontWeight={700} mb={3}>
        {t("بیمه جدید")}
      </Typography>

      {pending && (
        <AppAlert severity="info" sx={{ mb: 3 }}>
          {t(
            "اطلاعات از روی سند «{{file}}» پر شده است. موارد خالی را کامل کنید؛ پس از ذخیره، سند در «مدارک بیمه» ثبت می‌شود.",
            { file: pending.file?.name },
          )}
        </AppAlert>
      )}
      {pending?.vehicleMissing && (
        <AppAlert severity="warning" sx={{ mb: 3 }}>
          {t("خودروی این سند در برنامه پیدا نشد؛ لطفاً خودرو را انتخاب کنید (یا ابتدا آن را ثبت کنید).")}
        </AppAlert>
      )}

      <AppCard sx={{ p: 4 }}>
        <FormSaveErrorProvider error={saveError}>
          <InsuranceForm
            {...(pending ? { initialValues: pending.prefill } : {})}
            onSubmit={handleSubmit}
          />
        </FormSaveErrorProvider>
      </AppCard>
    </Box>
  );
};

export default memo(InsuranceCreatePage);
