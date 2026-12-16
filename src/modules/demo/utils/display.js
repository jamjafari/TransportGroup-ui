import i18n from '@/i18n';

// زمان کوتاه (ساعت:دقیقه) به زبان رابط
export const shortTime = (value) => {
  if (!value) return '—';
  const english = i18n.language?.startsWith('en');
  return new Date(value).toLocaleTimeString(english ? 'en-GB' : 'fa-IR', { hour: '2-digit', minute: '2-digit' });
};

// فلش مسیر «مبدأ ← مقصد» در فارسی، «origin → destination» در انگلیسی
export const routeArrow = () => (i18n.language?.startsWith('en') ? '→' : '←');

// ✅ آهنگ حرکت در پیش‌نمایش اپ راننده: زمان دمو فشرده است (یک سفر ۱۰ تا ۱۸ دقیقه)،
// پس پیشرفت شبیه‌سازی به مقیاس یک سفر واقعی با سرعت میانگین نمایشی تبدیل می‌شود.
const DEMO_SPEEDS = [62, 58, 66, 55];
export const demoPace = (vehicle, index = 0, now = Date.now()) => {
  if (!vehicle) return null;
  const totalKm = Number(vehicle.distanceKm) || 0;
  const progress = Math.min(100, Math.max(0, Number(vehicle.progressPercentage) || 0)) / 100;
  const speed = DEMO_SPEEDS[index % DEMO_SPEEDS.length];
  const traveledKm = totalKm * progress;
  const elapsedMinutes = Math.round((traveledKm / speed) * 60);
  const remainingKm = totalKm - traveledKm;
  const ready = elapsedMinutes >= 5 && traveledKm >= 1;
  return {
    ready,
    reason: ready ? undefined : 'tooEarly',
    computedAt: now,
    elapsedMinutes,
    traveledKm,
    averageKmh: speed,
    remainingKm,
    remainingMinutes: ready ? Math.round((remainingKm / speed) * 60) : null,
    arrivalAt: null,   // ساعت رسیدن در دمو با زمان فشرده‌ی کارت مأموریت تناقض دارد ⇒ نمایش داده نمی‌شود
  };
};

// ✅ آهنگ حرکت مأموریت زنده‌ی دمو (همان عدد در قاب گوشی و نقشه‌ی کامل)
export const demoLivePace = (live, now = Date.now()) =>
  live ? demoPace(live, (parseInt(live.missionCode.slice(-2), 10) || 1) - 1, now) : null;
