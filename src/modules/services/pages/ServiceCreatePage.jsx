import { useState, memo, useCallback } from "react";

import Box from "@mui/material/Box";

import Typography from "@mui/material/Typography";

import { useNavigate } from "react-router-dom";

import ServiceForm from "../components/ServiceForm";

import useService from "../hooks/useService";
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

// ✅ فاکتور خوانده‌شده توسط «دستیار هوش مصنوعی» (اگر کاربر از آن‌جا «ثبت سرویس جدید» زده باشد):
// فرم با مقادیر فاکتور پر می‌شود و پس از ذخیره، خودِ فاکتور به سرویس تازه پیوست می‌شود.
const ServiceCreatePage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const { createService } = useService();

  const [saveError, setSaveError] = useState(null);
  const [pending] = useState(() => peekPendingDocument("services"));

  const handleSubmit = useCallback(
    async (values) => {
      console.log("Submit clicked");
      console.log(values);
      try {
        setSaveError(null);

        const createdId = await createService(values);

        if (pending) {
          try {
            await attachPendingDocument(pending, ATTACHMENT_OWNER_TYPE.VEHICLE_SERVICE, createdId);
          } catch {
            // سرویس ساخته شده؛ فاکتور را کاربر می‌تواند در صفحه‌ی ویرایش دوباره بارگذاری کند
          }
          clearPendingDocument();
          // ✅ هزینه‌ی همین سند: فرم «افزودن هزینه» با مقادیر آن باز می‌شود
          await continueToExpense(pending, {
            vehicleId: values.vehicleId,
            vendorId: values.vendorId,
            amount: values.cost,
            expenseDate: values.serviceDate,
            invoiceNumber: values.invoiceNumber,
            typeCode: EXPENSE_TYPE_CODE.repair,
          }, {
            label: "سرویس و تعمیرات",
            path: `/services/edit/${createdId}`,
          });
          navigate("/expenses/create");
          return;
        }
        navigate(`/services/edit/${createdId}`);
      } catch (error) {
        setSaveError(error);
      }
    },
    [createService, navigate, pending],
  );

  return (
    <Box sx={{ maxWidth: 900, mx: "auto", py: 3 }}>
      <Typography variant="h5" fontWeight={700} mb={3}>
        {t("سرویس جدید")}
      </Typography>

      {pending && (
        <AppAlert severity="info" sx={{ mb: 3 }}>
          {t(
            "اطلاعات از روی فاکتور «{{file}}» پر شده است. خودرو، نوع سرویس و کیلومتر را وارد کنید؛ پس از ذخیره، فاکتور در «مدارک سرویس» ثبت می‌شود.",
            { file: pending.file?.name },
          )}
        </AppAlert>
      )}
      {pending?.vendorMissing && (
        <AppAlert severity="warning" sx={{ mb: 3 }}>
          {t("تعمیرگاه این فاکتور در تامین‌کنندگان پیدا نشد؛ لطفاً آن را انتخاب کنید (یا ابتدا ثبتش کنید).")}
        </AppAlert>
      )}

      <AppCard sx={{ p: 4 }}>
        <FormSaveErrorProvider error={saveError}>
          <ServiceForm
            {...(pending ? { initialValues: pending.prefill } : {})}
            onSubmit={handleSubmit}
          />
        </FormSaveErrorProvider>
      </AppCard>
    </Box>
  );
};

export default memo(ServiceCreatePage);
