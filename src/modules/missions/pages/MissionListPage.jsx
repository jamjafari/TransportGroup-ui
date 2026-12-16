import React, { memo, useCallback, useEffect, useMemo, useState } from "react";
import { Stack } from "@mui/material";
import { ImportExcelButton, IMPORT_ENTITY } from "@/modules/dataImport";

import { useNavigate } from "react-router-dom";

import { AppDataGrid } from "@/components";
import { AppButton, ConfirmDialog, StatusChip } from "@/components";

import useMission from "../hooks/useMission";
import { missionStatusOptions, tripTypeLabel, formatMissionRoute } from "../constants";
import { formatJalaliDate, formatNumber } from "@/utils";
import { formatDuration } from "../utils/polyline";
import { useTranslatedColumns } from "@/hooks";
import { useTranslation } from "react-i18next";
import { plateColumn } from "@/components/common/plate";
import { useAuth } from "@/hooks";
import MissionQuickUpdateDialog from "../components/MissionQuickUpdateDialog";
import NavigateButton from "../components/NavigateButton";
const MissionListPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { can } = useAuth();
  const canQuickUpdate = can("Mission.Edit");

  const { missions, loading, getMissions, deleteMission } = useMission();

  const [deleteTarget, setDeleteTarget] = useState(null);
  // ✅ به‌روزرسانی سریع (وضعیت و اطلاعات بازگشت) بدون رفتن به صفحه‌ی ویرایش
  const [quickTarget, setQuickTarget] = useState(null);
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
        ...plateColumn({ field: "vehicleName" }),
        headerName: "پلاک خودرو",
        width: 160,
      },
      {
        field: "driverName",
        headerName: "نام راننده",
        width: 130,
      },
      {
        field: "tripType",
        headerName: "نوع",
        width: 120,
        renderCell: ({ value }) => t(tripTypeLabel(value)),
        valueFormatter: (value) => tripTypeLabel(value),
      },
      {
        field: "route",
        headerName: "مسیر",
        minWidth: 260,
        flex: 1,
        renderCell: ({ row }) => formatMissionRoute(row.originLocationName, row.destinationLocationName, row.tripType),
        valueFormatter: (_value, row) => formatMissionRoute(row.originLocationName, row.destinationLocationName, row.tripType),
      },

      {
        // ✅ مسیر برنامه‌ریزی‌شده (موتور مسیریابی، بدون ترافیک)
        field: "plannedDistanceKm",
        headerName: "مسیر برنامه‌ریزی‌شده",
        width: 170,
        renderCell: ({ row }) =>
          row.plannedDistanceKm != null
            ? `${formatNumber(row.plannedDistanceKm, { maximumFractionDigits: 1 })} ${t("کیلومتر")} · ${formatDuration(row.plannedDurationMinutes, t, formatNumber)}`
            : "—",
      },
      {
        field: "startDate",
        headerName: "تاریخ شروع",
        width: 130,
        renderCell: ({ row }) => formatJalaliDate(row.startDate),
      },
      {
        field: "endDate",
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
        headerName: "مسافت (KM)",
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
        width: canQuickUpdate ? 300 : 180,
        renderCell: ({ row }) => (
          <>
            {/* ✅ مسیر مبدأ تا مقصد در برنامه‌ی مسیریاب (ترافیک و مسیرهای جایگزین) */}
            <NavigateButton
              variant="icon"
              label="مسیر مبدأ تا مقصد"
              target={{ latitude: row.destinationLatitude, longitude: row.destinationLongitude, name: row.destinationLocationName }}
              from={{ latitude: row.originLatitude, longitude: row.originLongitude }}
            />
            {canQuickUpdate && (
              <AppButton
                size="small"
                variant="outlined"
                onClick={(event) => {
                  event.stopPropagation();
                  setQuickTarget(row);
                }}
                labelKey="به‌روزرسانی سریع"
              />
            )}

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
    [navigate, t, canQuickUpdate],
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

      <MissionQuickUpdateDialog
        open={!!quickTarget}
        mission={quickTarget}
        onClose={() => setQuickTarget(null)}
        onSaved={getMissions}
      />
    </>
  );
};

export default memo(MissionListPage);
