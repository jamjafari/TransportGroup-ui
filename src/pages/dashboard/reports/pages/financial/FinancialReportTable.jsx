import React from "react";
import { useTranslation } from "react-i18next";

import { AppDataGrid, AttachmentsButton } from "@/components";
import { ATTACHMENT_OWNER_TYPE } from "@/constants/attachmentTypes";
import { formatJalaliDate, formatScaled, moneyUnit } from "@/utils";
import { useTranslatedColumns } from "../../../../../hooks";
import i18n from '@/i18n';
import { plateColumn } from "@/components/common/plate";
const FinancialReportTable = ({ rows = [], loading }) => {
  const { t } = useTranslation();
  const baseColumns = [
    {
      field: "expenseDate",
      headerName: "تاریخ",
      flex: 1,
      renderCell: ({ value }) => formatJalaliDate(value),
    },
    { field: "expenseType", headerName: "نوع هزینه", flex: 1 },
    { ...plateColumn({ field: "vehicleName" }), headerName: "خودرو", flex: 1 },
    {
      field: "amount",
      // ✅ مبلغ با ضریب (مثلاً میلیون تومان)
      headerName: t("مبلغ ({{unit}})", { unit: moneyUnit() }),
      flex: 1,
      renderCell: ({ value }) => formatScaled(value),
    },
    { field: "description", headerName: "توضیحات", flex: 1 },
    {
      field: "attachments",
      headerName: "مدارک",
      width: 90,
      renderCell: ({ row }) => (
        <AttachmentsButton
          ownerType={ATTACHMENT_OWNER_TYPE.EXPENSE}
          ownerId={row.id}
          title={i18n.t('مدارک هزینه — {{name}}', { name: row.expenseType })}
        />
      ),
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

export default FinancialReportTable;
