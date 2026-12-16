import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { AppDataGrid } from '@/components';
import { formatScaled, moneyUnit } from '@/utils';

import { useTranslatedColumns } from "@/hooks";

// بیرون از کامپوننت تعریف شده تا هویت آرایه در هر رندر عوض نشود؛
// useTranslatedColumns روی همین هویت memo می‌کند.
// ✅ ستون‌های money: عنوان با واحد مبالغ (مثلاً «مبلغ (میلیون تومان)») و عدد با ضریب
const BASE_COLUMNS = [
  {
    field: 'vehicleName',
    headerName: 'نام خودرو',
    flex: 1,
  },
  {
    field: 'fuelCost',
    headerName: 'هزینه سوخت ({{unit}})',
    money: true,
    flex: 1,
  },
  {
    field: 'expenseCost',
    headerName: 'هزینه های سرویس ({{unit}})',
    money: true,
    flex: 1,
  },
  {
    field: 'totalCost',
    headerName: 'کل هزینه ها ({{unit}})',
    money: true,
    flex: 1,
  },
  {
    field: 'missionCount',
    headerName: 'تعداد ماموریت',
    flex: 1,
  },
];

const FBVReportTable = ({ rows = [], loading }) => {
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
  // ✅ عنوان ستون‌ها ترجمه می‌شود (متن فارسی خودش کلید ترجمه است)
  const columns = useTranslatedColumns(baseColumns);

  return (
    <AppDataGrid
      rows={rows}
      columns={columns}
      loading={loading}

      initialSortField="vehicleName"
      initialSortDirection="missionCount"
      stickyHeader
    />
  );
};

export default FBVReportTable;
