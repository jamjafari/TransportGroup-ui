// ✅ «مسیریابی»: باز کردن برنامه‌ی مسیریاب (نشان، بلد، Google Maps، Apple Maps) با مقصد مأموریت.
// ترافیک زنده، مسیرهای جایگزین و راهنمای صوتی را خود آن برنامه می‌دهد؛ این فایل فقط پیوند می‌سازد.
//
// target / from: { latitude, longitude, name }
//   - from خالی ⇐ مسیریاب از موقعیت فعلی گوشی شروع می‌کند (اپ راننده)
//   - from پر ⇐ مسیر مبدأ تا مقصد (برنامه‌ریزی در وب و اپ دیسپچ)

export const NAV_APPS = {
  DEVICE: 'device', // اندروید: geo: ⇐ فهرست برنامه‌های مسیریاب نصب‌شده (نشان، بلد، Google Maps، ...)
  GOOGLE: 'google',
  APPLE: 'apple',
  OSM: 'osm',
};

const num = (value) => {
  if (value === null || value === undefined || value === '') return null;
  const n = Number(value);
  return Number.isFinite(n) ? n : null;
};

// مختصات معتبر (عدد، در بازه، و نه 0,0 که یعنی «ثبت نشده»)
export const toPoint = (place) => {
  if (!place) return null;
  const lat = num(place.latitude);
  const lng = num(place.longitude);
  if (lat == null || lng == null) return null;
  if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;
  if (lat === 0 && lng === 0) return null;
  return { lat, lng, name: place.name ? String(place.name) : '' };
};

const coord = (p) => `${Number(p.lat.toFixed(6))},${Number(p.lng.toFixed(6))}`;

export const detectPlatform = (userAgent = typeof navigator !== 'undefined' ? navigator.userAgent : '', touchPoints = typeof navigator !== 'undefined' ? navigator.maxTouchPoints : 0) => {
  if (/android/i.test(userAgent)) return 'android';
  // iPadOS خودش را Macintosh معرفی می‌کند؛ لمسی بودن آن را از مک جدا می‌کند
  if (/iphone|ipad|ipod/i.test(userAgent) || (/macintosh/i.test(userAgent) && touchPoints > 1)) return 'ios';
  return 'desktop';
};

// برنامه‌های قابل انتخاب برای هر سکو، به ترتیب پیشنهاد
export const appsForPlatform = (platform) => {
  if (platform === 'android') return [NAV_APPS.DEVICE, NAV_APPS.GOOGLE, NAV_APPS.OSM];
  if (platform === 'ios') return [NAV_APPS.APPLE, NAV_APPS.GOOGLE, NAV_APPS.OSM];
  return [NAV_APPS.GOOGLE, NAV_APPS.OSM];
};

export const buildNavigationUrl = (app, target, from = null) => {
  const to = toPoint(target);
  if (!to) return null;
  const start = toPoint(from);

  switch (app) {
    case NAV_APPS.DEVICE: {
      // مقصد با برچسب؛ برنامه‌ی مسیریاب از موقعیت فعلی گوشی شروع می‌کند
      const label = to.name ? `(${encodeURIComponent(to.name)})` : '';
      return `geo:${coord(to)}?q=${coord(to)}${label}`;
    }
    case NAV_APPS.GOOGLE: {
      const params = new URLSearchParams({ api: '1', destination: coord(to), travelmode: 'driving' });
      if (start) params.set('origin', coord(start));
      return `https://www.google.com/maps/dir/?${params.toString()}`;
    }
    case NAV_APPS.APPLE: {
      const params = new URLSearchParams({ daddr: coord(to), dirflg: 'd' });
      if (start) params.set('saddr', coord(start));
      return `https://maps.apple.com/?${params.toString()}`;
    }
    case NAV_APPS.OSM:
      return start
        ? `https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=${coord(start)}%3B${coord(to)}`
        : `https://www.openstreetmap.org/?mlat=${to.lat}&mlon=${to.lng}#map=16/${to.lat}/${to.lng}`;
    default:
      return null;
  }
};

// آخرین برنامه‌ی انتخاب‌شده (راحتی همان کاربر؛ ذخیره نشدن مشکلی ایجاد نمی‌کند)
const STORAGE_KEY = 'nav_app';

export const loadPreferredApp = () => {
  try {
    return localStorage.getItem(STORAGE_KEY);
  } catch {
    return null;
  }
};

export const savePreferredApp = (app) => {
  try {
    localStorage.setItem(STORAGE_KEY, app);
  } catch {
    // حالت ناشناس یا مسدود بودن storage
  }
};

// برنامه‌ی ترجیحی اول، بقیه به ترتیب پیشنهاد
export const orderApps = (apps, preferred) =>
  preferred && apps.includes(preferred) ? [preferred, ...apps.filter((a) => a !== preferred)] : apps;
