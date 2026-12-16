// ✅ توابع خالص دمو (بدون React، قابل تست)

// ---------- دریافت دوره‌ای ----------
// فقط یک تایمر فعال دارد؛ درخواست بعدی پس از پایان درخواست قبلی زمان‌بندی می‌شود،
// پس درخواست‌ها روی هم انباشته نمی‌شوند. خطا polling را متوقف نمی‌کند.
export const createPoller = ({
  fetch,
  onData,
  onError,
  intervalMs,
  isHidden = () => false,
  setTimer = setTimeout,
  clearTimer = clearTimeout,
}) => {
  let timer = null;
  let stopped = true;
  let inFlight = false;
  let currentInterval = intervalMs;

  const schedule = () => {
    if (stopped) return;
    if (timer !== null) clearTimer(timer);
    timer = setTimer(tick, currentInterval);
  };

  async function tick() {
    timer = null;
    if (stopped) return;
    if (isHidden() || inFlight) {
      schedule();
      return;
    }

    inFlight = true;
    try {
      const result = await fetch();
      if (!stopped) {
        const next = onData?.(result);
        if (typeof next === 'number' && next > 0) currentInterval = next;
      }
    } catch (err) {
      if (!stopped) onError?.(err);
    } finally {
      inFlight = false;
      schedule();
    }
  }

  return {
    start() {
      if (!stopped) return;
      stopped = false;
      tick();
    },
    stop() {
      stopped = true;
      if (timer !== null) clearTimer(timer);
      timer = null;
    },
    // دریافت فوری (مثلاً بعد از توقف/ادامه یا برگشت به تب)
    refresh() {
      if (stopped) return;
      if (timer !== null) clearTimer(timer);
      timer = null;
      tick();
    },
    get pending() {
      return timer !== null;
    },
  };
};

// ---------- درون‌یابی موقعیت ----------
export const lerpPosition = ([lat1, lng1], [lat2, lng2], t) => {
  const k = Math.min(1, Math.max(0, t));
  return [lat1 + (lat2 - lat1) * k, lng1 + (lng2 - lng1) * k];
};

export const toLatLng = (point) =>
  point ? [Number(point.latitude), Number(point.longitude)] : null;

export const googleMapsUrl = (point) => {
  const [lat, lng] = Array.isArray(point) ? point : toLatLng(point);
  return `https://www.google.com/maps?q=${lat.toFixed(5)},${lng.toFixed(5)}`;
};

// ---------- برچسب و رنگ وضعیت‌ها (کلید ترجمه = متن فارسی) ----------
export const VEHICLE_STATUS = {
  Available: { label: 'آماده', color: 'success' },
  OnMission: { label: 'در مأموریت', color: 'info' },
  UnderMaintenance: { label: 'در تعمیر', color: 'warning' },
  Inactive: { label: 'غیرفعال', color: 'default' },
};

export const DRIVER_STATUS = {
  Available: { label: 'آماده', color: 'success' },
  OnMission: { label: 'در مأموریت', color: 'info' },
  OffDuty: { label: 'خارج از شیفت', color: 'default' },
  OnLeave: { label: 'در مرخصی', color: 'warning' },
};

export const MISSION_STATUS = {
  InProgress: { label: 'در حال حرکت', color: 'info' },
  Arrived: { label: 'رسیده به مقصد', color: 'success' },
};

export const REPAIR_STATUS = {
  InProgress: { label: 'در حال انجام', color: 'warning' },
  WaitingForParts: { label: 'در انتظار قطعه', color: 'info' },
  Delayed: { label: 'با تأخیر', color: 'error' },
  Completed: { label: 'تکمیل‌شده', color: 'success' },
};

export const COMPLIANCE_STATUS = {
  Valid: { label: 'معتبر', color: 'success' },
  ExpiringSoon: { label: 'نزدیک به انقضا', color: 'warning' },
  Expired: { label: 'منقضی', color: 'error' },
  Missing: { label: 'ثبت نشده', color: 'default' },
};

export const statusOf = (map, key) => map[key] || { label: key || '—', color: 'default' };

// هر مأموریت یک رنگ ثابت (همان رنگ‌های نقشه‌ی داشبورد)
export const MISSION_COLORS = ['#e6194b', '#3cb44b', '#4363d8', '#f58231', '#911eb4', '#42a5a6'];

export const colorForIndex = (index) => MISSION_COLORS[index % MISSION_COLORS.length];
