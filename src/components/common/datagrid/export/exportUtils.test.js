import { describe, expect, it } from 'vitest';

import { moneyUnit, setCurrency } from '@/utils/data/currency';

import { prepareExportData } from './exportUtils';

describe('prepareExportData money columns', () => {
  it('scales amounts under a «(million toman)» header and keeps others raw', () => {
    setCurrency({ nameFa: 'تومان', nameEn: 'Toman', displayScale: 1_000_000, displayDecimals: 2 });
    const header = `مبلغ (${moneyUnit()})`;
    const rows = [{ amount: 12_345_000, liters: 40, price: 3000 }];
    const columns = [
      { field: 'amount', headerName: header },
      { field: 'liters', headerName: 'لیتر' },
      { field: 'price', headerName: 'قیمت', money: false },
    ];
    const [row] = prepareExportData({ rows, columns });
    expect(row[header]).toBe(12.345);
    expect(row['لیتر']).toBe(40);
    expect(row['قیمت']).toBe(3000);
  });

  it('valueFormatter wins and explicit money flag scales', () => {
    const rows = [{ a: 2_000_000, b: 5 }];
    const [row] = prepareExportData({
      rows,
      columns: [
        { field: 'a', headerName: 'A', money: true },
        { field: 'b', headerName: `B (${moneyUnit()})`, valueFormatter: (v) => `x${v}` },
      ],
    });
    expect(row.A).toBe(2);
    expect(row[`B (${moneyUnit()})`]).toBe('x5');
  });
});
