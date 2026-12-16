import React, { memo, useCallback, useEffect, useMemo, useState } from "react";
import { Stack } from "@mui/material";
import { ImportExcelButton, IMPORT_ENTITY } from "@/modules/dataImport";

import { useNavigate } from "react-router-dom";

import {
  AppDataGrid,
  AppButton,
  ConfirmDialog,
  StatusChip,
} from "@/components";
import { formatJalaliDate } from "@/utils";

import useInspection from "../hooks/useInspection";
import { inspectionResultChipKey } from "../constants";
import { useTranslatedColumns } from "../../../../hooks";
import { useTranslation } from "react-i18next";
import { plateColumn } from "@/components/common/plate";
const InspectionListPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { inspections, loading, getInspections, deleteInspection } =
    useInspection();
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    getInspections();
  }, [getInspections]);

  const handleDeleteConfirm = useCallback(async () => {
    if (!deleteTarget) return;
    await deleteInspection(deleteTarget.id);
    setDeleteTarget(null);
    getInspections();
  }, [deleteTarget, deleteInspection, getInspections]);

  const baseColumns = useMemo(
    () => [
      plateColumn({ field: "plateNumber", headerName: "خودرو", width: 160 }),
      { field: "vendorName", headerName: "مرکز معاینه", width: 160 },
      {
        field: "inspectionDate",
        headerName: "تاریخ انجام",
        width: 130,
        renderCell: ({ row }) => formatJalaliDate(row.inspectionDate),
      },
      {
        field: "expiryDate",
        headerName: "تاریخ انقضا",
        width: 130,
        renderCell: ({ row }) => formatJalaliDate(row.expiryDate),
      },
      {
        field: "result",
        headerName: "نتیجه",
        width: 120,
        renderCell: ({ row }) => (
          <StatusChip status={inspectionResultChipKey(row.result)} />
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
              onClick={(e) => {
                e.stopPropagation();
                navigate(`/inspections/edit/${row.id}`);
              }}
              labelKey="ویرایش"
            />

            <AppButton
              size="small"
              color="error"
              onClick={(e) => {
                e.stopPropagation();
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
  const columns = useTranslatedColumns(baseColumns);

  return (
    <>
      <Stack direction="row" spacing={1} sx={{ mb: 2 }} flexWrap="wrap" useFlexGap>
        <AppButton
          onClick={() => navigate("/inspections/create")}
          labelKey="ثبت معاینه فنی"
        />
        <ImportExcelButton entityType={IMPORT_ENTITY.TECHNICAL_INSPECTION} onImported={() => getInspections()} />
      </Stack>

      <AppDataGrid
        rows={inspections}
        columns={columns}
        loading={loading}
        toolbar
        pagination
        onRowClick={(row) => navigate(`/inspections/edit/${row.id}`)}
        emptyTitle="معاینه فنی ثبت نشده است"
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="حذف رکورد معاینه فنی"
        message={t('آیا از حذف {{entity}} «{{name}}» مطمئن هستید؟', {
          entity: t('معاینه فنی'),
          name: deleteTarget?.plateNumber,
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

export default memo(InspectionListPage);
