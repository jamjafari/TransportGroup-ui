import { memo, useEffect, useRef } from 'react';

// ✅ نوار خودروهای پایین هر بخش (طرح banners-export): نوار ثابت تصاویر واقعی، یا خودروی متحرک
// («busRun»: اتوبوس شلوغ با دود اگزوز، «batoroRun»: موتور باتورو با پرچم و گرد و خاک).
// دود/گرد فقط وقتی نوار در دید و صفحه فعال است ساخته می‌شود؛ با prefers-reduced-motion هیچ.
const B = '/marketing/banners/';
const set = (name) => ({ src: `${B}${name}@1x.webp`, srcSet: `${B}${name}@1x.webp 1x, ${B}${name}@2x.webp 2x, ${B}${name}@3x.webp 3x` });

const rnd = (a, b) => a + Math.random() * (b - a);

const useRunEffects = (ref, dusty, k) => {
  useEffect(() => {
    const strip = ref.current;
    if (!strip) return undefined;
    // پرچم موج‌دار: برش‌های عمودی که هر کدام کمی دیرتر موج می‌خورند
    strip.querySelectorAll('.mk-run__flag').forEach((flag) => {
      if (flag.classList.contains('is-sliced')) return;
      const n = 20;
      const w = 40 / n;
      for (let i = 0; i < n; i += 1) {
        const slice = document.createElement('i');
        slice.style.cssText = `left:${i * w}px;width:${w + 0.1}px;background-position:${-i * w}px 0;--a:${(1.8 * (i + 1) / n).toFixed(2)}px;animation-delay:${(-i * 0.04).toFixed(2)}s`;
        flag.append(slice);
      }
      flag.classList.add('is-sliced');
    });
    if (typeof window === 'undefined' || window.matchMedia?.('(prefers-reduced-motion: reduce)').matches) return undefined;
    if (typeof Element === 'undefined' || !Element.prototype.animate) return undefined;

    const smoke = strip.querySelector('.mk-run__smoke');
    const source = strip.querySelector(dusty ? '.mk-run__wheel--rear' : '.mk-run__exhaust');
    const vehicle = strip.querySelector('.mk-run__drive');
    let visible = false;
    let tick = 0;
    const observer = typeof IntersectionObserver === 'undefined'
      ? null
      : new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; });
    observer?.observe(strip);

    const add = (className, css, frames, duration, easing) => {
      const el = document.createElement('div');
      el.className = className;
      el.style.cssText = css;
      smoke.append(el);
      el.animate(frames, { duration, easing }).onfinish = () => el.remove();
    };
    const puff = (x, y, back, big) => {
      const size = (big ? rnd(7, 10) : rnd(4, 7)) * k;
      const dx = back * rnd(4, big ? 18 : 11) * k;
      const dy = -rnd(6, big ? 24 : 16) * k;
      const grow = rnd(2.4, big ? 4.6 : 3.6);
      add(`mk-run__puff${Math.random() < 0.2 ? ' mk-run__puff--light' : ''}`,
        `left:${x - size / 2}px;top:${y - size / 2}px;width:${size}px;height:${size}px`,
        [
          { transform: 'translate(0,0) scale(.6)', opacity: 1 },
          { transform: `translate(${dx * 0.45}px,${dy * 0.35}px) scale(${grow * 0.6})`, opacity: 0.95, offset: 0.45 },
          { transform: `translate(${dx}px,${dy}px) scale(${grow})`, opacity: 0 },
        ], rnd(1500, big ? 2800 : 2200), 'cubic-bezier(.2,.6,.4,1)');
    };
    const dust = (x, y, back, big) => {
      const size = (big ? rnd(5, 8) : rnd(3, 5.5)) * k;
      const dx = back * rnd(6, big ? 22 : 14) * k;
      const dy = -rnd(2, big ? 11 : 7) * k;
      const grow = rnd(2, big ? 3.8 : 3);
      add(`mk-run__puff mk-run__puff--dust${Math.random() < 0.35 ? ' mk-run__puff--dust-light' : ''}`,
        `left:${x - size / 2}px;top:${y - size * 0.7}px;width:${size}px;height:${size}px`,
        [
          { transform: 'translate(0,0) scale(.5)', opacity: 0.9 },
          { transform: `translate(${dx * 0.5}px,${dy * 0.5}px) scale(${grow * 0.65})`, opacity: 0.7, offset: 0.4 },
          { transform: `translate(${dx}px,${dy}px) scale(${grow})`, opacity: 0 },
        ], rnd(900, big ? 1900 : 1400), 'cubic-bezier(.15,.7,.4,1)');
    };
    const grit = (x, y, back) => {
      const dx = back * rnd(5, 14);
      const up = rnd(3, 8);
      add('mk-run__grit', `left:${x}px;top:${y - 1.5}px`, [
        { transform: 'translate(0,0)', opacity: 1, easing: 'ease-out' },
        { transform: `translate(${dx * 0.5}px,${-up}px)`, offset: 0.45, easing: 'ease-in' },
        { transform: `translate(${dx}px,1px)`, opacity: 0.8 },
      ], rnd(380, 620));
    };

    const timer = setInterval(() => {
      if (!visible || document.hidden || !source || !vehicle || !smoke) return;
      const s = strip.getBoundingClientRect();
      const e = source.getBoundingClientRect();
      const b = vehicle.getBoundingClientRect();
      const back = e.left + e.width / 2 > b.left + b.width / 2 ? 1 : -1;
      if (dusty) {
        const x = e.left + e.width / 2 - s.left;
        const y = e.top + e.height / 2 - s.top + source.offsetHeight / 2;
        dust(x, y, back, false);
        if (Math.random() < 0.5) dust(x + back * rnd(1, 3), y, back, false);
        if (Math.random() < 0.6) grit(x, y, back);
        tick += 1;
        if (tick % 28 === 0) for (let i = 0; i < 3; i += 1) setTimeout(() => { dust(x + back * i * 2 * k, y, back, true); grit(x, y, back); }, i * 60);
        return;
      }
      const x = e.left - s.left;
      const y = e.top - s.top;
      puff(x, y, back, false);
      puff(x + back * rnd(0, 2), y - rnd(0, 2), back, false);
      tick += 1;
      if (tick % 2 === 0) puff(x, y - 1, back, false);
      if (tick % 36 === 0) for (let i = 0; i < 4; i += 1) setTimeout(() => puff(x + back * i * 2 * k, y - i * k, back, true), i * 50);
    }, 55);

    return () => {
      clearInterval(timer);
      observer?.disconnect();
    };
  }, [ref, dusty, k]);
};

const BusRun = () => {
  const ref = useRef(null);
  useRunEffects(ref, false, 1);
  const wheel = set('busrun-wheel');
  return (
    <div ref={ref} className="mk-strip mk-run mk-run--bus" aria-hidden="true">
      <div className="mk-run__smoke" />
      <div className="mk-run__drive">
        <div className="mk-run__turn">
          <div className="mk-run__shadow" />
          <div className="mk-run__body">
            <img className="mk-run__layer" {...set('busrun-body')} alt="" />
            <img className="mk-run__layer mk-run__crowd" {...set('busrun-crowd')} alt="" />
            <img className="mk-run__layer mk-run__rider" {...set('busrun-rider')} alt="" />
          </div>
          <img className="mk-run__wheel mk-run__wheel--front" {...wheel} alt="" />
          <img className="mk-run__wheel mk-run__wheel--rear" {...wheel} alt="" />
          <span className="mk-run__exhaust" />
        </div>
      </div>
    </div>
  );
};

const BatoroRun = () => {
  const ref = useRef(null);
  useRunEffects(ref, true, 0.8);
  const rim = set('batoro-rim');
  return (
    <div ref={ref} className="mk-strip mk-run mk-run--batoro" aria-hidden="true">
      <div className="mk-run__road" />
      <div className="mk-run__smoke" />
      <div className="mk-run__drive">
        <div className="mk-run__turn">
          <div className="mk-run__shadow" />
          <div className="mk-run__pole">
            <div className="mk-run__flag mk-run__flag--l" />
            <div className="mk-run__flag mk-run__flag--r" />
          </div>
          <div className="mk-run__body">
            <img className="mk-run__wheel mk-run__wheel--rear" {...rim} alt="" />
            <img className="mk-run__wheel mk-run__wheel--front" {...rim} alt="" />
            <img className="mk-run__layer" {...set('batoro-body')} alt="" />
          </div>
        </div>
      </div>
    </div>
  );
};

const VehicleStrip = ({ kind }) => {
  if (kind === 'busRun') return <BusRun />;
  if (kind === 'batoroRun') return <BatoroRun />;
  return <div className={`mk-strip mk-strip--${kind}`} aria-hidden="true" />;
};

export default memo(VehicleStrip);
