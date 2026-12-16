// ✅ تنظیمات نقشه‌ی دمو
//
// offline: نقشه‌ی شماتیک ثابت منطقه (تهران، کرج، قم، ساوه) که کاملاً داخل برنامه رسم می‌شود
//          — مناسب اینترانت؛ هیچ درخواستی به بیرون فرستاده نمی‌شود و بزرگ‌نمایی ندارد.
// online:  کاشی‌های OpenStreetMap مثل نقشه‌ی داشبورد + دکمه‌ی «باز کردن در گوگل‌مپ» برای هر خودرو.
//          اگر کاشی‌ها بارگذاری نشوند، خودکار به حالت offline برمی‌گردد.
//
// پیش‌فرض با VITE_DEMO_MAP در فایل env تعیین می‌شود:
//   online | offline: همیشه همان حالت
//   auto (یا تعریف‌نشده): اول آفلاین؛ اگر یک کاشی آنلاین بارگذاری شد (اینترنت وصل است) خودکار آنلاین می‌شود.

export const DEMO_MAP_MODES = {
  OFFLINE: 'offline',
  ONLINE: 'online',
};

export const DEMO_MAP_AUTO = 'auto';

export const DEMO_MAP_SETTING = [DEMO_MAP_MODES.ONLINE, DEMO_MAP_MODES.OFFLINE].includes(
  import.meta.env.VITE_DEMO_MAP,
)
  ? import.meta.env.VITE_DEMO_MAP
  : DEMO_MAP_AUTO;

// حالت اولیه: در auto تا روشن شدن وضعیت اینترنت، آفلاین
export const DEFAULT_DEMO_MAP_MODE =
  DEMO_MAP_SETTING === DEMO_MAP_MODES.ONLINE ? DEMO_MAP_MODES.ONLINE : DEMO_MAP_MODES.OFFLINE;

import { findMapTileProvider } from '@/config/mapTiles';

// ✅ نمای اولیه‌ی نقشه‌ی آنلاین: بزرگ‌نمایی روی تهران
export const TEHRAN_CENTER = [35.6892, 51.389];
export const TEHRAN_ZOOM = 11;

// ✅ آیا دست‌کم یکی از ارائه‌دهنده‌های کاشی (OSM، Esri، ...) در دسترس است؟ — src/config/mapTiles.js
export const probeOnlineMap = () => findMapTileProvider().then(Boolean);

// ✅ تصویر واقعی نقشه (OpenStreetMap) برای حالت آفلاین — ساخته‌شده با
// scripts/demo-map/build-demo-map-image.ps1 و کپی‌شده در public/demo/demo-region-map.png.
// اگر فایل وجود نداشته باشد، همان نقشه‌ی شماتیک رسم‌شده نمایش داده می‌شود.
export const DEMO_MAP_IMAGE_URL =
  import.meta.env.VITE_DEMO_MAP_IMAGE || `${import.meta.env.BASE_URL}demo/demo-region-map.png`;

// کاشی‌هایی که تصویر از آن‌ها ساخته شده — باید با Zoom/XMin/XMax/YMin/YMax اسکریپت یکی باشد
export const DEMO_MAP_TILES = { zoom: 10, xMin: 652, xMax: 660, yMin: 401, yMax: 407 };

// لبه‌های جغرافیایی دقیق تصویر (Web Mercator) از روی شماره‌ی کاشی‌ها
const tileLon = (x, z) => (x / 2 ** z) * 360 - 180;
const tileLat = (y, z) => (Math.atan(Math.sinh(Math.PI * (1 - (2 * y) / 2 ** z))) * 180) / Math.PI;

export const DEMO_MAP_IMAGE_BOUNDS = (() => {
  const { zoom, xMin, xMax, yMin, yMax } = DEMO_MAP_TILES;
  return [
    [tileLat(yMax + 1, zoom), tileLon(xMin, zoom)], // جنوب‌غرب
    [tileLat(yMin, zoom), tileLon(xMax + 1, zoom)], // شمال‌شرق
  ];
})();

// محدوده‌ی جغرافیایی دمو: [جنوب‌غرب، شمال‌شرق]
export const DEMO_REGION_BOUNDS = [
  [34.45, 50.15],
  [36.05, 51.75],
];

// اگر در این مدت هیچ کاشی آنلاینی بارگذاری نشد، به نقشه‌ی آفلاین برگرد
export const ONLINE_TILE_TIMEOUT_MS = 8000;
export const ONLINE_TILE_MAX_ERRORS = 4;

// فاصله‌ی پیش‌فرض دریافت موقعیت‌ها (سرور مقدار واقعی را در پاسخ می‌فرستد)
export const DEFAULT_POLL_INTERVAL_SECONDS = 10;

// «بازگشت به وب‌سایت» ⇐ صفحه‌ی تجاری (/). اگر صفحه‌ی تجاری خاموش باشد (اینترانت)، «/» خودش به ورود می‌رود.
export const MARKETING_SITE_URL = import.meta.env.VITE_MARKETING_SITE_URL || '/';

// اطلاعات تماس فروش (تا تکمیل صفحه‌ی تجاری در env تنظیم شود)
export const SALES_CONTACT = {
  phone: import.meta.env.VITE_SALES_PHONE || '',
  email: import.meta.env.VITE_SALES_EMAIL || '',
};
