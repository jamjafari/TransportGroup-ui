import { getCurrentLocale } from '@/i18n';
import { formatNumber } from '@/utils';

// ✅ ماه‌های پنل بازاریاب در تقویم فعال (فارسی ⇐ شمسی، انگلیسی ⇐ میلادی)؛ سرور نام ماه و سال را می‌فرستد
export const activeCalendar = () => getCurrentLocale().calendar;

export const monthLabel = (point, t, withYear = true) => {
  if (!point?.monthName) return point?.month ?? '';
  const name = t(point.monthName);
  return withYear ? `${name} ${formatNumber(point.year, { useGrouping: false })}` : name;
};
