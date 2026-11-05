import React, { memo, useCallback, useEffect, useMemo, useState } from "react";
import { Stack } from "@mui/material";
import { ImportExcelButton, IMPORT_ENTITY } from "@/modules/dataImport";

import { useNavigate } from "react-router-dom";

import { AppDataGrid } from "@/components";
import { AppButton, ConfirmDialog, StatusChip } from "@/components";
import { useTranslatedColumns } from "../../../hooks";
import useFuelRecord from "../hooks/useFuelRecord";
import { fuelTypeOptions, fuelTankStatusChipKey } from "../constants";
import { gregorianYearToJalali, formatJalaliDate } from "@/utils";
import { useTranslation } from "react-i18next";
const FuelRecordListPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const { fuelRecords, loading, getFuelRecords, deleteFuelRecord } =
    useFuelRecord();

  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    getFuelRecords();
  }, [getFuelRecords]);

  const handleDeleteConfirm = useCallback(async () => {
    if (!deleteTarget) return;

    await deleteFuelRecord(deleteTarget.id);
    setDeleteTarget(null);
    getFuelRecords();
  }, [deleteTarget, deleteFuelRecord, getFuelRecords]);

  const baseColumns = useMemo(
    () => [
      {
        field: "plateNumber",
        headerName: "پلاک خودرو",
        width: 130,
      },
      {
        field: "driverName",
        headerName: "نام راننده",
        width: 130,
      },
      {
        field: "odometerKM",
        headerName: "کیلومتر خودرو",
        width: 120,
      },
      {
        field: "fuelType",
        headerName: "نوع سوخت",
        width: 120,
        renderCell: ({ row }) => {
          const fuelType = fuelTypeOptions.find(
            (option) => option.value === Number(row.fuelType),
          );

          return fuelType?.label ?? "-";
        },
      },
      {
        field: "fuelAmount",
        headerName: "مقدار سوختگیری (لیتر)",
        width: 130,
      },
      {
        field: "unitPrice",
        headerName: "قیمت هر واحد",
        width: 130,
      },
      {
        field: "totalPrice",
        headerName: "کل هزینه پرداختی",
        width: 130,
      },
      {
        field: "fuelCardNumber",
        headerName: "شماره کارت سوخت",
        width: 130,
      },
      {
        field: "fuelStationName",
        headerName: "ایستگاه سوختگیری",
        width: 130,
      },
      {
        field: "invoiceNumber",
        headerName: "شماره فاکتور",
        width: 120,
      },

      {
        field: "fuelDate",
        headerName: "تاریخ سوختگیری",
        width: 130,
        renderCell: ({ row }) => formatJalaliDate(row.fuelDate),
      },
      {
        field: "fullTank",
        headerName: "آیا باک پر شده است؟",
        width: 150,
        renderCell: ({ row }) => (
          <StatusChip status={fuelTankStatusChipKey(row.fullTank)} />
        ),
      },
      {
        field: "fileCount",
        headerName: "تعداد الحاقات",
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
                navigate(`/fuelRecords/edit/${row.id}`);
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
  const columns = useTranslatedColumns(baseColumns);

  return (
    <>
      <Stack direction="row" spacing={1} sx={{ mb: 2 }} flexWrap="wrap" useFlexGap>
        <AppButton
          onClick={() => navigate("/fuelRecords/create")}
          labelKey="سوختگیری جدید"
        />
        <ImportExcelButton entityType={IMPORT_ENTITY.FUEL_RECORD} onImported={() => getFuelRecords()} />
      </Stack>

      <AppDataGrid
        rows={fuelRecords}
        columns={columns}
        loading={loading}
        toolbar
        pagination
        onRowClick={(row) => navigate(`/fuelRecords/edit/${row.id}`)}
        emptyTitle="سوختگیری ثبت نشده است"
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="حذف سوختگیری"
        message={t('آیا از حذف {{entity}} «{{name}}» مطمئن هستید؟', {
          entity: t('سوخت‌گیری'),
          name: deleteTarget?.fuelAmount,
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

export default memo(FuelRecordListPage);
