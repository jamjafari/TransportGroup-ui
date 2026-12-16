import { describe, expect, it } from 'vitest';

import { MISSION_TRIP_TYPE, formatMissionRoute, tripTypeLabel } from './tripType';

describe('formatMissionRoute', () => {
  it('shows a one-way route', () => {
    expect(formatMissionRoute('تهران', 'اصفهان', MISSION_TRIP_TYPE.ONE_WAY, 'rtl')).toBe('تهران ← اصفهان');
  });

  it('shows the return to the origin for a round trip', () => {
    expect(formatMissionRoute('تهران', 'اصفهان', MISSION_TRIP_TYPE.ROUND_TRIP, 'rtl')).toBe('تهران ← اصفهان ← تهران');
    expect(formatMissionRoute('Tehran', 'Isfahan', MISSION_TRIP_TYPE.ROUND_TRIP, 'ltr')).toBe('Tehran → Isfahan → Tehran');
  });

  it('treats a missing type (old data) as one-way and fills missing names', () => {
    expect(formatMissionRoute('تهران', null, undefined, 'rtl')).toBe('تهران ← —');
    expect(tripTypeLabel(undefined)).toBe('رفت');
  });
});
