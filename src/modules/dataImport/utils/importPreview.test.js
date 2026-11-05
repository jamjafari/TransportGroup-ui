import { describe, expect, it } from 'vitest';

import {
  checkMapping,
  filterPreviewRows,
  needsMapping,
  rowErrorsByColumn,
  validateImportFile,
} from './importPreview';

const columns = [
  { key: 'plateNumber', required: true },
  { key: 'brand', required: true },
  { key: 'gpsDeviceUniqueId', required: false },
];

const rows = [
  { row: 2, values: {}, errors: [] },
  {
    row: 3,
    values: {},
    errors: [
      { row: 3, column: 'plateNumber', message: 'پلاک نامعتبر' },
      { row: 3, column: 'plateNumber', message: 'تکراری' },
      { row: 3, column: 'brand', message: 'الزامی' },
    ],
  },
  { row: 4, values: {}, errors: [] },
];

describe('validateImportFile', () => {
  it('rejects a missing file', () => {
    expect(validateImportFile(null)).toBeTruthy();
  });

  it('rejects non-xlsx extensions, including old .xls', () => {
    expect(validateImportFile({ name: 'cars.csv', size: 100 })).toBeTruthy();
    expect(validateImportFile({ name: 'cars.xls', size: 100 })).toBeTruthy();
  });

  it('rejects files larger than 5 MB', () => {
    expect(validateImportFile({ name: 'cars.xlsx', size: 5 * 1024 * 1024 + 1 })).toBeTruthy();
  });

  it('accepts a small .xlsx file regardless of extension case', () => {
    expect(validateImportFile({ name: 'CARS.XLSX', size: 2048 })).toBeNull();
  });
});

describe('filterPreviewRows', () => {
  it('returns every row for "all"', () => {
    expect(filterPreviewRows(rows, 'all')).toHaveLength(3);
  });

  it('returns only rows with errors', () => {
    expect(filterPreviewRows(rows, 'errors').map((r) => r.row)).toEqual([3]);
  });

  it('returns only valid rows', () => {
    expect(filterPreviewRows(rows, 'valid').map((r) => r.row)).toEqual([2, 4]);
  });
});

describe('rowErrorsByColumn', () => {
  it('groups messages per column', () => {
    expect(rowErrorsByColumn(rows[1])).toEqual({
      plateNumber: 'پلاک نامعتبر / تکراری',
      brand: 'الزامی',
    });
  });

  it('ignores general errors without a column', () => {
    expect(rowErrorsByColumn({ errors: [{ row: 0, message: 'x' }] })).toEqual({});
  });
});

describe('checkMapping', () => {
  it('is valid when every required column is mapped once', () => {
    const result = checkMapping(columns, { plateNumber: 'پلاک', brand: 'برند', gpsDeviceUniqueId: null });
    expect(result.isValid).toBe(true);
  });

  it('reports unmapped required columns', () => {
    const result = checkMapping(columns, { plateNumber: 'پلاک' });
    expect(result.missingRequired).toEqual(['brand']);
    expect(result.isValid).toBe(false);
  });

  it('reports a file column used for two fields', () => {
    const result = checkMapping(columns, { plateNumber: 'A', brand: 'A' });
    expect(result.duplicateHeaders).toEqual(['A']);
    expect(result.isValid).toBe(false);
  });
});

describe('needsMapping', () => {
  it('is true when a required column has no mapping', () => {
    expect(needsMapping({ columns, mapping: { plateNumber: 'پلاک', brand: null } })).toBe(true);
  });

  it('is false when all required columns are mapped', () => {
    expect(needsMapping({ columns, mapping: { plateNumber: 'پلاک', brand: 'برند' } })).toBe(false);
  });
});
