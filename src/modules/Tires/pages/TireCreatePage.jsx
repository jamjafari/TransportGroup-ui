import { memo, useCallback, useState } from "react";

import Box from "@mui/material/Box";

import Typography from "@mui/material/Typography";

import { useNavigate } from "react-router-dom";

import TireForm from "../components/TireForm";

import useTire from "../hooks/useTire";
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

// ✅ فاکتور لاستیک خوانده‌شده توسط «دستیار هوش مصنوعی»: تاریخ خرید از فاکتور پر می‌شود؛ پس از ذخیره
// فاکتور به لاستیک پیوست و فرم «افزودن هزینه» با مبلغ، تامین‌کننده و شماره‌ی فاکتور باز می‌شود.
const TireCreatePage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const { createTire } = useTire();
  const [submitError, setSubmitError] = useState(null);
  const [pending] = useState(() => peekPendingDocument("tires"));

  // const handleSubmit = useCallback(
  //   async (values) => {
  //     // console.log('Submit clicked');
  //     // console.log(values);
  //     try {
  //       const createdId = await createTire(values);
  //       navigate(`/tires`);
  //     } catch (error) {
  //       console.error(error);
  //     }
  //   },
  //   [createTire, navigate, pending],
  // );
  const handleSubmit = useCallback(
    async (values) => {
      try {
        setSubmitError(null);

        const createdId = await createTire(values);

        if (pending) {
          try {
            await attachPendingDocument(pending, ATTACHMENT_OWNER_TYPE.TIRE, createdId);
          } catch {
            // لاستیک ساخته شده؛ ادامه‌ی کار (فرم هزینه) مستقل از پیوست است
          }
          clearPendingDocument();
          const hint = pending.expenseHint ?? {};
          await continueToExpense(
            pending,
            {
              vehicleId: null,
              vendorId: hint.vendorId,
              amount: hint.amount,
              expenseDate: values.purchaseDate,
              invoiceNumber: hint.invoiceNumber,
              typeCode: EXPENSE_TYPE_CODE.tire,
            },
            { label: "لاستیک", path: `/tires/edit/${createdId}` },
          );
          navigate("/expenses/create");
          return;
        }

        navigate(`/tires`);
      } catch (error) {
        console.error("Create user error:", error);

        setSubmitError(error);
      }
    },
    [createTire, navigate, pending],
  );

  return (
    <Box sx={{ maxWidth: 900, mx: "auto", py: 3 }}>
      <Typography variant="h5" fontWeight={700} mb={3}>
        {t("افزودن تایر")}
      </Typography>

      {pending && (
        <AppAlert severity="info" sx={{ mb: 3 }}>
          {t(
            "اطلاعات خرید از روی فاکتور «{{file}}» پر شده است. مشخصات لاستیک (از جمله شماره سریال) را کامل کنید؛ پس از ذخیره، فرم هزینه‌ی همین فاکتور باز می‌شود.",
            { file: pending.file?.name },
          )}
        </AppAlert>
      )}

      <AppCard sx={{ p: 4 }}>
        <FormSaveErrorProvider error={submitError}>
          <TireForm
            {...(pending ? { initialValues: pending.prefill } : {})}
            onSubmit={handleSubmit}
          />
        </FormSaveErrorProvider>
      </AppCard>
    </Box>
  );
};

export default memo(TireCreatePage);
