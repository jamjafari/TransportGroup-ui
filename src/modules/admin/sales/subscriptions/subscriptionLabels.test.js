import { describe, expect, it } from 'vitest';

import { CREATE_STATUSES, daysLeft, isExpiringSoon, subscriptionStatus } from './subscriptionLabels';

describe('subscription labels', () => {
  it('maps statuses and only allows the three initial statuses', () => {
    expect(subscriptionStatus('Active').color).toBe('success');
    expect(subscriptionStatus('Unknown').label).toBe('Unknown');
    expect(CREATE_STATUSES.map((s) => s.id)).toEqual(['Draft', 'PendingPayment', 'Active']);
  });

  it('counts remaining days and flags soon-ending subscriptions', () => {
    const now = Date.UTC(2026, 11, 1);
    expect(daysLeft('2026-12-31T00:00:00Z', now)).toBe(30);
    expect(daysLeft('2026-11-01T00:00:00Z', now)).toBeLessThan(0);
    expect(isExpiringSoon('2026-12-20T00:00:00Z', 30, now)).toBe(true);
    expect(isExpiringSoon('2027-06-01T00:00:00Z', 30, now)).toBe(false);
    expect(isExpiringSoon('2026-11-01T00:00:00Z', 30, now)).toBe(false); // پایان‌یافته
  });
});
