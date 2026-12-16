import { memo, useCallback, useEffect, useState } from "react";

import Box from "@mui/material/Box";
import Typography from "@mui/material/Typography";
import Alert from "@mui/material/Alert";
import Button from "@mui/material/Button";

import { useNavigate, useParams } from "react-router-dom";

import ExpenseForm from "../components/ExpenseForm";
import ExpenseDocumentSection from "../sections/ExpenseDocumentSection";
import ExpenseItemsEditor from "../components/ExpenseItemsEditor";

import { AppCard } from "@/components";

import useExpense from "../hooks/useExpense";
import { useTranslation } from "react-i18next";
import { FormSaveErrorProvider } from "@/components/common/forms/FormSaveError";
const ExpenseEditPage = () => {
  const { t } = useTranslation();
  const { id } = useParams();

  const navigate = useNavigate();

  const { getExpenseById, updateExpense } = useExpense();

  const [expense, setExpense] = useState(null);
  const [items, setItems] = useState([]);
  const [formKey, setFormKey] = useState(0);
  const [itemsState, setItemsState] = useState(null);

  const loadExpense = useCallback(async () => {
    const data = await getExpenseById(id);

    setExpense({
      ...data,
      expenseDate: data.expenseDate ? new Date(data.expenseDate) : null,
    });
    setItems((data.items ?? []).map((item) => ({ ...item, categoryTouched: true })));
    setFormKey((k) => k + 1);
  }, [id, getExpenseById]);

  useEffect(() => {
    // بارگذاری داده‌ی سرور هنگام باز شدن صفحه
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadExpense();
  }, [loadExpense]);

  // ✅ ریز اقلام فاکتور: ذخیره جایگزین ردیف‌ها می‌شود و مبلغ هزینه = جمع ردیف‌ها (فهرست خالی = هزینه‌ی ساده)
  const saveItems = useCallback(async () => {
    try {
      setItemsState({ saving: true });
      const rest = { ...expense };
      delete rest.items;
      await updateExpense({
        ...rest,
        vendorId: rest.vendorId ?? 0,
        items: items.map((item) => ({
          name: String(item.name ?? "").trim(),
          category: item.category || "Other",
          quantity: Number(item.quantity) || 0,
          unit: item.unit || null,
          unitPrice: Number(item.unitPrice) || 0,
        })),
      });
      await loadExpense();
      setItemsState({ severity: "success", text: t("ریز اقلام ذخیره شد و مبلغ هزینه به‌روز شد.") });
    } catch (error) {
      setItemsState({ severity: "error", text: error?.message || t("ذخیره انجام نشد.") });
    }
  }, [expense, items, updateExpense, loadExpense, t]);

  const [saveError, setSaveError] = useState(null);

  const handleSubmit = useCallback(
    async (values) => {
      try {
        setSaveError(null);

        // ریز اقلام در کارت جداگانه ذخیره می‌شود؛ فرم ساده آن‌ها را دست نمی‌زند
        const rest = { ...values };
        delete rest.items;
        await updateExpense(rest);
        navigate("/expenses");
      } catch (error) {
        setSaveError(error);
      }
    },
    [updateExpense, navigate],
  );

  if (!expense) {
    return null;
  }

  return (
    <Box sx={{ maxWidth: 900, mx: "auto", py: 3 }}>
      <Typography variant="h5" fontWeight={700} mb={3}>
        {t("ویرایش هزینه")}
      </Typography>

      <AppCard sx={{ p: 4, mb: 3 }}>
        <FormSaveErrorProvider error={saveError}>
          <ExpenseForm key={formKey} initialValues={expense} onSubmit={handleSubmit} />
        </FormSaveErrorProvider>
        {expense.itemCount > 0 && (
          <Typography variant="caption" color="text.secondary">
            {t("این هزینه ریز اقلام دارد؛ مبلغ آن جمع ردیف‌های زیر است.")}
          </Typography>
        )}
      </AppCard>

      <AppCard sx={{ p: 4, mb: 3 }}>
        <Typography variant="h6" fontWeight={700} mb={1}>
          {t("ریز اقلام فاکتور")}
        </Typography>
        <Typography variant="body2" color="text.secondary" mb={2}>
          {t("قطعات موتوری، لوازم جانبی، اجرت و ... این فاکتور. با ذخیره، مبلغ هزینه برابر جمع ردیف‌ها می‌شود.")}
        </Typography>
        <ExpenseItemsEditor items={items} onChange={setItems} disabled={itemsState?.saving} />
        {itemsState?.text && (
          <Alert severity={itemsState.severity} sx={{ mt: 2 }} onClose={() => setItemsState(null)}>
            {itemsState.text}
          </Alert>
        )}
        <Button variant="contained" sx={{ mt: 2 }} onClick={saveItems}
          disabled={itemsState?.saving || items.some((item) => !String(item.name ?? "").trim())}>
          {t("ذخیره‌ی ریز اقلام")}
        </Button>
      </AppCard>

      <AppCard sx={{ p: 4 }}>
        <ExpenseDocumentSection expenseId={id} />
      </AppCard>
    </Box>
  );
};

export default memo(ExpenseEditPage);
