import { useEffect, useRef, useState } from 'react';
import { Box } from '@mui/material';

import { shortestDelta } from './mapRotation';

// ✅ قاب نقشه‌ی چرخان (بدون افزونه‌ی بیرونی): ظرف نقشه به اندازه‌ی قطر قاب بزرگ و با CSS به اندازه‌ی ‎-bearing‎ چرخانده می‌شود
// تا گوشه‌ها خالی نمانند. لایه‌های روی نقشه (دکمه‌ها، قطب‌نما) در children و بیرون از بخش چرخان‌اند.
// map: خود <MapContainer> (همراه <RotationController> درونش). active: ظرف بزرگ بماند حتی وقتی bearing صفر است
// (مثلاً حالت «جهت حرکت» که مدام از صفر رد می‌شود) تا اندازه‌ی نقشه پشت سر هم عوض نشود.
// dir: جهت لایه‌های روی نقشه (پیش‌فرض ltr مثل اپ راننده؛ null ⇒ جهت صفحه). خود نقشه همیشه ltr است
const RotatableMapFrame = ({ bearing = 0, active, map, children, sx, frameRef, dir = 'ltr' }) => {
  const outerRef = useRef(null);
  const [size, setSize] = useState(null);
  // زاویه‌ی پیوسته برای نمایش: از ۳۵۹ به ۱ از راه کوتاه (۲ درجه) می‌چرخد، نه یک دور کامل برعکس
  const [shown, setShown] = useState({ target: bearing, angle: bearing });
  if (shown.target !== bearing) setShown({ target: bearing, angle: shown.angle + shortestDelta(shown.angle, bearing) });

  useEffect(() => {
    const el = outerRef.current;
    if (!el) return undefined;
    const measure = () => setSize({ w: el.clientWidth, h: el.clientHeight });
    measure();
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(measure) : null;
    observer?.observe(el);
    return () => observer?.disconnect();
  }, []);

  const enlarged = (active ?? Math.abs(bearing) > 0.01) && size && size.w > 0;
  const d = enlarged ? Math.ceil(Math.hypot(size.w, size.h)) + 2 : 0;

  return (
    <Box
      ref={(el) => {
        outerRef.current = el;
        if (frameRef) frameRef.current = el;
      }}
      dir={dir ?? undefined}
      className={enlarged ? 'tg-map-rotated' : undefined}
      style={{ '--tg-map-counter': `${shown.angle}deg` }}
      sx={{
        position: 'relative',
        overflow: 'hidden',
        // کشیدن داخلی Leaflet در حالت چرخیده خاموش است؛ بدون این، مرورگر گوشی کشیدن تک‌انگشتی را اسکرول صفحه می‌گیرد
        '& .leaflet-container': { touchAction: 'none' },
        // کنترل‌های Leaflet بیرون از .leaflet-container (RotationController) — همان قلم پیش‌فرض Leaflet
        '& > .leaflet-control-container': { font: '12px/1.5 "Helvetica Neue", Arial, Helvetica, sans-serif' },
        '& > .leaflet-control-container a': { color: '#0078A8' },
        '& > .leaflet-control-container .leaflet-bar a': { color: 'black' },
        // نشانه‌ها (سنجاق‌ها، برچسب‌ها) با چرخش نقشه وارونه نشوند؛ نشانه‌ی جهت‌دار (پیکان خودرو) با tg-keep-rotation مستثنا است
        '&.tg-map-rotated .leaflet-marker-icon:not(.tg-keep-rotation) > *, &.tg-map-rotated .leaflet-popup-content, &.tg-map-rotated .leaflet-tooltip': {
          rotate: 'var(--tg-map-counter)',
          transformOrigin: 'var(--tg-counter-origin, 50% 50%)',
          transition: 'rotate 0.35s ease-out',
        },
        ...sx,
      }}
    >
      <Box
        dir="ltr"
        sx={
          enlarged
            ? {
                position: 'absolute',
                width: d,
                height: d,
                left: (size.w - d) / 2,
                top: (size.h - d) / 2,
                transform: `rotate(${-shown.angle}deg)`,
                transition: 'transform 0.35s ease-out',
              }
            : { position: 'absolute', inset: 0 }
        }
      >
        {map}
      </Box>
      {children}
    </Box>
  );
};

export default RotatableMapFrame;
