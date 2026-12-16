import { describe, expect, it } from 'vitest';

import { averageSpeedKmh, computePace, currentSpeedKmh, haversineKm, missionStartAt, orderedTrack, remainingKmFor, traveledKm } from './missionPace';

const T0 = Date.UTC(2026, 11, 12, 6, 0, 0);
const min = (m) => T0 + m * 60_000;
// نقطه‌ای به فاصله‌ی km کیلومتر شمال تهران (هر درجه‌ی عرض ≈ ۱۱۱٫۲ کیلومتر)
const north = (km, at) => ({ latitude: 35.7 + km / 111.195, longitude: 51.4, recordedAt: new Date(at).toISOString() });

describe('mission pace', () => {
  it('measures distance between points', () => {
    expect(haversineKm({ latitude: 35.7, longitude: 51.4 }, { latitude: 35.7 + 10 / 111.195, longitude: 51.4 })).toBeCloseTo(10, 1);
  });

  it('sums the track in time order and ignores impossible GPS jumps', () => {
    const points = [north(30, min(30)), north(0, min(0)), north(15, min(15)), north(400, min(20))];
    const track = orderedTrack(points);
    expect(track.map((p) => p.at)).toEqual([min(0), min(15), min(20), min(30)]);
    // 0 → 15 → (پرش ۴۰۰ کیلومتری در ۵ دقیقه حذف) → 30
    expect(traveledKm(track, null, min(30))).toBeCloseTo(30, 0);
    // تا موقعیت فعلی ادامه می‌دهد
    expect(traveledKm(track, north(35, min(35)), min(35))).toBeCloseTo(35, 0);
  });

  it('starts from the first recorded point, else the mission start date and time', () => {
    expect(missionStartAt({}, orderedTrack([north(0, min(3))]))).toBe(min(3));
    const fallback = missionStartAt({ startDate: '2026-12-12T00:00:00', startTime: '07:30:00' }, []);
    const d = new Date(fallback);
    expect([d.getHours(), d.getMinutes()]).toEqual([7, 30]);
    expect(missionStartAt({}, [])).toBeNull();
  });

  it('computes elapsed time, average speed and remaining time from the average', () => {
    // ۶۰ کیلومتر در ۶۰ دقیقه ⇐ ۶۰ کیلومتر بر ساعت؛ ۹۰ کیلومتر باقی ⇐ ۹۰ دقیقه
    const points = [north(0, min(0)), north(30, min(30)), north(60, min(60))];
    const pace = computePace({
      mission: { destinationLatitude: 0, destinationLongitude: 0 },
      points,
      live: null,
      remaining: { available: true, distanceKm: 90 },
      now: min(60),
    });
    expect(pace.ready).toBe(true);
    expect(pace.elapsedMinutes).toBe(60);
    expect(pace.averageKmh).toBeCloseTo(60, 0);
    expect(pace.remainingMinutes).toBe(90);
    expect(pace.arrivalAt).toBe(min(150));
  });

  it('waits for 5 minutes and 1 km before showing an average', () => {
    const pace = computePace({ mission: {}, points: [north(0, min(0)), north(0.5, min(3))], now: min(3) });
    expect(pace.ready).toBe(false);
    expect(pace.reason).toBe('tooEarly');
    expect(computePace({ mission: {}, points: [], now: min(0) }).reason).toBe('notStarted');
  });

  it('leaves remaining time empty when the vehicle is practically standing', () => {
    const pace = computePace({
      mission: {},
      points: [north(0, min(0)), north(1.5, min(60))],
      remaining: { available: true, distanceKm: 50 },
      now: min(60),
    });
    expect(pace.ready).toBe(true);
    expect(pace.remainingMinutes).toBeNull();
  });

  it('falls back to planned distance, then straight line, for the remaining distance', () => {
    expect(remainingKmFor({ remaining: null, plannedKm: 100, traveled: 40 })).toBe(60);
    const straight = remainingKmFor({ remaining: null, plannedKm: null, traveled: 0, live: north(0, min(0)), target: north(10, min(0)) });
    expect(straight).toBeCloseTo(12.5, 0);
  });

  it('takes the current speed from the last two points, only when the last point is fresh', () => {
    const points = [north(0, min(0)), north(10, min(10)), north(11, min(11))];
    expect(currentSpeedKmh(points, min(12))).toBeCloseTo(60, 0);
    expect(currentSpeedKmh(points, min(30))).toBeNull();          // آخرین نقطه کهنه
    expect(currentSpeedKmh([north(0, min(0)), north(50, min(1))], min(1))).toBeNull();   // پرش ناممکن
    expect(currentSpeedKmh([north(0, min(0))], min(1))).toBeNull();
  });

  it('gives the dashboard average speed from the first point until now', () => {
    const points = [north(0, min(0)), north(30, min(30))];
    expect(averageSpeedKmh(points, min(60))).toBeCloseTo(30, 0);   // ۳۰ کیلومتر در ۶۰ دقیقه
    expect(averageSpeedKmh([north(0, min(0))], min(2))).toBeNull();
  });
});
