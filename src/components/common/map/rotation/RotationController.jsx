import { useEffect, useRef } from 'react';
import { useMap } from 'react-leaflet';
import L from 'leaflet';

import { normalizeDeg, pointerAngle, screenToLocal } from './mapRotation';

const TWIST_START_DEG = 10;     // پیش از این مقدار، دو انگشت فقط بزرگ‌نمایی است (چرخش ناخواسته نه)
const SHIFT_DRAG_DEG_PER_PX = 0.4;
const PAN_START_PX = 3;

const isControl = (target) => target?.closest?.('.leaflet-control, .leaflet-popup, .tg-map-overlay');

// Leaflet مختصات رویداد را با getBoundingClientRect ظرف می‌خواند که زیر چرخش CSS غلط است؛
// اینجا از مرکز قاب ثابت و با چرخش معکوس حساب می‌شود (کلیک، چرخ موس، دوبار لمس، بزرگ‌نمایی دو انگشتی). خروجی: برگرداندن
const installContainerPointPatch = (map, state, frameRef) => {
  const original = map.mouseEventToContainerPoint;
  map.mouseEventToContainerPoint = function patched(e) {
    const frame = frameRef?.current;
    if (!state.current.active || !frame) return original.call(this, e);
    const rect = frame.getBoundingClientRect();
    const [x, y] = screenToLocal(
      e.clientX - (rect.left + rect.width / 2),
      e.clientY - (rect.top + rect.height / 2),
      state.current.bearing,
    );
    const s = this.getSize();
    return L.point(x + s.x / 2, y + s.y / 2);
  };
  // کشیدن جعبه‌ای با Shift کنار گذاشته می‌شود (Shift + کشیدن = چرخاندن)
  map.boxZoom?.disable();
  return () => {
    map.mouseEventToContainerPoint = original;
  };
};

// کنترل‌های Leaflet (بزرگ‌نمایی، منبع نقشه) به قاب ثابت منتقل می‌شوند تا با نقشه نچرخند و از گوشه‌ی ظرف بزرگ‌شده بیرون نیفتند
const moveControlsToFrame = (map, frame) => {
  const controls = map._controlContainer;
  if (frame && controls && controls.parentNode !== frame) frame.appendChild(controls);
};

// ✅ صف بزرگ‌نمایی: Leaflet لمس دکمه‌ی +/− را وسط انیمیشن ۲۵۰ میلی‌ثانیه‌ای نادیده می‌گیرد (سه لمس سریع = دو پله).
// اینجا هر لمس یک پله به مقصد اضافه می‌کند و پس از پایان انیمیشن اعمال می‌شود. خروجی: برگرداندن
const installZoomQueue = (map) => {
  const original = { zoomIn: map.zoomIn, zoomOut: map.zoomOut };
  let target = null;
  const clamp = (z) => Math.max(map.getMinZoom(), Math.min(map.getMaxZoom(), z));
  const step = (delta, options) => {
    const base = target ?? (map._animatingZoom ? map._animateToZoom : map.getZoom());
    target = clamp(base + (delta ?? map.options.zoomDelta));
    if (!map._animatingZoom) map.setZoom(target, options);
    return map;
  };
  const onZoomEnd = () => {
    if (target != null && !map._animatingZoom && Math.abs(target - map.getZoom()) > 1e-6) map.setZoom(target);
    else target = null;
  };
  map.zoomIn = function zoomIn(delta, options) { return step(Math.abs(delta ?? this.options.zoomDelta), options); };
  map.zoomOut = function zoomOut(delta, options) { return step(-Math.abs(delta ?? this.options.zoomDelta), options); };
  map.on('zoomend', onZoomEnd);
  return () => {
    map.zoomIn = original.zoomIn;
    map.zoomOut = original.zoomOut;
    map.off('zoomend', onZoomEnd);
  };
};

// ✅ داخل <MapContainer>: Leaflet از چرخش CSS ظرف خبر ندارد؛ این بخش
// ۱) مختصات کلیک/چرخ موس/بزرگ‌نمایی دو انگشتی را با چرخش اصلاح می‌کند (mouseEventToContainerPoint)،
// ۲) وقتی نقشه چرخیده، کشیدن نقشه را خودش انجام می‌دهد (جهت کشیدن روی صفحه = جهت حرکت نقشه)،
// ۳) چرخاندن با دو انگشت (پیچاندن) و در رایانه با Shift + کشیدن را به onBearingChange می‌دهد.
// frameRef: قاب بیرونی (چرخیده نیست)؛ active: ظرف بزرگ‌شده/چرخان است
// pannable=false: نقشه‌ی ثابت (نقشه‌ی آفلاین دمو) — فقط چرخش، بدون جابه‌جایی
const RotationController = ({ bearing = 0, active = false, frameRef, onBearingChange, rotatable = true, pannable = true }) => {
  const map = useMap();
  const state = useRef({ bearing, active, onBearingChange, rotatable });
  useEffect(() => {
    state.current = { bearing, active, onBearingChange, rotatable, pannable };
  }, [bearing, active, onBearingChange, rotatable, pannable]);

  // ۱) مختصات رویداد ⇒ نقطه‌ی ظرف نقشه
  useEffect(() => installContainerPointPatch(map, state, frameRef), [map, frameRef]);

  useEffect(() => moveControlsToFrame(map, frameRef?.current), [map, frameRef]);

  useEffect(() => installZoomQueue(map), [map]);

  // ۲) کشیدن داخلی Leaflet فقط وقتی نقشه نچرخیده
  useEffect(() => {
    if (!map.dragging) return;
    if (active || !pannable) map.dragging.disable();
    else map.dragging.enable();
  }, [map, active, pannable]);

  // ۲ و ۳) اشاره‌گرها
  useEffect(() => {
    const container = map.getContainer();
    const pointers = new Map();
    let gesture = null;

    const begin = () => {
      const list = [...pointers.values()];
      if (list.length >= 2 && state.current.rotatable) {
        gesture = { type: 'twist', start: pointerAngle(list[0], list[1]), bearing: state.current.bearing, started: false };
      } else if (list.length === 1) {
        const p = list[0];
        gesture = p.shift && state.current.rotatable
          ? { type: 'shift', x: p.x, bearing: state.current.bearing }
          : { type: 'pan', x: p.x, y: p.y, moved: false };
      } else gesture = null;
    };

    const onMove = (e) => {
      if (!pointers.has(e.pointerId)) return;
      pointers.set(e.pointerId, { ...pointers.get(e.pointerId), x: e.clientX, y: e.clientY });
      if (!gesture) return;
      const list = [...pointers.values()];
      if (gesture.type === 'twist' && list.length >= 2) {
        const delta = pointerAngle(list[0], list[1]) - gesture.start;
        const wrapped = ((delta + 540) % 360) - 180;
        if (!gesture.started && Math.abs(wrapped) < TWIST_START_DEG) return;
        gesture.started = true;
        // پیچاندن ساعت‌گرد ⇒ محتوا ساعت‌گرد ⇒ bearing کم می‌شود
        state.current.onBearingChange?.(normalizeDeg(gesture.bearing - wrapped), { user: true });
      } else if (gesture.type === 'shift') {
        state.current.onBearingChange?.(normalizeDeg(gesture.bearing - (e.clientX - gesture.x) * SHIFT_DRAG_DEG_PER_PX), { user: true });
        e.preventDefault();
      } else if (gesture.type === 'pan' && state.current.active && state.current.pannable !== false) {
        const dx = e.clientX - gesture.x;
        const dy = e.clientY - gesture.y;
        if (!gesture.moved && Math.hypot(dx, dy) < PAN_START_PX) return;
        if (!gesture.moved) {
          gesture.moved = true;
          map.fire('dragstart');
        }
        const [lx, ly] = screenToLocal(dx, dy, state.current.bearing);
        map.panBy([-lx, -ly], { animate: false });
        gesture.x = e.clientX;
        gesture.y = e.clientY;
      }
    };

    const onUp = (e) => {
      if (!pointers.delete(e.pointerId)) return;
      if (gesture?.type === 'pan' && gesture.moved) map.fire('dragend');
      begin();
      if (pointers.size === 0) {
        document.removeEventListener('pointermove', onMove);
        document.removeEventListener('pointerup', onUp);
        document.removeEventListener('pointercancel', onUp);
      }
    };

    const onDown = (e) => {
      if (isControl(e.target) || (e.pointerType === 'mouse' && e.button !== 0)) return;
      if (pointers.size === 0) {
        document.addEventListener('pointermove', onMove);
        document.addEventListener('pointerup', onUp);
        document.addEventListener('pointercancel', onUp);
      }
      pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, shift: e.shiftKey });
      begin();
      if (gesture?.type === 'shift') e.preventDefault();
    };

    container.addEventListener('pointerdown', onDown);
    return () => {
      container.removeEventListener('pointerdown', onDown);
      document.removeEventListener('pointermove', onMove);
      document.removeEventListener('pointerup', onUp);
      document.removeEventListener('pointercancel', onUp);
    };
  }, [map]);

  // اندازه‌ی ظرف با بزرگ/کوچک شدن قاب عوض می‌شود؛ Leaflet باید دوباره بخواند (مرکز نقشه ثابت می‌ماند)
  useEffect(() => {
    const timer = setTimeout(() => map.invalidateSize(), 0);
    return () => clearTimeout(timer);
  }, [map, active]);

  return null;
};

export default RotationController;
