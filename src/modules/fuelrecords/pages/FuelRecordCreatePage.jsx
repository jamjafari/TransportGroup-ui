import { useState, memo, useCallback } from "react";

import Box from "@mui/material/Box";

import Typography from "@mui/material/Typography";

import { useNavigate } from "react-router-dom";

import FuelRecordForm from "../components/FuelRecordForm";

import useFuelRecord from "../hooks/useFuelRecord";
import { AppAlert, AppCard } from "@/components";
import { useTranslation } from "react-i18next";
import { FormSaveErrorProvider } from "@/components/common/forms/FormSaveError";
import { ATTACHMENT_OWNER_TYPE } from "@/constants/attachmentTypes";
import {
  attachPendingDocument,
  clearPendingDocument,
  peekPendingDocument,
} from "@/modules/documentAssistant/pendingDocument";

// ✅ رسید سوخت خوانده‌شده توسط «دستیار هوش مصنوعی» (اگر کاربر از آن‌جا «ثبت سوخت‌گیری جدید» زده باشد):
// فرم با مقادیر رسید پر می‌شود و پس از ذخیره، خودِ رسید به سوخت‌گیری تازه پیوست می‌شود.
const FuelRecordCreatePage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const { createFuelRecord } = useFuelRecord();

  const [saveError, setSaveError] = useState(null);
  const [pending] = useState(() => peekPendingDocument("fuelRecords"));

  const handleSubmit = useCallback(
    async (values) => {
      console.log("Submit clicked");
      console.log(values);
      try {
        setSaveError(null);

        const createdId = await createFuelRecord(values);

        if (pending) {
          try {
            await attachPendingDocument(pending, ATTACHMENT_OWNER_TYPE.FUEL_RECORD, createdId);
          } catch {
            // سوخت‌گیری ساخته شده؛ رسید را کاربر می‌تواند در صفحه‌ی ویرایش دوباره بارگذاری کند
          }
          clearPendingDocument();
        }
        navigate(`/fuelRecords/edit/${createdId}`);
      } catch (error) {
        setSaveError(error);
      }
    },
    [createFuelRecord, navigate, pending],
  );

  return (
    <Box sx={{ maxWidth: 900, mx: "auto", py: 3 }}>
      <Typography variant="h5" fontWeight={700} mb={3}>
        {t("سوختگیری جدید")}
      </Typography>

      {pending && (
        <AppAlert severity="info" sx={{ mb: 3 }}>
          {t(
            "اطلاعات از روی رسید «{{file}}» پر شده است. موارد خالی (از جمله کیلومتر) را کامل کنید؛ پس از ذخیره، رسید در «مدارک سوخت‌گیری» ثبت می‌شود.",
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
          <FuelRecordForm
            {...(pending ? { initialValues: pending.prefill } : {})}
            onSubmit={handleSubmit}
          />
        </FormSaveErrorProvider>
      </AppCard>
    </Box>
  );
};

export default memo(FuelRecordCreatePage);
