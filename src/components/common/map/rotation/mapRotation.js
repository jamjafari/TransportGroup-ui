// ✅ ریاضی چرخش نقشه (بدون وابستگی به Leaflet تا آزمون‌پذیر بماند)
// bearing: جهتی از قطب‌نما که بالای صفحه را نشان می‌دهد (۰ = شمال بالا، ۹۰ = شرق بالا). محتوای نقشه با rotate(-bearing) می‌چرخد.

const RAD = Math.PI / 180;

// به بازه‌ی [0, 360)
export const normalizeDeg = (deg) => ((deg % 360) + 360) % 360;

// کوتاه‌ترین تفاوت زاویه از a تا b در بازه‌ی (-180, 180]
export const shortestDelta = (from, to) => {
  const d = normalizeDeg(to - from);
  return d > 180 ? d - 360 : d;
};

// نقطه‌ی صفحه (نسبت به مرکز قاب) ⇒ نقطه‌ی ظرف چرخیده‌ی نقشه (نسبت به مرکز آن).
// قاب: screen = R(-bearing)·local ⇒ local = R(bearing)·screen (محور y رو به پایین، مثل CSS)
export const screenToLocal = (dx, dy, bearing) => {
  const r = bearing * RAD;
  const cos = Math.cos(r);
  const sin = Math.sin(r);
  return [dx * cos - dy * sin, dx * sin + dy * cos];
};

// زاویه‌ی خط بین دو انگشت (درجه، محور y رو به پایین)
export const pointerAngle = (a, b) => Math.atan2(b.y - a.y, b.x - a.x) / RAD;

// فاصله‌ی دو نقطه‌ی جغرافیایی (متر)
export const distanceMeters = (a, b) => {
  const dLat = (b[0] - a[0]) * RAD;
  const dLng = (b[1] - a[1]) * RAD;
  const h = Math.sin(dLat / 2) ** 2 + Math.cos(a[0] * RAD) * Math.cos(b[0] * RAD) * Math.sin(dLng / 2) ** 2;
  return 2 * 6371000 * Math.asin(Math.min(1, Math.sqrt(h)));
};

// جهت حرکت از a به b (درجه از شمال، ساعت‌گرد)
export const bearingBetween = (a, b) => {
  const φ1 = a[0] * RAD;
  const φ2 = b[0] * RAD;
  const Δλ = (b[1] - a[1]) * RAD;
  const y = Math.sin(Δλ) * Math.cos(φ2);
  const x = Math.cos(φ1) * Math.sin(φ2) - Math.sin(φ1) * Math.cos(φ2) * Math.cos(Δλ);
  return normalizeDeg(Math.atan2(y, x) / RAD);
};

// جهت مسیر در نزدیک‌ترین قطعه به یک نقطه (برای خودرویی که هنوز جابه‌جا نشده)؛ مسیر: [[lat, lng], ...]
export const routeHeadingAt = (route, point) => {
  if (!point || !route || route.length < 2) return null;
  const k = Math.cos(point[0] * RAD);
  let best = null;
  for (let i = 0; i < route.length - 1; i += 1) {
    const [ay, ax] = [route[i][0], route[i][1] * k];
    const [by, bx] = [route[i + 1][0], route[i + 1][1] * k];
    const [py, px] = [point[0], point[1] * k];
    const len = (bx - ax) ** 2 + (by - ay) ** 2;
    if (len === 0) continue;
    const t = Math.max(0, Math.min(1, ((px - ax) * (bx - ax) + (py - ay) * (by - ay)) / len));
    const dist = (ax + t * (bx - ax) - px) ** 2 + (ay + t * (by - ay) - py) ** 2;
    if (!best || dist < best.dist) best = { dist, i };
  }
  return best ? bearingBetween(route[best.i], route[best.i + 1]) : null;
};

export const MIN_GPS_SPEED_MS = 1.4;     // ~۵ کیلومتر بر ساعت؛ کمتر از آن جهت GPS بی‌اعتبار است
export const MIN_TRACK_STEP_M = 15;      // فاصله‌ی کمینه‌ی دو نقطه برای برآورد جهت از مسیر

// جهت حرکت فعلی: جهت GPS در حال حرکت، وگرنه از آخرین جابه‌جایی معنادار مسیر (موقعیت فعلی + نقاط ثبت‌شده)؛ نامعلوم ⇒ null
export const currentHeading = (current, track = []) => {
  if (current && Number.isFinite(current.heading) && Number(current.speed) >= MIN_GPS_SPEED_MS) {
    return normalizeDeg(current.heading);
  }
  const here = current && Number.isFinite(Number(current.latitude)) && Number.isFinite(Number(current.longitude))
    ? [Number(current.latitude), Number(current.longitude)]
    : null;
  const points = here ? [...track, here] : track;
  if (points.length < 2) return null;
  const last = points[points.length - 1];
  for (let i = points.length - 2; i >= 0; i -= 1) {
    if (distanceMeters(points[i], last) >= MIN_TRACK_STEP_M) return bearingBetween(points[i], last);
  }
  return null;
};

// ✅ نماهای نقشه‌ی مسیر: «زوم روی جاده» (دنبال‌کردن خودرو) و «کل مسیر» (مبدأ، مقصد و موقعیت فعلی)
export const ROAD_ZOOM = 17;              // بزرگ‌نمایی سطح خیابان/جاده
export const LOOK_AHEAD_SHARE = 0.25;     // خودرو یک‌چهارم ارتفاع قاب پایین‌تر از مرکز ⇒ جلوی راه بیشتر دیده می‌شود

// جابه‌جایی مرکز نقشه نسبت به خودرو (پیکسل ظرف نقشه) تا خودرو `px` پیکسل پایین‌تر از مرکز قاب دیده شود
export const lookAheadOffset = (bearing, px) => screenToLocal(0, -px, bearing);

// جا دادن نقاط (پیکسل‌های ظرف در یک بزرگ‌نمایی) در قاب دیدنی width×height وقتی نقشه bearing درجه چرخیده است.
// خروجی: center (پیکسل ظرف در همان بزرگ‌نمایی) و scale (ضریب بزرگ‌نمایی لازم؛ zoom تازه = zoom + log2(scale))
export const fitRotated = (points, bearing, width, height, padding = 0) => {
  if (!points?.length) return null;
  const r = -bearing * RAD;               // ظرف ⇒ صفحه: rotate(-bearing)
  const cos = Math.cos(r);
  const sin = Math.sin(r);
  let minX = Infinity;
  let minY = Infinity;
  let maxX = -Infinity;
  let maxY = -Infinity;
  for (const [x, y] of points) {
    const sx = x * cos - y * sin;
    const sy = x * sin + y * cos;
    minX = Math.min(minX, sx);
    maxX = Math.max(maxX, sx);
    minY = Math.min(minY, sy);
    maxY = Math.max(maxY, sy);
  }
  const availW = Math.max(1, width - 2 * padding);
  const availH = Math.max(1, height - 2 * padding);
  const w = maxX - minX;
  const h = maxY - minY;
  const scale = Math.min(w > 0 ? availW / w : Infinity, h > 0 ? availH / h : Infinity);
  return { center: screenToLocal((minX + maxX) / 2, (minY + maxY) / 2, bearing), scale };
};
