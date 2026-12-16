import React, { memo, useCallback, useEffect, useMemo, useState } from "react";
import { Stack } from "@mui/material";
import { ImportExcelButton, IMPORT_ENTITY } from "@/modules/dataImport";

import { useNavigate } from "react-router-dom";

import { AppDataGrid } from "@/components";
import { Alert } from "@mui/material";
import { AppButton, ConfirmDialog, StatusChip } from "@/components";

import useLocation from "../hooks/useLocation";
import { useTranslatedColumns } from "@/hooks";
import { useTranslation } from "react-i18next";
const LocationListPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const { locations, loading, getLocations, deleteLocation } = useLocation();

  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    getLocations();
  }, [getLocations]);

  const handleDeleteConfirm = useCallback(async () => {
    if (!deleteTarget) return;

    await deleteLocation(deleteTarget.id);
    setDeleteTarget(null);
    getLocations();
  }, [deleteTarget, deleteLocation, getLocations]);

  const baseColumns = useMemo(
    () => [
      {
        field: "name",
        headerName: "نام مکان",
        width: 130,
      },
      {
        field: "code",
        headerName: "کد مکان",
        width: 120,
      },
      {
        field: "address",
        headerName: "آدرس",
        width: 120,
      },
      {
        field: "latitude",
        headerName: "عرض جغرافیایی",
        width: 120,
      },
      { field: "longitude", headerName: "طول جغرافیایی", width: 140 },
      {
        field: "description",
        headerName: "توضیحات",
        width: 130,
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
                navigate(`/locations/edit/${row.id}`);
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
            ></AppButton>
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
          onClick={() => navigate("/locations/create")}
          labelKey="افزودن مکان"
        />
        <ImportExcelButton entityType={IMPORT_ENTITY.LOCATION} onImported={() => getLocations()} />
      </Stack>

      {/* ✅ مکان‌های بدون مختصات: مسیریابی و دکمه‌ی «مسیریابی» برای آن‌ها کار نمی‌کند */}
      {locations.some((l) => l.latitude == null || l.longitude == null) && (
        <Alert severity="warning" sx={{ mb: 2 }}>
          {t('{{count}} مکان مختصات ندارد؛ برای آن‌ها مسیریابی ممکن نیست. عرض و طول جغرافیایی را در ویرایش مکان وارد کنید.', {
            count: locations.filter((l) => l.latitude == null || l.longitude == null).length,
          })}
        </Alert>
      )}

      <AppDataGrid
        rows={locations}
        columns={columns}
        loading={loading}
        toolbar
        pagination
        onRowClick={(row) => navigate(`/locations/edit/${row.id}`)}
        emptyTitle="مکانی ثبت نشده است"
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="حذف مکان"
        message={t('آیا از حذف {{entity}} «{{name}}» مطمئن هستید؟', {
          entity: t('مکان'),
          name: deleteTarget?.name,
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

export default memo(LocationListPage);
