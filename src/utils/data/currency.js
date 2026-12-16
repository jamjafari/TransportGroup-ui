import { getDateLocale } from './dateLocale';
import { formatNumber } from './formatNumber';

// ✅ واحد پول و نحوه‌ی نمایش آن (تنظیم سوپرادمین: /admin/currency؛ سرور: GET /api/currency-settings).
// مثل تقویم در سطح ماژول نگه داشته می‌شود، چون قالب‌بندی از داخل renderCell و تعریف ستون‌ها هم صدا زده می‌شود.
// فقط برچسب و قالب نمایش است: مبالغ همان‌طور که ثبت شده‌اند (واحد داخلی تومان) می‌مانند و تبدیل نمی‌شوند.
//
// دو نوع نمایش:
//   formatMoney / formatScaled / moneyUnit — مبالغ کلی (نمودار، شاخص، جدول، گزارش): با ضریب، مثلاً «۱٫۲۵ میلیون تومان»
//   formatMoneyExact / currencyName — مبلغ دقیق (ورود مبلغ، قیمت واحد، فاکتور و صورت‌حساب): «۳٬۰۰۰ تومان»

export const CURRENCY_DEFAULTS = Object.freeze({ nameFa: 'تومان', nameEn: 'Toman', displayScale: 1_000_000, displayDecimals: 2 });
export const CURRENCY_SCALES = [1, 1_000, 1_000_000, 1_000_000_000];
const STORAGE_KEY = 'tg_currency_settings';

const SCALE_NAMES = {
  1: { fa: '', en: '' },
  1000: { fa: 'هزار', en: 'thousand' },
  1000000: { fa: 'میلیون', en: 'million' },
  1000000000: { fa: 'میلیارد', en: 'billion' },
};

const sanitize = (value) => {
  const scale = Number(value?.displayScale);
  const decimals = Number(value?.displayDecimals);
  return {
    nameFa: String(value?.nameFa || '').trim() || CURRENCY_DEFAULTS.nameFa,
    nameEn: String(value?.nameEn || '').trim() || CURRENCY_DEFAULTS.nameEn,
    displayScale: CURRENCY_SCALES.includes(scale) ? scale : CURRENCY_DEFAULTS.displayScale,
    displayDecimals: Number.isInteger(decimals) && decimals >= 0 && decimals <= 3 ? decimals : CURRENCY_DEFAULTS.displayDecimals,
  };
};

const readCached = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    return raw ? sanitize(JSON.parse(raw)) : { ...CURRENCY_DEFAULTS };
  } catch {
    return { ...CURRENCY_DEFAULTS };
  }
};

let active = typeof window === 'undefined' ? { ...CURRENCY_DEFAULTS } : readCached();
let version = 0;
const listeners = new Set();

export const getCurrency = () => active;
export const getCurrencyVersion = () => version;
export const subscribeCurrency = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

// مقدار تازه از سرور (یا پس از ذخیره‌ی سوپرادمین)؛ اگر فرق داشت ذخیره و همه‌ی شنونده‌ها باخبر می‌شوند
export const setCurrency = (value) => {
  const next = sanitize(value);
  const changed = JSON.stringify(next) !== JSON.stringify(active);
  active = next;
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    /* حافظه‌ی مرورگر در دسترس نیست؛ مقدار فقط در همین بارگذاری می‌ماند */
  }
  if (changed) {
    version += 1;
    listeners.forEach((listener) => listener());
  }
  return changed;
};

const isFa = () => String(getDateLocale().numberLocale || 'fa').toLowerCase().startsWith('fa');

// نام واحد پول به زبان فعال («تومان» / «Toman»)
export const currencyName = () => (isFa() ? active.nameFa : active.nameEn);

// نام ضریب («میلیون» / «million»)؛ ضریب ۱ ⇒ خالی
export const scaleName = (scale = active.displayScale) => SCALE_NAMES[scale]?.[isFa() ? 'fa' : 'en'] ?? '';

// واحد مبالغ کلی: «میلیون تومان» / «million Toman» (ضریب ۱ ⇒ فقط نام پول)
export const moneyUnit = () => [scaleName(), currencyName()].filter(Boolean).join(' ');

// عدد با ضریب (برای محور نمودار و محاسبه)؛ گرد به رقم اعشار تنظیم‌شده
export const toScaled = (value, decimals = active.displayDecimals) => {
  const number = Number(value);
  if (!Number.isFinite(number)) return null;
  const factor = 10 ** decimals;
  return Math.round((number / active.displayScale) * factor) / factor;
};

// رقم اعشار برای مبلغ با ضریب: مبلغ کوچک‌تر از یک واحد ضریب (مثلاً ۲۰ هزار تومان = ۰٫۰۲ میلیون) صفر نشود
const fractionDigits = (scaled, decimals) => {
  const abs = Math.abs(scaled);
  if (abs === 0 || abs >= 1 || active.displayScale === 1) return decimals;
  return Math.min(6, Math.max(decimals, Math.ceil(-Math.log10(abs)) + 1));
};

// «۱٫۲۵» (بدون نام واحد؛ برای جدول‌هایی که واحد در عنوان ستون است)
export const formatScaled = (value, { decimals = active.displayDecimals } = {}) => {
  if (value === null || value === undefined || value === '' || !Number.isFinite(Number(value))) return '—';
  const scaled = Number(value) / active.displayScale;
  return formatNumber(scaled, { maximumFractionDigits: fractionDigits(scaled, decimals) });
};

// «۱٫۲۵ میلیون تومان»
export const formatMoney = (value, options) => {
  const text = formatScaled(value, options);
  return text === '—' ? text : `${text} ${moneyUnit()}`;
};

// «۳٬۰۰۰ تومان» — مبلغ دقیق بدون ضریب (گرد به عدد صحیح)
export const formatMoneyExact = (value) => {
  if (value === null || value === undefined || value === '' || !Number.isFinite(Number(value))) return '—';
  return `${formatNumber(Math.round(Number(value)))} ${currencyName()}`;
};

// سازگاری با کد قبلی: formatCurrency همان عدد با ضریب است (واحد در عنوان ستون/شاخص با moneyUnit())
export const formatCurrency = (value) => formatScaled(value);
