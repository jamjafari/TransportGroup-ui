import React, { memo, useCallback, useEffect, useMemo, useState } from "react";
import { Stack } from "@mui/material";
import { ImportExcelButton, IMPORT_ENTITY } from "@/modules/dataImport";

import { useNavigate } from "react-router-dom";

import { AppDataGrid } from "@/components";
import { AppButton, ConfirmDialog, StatusChip } from "@/components";
import { expenseTypeStatusChipKey } from "../constants";

import useExpenseType from "../hooks/useExpenseType";
import { gregorianYearToJalali, formatJalaliDate } from "@/utils";
import { useTranslatedColumns } from "@/hooks";
import { useTranslation } from "react-i18next";
const ExpenseTypeListPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const { expenseTypes, loading, getExpenseTypes, deleteExpenseType } =
    useExpenseType();

  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    getExpenseTypes();
  }, [getExpenseTypes]);

  const handleDeleteConfirm = useCallback(async () => {
    if (!deleteTarget) return;

    await deleteExpenseType(deleteTarget.id);
    setDeleteTarget(null);
    getExpenseTypes();
  }, [deleteTarget, deleteExpenseType, getExpenseTypes]);

  const baseColumns = useMemo(
    () => [
      {
        field: "code",
        headerName: "کد انحصاری",
        width: 130,
      },
      {
        field: "title",
        headerName: "عنوان هزینه",
        width: 130,
      },

      {
        field: "isActive",
        headerName: "فعال",
        width: 130,
        renderCell: ({ row }) => (
          <StatusChip status={expenseTypeStatusChipKey(row.isActive)} />
        ),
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
                navigate(`/expenseTypes/edit/${row.id}`);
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
          onClick={() => navigate("/expenseTypes/create")}
          labelKey="افزودن نوع هزینه"
        />
        <ImportExcelButton entityType={IMPORT_ENTITY.EXPENSE_TYPE} onImported={() => getExpenseTypes()} />
      </Stack>

      <AppDataGrid
        rows={expenseTypes}
        columns={columns}
        loading={loading}
        toolbar
        pagination
        onRowClick={(row) => navigate(`/expenseTypes/edit/${row.id}`)}
        emptyTitle="نوع هزینه ای  ثبت نشده است"
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="حذف  نوع هزنه"
        message={t('آیا از حذف {{entity}} «{{name}}» مطمئن هستید؟', {
          entity: t('نوع هزینه'),
          name: deleteTarget?.title,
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

export default memo(ExpenseTypeListPage);
