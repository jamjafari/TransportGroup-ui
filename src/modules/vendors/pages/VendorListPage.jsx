import React, { memo, useCallback, useEffect, useMemo, useState } from "react";
import { Stack } from "@mui/material";
import { ImportExcelButton, IMPORT_ENTITY } from "@/modules/dataImport";

import { useNavigate } from "react-router-dom";

import { AppDataGrid } from "@/components";
import { AppButton, ConfirmDialog, StatusChip } from "@/components";

import useVendor from "../hooks/useVendor";
import { attachmentCategoryOptions } from "../constants";
import { gregorianYearToJalali, formatJalaliDate } from "@/utils";
import { useTranslatedColumns } from "@/hooks";
import { useTranslation } from "react-i18next";
const VendorListPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const { vendors, loading, getVendors, deleteVendor } = useVendor();

  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    getVendors();
  }, [getVendors]);

  const handleDeleteConfirm = useCallback(async () => {
    if (!deleteTarget) return;

    await deleteVendor(deleteTarget.id);
    setDeleteTarget(null);
    getVendors();
  }, [deleteTarget, deleteVendor, getVendors]);
  const vendorTypeLabel = useCallback(
    (value) =>
      attachmentCategoryOptions.find((option) => option.value === value)
        ?.label ?? "—",
    [],
  );
  const baseColumns = useMemo(
    () => [
      {
        field: "vendorName",
        headerName: "نام تامین کننده",
        width: 130,
      },
      {
        field: "vendorCode",
        headerName: "کد تامین کننده",
        width: 130,
      },
      {
        field: "mobileNumber",
        headerName: "شماره موبایل",
        width: 120,
      },
      {
        field: "mobileNumber",
        headerName: "شماره موبایل",
        width: 120,
        renderCell: ({ row }) => vendorTypeLabel(row.vendorType),
      },
      {
        field: "contactPerson",
        headerName: "شخص مرتبط",
        width: 130,
      },

      {
        field: "phoneNumber",
        headerName: "شماره تلفن",
        width: 130,
      },
      {
        field: "email",
        headerName: "ایمیل",
        width: 120,
      },
      { field: "addess", headerName: "آدرس", width: 150 },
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
                navigate(`/vendors/edit/${row.id}`);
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
          onClick={() => navigate("/vendors/create")}
          labelKey="افزودن تامین کننده جدید"
        />
        <ImportExcelButton entityType={IMPORT_ENTITY.VENDOR} onImported={() => getVendors()} />
      </Stack>

      <AppDataGrid
        rows={vendors}
        columns={columns}
        loading={loading}
        toolbar
        pagination
        onRowClick={(row) => navigate(`/vendors/edit/${row.id}`)}
        emptyTitle="تامین کننده ای ثبت نشده است"
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="حذف تامین کننده"
        message={t('آیا از حذف {{entity}} «{{name}}» مطمئن هستید؟', {
          entity: t('تامین کننده'),
          name: deleteTarget?.vendorName,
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

export default memo(VendorListPage);
