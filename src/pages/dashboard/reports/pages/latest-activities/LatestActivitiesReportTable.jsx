import React from "react";

import { AppDataGrid, StatusChip } from "@/components";

import useLatestActivitiesReport from "./hooks/useLatestActivitiesReport";
import { formatJalaliDate } from "@/utils";
import { getStatusLabel } from "@/utils/statusLabels"; // ✅ اضافه شد
import { useTranslatedColumns } from "../../../../../hooks";
import { plateColumn } from "@/components/common/plate";
const LatestActivitiesReportTable = () => {
  const { data, loading } = useLatestActivitiesReport();

  const baseColumns = [
    {
      field: "title",
      headerName: "عنوان",
      flex: 1,
    },

    {
      field: "type",
      headerName: "نوع",
      flex: 1,
    },

    {
      field: "user",
      headerName: "کاربر",
      flex: 1,
    },

    {
      field: "driverName",
      headerName: "راننده",
      flex: 1,
    },

    {
      ...plateColumn({ field: "vehicleName" }),
      headerName: "خودرو",
      flex: 1,
    },

    {
      field: "missionNumber",
      headerName: "ماموریت",
      flex: 1,
    },

    {
      field: "status",
      headerName: "وضعیت",
      renderCell: ({ value }) => <StatusChip status={value} />,
      flex: 1,
      align: "right",
      valueFormatter: (value) => getStatusLabel(value), // ✅ اضافه شد — فقط برای Export
    },

    {
      field: "activityDate",
      headerName: "تاریخ",
      flex: 1,
      renderCell: ({ value }) => formatJalaliDate(value),
    },

    {
      field: "activityTime",
      headerName: "زمان",
      flex: 1,
    },
  ];
  const columns = useTranslatedColumns(baseColumns);

  return (
    <AppDataGrid
      toolbar
      pagination
      rows={data}
      columns={columns}
      loading={loading}
    />
  );
};

export default LatestActivitiesReportTable;
