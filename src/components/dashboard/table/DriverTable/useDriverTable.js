import { createElement, useMemo } from "react";

import { Stack, Typography } from "@mui/material";
import StatusChip from "@/components/common/chips/StatusChip";
import i18n from "@/i18n";

import DashboardRepository from "../../../../repositories/dashboard/dashboard.repository";

import useDashboardWidget from "@/pages/dashboard/hooks/useDashboardWidget";
import useDashboardSearch from "@/pages/dashboard/hooks/useDashboardSearch";
import { formatJalaliDate } from "@/utils";
import { useTranslatedColumns } from "../../../../hooks";
import { plateColumn } from "@/components/common/plate";

const useDriverTable = () => {
  const { filters } = useDashboardSearch();
  const widget = useDashboardWidget({
    title: "وضعیت رانندگان",
    subtitle: "تخصیص خودرو و ماموریت هر راننده",
    fetcher: () => DashboardRepository.getDriversDashboard(filters),
  });

  const baseColumns = useMemo(
    () => [
      { field: "fullName", headerName: "نام و نام‌خانوادگی", flex: 1.5 },
      {
        ...plateColumn({ field: "assignedVehiclePlate" }),
        headerName: "خودروی تخصیصی",
        flex: 1,
      },
      {
        field: "lastAssignmentStartDate",
        headerName: "تاریخ شروع تخصیص",
        flex: 1,
        renderCell: ({ value }) => (value ? formatJalaliDate(value) : "—"),
      },
      {
        field: "missionCount",
        headerName: "تعداد ماموریت",
        flex: 1,
        align: "right",
      },
      {
        field: "status",
        headerName: "وضعیت",
        flex: 1.3,
        align: "right",
        // در مرخصی: دلیل و تاریخ پایان زیر وضعیت (از استثنای نوبت‌دهی)
        renderCell: ({ row }) =>
          createElement(
            Stack,
            { spacing: 0.25, alignItems: "flex-start", sx: { py: 0.5 } },
            createElement(StatusChip, { status: row.status }),
            row.status === "OnLeave"
              ? createElement(
                  Typography,
                  { variant: "caption", color: "text.secondary", sx: { whiteSpace: "nowrap" } },
                  [
                    row.leaveReason ? i18n.t(row.leaveReason) : null,
                    row.leaveUntil ? i18n.t("تا {{date}}", { date: formatJalaliDate(row.leaveUntil) }) : null,
                  ]
                    .filter(Boolean)
                    .join(" · "),
                )
              : null,
          ),
      },
    ],
    [],
  );
  const columns = useTranslatedColumns(baseColumns);

  return {
    ...widget,
    columns,
    rows: widget.rows,
  };
};

export default useDriverTable;
