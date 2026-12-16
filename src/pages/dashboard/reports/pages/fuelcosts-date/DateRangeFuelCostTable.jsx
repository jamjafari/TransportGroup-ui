import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { AppDataGrid, StatusChip } from '@/components';

import useDateRangeFuelCostReport from './hooks/useDateRangeFuelCostReport';
import { formatJalaliDate, formatScaled, moneyUnit } from '@/utils';

import { useTranslatedColumns } from "@/hooks";

// بیرون از کامپوننت: هویت آرایه ثابت می‌ماند تا memo در useTranslatedColumns کار کند
// ✅ ستون‌های money: عنوان با واحد مبالغ (مثلاً «مبلغ (میلیون تومان)») و عدد با ضریب
const BASE_COLUMNS = [
    {
      field: 'fuelDate',
      headerName: 'تاریخ',
      flex: 1,
      renderCell: ({ value }) => formatJalaliDate(value),
    },
    {
      field: 'vehicleName',
      headerName: 'خودرو',
      flex: 1,
    },
    {
      field: 'driverName',
      headerName: 'نام راننده',
      flex: 1,
    },
    {
      field: 'unitCost',
      headerName: 'هزینه واحد',
      flex: 1,
    },
    {
      field: 'totalCost',
      headerName: 'مبلغ ({{unit}})',
      money: true,
      flex: 1,
    },
    {
      field: 'fuelAmount',
      headerName: 'مقدار سوخت (لیتر)',
      flex: 1,
    },
    {
      field: 'stationName',
      headerName: 'نام جایگاه',
      flex: 1,
    },
];

const DateRangeFuelCostTable = () => {
  const { data, loading } = useDateRangeFuelCostReport();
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
      toolbar
      pagination
      rows={data}
      columns={columns}
      loading={loading}
    />
  );
};

export default DateRangeFuelCostTable;
