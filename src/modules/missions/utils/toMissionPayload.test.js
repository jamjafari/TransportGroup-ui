import { describe, expect, it } from 'vitest';

import { toMissionPayload } from './toMissionPayload';

// ✅ بدنه‌ی فرم مأموریت نباید مقداری داشته باشد که سرور نتواند بخواند
describe('toMissionPayload', () => {
  it('sends a valid status when the create form leaves it empty', () => {
    expect(toMissionPayload({ status: null }).status).toBe(1);
    expect(toMissionPayload({ status: 3 }).status).toBe(3);
  });

  it('turns cleared times and text into null', () => {
    const payload = toMissionPayload({ startTime: '', endTime: '', description: '   ', status: 2 });
    expect(payload.startTime).toBeNull();
    expect(payload.endTime).toBeNull();
    expect(payload.description).toBeNull();
  });

  it('keeps real values and converts numbers', () => {
    const payload = toMissionPayload({ startTime: '08:30', startOdometerKm: '1200', distanceKm: '', description: ' جلسه ', status: 1 });
    expect(payload.startTime).toBe('08:30');
    expect(payload.startOdometerKm).toBe(1200);
    expect(payload.distanceKm).toBeNull();
    expect(payload.description).toBe('جلسه');
  });
});
