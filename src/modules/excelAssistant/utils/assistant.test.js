import { describe, expect, it } from 'vitest';

import { SESSION_STATUS, STEP } from '../constants';
import {
  confidenceColor,
  confirmAll,
  mappingReady,
  newIdempotencyKey,
  setColumnField,
  sheetIssues,
  stepForStatus,
  toMappingPayload,
  validateFiles,
} from './assistant';

const catalog = [
  {
    entityType: 1,
    title: 'Vehicles',
    fields: [
      { key: 'plateNumber', title: 'Plate', required: true },
      { key: 'brand', title: 'Brand', required: true },
      { key: 'gpsDeviceUniqueId', title: 'GPS', required: false },
    ],
  },
];

const sheet = {
  fileId: 7,
  sheetIndex: 1,
  header: 'ignored',
  included: true,
  entityType: 1,
  entityConfirmed: true,
  columns: [
    { columnIndex: 1, header: 'پلاک', field: 'plateNumber', confirmed: true, confidence: 1 },
    { columnIndex: 2, header: 'ستون عجیب', field: 'brand', confirmed: false, confidence: 0.55 },
    { columnIndex: 3, header: 'Notes', field: null, confirmed: true, confidence: 0 },
  ],
};

describe('validateFiles', () => {
  it('accepts several small xlsx files', () => {
    expect(validateFiles([{ name: 'a.xlsx', size: 10 }, { name: 'B.XLSX', size: 10 }])).toBeNull();
  });

  it('rejects other extensions, oversized files and too many files', () => {
    expect(validateFiles([{ name: 'a.xlsm', size: 10 }])).toBeTruthy();
    expect(validateFiles([{ name: 'a.xlsx', size: 6 * 1024 * 1024 }])).toBeTruthy();
    expect(validateFiles([{ name: 'a.xlsx', size: 1 }], 10)).toBeTruthy();
    expect(validateFiles([])).toBeTruthy();
  });
});

describe('confidenceColor', () => {
  it('uses the review threshold', () => {
    expect(confidenceColor(0.9)).toBe('success');
    expect(confidenceColor(0.6)).toBe('warning');
    expect(confidenceColor(0.2)).toBe('error');
  });
});

describe('sheetIssues / mappingReady', () => {
  it('reports unconfirmed low-confidence columns', () => {
    const issues = sheetIssues(sheet, catalog);
    expect(issues.unconfirmed).toEqual(['ستون عجیب']);
    expect(mappingReady([sheet], catalog)).toBe(false);
  });

  it('reports missing required fields and duplicate fields', () => {
    const broken = { ...sheet, columns: [{ columnIndex: 1, header: 'a', field: 'plateNumber', confirmed: true }, { columnIndex: 2, header: 'b', field: 'plateNumber', confirmed: true }] };
    const issues = sheetIssues(broken, catalog);
    expect(issues.missingRequired).toEqual(['Brand']);
    expect(issues.duplicateFields).toEqual(['plateNumber']);
  });

  it('ignores sheets that are not included', () => {
    expect(mappingReady([confirmAll(sheet), { ...sheet, sheetIndex: 2, included: false, entityType: null }], catalog)).toBe(true);
  });

  it('requires at least one included sheet', () => {
    expect(mappingReady([{ ...sheet, included: false }], catalog)).toBe(false);
  });
});

describe('confirmAll / setColumnField', () => {
  it('confirms every mapped column and the entity', () => {
    const confirmed = confirmAll({ ...sheet, entityConfirmed: false });
    expect(confirmed.entityConfirmed).toBe(true);
    expect(confirmed.columns.every((c) => c.confirmed)).toBe(true);
  });

  it('a manual choice is confirmed and moves the field away from another column', () => {
    const next = setColumnField(sheet, 3, 'plateNumber');
    expect(next.columns.find((c) => c.columnIndex === 3)).toMatchObject({ field: 'plateNumber', confirmed: true });
    expect(next.columns.find((c) => c.columnIndex === 1).field).toBeNull();
  });
});

describe('toMappingPayload', () => {
  it('sends only the user choices', () => {
    const [payload] = toMappingPayload([sheet]);
    expect(payload).not.toHaveProperty('header');
    expect(payload.columns[1]).toEqual({ columnIndex: 2, field: 'brand', confirmed: false, transform: 'auto' });
  });
});

describe('stepForStatus / newIdempotencyKey', () => {
  it('resumes at the right step', () => {
    expect(stepForStatus(SESSION_STATUS.VALIDATED)).toBe(STEP.CONFIRM);
    expect(stepForStatus(SESSION_STATUS.COMMITTED)).toBe(STEP.RESULT);
    expect(stepForStatus(SESSION_STATUS.DRAFT)).toBe(STEP.UPLOAD);
  });

  it('creates unique keys', () => {
    expect(newIdempotencyKey()).not.toBe(newIdempotencyKey());
  });
});
