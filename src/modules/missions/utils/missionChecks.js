// ✅ ارزیابی خودرو، راننده و تاریخ‌های مأموریت (توابع خالص؛ فرم و تست‌ها از همین استفاده می‌کنند).
// همان قاعده‌ای که سرور هنگام ذخیره بررسی می‌کند (MissionAvailability / EnsureResourcesAvailableAsync).

export const VEHICLE_STATUS_ACTIVE = 1; // Domain/Enums/VehicleStatus.cs

const DAY = 24 * 60 * 60 * 1000;
export const OLD_START_DAYS = 30; // شروع بیش از این تعداد روز پیش ⇐ هشدار
export const LONG_MISSION_DAYS = 30; // مأموریت طولانی‌تر از این ⇐ هشدار
export const FAR_FUTURE_DAYS = 365; // شروع بیش از یک سال بعد ⇐ هشدار

// روز تقویمی تاریخ. تاریخ‌چین نیمه‌شب UTC می‌دهد و سرور «...T00:00:00» (وقت محلی)؛ هر دو همان روز را می‌دهند.
export const toDay = (value) => {
  if (!value) return null;
  const d = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(d.getTime())) return null;
  const utcMidnight = d.getUTCHours() === 0 && d.getUTCMinutes() === 0;
  return utcMidnight
    ? new Date(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate())
    : new Date(d.getFullYear(), d.getMonth(), d.getDate());
};

const pad = (n) => String(n).padStart(2, '0');
export const toIsoDay = (value) => {
  const d = toDay(value);
  return d ? `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}` : null;
};

const daysBetween = (a, b) => Math.round((toDay(b) - toDay(a)) / DAY);

// تاریخ بازگشت قبل از رفت ⇐ احتمالاً جابه‌جا وارد شده‌اند
export const datesSwapped = (startDate, endDate) => {
  const s = toDay(startDate);
  const e = toDay(endDate);
  return Boolean(s && e && e < s);
};

// فقط خودروهای «فعال» که در بازه درگیر مأموریت دیگری نیستند. خودروی انتخاب‌شده‌ی فعلی همیشه می‌ماند
// تا فیلد در ویرایش خالی دیده نشود (خطایش جداگانه نمایش داده می‌شود).
export const selectableVehicles = (vehicles, busyIds, selectedId) =>
  vehicles.filter(
    (v) => v.id === selectedId || (v.status === VEHICLE_STATUS_ACTIVE && !busyIds.has(v.id)),
  );

export const selectableDrivers = (drivers, busyIds, selectedId) =>
  drivers.filter((d) => d.id === selectedId || (d.isActive && !busyIds.has(d.id)));

// چرا خودرو/راننده‌ی انتخاب‌شده قابل قبول نیست (یا null)
export const vehicleProblem = (vehicle, busy) => {
  if (!vehicle) return null;
  if (busy) return { key: 'این خودرو در این بازه در مأموریت {{code}} است', params: { code: busy.missionCode } };
  if (vehicle.status !== VEHICLE_STATUS_ACTIVE) return { key: 'این خودرو فعال نیست (در تعمیر، غیرفعال یا فروخته‌شده)' };
  return null;
};

export const driverProblem = (driver, busy) => {
  if (!driver) return null;
  if (busy) return { key: 'این راننده در این بازه در مأموریت {{code}} است', params: { code: busy.missionCode } };
  if (!driver.isActive) return { key: 'این راننده غیرفعال است' };
  return null;
};

// هشدارهای غیرمسدودکننده (ذخیره ممکن است، ولی احتمالاً اشتباه تایپی است)
export const missionWarnings = ({ startDate, endDate, driver, today = new Date() }) => {
  const warnings = [];
  const start = toDay(startDate);
  if (!start) return warnings;

  const ago = daysBetween(start, today);
  if (ago > OLD_START_DAYS) warnings.push({ key: 'تاریخ شروع {{days}} روز پیش است؛ اگر مأموریت گذشته ثبت نمی‌کنید، تاریخ را بررسی کنید', params: { days: ago } });
  if (-ago > FAR_FUTURE_DAYS) warnings.push({ key: 'تاریخ شروع بیش از یک سال بعد است؛ سال را بررسی کنید' });

  const end = toDay(endDate);
  if (end && end >= start) {
    const length = daysBetween(start, end);
    if (length > LONG_MISSION_DAYS) warnings.push({ key: 'مأموریت {{days}} روزه است؛ تاریخ بازگشت را بررسی کنید', params: { days: length } });
  }

  const licence = toDay(driver?.licenseExpireDate);
  if (licence && licence < (end && end >= start ? end : start)) {
    warnings.push({ key: 'اعتبار گواهینامه‌ی این راننده پیش از پایان مأموریت تمام می‌شود' });
  }

  return warnings;
};
