import { useEffect, useState } from 'react';

import i18n from '@/i18n';

// ✅ موقعیت زنده‌ی راننده برای نقشه (watchPosition). خطاها فارسی و قابل نمایش‌اند.
const supported = typeof navigator !== 'undefined' && 'geolocation' in navigator;

const useLivePosition = ({ enabled = true } = {}) => {
  const [position, setPosition] = useState(null);
  const [error, setError] = useState(null);
  const [watching, setWatching] = useState(false);

  useEffect(() => {
    if (!enabled || !supported) return undefined;

    let active = true;
    const watchId = navigator.geolocation.watchPosition(
      (result) => {
        if (!active) return;
        setPosition({
          latitude: result.coords.latitude,
          longitude: result.coords.longitude,
          accuracy: result.coords.accuracy,
          // ✅ جهت حرکت (درجه از شمال) و سرعت (متر بر ثانیه) از GPS؛ در توقف معمولاً null — برای چرخش نقشه در جهت حرکت
          heading: Number.isFinite(result.coords.heading) ? result.coords.heading : null,
          speed: Number.isFinite(result.coords.speed) ? result.coords.speed : null,
          at: result.timestamp,
        });
        setError(null);
        setWatching(true);
      },
      (err) => {
        if (!active) return;
        setError(
          err.code === 1
            ? i18n.t('دسترسی به موقعیت مکانی رد شد. برای دیدن خودتان روی نقشه اجازه بدهید.')
            : i18n.t('دریافت موقعیت مکانی ممکن نشد.'),
        );
        setWatching(false);
      },
      { enableHighAccuracy: true, maximumAge: 10000, timeout: 20000 },
    );

    return () => {
      active = false;
      navigator.geolocation.clearWatch(watchId);
    };
  }, [enabled]);

  return {
    position,
    error: supported ? error : i18n.t('این مرورگر از موقعیت مکانی پشتیبانی نمی‌کند.'),
    watching,
  };
};

export default useLivePosition;
