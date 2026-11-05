import React, { memo, useCallback, useEffect, useMemo, useState } from "react";
import { Stack } from "@mui/material";
import { ImportExcelButton, IMPORT_ENTITY } from "@/modules/dataImport";

import { useNavigate } from "react-router-dom";

import { AppDataGrid } from "@/components";
import { AppButton, ConfirmDialog, StatusChip } from "@/components";

import useMission from "../hooks/useMission";
import { missionStatusOptions } from "../constants";
import { gregorianYearToJalali, formatJalaliDate } from "@/utils";
import { useTranslatedColumns } from "@/hooks";
import { useTranslation } from "react-i18next";
const MissionListPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();

  const { missions, loading, getMissions, deleteMission } = useMission();

  const [deleteTarget, setDeleteTarget] = useState(null);
  const missionLabel = useCallback(
    (value) =>
      missionStatusOptions.find((option) => option.value === value)?.label ??
      "—",
    [],
  );
  useEffect(() => {
    getMissions();
  }, [getMissions]);

  const handleDeleteConfirm = useCallback(async () => {
    if (!deleteTarget) return;

    await deleteMission(deleteTarget.id);
    setDeleteTarget(null);
    getMissions();
  }, [deleteTarget, deleteMission, getMissions]);

  const baseColumns = useMemo(
    () => [
      {
        field: "missionCode",
        headerName: "کد ماموریت",
        width: 130,
      },
      {
        field: "vehicleName",
        headerName: "پلاک خودرو",
        width: 120,
      },
      {
        field: "driverName",
        headerName: "نام راننده",
        width: 130,
      },
      {
        field: "originLocationName",
        headerName: "مبدا",
        width: 140,
      },
      {
        field: "destinationLocationName",
        headerName: "مقصد",
        width: 130,
      },

      {
        field: "startDate",
        headerName: "تاریخ شروع",
        width: 130,
        renderCell: ({ row }) => formatJalaliDate(row.startDate),
      },
      {
        field: "endtDate",
        headerName: "تاریخ پایان",
        width: 130,
        renderCell: ({ row }) => formatJalaliDate(row.endDate),
      },
      {
        field: "startTime",
        headerName: "ساعت شروع",
        width: 130,
      },
      {
        field: "endTime",
        headerName: "ساعت پایان",
        width: 130,
      },
      {
        field: "startOdometerKm",
        headerName: "کیلومتر خودرو در شروع",
        width: 130,
      },
      {
        field: "endOdometerKm",
        headerName: "کیلومتر خودرو در پایان",
        width: 130,
      },
      {
        field: "distanceKm",
        headerName: "مسافت مبدا از مقصد (KM)",
        width: 130,
      },

      {
        field: "status",
        headerName: "وضعیت ماموریت",
        width: 120,
        renderCell: ({ row }) => missionLabel(row.status),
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
                navigate(`/missions/edit/${row.id}`);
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
          onClick={() => navigate("/missions/create")}
          labelKey="ماموریت جدید"
        />
        <ImportExcelButton entityType={IMPORT_ENTITY.MISSION} onImported={() => getMissions()} />
      </Stack>

      <AppDataGrid
        rows={missions}
        columns={columns}
        loading={loading}
        toolbar
        pagination
        onRowClick={(row) => navigate(`/missions/edit/${row.id}`)}
        emptyTitle="ماموریتی ثبت نشده است"
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="حذف ماموریت"
        message={t('آیا از حذف {{entity}} «{{name}}» مطمئن هستید؟', {
          entity: t('ماموریت'),
          name: deleteTarget?.missionCode,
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

export default memo(MissionListPage);
