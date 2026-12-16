import { useMemo } from "react";

import DashboardRepository from "../../../../repositories/dashboard/dashboard.repository";

import useDashboardWidget from "@/pages/dashboard/hooks/useDashboardWidget";
import useDashboardSearch from "@/pages/dashboard/hooks/useDashboardSearch";
import { formatJalaliDate } from "@/utils";
import { useTranslatedColumns } from "../../../../hooks";
import { plateColumn } from "@/components/common/plate";
import { tripTypeLabel, formatMissionRoute } from "@/modules/missions/constants";
import i18n from "@/i18n";
const useMissionTable = () => {
  const { filters } = useDashboardSearch();

  const widget = useDashboardWidget({
    title: "آخرین ماموریت ها",

    subtitle: "آخرین ماموریت های ثبت شده",

    fetcher: () => DashboardRepository.getMissionsDashboard(filters),
  });

  const baseColumns = useMemo(
    () => [
      {
        field: "missionCode",
        headerName: "شماره",
        flex: 1,
      },

      {
        ...plateColumn({ field: "vehicleName" }),
        headerName: "خودرو",
        flex: 1,
      },

      {
        field: "driverName",
        headerName: "راننده",
        flex: 1,
      },

      {
        field: "route",
        headerName: "مسیر",
        minWidth: 220,
        flex: 1.5,
        renderCell: ({ row }) => formatMissionRoute(row.originLocation, row.destinationLocation, row.tripType),
        valueFormatter: (_value, row) => formatMissionRoute(row.originLocation, row.destinationLocation, row.tripType),
      },

      {
        field: "tripType",
        headerName: "نوع",
        width: 110,
        renderCell: ({ value }) => i18n.t(tripTypeLabel(value)),
      },

      {
        field: "startDate",
        headerName: "تاریخ حرکت",
        flex: 1,
        renderCell: ({ value }) => (value ? formatJalaliDate(value) : "—"),
      },

      {
        field: "status",
        headerName: "وضعیت",
        width: 130,
        align: "right",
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

export default useMissionTable;
