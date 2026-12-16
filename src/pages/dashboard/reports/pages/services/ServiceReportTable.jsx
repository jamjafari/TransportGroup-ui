import React, { memo, useMemo } from "react";
import { useTranslation } from "react-i18next";

import { StatusChip, AppDataGrid, AttachmentsButton } from "@/components";
import { formatJalaliDate, formatScaled, moneyUnit } from "@/utils";
import { ATTACHMENT_OWNER_TYPE } from "@/constants/attachmentTypes";
import { getStatusLabel } from "@/utils/statusLabels"; // ✅ اضافه شد
import { useTranslatedColumns } from "../../../../../hooks";
import i18n from '@/i18n';
import { plateColumn } from "@/components/common/plate";
// ✅ ستون‌های money: عنوان با واحد مبالغ (مثلاً «مبلغ (میلیون تومان)») و عدد با ضریب
const BASE_COLUMNS = [
  plateColumn({ field: "plateNumber", headerName: "پلاک", flex: 1 }),
  { field: "vehicleName", headerName: "نام خودرو", flex: 1.5 },
  { field: "serviceType", headerName: "نوع سرویس", flex: 1.5 },
  {
    field: "serviceDate",
    headerName: "تاریخ سرویس",
    flex: 1.2,
    renderCell: ({ value }) => formatJalaliDate(value),
  },
  { field: "odometerKm", headerName: "کیلومتر سرویس", flex: 1, type: "number" },
  {
    field: "nextServiceKm",
    headerName: "کیلومتر بعدی",
    flex: 1,
    type: "number",
  },
  { field: "remainingKm", headerName: "باقی‌مانده", flex: 1, type: "number" },
  {
    field: "amount",
    headerName: "هزینه ({{unit}})",
    flex: 1.2,
    money: true,
  },
  {
    field: "status",
    headerName: "وضعیت",
    flex: 1,
    renderCell: ({ value }) => <StatusChip status={value} />,
    valueFormatter: (value) => getStatusLabel(value), // ✅ اضافه شد — فقط برای Export
  },
  {
    field: "attachments",
    headerName: "مدارک",
    width: 90,
    renderCell: ({ row }) => (
      <AttachmentsButton
        ownerType={ATTACHMENT_OWNER_TYPE.VEHICLE_SERVICE}
        ownerId={row.id}
        title={i18n.t('مدارک سرویس — {{name}}', { name: row.serviceType })}
      />
    ),
  },
];

const ServiceReportTable = ({ rows = [], loading }) => {
  const { t } = useTranslation();
  const baseColumns = useMemo(
    () =>
      BASE_COLUMNS.map(({ money, ...column }) =>
        money
          ? { ...column, headerName: t(column.headerName, { unit: moneyUnit() }), renderCell: ({ value }) => formatScaled(value) }
          : column,
      ),
    [t],
  );
  const columns = useTranslatedColumns(baseColumns);

  return (
    <AppDataGrid
      rows={rows}
      columns={columns}
      loading={loading}
      toolbar
      pagination
    />
  );
};

export default memo(ServiceReportTable);
