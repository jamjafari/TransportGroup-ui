import { useEffect, useRef, useState } from 'react';

import { getRemainingRoute } from '@/modules/missions/api/routingApi';

const REFRESH_MS = 2 * 60 * 1000;
const MOVE_METERS = 300;

// فاصله‌ی تقریبی دو نقطه (متر)
const distanceMeters = (a, b) => {
  const R = 6371000;
  const toRad = (d) => (d * Math.PI) / 180;
  const dLat = toRad(b.latitude - a.latitude);
  const dLng = toRad(b.longitude - a.longitude);
  const x = Math.sin(dLat / 2) ** 2 + Math.cos(toRad(a.latitude)) * Math.cos(toRad(b.latitude)) * Math.sin(dLng / 2) ** 2;
  return 2 * R * Math.asin(Math.sqrt(x));
};

// ✅ اپ راننده: مسافت و زمان باقی‌مانده تا مقصد (یا بازگشت به مبدأ) با موتور مسیریابی داخلی؛
// هر ۲ دقیقه یا پس از ۳۰۰ متر جابه‌جایی دوباره محاسبه می‌شود. بدون موقعیت یا مأموریت ⇐ null.
const useRemainingRoute = (missionId, position, target = 'destination', enabled = true) => {
  const [remaining, setRemaining] = useState(null);
  const last = useRef({ at: 0, point: null, key: '' });
  // پاسخ فقط وقتی کنار گذاشته می‌شود که صفحه بسته شده باشد (نه با هر به‌روزرسانی موقعیت)
  const mounted = useRef(true);
  useEffect(() => () => { mounted.current = false; }, []);
  // پس از ۲ دقیقه بدون جابه‌جایی هم تازه شود
  const [tickCount, setTickCount] = useState(0);
  useEffect(() => {
    if (!enabled || !missionId) return undefined;
    const timer = setInterval(() => setTickCount((n) => n + 1), REFRESH_MS);
    return () => clearInterval(timer);
  }, [enabled, missionId]);

  useEffect(() => {
    if (!enabled || !missionId || !position) return undefined;
    const key = `${missionId}:${target}`;
    const now = Date.now();
    const moved = last.current.point ? distanceMeters(last.current.point, position) : Infinity;
    if (last.current.key === key && now - last.current.at < REFRESH_MS && moved < MOVE_METERS) return undefined;

    last.current = { at: now, point: position, key };
    getRemainingRoute(missionId, position.latitude, position.longitude, target)
      .then((data) => mounted.current && last.current.key === key && setRemaining(data))
      .catch(() => mounted.current && setRemaining(null));
    return undefined;
  }, [missionId, position, target, enabled, tickCount]);

  return remaining;
};

export default useRemainingRoute;
