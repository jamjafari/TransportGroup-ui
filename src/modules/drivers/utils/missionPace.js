import { formatNumber } from '@/utils';

// ✅ آهنگ حرکت مأموریت در اپ راننده: زمان سپری‌شده از شروع، میانگین سرعت و زمان باقی‌مانده تا مقصد
// بر اساس همان میانگین سرعت. محاسبه کاملاً در گوشی و از روی نقاط ثبت‌شده‌ی مأموریت (گوشی یا دستگاه GPS) است.

export const PACE_REFRESH_MS = 5 * 60 * 1000;   // به‌روزرسانی هر ۵ دقیقه
export const MIN_ELAPSED_MINUTES = 5;            // پیش از ۵ دقیقه میانگین معنا ندارد
export const MIN_TRAVELED_KM = 1;                // و پیش از ۱ کیلومتر حرکت
export const MAX_SEGMENT_KMH = 160;              // پرش‌های GPS (سرعت ناممکن بین دو نقطه) شمرده نمی‌شوند
export const MIN_AVERAGE_KMH = 3;                // کمتر از این ⇒ زمان باقی‌مانده نامعلوم (خودرو عملاً ایستاده)
const ROAD_FACTOR = 1.25;                        // خط مستقیم ⇐ مسافت جاده‌ای تقریبی وقتی مسیریابی در دسترس نیست

// «۱ ساعت و ۲۰ دقیقه» / «۴۵ دقیقه» (بدون «حدود»؛ زمان سپری‌شده دقیق است)
export const durationText = (minutes, t) => {
  if (minutes == null) return '—';
  if (minutes < 60) return t('{{m}} دقیقه', { m: formatNumber(minutes) });
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m
    ? t('{{h}} ساعت و {{m}} دقیقه', { h: formatNumber(h), m: formatNumber(m) })
    : t('{{h}} ساعت', { h: formatNumber(h) });
};

const toNumber = (v) => (v == null || v === '' ? NaN : Number(v));

export const haversineKm = (a, b) => {
  const R = 6371;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(b.latitude - a.latitude);
  const dLng = toRad(b.longitude - a.longitude);
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.latitude)) * Math.cos(toRad(b.latitude)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.min(1, Math.sqrt(x)));
};

const validPoint = (p) => {
  if (!p) return null;
  const latitude = toNumber(p.latitude);
  const longitude = toNumber(p.longitude);
  if (!Number.isFinite(latitude) || !Number.isFinite(longitude)) return null;
  return { latitude, longitude, at: p.recordedAt ? new Date(p.recordedAt).getTime() : null };
};

// نقاط مأموریت به ترتیب زمان (نقطه‌ی بدون زمان کنار گذاشته می‌شود)
export const orderedTrack = (points) =>
  (points ?? [])
    .map(validPoint)
    .filter((p) => p && Number.isFinite(p.at))
    .sort((a, b) => a.at - b.at);

// مسافت طی‌شده: جمع فاصله‌ی نقاط پشت سر هم + از آخرین نقطه تا موقعیت فعلی؛ پرش ناممکن GPS حذف می‌شود
export const traveledKm = (track, live, now) => {
  let total = 0;
  let previous = null;
  for (const point of track) {
    if (previous) {
      const km = haversineKm(previous, point);
      const hours = (point.at - previous.at) / 3_600_000;
      if (hours <= 0 ? km < 0.05 : km / hours <= MAX_SEGMENT_KMH) total += km;
      else continue;   // نقطه‌ی پرت: نقطه‌ی قبلی معتبر می‌ماند
    }
    previous = point;
  }
  const here = validPoint(live);
  if (previous && here) {
    const km = haversineKm(previous, here);
    const hours = (now - previous.at) / 3_600_000;
    if (hours > 0 && km / hours <= MAX_SEGMENT_KMH) total += km;
  }
  return total;
};

// شروع حرکت: اولین نقطه‌ی ثبت‌شده‌ی مأموریت؛ اگر هنوز نقطه‌ای نیست، تاریخ و ساعت شروع مأموریت
export const missionStartAt = (mission, track) => {
  if (track.length > 0) return track[0].at;
  if (!mission?.startDate) return null;
  const date = new Date(mission.startDate);
  if (Number.isNaN(date.getTime())) return null;
  const local = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  const [h = 0, m = 0] = String(mission.startTime ?? '').split(':').map(Number);
  local.setHours(Number.isFinite(h) ? h : 0, Number.isFinite(m) ? m : 0, 0, 0);
  return local.getTime();
};

// مسافت باقی‌مانده: مسیریابی جاده‌ای ⇐ مسافت برنامه‌ریزی‌شده منهای طی‌شده ⇐ خط مستقیم × ضریب جاده
export const remainingKmFor = ({ remaining, plannedKm, traveled, live, target }) => {
  if (remaining?.available && Number.isFinite(Number(remaining.distanceKm))) return Number(remaining.distanceKm);
  const planned = toNumber(plannedKm);
  if (Number.isFinite(planned) && planned > 0) return Math.max(0, planned - traveled);
  const here = validPoint(live);
  const goal = validPoint(target);
  return here && goal ? haversineKm(here, goal) * ROAD_FACTOR : null;
};

/**
 * محاسبه‌ی یک‌باره (هر ۵ دقیقه صدا زده می‌شود).
 * نتیجه: { ready, elapsedMinutes, traveledKm, averageKmh, remainingKm, remainingMinutes, arrivalAt, computedAt, reason }
 */
export const computePace = ({ mission, points, live, remaining, target: targetKind = 'destination', now = Date.now() }) => {
  const track = orderedTrack(points);
  const startAt = missionStartAt(mission, track);
  const base = { ready: false, computedAt: now, startAt };
  if (!startAt || startAt > now) return { ...base, reason: 'notStarted' };

  const elapsedMinutes = Math.floor((now - startAt) / 60_000);
  const traveled = traveledKm(track, live, now);
  const toOrigin = targetKind === 'origin';
  const target = toOrigin
    ? { latitude: mission?.originLatitude, longitude: mission?.originLongitude }
    : { latitude: mission?.destinationLatitude, longitude: mission?.destinationLongitude };
  // مسافت برنامه‌ریزی‌شده فقط برای «تا مقصد» معنا دارد
  const remainingKm = remainingKmFor({ remaining, plannedKm: toOrigin ? null : mission?.plannedDistanceKm, traveled, live, target });
  const result = { ...base, elapsedMinutes, traveledKm: traveled, remainingKm };

  if (elapsedMinutes < MIN_ELAPSED_MINUTES || traveled < MIN_TRAVELED_KM) return { ...result, reason: 'tooEarly' };

  const averageKmh = traveled / (elapsedMinutes / 60);
  if (averageKmh < MIN_AVERAGE_KMH || remainingKm == null) {
    return { ...result, ready: true, averageKmh, remainingMinutes: null, arrivalAt: null };
  }
  const remainingMinutes = Math.round((remainingKm / averageKmh) * 60);
  return { ...result, ready: true, averageKmh, remainingMinutes, arrivalAt: now + remainingMinutes * 60_000 };
};

export const CURRENT_SPEED_MAX_AGE_MS = 10 * 60 * 1000;   // نقطه‌ی قدیمی‌تر ⇒ سرعت لحظه‌ای نامعلوم (بی‌سیگنال یا ایستاده)

// ✅ سرعت لحظه‌ای: بین دو نقطه‌ی آخر (دستگاه سرعت خام نمی‌فرستد). پرش ناممکن یا نقطه‌ی کهنه ⇒ null
export const currentSpeedKmh = (points, now = Date.now(), maxAgeMs = CURRENT_SPEED_MAX_AGE_MS) => {
  const track = orderedTrack(points);
  if (track.length < 2) return null;
  const last = track[track.length - 1];
  if (now - last.at > maxAgeMs) return null;
  const previous = track[track.length - 2];
  const hours = (last.at - previous.at) / 3_600_000;
  if (hours <= 0) return null;
  const kmh = haversineKm(previous, last) / hours;
  return kmh <= MAX_SEGMENT_KMH ? kmh : null;
};

// ✅ میانگین سرعت از اولین نقطه‌ی ثبت‌شده تا اکنون (توقف‌ها هم حساب می‌شوند)؛ همان قواعد اپ راننده
export const averageSpeedKmh = (points, now = Date.now()) => {
  const pace = computePace({ mission: {}, points, live: null, now });
  return pace.ready ? pace.averageKmh : null;
};

