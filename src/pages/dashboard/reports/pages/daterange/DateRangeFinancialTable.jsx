import React, { useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { AppDataGrid, StatusChip } from '@/components';

import useDateRangeFinancialReport from './hooks/useDateRangeFinancialReport';
import { formatJalaliDate, formatScaled, moneyUnit } from '@/utils';

import { useTranslatedColumns } from "@/hooks";

// بیرون از کامپوننت: هویت آرایه ثابت می‌ماند تا memo در useTranslatedColumns کار کند
// ✅ ستون‌های money: عنوان با واحد مبالغ (مثلاً «مبلغ (میلیون تومان)») و عدد با ضریب
const BASE_COLUMNS = [
    {
      field: 'expenseDate',
      headerName: 'تاریخ',
      flex: 1,
      renderCell: ({ value }) => formatJalaliDate(value),
    },
    {
      field: 'expenseType',
      headerName: 'نوع هزینه',
      flex: 1,
    },
    {
      field: 'vehicleName',
      headerName: 'خودرو',
      flex: 1,
    },
    {
      field: 'amount',
      headerName: 'مبلغ ({{unit}})',
      money: true,
      flex: 1,
    },
    {
      field: 'description',
      headerName: 'توضیحات',
      flex: 1,
    },
    {
      field: 'status',
      headerName: 'وضعیت',
      renderCell: ({ value }) => <StatusChip status={value} />,
      flex: 1,
    },
];

const DateRangeFinancialTable = () => {
  const { data, loading } = useDateRangeFinancialReport();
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

export default DateRangeFinancialTable;
