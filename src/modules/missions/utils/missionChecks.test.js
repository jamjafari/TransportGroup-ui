import { describe, expect, it } from 'vitest';

import {
  datesSwapped,
  driverProblem,
  missionWarnings,
  selectableDrivers,
  selectableVehicles,
  toIsoDay,
  vehicleProblem,
} from './missionChecks';

const utc = (y, m, d) => new Date(Date.UTC(y, m - 1, d)); // همان چیزی که تاریخ‌چین می‌دهد

describe('missionChecks', () => {
  it('hides inactive and busy vehicles but keeps the selected one', () => {
    const vehicles = [
      { id: 1, status: 1 }, // فعال و آزاد
      { id: 2, status: 1 }, // فعال ولی در مأموریت
      { id: 3, status: 2 }, // در تعمیر
      { id: 4, status: 4 }, // فروخته‌شده
    ];
    const busy = new Map([[2, { missionCode: 'M-2' }]]);
    expect(selectableVehicles(vehicles, busy, null).map((v) => v.id)).toEqual([1]);
    expect(selectableVehicles(vehicles, busy, 2).map((v) => v.id)).toEqual([1, 2]);
  });

  it('hides inactive and busy drivers', () => {
    const drivers = [{ id: 1, isActive: true }, { id: 2, isActive: false }, { id: 3, isActive: true }];
    expect(selectableDrivers(drivers, new Map([[3, {}]]), null).map((d) => d.id)).toEqual([1]);
  });

  it('explains why the selected vehicle or driver cannot go', () => {
    expect(vehicleProblem({ id: 2, status: 1 }, { missionCode: 'M-2' }).params.code).toBe('M-2');
    expect(vehicleProblem({ id: 3, status: 2 }, undefined).key).toContain('فعال نیست');
    expect(vehicleProblem({ id: 1, status: 1 }, undefined)).toBeNull();
    expect(driverProblem({ id: 2, isActive: false }, undefined).key).toContain('غیرفعال');
  });

  it('detects swapped dates', () => {
    expect(datesSwapped(utc(2026, 12, 10), utc(2026, 12, 8))).toBe(true);
    expect(datesSwapped(utc(2026, 12, 8), utc(2026, 12, 8))).toBe(false);
    expect(datesSwapped(utc(2026, 12, 8), null)).toBe(false);
  });

  it('keeps the calendar day for picker and server dates', () => {
    expect(toIsoDay(utc(2026, 12, 1))).toBe('2026-12-01');
    expect(toIsoDay('2026-12-01T00:00:00')).toBe('2026-12-01');
  });

  it('warns about an old start, a long mission and an expiring licence', () => {
    const today = new Date(2026, 11, 1);
    const keys = (w) => w.map((x) => x.key);

    expect(missionWarnings({ startDate: utc(2026, 12, 1), endDate: utc(2026, 12, 2), today })).toEqual([]);
    expect(keys(missionWarnings({ startDate: utc(2026, 9, 1), today })).join()).toContain('روز پیش');
    expect(keys(missionWarnings({ startDate: utc(2026, 12, 1), endDate: utc(2027, 2, 1), today })).join()).toContain('روزه');
    expect(keys(missionWarnings({ startDate: utc(2028, 1, 1), today })).join()).toContain('یک سال');
    expect(
      keys(missionWarnings({ startDate: utc(2026, 12, 1), endDate: utc(2026, 12, 5), driver: { licenseExpireDate: '2026-12-03T00:00:00' }, today })).join(),
    ).toContain('گواهینامه');
  });
});
