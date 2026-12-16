import { useEffect, useRef, useState } from 'react';
import { useMap } from 'react-leaflet';

import { ROAD_ZOOM } from './mapRotation';
import { fitPointsRotated, followPoint } from './mapView';

// خلاصه‌ی کوتاه نقاط (مسیر برنامه‌ریزی‌شده ممکن است هزاران نقطه باشد)
const pointsKey = (points) => {
  if (!points.length) return '';
  const first = points[0];
  const last = points[points.length - 1];
  return `${points.length}:${first[0]},${first[1]}:${last[0]},${last[1]}`;
};

// ✅ داخل <MapContainer>: نمای نقشه‌ی مسیر
// view: 'road' (زوم روی جاده، دنبال‌کردن here با نگاه به جلو) | 'overview' (کل مسیر: overview + here) | 'free' (کاربر نقشه را کشیده)
// seq: با هر لمس دوباره‌ی همان نما زیاد می‌شود تا نما دوباره اعمال شود
// در «road» بزرگ‌نمایی فقط بار اول ROAD_ZOOM می‌شود؛ بعد از آن بزرگ‌نمایی دستی (دو انگشت) حفظ می‌شود.
// در «overview» با عوض شدن جهت/اندازه/نقاط دوباره جا داده می‌شود، نه با هر به‌روزرسانی GPS (بزرگ‌نمایی دستی نپرد).
// insetBottom: ارتفاع لایه‌ی پایین نقشه (زمان/سرعت)؛ «کل مسیر» بالای آن جا داده می‌شود
// onUserMove: کاربر نقشه را کشید (Leaflet یا کشیدن چرخیده‌ی RotationController) ⇒ معمولاً view = 'free'
const MapViewController = ({
  view,
  seq = 0,
  here = null,
  bearing = 0,
  overview = [],
  frameRef,
  roadZoom = ROAD_ZOOM,
  maxFitZoom = 16,
  lookAhead = true,
  animate = true,
  insetBottom = 0,
  onUserMove,
}) => {
  const map = useMap();
  const last = useRef({ view: null, seq: null, zoomed: false, sig: null });
  const [size, setSize] = useState('');
  const hereKey = here ? `${here[0]},${here[1]}` : '';
  const overviewKey = pointsKey(overview);

  // اندازه‌ی قاب (تمام‌صفحه، چرخش گوشی) ⇒ نما دوباره اعمال شود
  useEffect(() => {
    const el = frameRef?.current ?? map.getContainer();
    if (typeof ResizeObserver === 'undefined' || !el) return undefined;
    const observer = new ResizeObserver(() => setSize(`${el.clientWidth}x${el.clientHeight}`));
    observer.observe(el);
    return () => observer.disconnect();
  }, [map, frameRef]);

  // وسط انیمیشن بزرگ‌نمایی دنبال‌کردن کنار گذاشته می‌شود (جابه‌جایی آن را قطع می‌کرد)؛ پایانش دوباره روی خودرو
  const [zoomTick, setZoomTick] = useState(0);
  useEffect(() => {
    const onZoomEnd = () => setZoomTick((value) => value + 1);
    map.on('zoomend', onZoomEnd);
    return () => map.off('zoomend', onZoomEnd);
  }, [map]);

  useEffect(() => {
    if (!onUserMove) return undefined;
    map.on('dragstart', onUserMove);
    return () => map.off('dragstart', onUserMove);
  }, [map, onUserMove]);

  useEffect(() => {
    const entering = last.current.view !== view || last.current.seq !== seq;
    if (entering) last.current = { view, seq, zoomed: false, sig: null };
    if (view === 'free') return;
    const frame = frameRef?.current;
    const point = hereKey ? here : null;

    if (view === 'road' && point) {
      if (map._animatingZoom) return;
      const zoom = last.current.zoomed ? map.getZoom() : Math.min(roadZoom, map.getMaxZoom());
      followPoint(map, point, bearing, frame, { zoom, lookAhead, animate: animate && last.current.zoomed });
      last.current.zoomed = true;
      return;
    }

    // کل مسیر (یا زوم روی جاده پیش از رسیدن اولین موقعیت)
    const sig = `${view}|${Math.round(bearing)}|${size}|${overviewKey}|${point ? 'here' : ''}`;
    if (last.current.sig === sig) return;
    last.current.sig = sig;
    const points = point ? [...overview, point] : overview;
    fitPointsRotated(map, points, bearing, frame, { maxZoom: maxFitZoom, insetBottom });
    // here/overview از سر گرفته می‌شوند؛ ارجاع آرایه‌ها عمداً در وابستگی‌ها نیست (کلیدها کافی‌اند)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [map, view, seq, hereKey, bearing, overviewKey, size, roadZoom, maxFitZoom, lookAhead, animate, insetBottom, frameRef, zoomTick]);

  return null;
};

export default MapViewController;
