import React from 'react';

import IranPlate from './IranPlate';

/**
 * ستون آماده‌ی پلاک برای AppDataGrid / DashboardTable.
 * مقدار ستون (برای جست‌وجو، مرتب‌سازی و خروجی Excel/PDF) همان متن پلاک می‌ماند؛ فقط نمایش عوض می‌شود.
 *
 * plateColumn({ field: 'vehiclePlateNumber', headerName: 'خودرو', width: 150 })
 * colorField: نام فیلد رنگ در ردیف (اگر DTO آن را دارد، مثلاً لیست خودروها)
 */
export const plateColumn = ({
  field = 'plateNumber',
  headerName = 'پلاک',
  colorField = 'plateColor',
  ...rest
} = {}) => ({
  field,
  headerName,
  minWidth: 150,
  ...rest,
  renderCell: ({ row }) => (
    <IranPlate value={row?.[field]} color={row?.[colorField]} />
  ),
});

// برای جدول‌های ساده‌ای که render(row) می‌گیرند (AnalyticsTable)
export const renderPlate = (field = 'plateNumber', colorField = 'plateColor') => (row) => (
  <IranPlate value={row?.[field]} color={row?.[colorField]} />
);
