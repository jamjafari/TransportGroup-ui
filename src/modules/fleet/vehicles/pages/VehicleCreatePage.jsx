import { useState, memo, useCallback } from "react";

import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";

import { useNavigate } from "react-router-dom";

import VehicleForm from "../components/VehicleForm";

import useVehicle from "../hooks/useVehicle";
import { AppCard, AppAlert } from "@/components";
import { usePlanLimits } from "@/hooks";
import { formatNumber } from "@/utils";
import { useTranslation } from "react-i18next";
import { FormSaveErrorProvider } from "@/components/common/forms/FormSaveError";
import { ATTACHMENT_OWNER_TYPE } from "@/constants/attachmentTypes";
import {
  attachPendingDocument,
  clearPendingDocument,
  peekPendingDocument,
} from "@/modules/documentAssistant/pendingDocument";

// ✅ سند خوانده‌شده توسط «دستیار هوش مصنوعی» (اگر کاربر از آن‌جا «ایجاد خودروی جدید» زده باشد):
// فرم با مقادیر سند پر می‌شود و پس از ذخیره، خودِ سند به خودروی تازه پیوست می‌شود.
const VehicleCreatePage = () => {
  const { t } = useTranslation();
  const { canAddVehicle, tenant } = usePlanLimits();

  const navigate = useNavigate();
  const { createVehicle } = useVehicle();

  const [saveError, setSaveError] = useState(null);
  const [pending] = useState(() => peekPendingDocument("vehicles"));

  const handleSubmit = useCallback(
    async (values) => {
      try {
        setSaveError(null);

        const createdId = await createVehicle(values);

        if (pending) {
          try {
            await attachPendingDocument(pending, ATTACHMENT_OWNER_TYPE.VEHICLE, createdId);
          } catch {
            // خودرو ساخته شده؛ سند را کاربر می‌تواند در صفحه‌ی ویرایش دوباره بارگذاری کند
          }
          clearPendingDocument();
        }

        navigate(`/fleet/vehicles/edit/${createdId}`);
      } catch (error) {
        setSaveError(error);
      }
    },
    [createVehicle, navigate, pending],
  );

  return (
    <Box sx={{ maxWidth: 900, mx: "auto", py: 3 }}>
      <Typography variant="h5" fontWeight={700} mb={3}>
        {t("افزودن خودرو")}
      </Typography>

      {!canAddVehicle && (
        <AppAlert severity="warning" sx={{ mb: 3 }}>
          {t(
            "به سقف مجاز {{max}} خودرو در پلن فعلی رسیده‌اید. برای افزودن بیشتر، اشتراک خود را ارتقا دهید.",
            { max: formatNumber(tenant?.maxVehicles) },
          )}
        </AppAlert>
      )}

      {pending && (
        <AppAlert severity="info" sx={{ mb: 3 }}>
          {t(
            "اطلاعات از روی سند «{{file}}» پر شده است. موارد خالی را کامل کنید؛ پس از ذخیره، سند در «مدارک خودرو» ثبت می‌شود.",
            { file: pending.file?.name },
          )}
        </AppAlert>
      )}

      <AppCard sx={{ p: 4 }}>
        <FormSaveErrorProvider error={saveError}>
          <VehicleForm
            {...(pending ? { initialValues: pending.prefill } : {})}
            onSubmit={handleSubmit}
            disabled={!canAddVehicle}
          />
        </FormSaveErrorProvider>
      </AppCard>
    </Box>
  );
};

export default memo(VehicleCreatePage);
