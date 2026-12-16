import { moneyUnit, toScaled } from '@/utils/data/currency';

// ستون مبلغ با ضریب: یا col.money صریح، یا عنوانی که به «(میلیون تومان)» (واحد فعال) ختم می‌شود.
// جدول‌ها مبلغ را در renderCell با ضریب نشان می‌دهند ولی خروجی از renderCell استفاده نمی‌کند؛
// بدون این، Excel/PDF تومانِ خام را زیر عنوان «میلیون تومان» می‌گذاشت.
const isMoneyColumn = (col) => {
  if (col.money) return true;
  const unit = moneyUnit();
  return typeof col.headerName === 'string' && !!unit && col.headerName.trim().endsWith(`(${unit})`);
};

const scaledMoney = (value) => {
  if (value === null || value === undefined || value === '') return value;
  const scaled = toScaled(value, 4);
  return scaled === null ? value : scaled;
};

export const prepareExportData = ({ rows, columns }) => {
  return rows.map((row) => {
    const result = {};

    columns.forEach((col) => {
      const rawValue = row[col.field];
      if (col.valueFormatter) result[col.headerName] = col.valueFormatter(rawValue, row);
      else if (isMoneyColumn(col)) result[col.headerName] = scaledMoney(rawValue);
      else result[col.headerName] = rawValue;
    });

    return result;
  });
};
