import { describe, expect, it } from 'vitest';

import {
  formatBytes,
  hasChartData,
  monthlyToChart,
  newIdempotencyKey,
  presetRange,
  providerReasonText,
  quotaColor,
  rangeToParams,
  sortAlerts,
  toQueryDate,
} from './analytics';

describe('aiAnalytics utils', () => {
  it('formats picker dates (UTC midnight) as yyyy-MM-dd', () => {
    expect(toQueryDate(new Date(Date.UTC(2026, 10, 10)))).toBe('2026-11-10');
    expect(toQueryDate(null)).toBeNull();
    expect(toQueryDate('not a date')).toBeNull();
  });

  it('builds preset ranges ending today and query params', () => {
    const range = presetRange('7d', new Date(2026, 10, 10, 15, 0));
    expect(toQueryDate(range.to)).toBe('2026-11-10');
    expect(toQueryDate(range.from)).toBe('2026-11-04');
    expect(rangeToParams(range, 5)).toEqual({ from: '2026-11-04', to: '2026-11-10', vehicleId: 5 });
    expect(rangeToParams({})).toEqual({});
  });

  it('never draws a chart without real server values', () => {
    expect(hasChartData(null)).toBe(false);
    expect(hasChartData({ categories: ['a'], series: [{ name: 'x', data: [0] }] })).toBe(false);
    expect(hasChartData({ categories: ['a'], series: [{ name: 'x', data: [12] }] })).toBe(true);
  });

  it('maps monthly values to chart series', () => {
    const chart = monthlyToChart([{ name: 'آبان', value: 10, secondaryValue: 2 }, { name: 'مهر', value: 5 }], 'هزینه', 'تعداد');
    expect(chart.categories).toEqual(['آبان', 'مهر']);
    expect(chart.series[0].data).toEqual([10, 5]);
    expect(chart.series[1].data).toEqual([2, 0]);
  });

  it('sorts alerts by severity then remaining days', () => {
    const sorted = sortAlerts([
      { severity: 'warning', remainingDays: 2 },
      { severity: 'info' },
      { severity: 'error', remainingDays: 10 },
      { severity: 'error', remainingDays: -3 },
    ]);
    expect(sorted.map((a) => `${a.severity}${a.remainingDays ?? ''}`)).toEqual(['error-3', 'error10', 'warning2', 'info']);
  });

  it('quota colors, bytes and reasons', () => {
    expect(quotaColor({ exhausted: true })).toBe('error');
    expect(quotaColor({ warning: true })).toBe('warning');
    expect(quotaColor({})).toBe('success');
    expect(formatBytes(1073741824)).toEqual({ value: 1, unit: 'GB' });
    expect(formatBytes(1536)).toEqual({ value: 1.5, unit: 'KB' });
    expect(providerReasonText('connection-failed')).toBe('مدل هوش مصنوعی در دسترس نیست.');
    expect(providerReasonText('whatever')).toBe('مدل هوش مصنوعی پاسخ نداد.');
  });

  it('creates unique idempotency keys', () => {
    expect(newIdempotencyKey()).not.toBe(newIdempotencyKey());
  });
});
