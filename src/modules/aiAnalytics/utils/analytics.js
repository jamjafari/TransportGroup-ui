// ✅ توابع خالص تحلیل هوشمند (بدون React) تا با Vitest تست شوند

// تاریخ ⇐ "yyyy-MM-dd" (تاریخ‌های انتخاب‌گر نیمه‌شب UTC هستند؛ بخش تاریخ UTC همان روز انتخاب‌شده است)
export const toQueryDate = (value) => {
  if (!value) return null;
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return date.toISOString().slice(0, 10);
};

const utcToday = (now = new Date()) => new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));

const addDays = (date, days) => new Date(date.getTime() + days * 86400000);

// بازه‌های آماده؛ مقدار تاریخ‌ها همان قالب انتخاب‌گر تاریخ (نیمه‌شب UTC)
export const PERIOD_PRESETS = [
  { id: '7d', label: '۷ روز اخیر', days: 7 },
  { id: '30d', label: '۳۰ روز اخیر', days: 30 },
  { id: '90d', label: '۹۰ روز اخیر', days: 90 },
  { id: '365d', label: 'یک سال اخیر', days: 365 },
];

export const presetRange = (presetId, now = new Date()) => {
  const preset = PERIOD_PRESETS.find((p) => p.id === presetId) ?? PERIOD_PRESETS[1];
  const to = utcToday(now);
  return { from: addDays(to, -(preset.days - 1)), to };
};

export const rangeToParams = (range, vehicleId) => {
  const params = {};
  const from = toQueryDate(range?.from);
  const to = toQueryDate(range?.to);
  if (from) params.from = from;
  if (to) params.to = to;
  if (vehicleId) params.vehicleId = vehicleId;
  return params;
};

// شناسه‌ی یکتای هر سؤال (هدر Idempotency-Key) تا ارسال دوباره‌ی همان سؤال مصرف تکراری ثبت نکند
export const newIdempotencyKey = () =>
  typeof crypto !== 'undefined' && crypto.randomUUID
    ? crypto.randomUUID()
    : `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 12)}`;

// واحد ارقام پشتیبان ⇐ پسوند نمایشی (کلید ترجمه)
export const UNIT_SUFFIX = {
  // مبالغ (کد «rial» از سرور؛ مقدار به واحد داخلی): نمایش با تنظیم واحد پول ⇒ format.js و isMoneyUnit
  rial: 'ریال',
  rialPerKm: 'ریال/کیلومتر',
  km: 'کیلومتر',
  liters: 'لیتر',
  l100km: 'لیتر/۱۰۰ کیلومتر',
  percent: '٪',
  hours: 'ساعت',
  mb: 'مگابایت',
  count: '',
};

export const isMoneyUnit = (unit) => unit === 'rial';

export const metricDigits = (unit) => {
  if (unit === 'percent' || unit === 'l100km' || unit === 'hours') return 2;
  return unit === 'mb' ? 1 : 0;
};

// برچسب نوع عدد: واقعی / تقریبی / قاعده‌محور (هشدار قاعده‌محور پیش‌بینی نیست)
export const BASIS_LABEL = {
  Actual: 'داده‌ی ثبت‌شده',
  Estimate: 'تقریبی',
  RuleBased: 'مبتنی بر قاعده',
};

export const SEVERITY_COLOR = { error: 'error', warning: 'warning', info: 'info' };

export const severityOrder = (severity) => ({ error: 0, warning: 1 })[severity] ?? 2;

export const sortAlerts = (items = []) =>
  [...items].sort(
    (a, b) =>
      severityOrder(a.severity) - severityOrder(b.severity) ||
      (a.remainingDays ?? Number.MAX_SAFE_INTEGER) - (b.remainingDays ?? Number.MAX_SAFE_INTEGER),
  );

// ✅ نمودار فقط از داده‌ی سرور: سری بدون هیچ مقدار عددی غیرصفر ⇒ نمودار نمایش داده نمی‌شود
export const hasChartData = (chart) =>
  !!chart?.categories?.length &&
  (chart.series ?? []).some((s) => (s.data ?? []).some((v) => typeof v === 'number' && v !== 0));

// MonthlyValueDto[] (جدیدترین اول) ⇐ ورودی BarChart/LineChart
export const monthlyToChart = (monthly = [], seriesName, secondaryName) => {
  const series = [{ name: seriesName, data: monthly.map((m) => Number(m.value) || 0) }];
  if (secondaryName) series.push({ name: secondaryName, data: monthly.map((m) => Number(m.secondaryValue) || 0) });
  return { categories: monthly.map((m) => m.name), series };
};

export const quotaColor = (quota) => {
  if (!quota) return 'primary';
  if (quota.exhausted) return 'error';
  if (quota.warning) return 'warning';
  return 'success';
};

export const formatBytes = (bytes) => {
  const value = Number(bytes) || 0;
  if (value >= 1024 ** 3) return { value: value / 1024 ** 3, unit: 'GB' };
  if (value >= 1024 ** 2) return { value: value / 1024 ** 2, unit: 'MB' };
  if (value >= 1024) return { value: value / 1024, unit: 'KB' };
  return { value, unit: 'B' };
};

// علت استفاده‌نشدن از مدل ⇐ پیام (کلید ترجمه)
export const providerReasonText = (reason) => {
  switch (reason) {
    case 'service-not-configured':
    case 'not-configured':
    case 'no-provider':
      return 'مدل هوش مصنوعی هنوز تنظیم نشده است.';
    case 'connection-failed':
    case 'service-unreachable':
      return 'مدل هوش مصنوعی در دسترس نیست.';
    case 'timeout':
    case 'service-timeout':
      return 'پاسخ مدل هوش مصنوعی بیش از حد طول کشید.';
    case 'circuit-open':
      return 'مدل هوش مصنوعی موقتاً به‌خاطر خطاهای پیاپی کنار گذاشته شده است.';
    case 'context-too-large':
      return 'حجم داده برای مدل محلی زیاد بود.';
    case 'invalid-response':
    case 'refused':
      return 'پاسخ مدل قابل استفاده نبود.';
    case 'unsupported-capability':
      return 'مدل تنظیم‌شده از این زبان پشتیبانی نمی‌کند.';
    default:
      return 'مدل هوش مصنوعی پاسخ نداد.';
  }
};

export const SAMPLE_QUESTIONS = [
  'وضعیت عملیاتی ناوگان را خلاصه کن.',
  'چرا هزینه‌های تعمیر این ماه افزایش یافت؟',
  'کدام خودروها بیشترین هزینه‌ی عملیاتی را دارند؟',
  'کدام خودروها به‌زودی سرویس دوره‌ای لازم دارند؟',
  'مصرف سوخت خودروهای مشابه را مقایسه کن.',
  'کدام خودروها در دسترس نیستند و چرا؟',
  'این ماه را با ماه قبل مقایسه کن.',
  'مدیر ناوگان باید چه اقداماتی را در اولویت قرار دهد؟',
];
