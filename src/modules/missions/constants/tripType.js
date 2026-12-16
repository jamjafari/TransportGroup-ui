import i18n from '@/i18n';

// ✅ همان مقادیر enum سرور (Domain/Enums/MissionTripType.cs)
export const MISSION_TRIP_TYPE = { ONE_WAY: 1, ROUND_TRIP: 2 };

export const tripTypeOptions = [
  { value: MISSION_TRIP_TYPE.ROUND_TRIP, label: 'رفت و برگشت' },
  { value: MISSION_TRIP_TYPE.ONE_WAY, label: 'رفت' },
];

export const isRoundTrip = (tripType) => tripType === MISSION_TRIP_TYPE.ROUND_TRIP;

export const tripTypeLabel = (tripType) => (isRoundTrip(tripType) ? 'رفت و برگشت' : 'رفت');

// مسیر برای نمایش: «تهران ← اصفهان» یا در رفت و برگشت «تهران ← اصفهان ← تهران».
// جهت فلش با زبان صفحه عوض می‌شود (مثل فهرست درخواست‌های خودرو).
export const formatMissionRoute = (origin, destination, tripType, dir = i18n.dir?.() ?? 'rtl') => {
  const arrow = dir === 'rtl' ? '←' : '→';
  const from = origin || '—';
  const to = destination || '—';
  return isRoundTrip(tripType) ? `${from} ${arrow} ${to} ${arrow} ${from}` : `${from} ${arrow} ${to}`;
};
