import { describe, expect, it } from 'vitest';

import { entryType, ORDER_OPTIONS, packageKind, SOURCE_LABEL } from './creditLabels';

describe('AI credit labels', () => {
  it('maps package kinds and falls back to the raw value', () => {
    expect(packageKind('Purchased').color).toBe('primary');
    expect(packageKind('Negotiated').label).toBe('توافقی');
    expect(packageKind('Unknown')).toEqual({ label: 'Unknown', color: 'default' });
  });

  it('maps every ledger entry type to a label', () => {
    expect(entryType('FreeGrant').label).toBe('شارژ رایگان/پلن');
    expect(entryType('Overage').color).toBe('error');
    expect(entryType('Something').label).toBe('Something');
  });

  it('exposes a consumption order for each source', () => {
    expect(ORDER_OPTIONS.some((o) => o.value === 'Free,AddOn,Package')).toBe(true);
    expect(SOURCE_LABEL.Free).toContain('رایگان');
  });
});
