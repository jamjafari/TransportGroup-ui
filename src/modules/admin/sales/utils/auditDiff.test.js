import { describe, expect, it } from 'vitest';

import { diffAudit, toQueryDate } from './auditDiff';

describe('diffAudit', () => {
  it('lists every field and marks the changed ones', () => {
    const rows = diffAudit('{"VatPercent":10,"AttributionWindowDays":90}', '{"VatPercent":9,"AttributionWindowDays":90}');
    expect(rows).toEqual([
      { field: 'VatPercent', before: '10', after: '9', changed: true },
      { field: 'AttributionWindowDays', before: '90', after: '90', changed: false },
    ]);
  });

  it('handles creates (no before) and deletes (no after)', () => {
    expect(diffAudit(null, '{"Name":"x"}')).toEqual([{ field: 'Name', before: '—', after: 'x', changed: true }]);
    expect(diffAudit('{"Name":"x"}', null)).toEqual([{ field: 'Name', before: 'x', after: '—', changed: true }]);
    expect(diffAudit(null, null)).toEqual([]);
  });

  it('keeps nested values and masked text as shown by the server', () => {
    const rows = diffAudit('{"Bank":{"Sheba":"****1234"}}', '{"Bank":{"Sheba":"****5678"}}');
    expect(rows[0]).toEqual({ field: 'Bank', before: '{"Sheba":"****1234"}', after: '{"Sheba":"****5678"}', changed: true });
  });
});

describe('toQueryDate', () => {
  it('formats dates and shifts the end date', () => {
    expect(toQueryDate(new Date(Date.UTC(2026, 11, 1)))).toBe('2026-12-01');
    expect(toQueryDate(new Date(Date.UTC(2026, 11, 31)), 1)).toBe('2027-01-01');
    expect(toQueryDate(null)).toBeUndefined();
  });
});
