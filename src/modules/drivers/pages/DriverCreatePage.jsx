import { memo, useCallback, useState } from "react";

import Box from "@mui/material/Box";

import Typography from "@mui/material/Typography";

import { useNavigate } from "react-router-dom";

import DriverForm from "../components/DriverForm";

import useDriver from "../hooks/useDriver";
import { AppAlert, AppCard } from "@/components";
import { useTranslation } from "react-i18next";
import { FormSaveErrorProvider } from "@/components/common/forms/FormSaveError";
import { ATTACHMENT_OWNER_TYPE } from "@/constants/attachmentTypes";
import {
  attachPendingDocument,
  clearPendingDocument,
  peekPendingDocument,
} from "@/modules/documentAssistant/pendingDocument";

// ✅ گواهینامه‌ی خوانده‌شده توسط «دستیار هوش مصنوعی» (اگر کاربر از آن‌جا «ایجاد راننده‌ی جدید» زده باشد):
// فرم با مقادیر گواهینامه پر می‌شود و پس از ذخیره، خودِ سند به راننده‌ی تازه پیوست می‌شود.

const DriverCreatePage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const { createDriver } = useDriver();

  const [submitError, setSubmitError] = useState(null);
  const [pending] = useState(() => peekPendingDocument("drivers"));

  const handleSubmit = useCallback(
    async (values) => {
      try {
        setSubmitError(null);

        const createdId = await createDriver(values);

        if (pending) {
          try {
            await attachPendingDocument(pending, ATTACHMENT_OWNER_TYPE.DERIVER, createdId);
          } catch {
            // راننده ساخته شده؛ سند را کاربر می‌تواند در صفحه‌ی ویرایش دوباره بارگذاری کند
          }
          clearPendingDocument();
        }

        navigate(`/drivers/edit/${createdId}`);
      } catch (error) {
        console.error("Create user error:", error);

        setSubmitError(error);
      }
    },
    [createDriver, navigate, pending],
  );
  return (
    <Box sx={{ maxWidth: 900, mx: "auto", py: 3 }}>
      <Typography variant="h5" fontWeight={700} mb={3}>
        {t("افزودن راننده")}
      </Typography>

      {pending && (
        <AppAlert severity="info" sx={{ mb: 3 }}>
          {t(
            "اطلاعات از روی گواهینامه «{{file}}» پر شده است. نام و نام خانوادگی را بررسی و موارد خالی را کامل کنید؛ پس از ذخیره، سند در «مدارک راننده» ثبت می‌شود.",
            { file: pending.file?.name },
          )}
        </AppAlert>
      )}

      <AppCard sx={{ p: 4 }}>
        <FormSaveErrorProvider error={submitError}>
          <DriverForm
            {...(pending ? { initialValues: pending.prefill } : {})}
            onSubmit={handleSubmit}
          />
        </FormSaveErrorProvider>
      </AppCard>
    </Box>
  );
};

export default memo(DriverCreatePage);
