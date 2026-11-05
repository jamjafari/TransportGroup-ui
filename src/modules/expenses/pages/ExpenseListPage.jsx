import React, { memo, useCallback, useEffect, useMemo, useState } from "react";
import { Stack } from "@mui/material";
import { ImportExcelButton, IMPORT_ENTITY } from "@/modules/dataImport";

import { useNavigate } from "react-router-dom";

import { AppDataGrid } from "@/components";
import { AppButton, ConfirmDialog, StatusChip } from "@/components";

import useExpense from "../hooks/useExpense";
//import { expenseStatusChipKey } from '../constants';
import { gregorianYearToJalali, formatJalaliDate } from "@/utils";
import { useTranslatedColumns } from "@/hooks";
import { useTranslation } from "react-i18next";
const ExpenseListPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const { expenses, loading, getExpenses, deleteExpense } = useExpense();

  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    getExpenses();
  }, [getExpenses]);

  const handleDeleteConfirm = useCallback(async () => {
    if (!deleteTarget) return;

    await deleteExpense(deleteTarget.id);
    setDeleteTarget(null);
    getExpenses();
  }, [deleteTarget, deleteExpense, getExpenses]);

  const baseColumns = useMemo(
    () => [
      {
        field: "vehiclePlateNumber",
        headerName: "پلاک خودرو",
        width: 130,
      },
      {
        field: "expensTypeName",
        headerName: "نوع هزینه",
        width: 130,
      },
      {
        field: "amount",
        headerName: "مقدار هزینه (تومان)",
        width: 120,
      },
      {
        field: "invoiceNumber",
        headerName: "شماره فاکتور",
        width: 130,
      },
      {
        field: "vendorName",
        headerName: "نام  تعمیرگاه  یا مغازه",
        width: 140,
      },
      {
        field: "expenseDate",
        headerName: "تاریخ هزینه",
        width: 130,
        renderCell: ({ row }) => formatJalaliDate(row.expenseDate),
      },

      {
        field: "actions",
        headerName: "عملیات",
        width: 140,
        renderCell: ({ row }) => (
          <>
            <AppButton
              size="small"
              onClick={(event) => {
                event.stopPropagation();
                navigate(`/expenses/edit/${row.id}`);
              }}
              labelKey="ویرایش"
            />

            <AppButton
              size="small"
              color="error"
              onClick={(event) => {
                event.stopPropagation();
                setDeleteTarget(row);
              }}
              labelKey="حذف"
            />
          </>
        ),
      },
    ],
    [navigate],
  );

  // ✅ عنوان ستون‌ها ترجمه می‌شود (متن فارسی خودش کلید ترجمه است)
  const columns = useTranslatedColumns(baseColumns);

  return (
    <>
      <Stack direction="row" spacing={1} sx={{ mb: 2 }} flexWrap="wrap" useFlexGap>
        <AppButton
          onClick={() => navigate("/expenses/create")}
          labelKey="هزینه جدید"
        />
        <ImportExcelButton entityType={IMPORT_ENTITY.EXPENSE} onImported={() => getExpenses()} />
      </Stack>

      <AppDataGrid
        rows={expenses}
        columns={columns}
        loading={loading}
        toolbar
        pagination
        onRowClick={(row) => navigate(`/expenses/edit/${row.id}`)}
        emptyTitle="هزینه ای ثبت نشده است"
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="حذف هزینه"
        message={t('آیا از حذف {{entity}} «{{name}}» مطمئن هستید؟', {
          entity: t('هزینه'),
          name: deleteTarget?.invoiceNumber,
        })}
        confirmText="حذف"
        cancelText="انصراف"
        severity="error"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
};

export default memo(ExpenseListPage);
