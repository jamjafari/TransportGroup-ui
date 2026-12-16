import React from "react";

import { AppDataGrid, StatusChip } from "@/components";
import { getStatusLabel } from "@/utils/statusLabels"; // ✅ اضافه شد

import useMissionReport from "./hooks/useMissionReport";
import { formatJalaliDate } from "@/utils";
import { useTranslatedColumns } from "../../../../../hooks";
import { plateColumn } from "@/components/common/plate";
import { tripTypeLabel, formatMissionRoute } from "@/modules/missions/constants";
import i18n from "@/i18n";
const MissionReportTable = () => {
  const { data, loading } = useMissionReport();

  const baseColumns = [
    {
      field: "missionNumber",
      headerName: "شماره ماموریت",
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
      minWidth: 240,
      flex: 1.5,
      renderCell: ({ row }) => formatMissionRoute(row.origin, row.destination, row.tripType),
      valueFormatter: (_value, row) => formatMissionRoute(row.origin, row.destination, row.tripType),
    },
    {
      field: "tripType",
      headerName: "نوع",
      flex: 0.8,
      renderCell: ({ value }) => i18n.t(tripTypeLabel(value)),
      valueFormatter: (value) => tripTypeLabel(value),
    },
    {
      field: "missionDate",
      headerName: "تاریخ",
      flex: 1,
      renderCell: ({ value }) => formatJalaliDate(value),
    },
    {
      field: "status",
      headerName: "وضعیت",
      renderCell: ({ value }) => <StatusChip status={value} />,
      flex: 1,
      valueFormatter: (value) => getStatusLabel(value), // ✅ اضافه شد — فقط برای Export
    },
  ];
  const columns = useTranslatedColumns(baseColumns);

  return (
    <AppDataGrid
      rows={data}
      columns={columns}
      loading={loading}
      toolbar
      pagination
    />
  );
};

export default MissionReportTable;
