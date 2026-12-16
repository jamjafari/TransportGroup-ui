import React, { memo, useCallback, useEffect, useMemo, useState } from "react";
import { Stack } from "@mui/material";
import { ImportExcelButton, IMPORT_ENTITY } from "@/modules/dataImport";

import { useNavigate, useSearchParams } from "react-router-dom";
import PushToggle from "@/modules/messaging/components/PushToggle";

import { AppDataGrid } from "@/components";
import { AppButton, ConfirmDialog, StatusChip } from "@/components";
import { useTranslatedColumns } from "../../../hooks";
import useFuelRecord from "../hooks/useFuelRecord";
import { fuelTypeOptions, fuelTankStatusChipKey } from "../constants";
import { gregorianYearToJalali, formatJalaliDate, formatScaled, moneyUnit } from "@/utils";
import { useTranslation } from "react-i18next";
import { plateColumn } from "@/components/common/plate";
import FuelGapOfficePanel from "../components/FuelGapOfficePanel";
import { useAuth } from "@/hooks";
import DriverEntryReviewBar from "@/components/common/review/DriverEntryReviewBar";
import useDriverEntryReview from "@/components/common/review/useDriverEntryReview";

const reviewUrl = (id) => `/fuelRecord/${id}/review-complete`;

const FuelRecordListPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { can } = useAuth();

  const { fuelRecords, loading, getFuelRecords, deleteFuelRecord } =
    useFuelRecord();
  // ✅ سوخت‌گیری‌های ثبت‌شده توسط راننده: برجسته تا اپراتور «تکمیل شد» بزند
  const [searchParams] = useSearchParams();
  const review = useDriverEntryReview(fuelRecords, reviewUrl, getFuelRecords, searchParams.get("review") === "1");
  const { complete, busyId } = review;
  const canReview = can("FuelRecord.Edit");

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
      plateColumn({ field: "plateNumber", headerName: "پلاک خودرو", width: 160 }),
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
        // ✅ مبلغ با ضریب (مثلاً میلیون تومان)؛ عنوان همین‌جا ترجمه می‌شود چون واحد متغیر است
        headerName: t("کل هزینه پرداختی ({{unit}})", { unit: moneyUnit() }),
        width: 130,
        renderCell: ({ value }) => formatScaled(value),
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
        width: 230,
        renderCell: ({ row }) => (
          <>
            {row.needsReview && canReview && (
              <AppButton
                size="small"
                color="warning"
                loading={busyId === row.id}
                onClick={(event) => {
                  event.stopPropagation();
                  complete(row.id);
                }}
                labelKey="تکمیل شد"
              />
            )}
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
    [navigate, canReview, busyId, complete, t],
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
        {/* ✅ اعلان ثبت‌های تازه‌ی راننده برای اپراتور (روی همین مرورگر/گوشی) */}
        {canReview && (
          <PushToggle app="office" quiet onLabel="اعلان ثبت‌های راننده روشن است" offLabel="اعلان ثبت‌های راننده" />
        )}
      </Stack>

      <FuelGapOfficePanel />

      <DriverEntryReviewBar
        count={review.pendingCount}
        filtering={review.filtering}
        onToggle={review.toggleReviewOnly}
        error={review.error}
      />

      <AppDataGrid
        rows={review.visibleRows}
        getRowHighlight={review.getRowHighlight}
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
