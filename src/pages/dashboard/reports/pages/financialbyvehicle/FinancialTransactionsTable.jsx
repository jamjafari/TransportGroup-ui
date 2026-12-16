import React from "react";
import { useTranslation } from "react-i18next";

import { AppDataGrid, StatusChip } from "@/components";
import { useTranslatedColumns } from "../../../../../hooks";
import { plateColumn } from "@/components/common/plate";
import { formatScaled, moneyUnit } from "@/utils";
const FinancialTransactionsTable = ({ rows = [], loading }) => {
  const { t } = useTranslation();
  const baseColumns = [
    {
      field: "expenseDate",
      headerName: "تاریخ",
      width: 180,
      align: "center",
      headerAlign: "center",
    },
    {
      field: "expenseType",
      headerName: "نوع هزینه",
      width: 180,
      align: "left",
      headerAlign: "right",
    },
    {
      ...plateColumn({ field: "vehicleName" }),
      headerName: "خودرو",
      width: 180,
      align: "center",
      headerAlign: "center",
    },
    {
      field: "amount",
      // ✅ مبلغ با ضریب (مثلاً میلیون تومان)
      headerName: t("مبلغ ({{unit}})", { unit: moneyUnit() }),
      renderCell: ({ value }) => formatScaled(value),
      width: 280,
      align: "center",
      headerAlign: "center",
    },
    {
      field: "description",
      headerName: "توضیحات",
      width: 280,
      align: "center",
      headerAlign: "center",
    },
    {
      field: "status",
      headerName: "وضعیت",
      renderCell: ({ value }) => <StatusChip status={value} />,
      width: 280,
      align: "center",
      headerAlign: "center",
    },
  ];
  const columns = useTranslatedColumns(baseColumns);

  return (
    <AppDataGrid
      rows={rows}
      columns={columns}
      loading={loading}
      pagination
      initialPageSize={10}
      filterable
      rowSelection
      toolbar
      sortable
      initialSortField="expenseDate"
      initialSortDirection="desc"
      stickyHeader
    />
  );
};

export default FinancialTransactionsTable;
