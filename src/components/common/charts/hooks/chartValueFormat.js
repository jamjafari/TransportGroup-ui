import { formatMoney, formatNumber, formatScaled, moneyUnit } from '@/utils';

// ✅ قالب عددهای نمودار: همه گرد (بدون اعشار طولانی)؛ مبالغ با ضریب و نام واحد پول (تنظیم سوپرادمین، پیش‌فرض میلیون تومان).
// money: کل نمودار پولی است؛ یا روی هر سری { money: true } (نمودار ترکیبی مبلغ + تعداد)

const finite = (value) => value !== null && value !== undefined && value !== '' && Number.isFinite(Number(value));

// عدد غیرپولی: کوچک با حداکثر یک رقم اعشار، بزرگ بدون اعشار و از ده هزار به بالا کوتاه («۱۲ هزار»)
export const formatChartNumber = (value, { compact = false } = {}) => {
  if (!finite(value)) return value;
  const number = Number(value);
  const abs = Math.abs(number);
  if (compact && abs >= 10_000) return formatNumber(number, { notation: 'compact', maximumFractionDigits: 1 });
  return formatNumber(number, { maximumFractionDigits: abs >= 100 ? 0 : 1 });
};

// برچسب محور: پول با ضریب (عدد کوتاه گرد)، بقیه کوتاه
export const chartTickFormatter = (money) => (value) =>
  !finite(value) ? value : money ? formatScaled(value, { decimals: 1 }) : formatChartNumber(value, { compact: true });

// مقدار راهنما (tooltip)
export const formatChartValue = (value, money) =>
  !finite(value) ? value : money ? formatMoney(value) : formatChartNumber(value);

// سری‌های پولی بر اساس dataKey
export const moneyKeys = (series = [], money = false) =>
  new Set(series.filter((item) => money || item.money).map((item) => item.name));

// formatter راهنمای recharts: (value, name, item) ⇒ [متن مقدار، نام]
export const tooltipFormatter = (keys) => (value, name, item) => [formatChartValue(value, keys.has(item?.dataKey)), name];

// برچسب واحد بالای نمودار پولی
export const chartMoneyUnit = () => moneyUnit();
