import { useState, memo, useCallback } from "react";

import Box from "@mui/material/Box";

import Typography from "@mui/material/Typography";

import { useNavigate } from "react-router-dom";

import ExpenseForm from "../components/ExpenseForm";

import useExpense from "../hooks/useExpense";
import { AppCard } from "@/components";
import { Alert, Button } from "@mui/material";
import { useTranslation } from "react-i18next";
import { FormSaveErrorProvider } from "@/components/common/forms/FormSaveError";
import { ATTACHMENT_OWNER_TYPE } from "@/constants/attachmentTypes";
import {
  attachPendingDocument,
  clearPendingDocument,
  peekPendingDocument,
} from "@/modules/documentAssistant/pendingDocument";

// ✅ مرحله‌ی دوم ثبت سند با «دستیار هوش مصنوعی»: پس از ذخیره‌ی سرویس / بیمه‌نامه / لاستیک، هزینه‌ی
// همان سند این‌جا پر شده می‌آید؛ پس از ذخیره، سند به هزینه هم پیوست می‌شود.
const ExpenseCreatePage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const { createExpense } = useExpense();

  const [saveError, setSaveError] = useState(null);
  const [pending] = useState(() => peekPendingDocument("expenses"));

  const handleSubmit = useCallback(
    async (values) => {
      console.log("Submit clicked");
      console.log(values);
      try {
        setSaveError(null);

        const createdId = await createExpense(values);

        if (pending) {
          try {
            await attachPendingDocument(pending, ATTACHMENT_OWNER_TYPE.EXPENSE, createdId);
          } catch {
            // هزینه ثبت شده؛ سند را کاربر می‌تواند در صفحه‌ی ویرایش دوباره بارگذاری کند
          }
          clearPendingDocument();
        }
        navigate(`/expenses/edit/${createdId}`);
      } catch (error) {
        setSaveError(error);
      }
    },
    [createExpense, navigate, pending],
  );

  return (
    <Box sx={{ maxWidth: 900, mx: "auto", py: 3 }}>
      <Typography variant="h5" fontWeight={700} mb={3}>
        {t("هزینه جدید")}
      </Typography>

      {pending && (
        <Alert
          severity="info"
          sx={{ mb: 3 }}
          action={
            <Button
              color="inherit"
              size="small"
              onClick={() => {
                clearPendingDocument();
                navigate(pending.from.path);
              }}
            >
              {t("بدون ثبت هزینه")}
            </Button>
          }
        >
          {t(
            "«{{record}}» ثبت شد. هزینه‌ی آن از روی همان سند پر شده است؛ خودرو، نوع هزینه، مبلغ و تامین‌کننده را بررسی و ذخیره کنید.",
            { record: t(pending.from.label) },
          )}
        </Alert>
      )}

      <AppCard sx={{ p: 4 }}>
        <FormSaveErrorProvider error={saveError}>
          <ExpenseForm
            {...(pending ? { initialValues: pending.prefill } : {})}
            onSubmit={handleSubmit}
          />
        </FormSaveErrorProvider>
      </AppCard>
    </Box>
  );
};

export default memo(ExpenseCreatePage);
