// ✅ کارهای نما روی نمونه‌ی Leaflet (با در نظر گرفتن چرخش و قاب دیدنی که از ظرف بزرگ‌شده‌ی نقشه کوچک‌تر است)
import L from 'leaflet';

import { LOOK_AHEAD_SHARE, fitRotated, lookAheadOffset, screenToLocal } from './mapRotation';

// اندازه‌ی بخش دیدنی: قاب ثابت (اگر هست)، وگرنه خود ظرف نقشه
export const visibleSize = (map, frame) => {
  if (frame && frame.clientWidth > 0) return { w: frame.clientWidth, h: frame.clientHeight };
  const size = map.getSize();
  return { w: size.x, h: size.y };
};

// جا دادن نقاط [lat, lng] در قاب دیدنی با چرخش فعلی؛ insetBottom: ارتفاع لایه‌ی پایین نقشه (مثلاً زمان و سرعت) که نباید رویش بیفتد
export const fitPointsRotated = (map, latLngs, bearing, frame, { padding = 28, maxZoom = 16, animate = false, insetBottom = 0 } = {}) => {
  const points = latLngs.filter(Boolean);
  if (points.length === 0) return;
  const { w, h: frameH } = visibleSize(map, frame);
  const inset = Math.min(Math.max(0, insetBottom), frameH / 2);
  const h = frameH - inset;
  if (!(w > 0 && h > 0)) return;
  const z0 = map.getZoom();
  const fit = fitRotated(points.map((p) => {
    const q = map.project(L.latLng(p), z0);
    return [q.x, q.y];
  }), bearing, w, h, padding);
  const snap = map.options.zoomSnap;
  let zoom = Number.isFinite(fit.scale) ? z0 + Math.log2(fit.scale) : maxZoom;
  if (snap > 0) zoom = Math.floor(zoom / snap + 1e-9) * snap;
  zoom = Math.max(map.getMinZoom(), Math.min(zoom, maxZoom, map.getMaxZoom()));
  // بخش آزاد بالای لایه‌ی پایین است ⇒ مرکز نقشه inset/2 پایین‌تر از مرکز نقاط (به مقیاس بزرگ‌نمایی تازه)
  const [ox, oy] = screenToLocal(0, inset / 2, bearing).map((v) => v / 2 ** (zoom - z0));
  const center = map.unproject(L.point(fit.center[0] + ox, fit.center[1] + oy), z0);
  map.setView(center, zoom, { animate });
};

// دنبال‌کردن خودرو: با lookAhead خودرو پایین‌تر از مرکز و جلوی راه (بالای صفحه) بیشتر دیده می‌شود
export const followPoint = (map, point, bearing, frame, { zoom, lookAhead = true, animate = true } = {}) => {
  const z = zoom ?? map.getZoom();
  const p = map.project(L.latLng(point), z);
  const [dx, dy] = lookAhead ? lookAheadOffset(bearing, visibleSize(map, frame).h * LOOK_AHEAD_SHARE) : [0, 0];
  map.setView(map.unproject(L.point(p.x + dx, p.y + dy), z), z, { animate });
};
