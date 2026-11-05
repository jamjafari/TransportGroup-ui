import { memo, useCallback, useState } from "react";

import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

import { useNavigate } from "react-router-dom";

import InspectionForm from "../components/InspectionForm";
import useInspection from "../hooks/useInspection";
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
const InspectionCreatePage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { createInspection } = useInspection();
  const [submitError, setSubmitError] = useState(null);
  const [pending] = useState(() => peekPendingDocument("inspections"));

  const handleSubmit = useCallback(
    async (values) => {
      try {
        setSubmitError(null);
        const createdId = await createInspection(values);

        if (pending) {
          try {
            await attachPendingDocument(pending, ATTACHMENT_OWNER_TYPE.INSPECTION, createdId);
          } catch {
            // رکورد ساخته شده؛ سند را کاربر می‌تواند در صفحه‌ی ویرایش دوباره بارگذاری کند
          }
          clearPendingDocument();
          // ✅ هزینه‌ی همین سند: فرم «افزودن هزینه» با مقادیر آن باز می‌شود (نوع «سایر»)
          await continueToExpense(
            pending,
            {
              vehicleId: values.vehicleId,
              vendorId: values.vendorId,
              amount: values.cost,
              expenseDate: values.inspectionDate,
              invoiceNumber: values.certificateNumber,
              typeCode: EXPENSE_TYPE_CODE.other,
            },
            { label: "معاینه فنی", path: `/inspections/edit/${createdId}` },
          );
          navigate("/expenses/create");
          return;
        }
        navigate(`/inspections/edit/${createdId}`);
      } catch (error) {
        setSubmitError(error);
      }
    },
    [createInspection, navigate, pending],
  );

  return (
    <Box sx={{ maxWidth: 900, mx: "auto", py: 3 }}>
      <Typography variant="h5" fontWeight={700} mb={3}>
        {t("ثبت معاینه فنی")}
      </Typography>

      {pending && (
        <AppAlert severity="info" sx={{ mb: 3 }}>
          {t(
            "اطلاعات از روی سند «{{file}}» پر شده است. موارد خالی را کامل کنید؛ پس از ذخیره، سند در «مدارک معاینه فنی» ثبت می‌شود.",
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
        <FormSaveErrorProvider error={submitError}>
          <InspectionForm
            {...(pending ? { initialValues: pending.prefill } : {})}
            onSubmit={handleSubmit}
          />
        </FormSaveErrorProvider>
      </AppCard>
    </Box>
  );
};

export default memo(InspectionCreatePage);
