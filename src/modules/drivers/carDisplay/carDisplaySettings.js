// ✅ تنظیمات «نمایش روی مانیتور خودرو» در اپ راننده؛ منطق خالص (تست‌ها در carDisplaySettings.test.js).
// تنظیمات برای هر دستگاه جداست (localStorage)، پس گوشی و مانیتور خودرو هر کدام تنظیم خودشان را دارند.

export const STORAGE_KEY = 'tg.driver.carDisplay';
// حالت رنگ اپ پیش از اینکه حالت خودرو آن را عوض کند؛ برای برگرداندن پس از خاموش شدن حالت خودرو
export const RESTORE_MODE_KEY = 'tg.driver.carDisplay.restoreMode';

export const MODES = ['auto', 'on', 'off'];
export const TEXT_SIZES = ['normal', 'large', 'xlarge'];
export const THEMES = ['auto', 'light', 'dark', 'app'];

export const DEFAULT_SETTINGS = Object.freeze({
  mode: 'auto',        // auto: صفحه‌ی افقی و پهن ⇐ حالت خودرو؛ on: همیشه؛ off: هرگز
  textSize: 'large',   // اندازه‌ی متن و دکمه‌ها در حالت خودرو
  theme: 'auto',       // auto: روز روشن، شب تیره؛ app: همان تنظیم اپ
  keepAwake: true,     // صفحه در طول مأموریت خاموش نشود
});

export const TEXT_SCALE = { normal: 1, large: 1.15, xlarge: 1.3 };

// صفحه‌ی افقی با پهنای کافی: مانیتور خودرو (معمولاً ۱۰۲۴×۶۰۰ یا ۱۲۸۰×۷۲۰) یا گوشیِ افقیِ قرینه‌شده روی مانیتور
export const AUTO_MEDIA_QUERY = '(orientation: landscape) and (min-width: 640px)';

// شب از ساعت ۱۸ تا ۶ صبح (به وقت دستگاه)
export const NIGHT_START_HOUR = 18;
export const NIGHT_END_HOUR = 6;

export const normalizeSettings = (value) => {
  const v = value && typeof value === 'object' ? value : {};
  return {
    mode: MODES.includes(v.mode) ? v.mode : DEFAULT_SETTINGS.mode,
    textSize: TEXT_SIZES.includes(v.textSize) ? v.textSize : DEFAULT_SETTINGS.textSize,
    theme: THEMES.includes(v.theme) ? v.theme : DEFAULT_SETTINGS.theme,
    keepAwake: typeof v.keepAwake === 'boolean' ? v.keepAwake : DEFAULT_SETTINGS.keepAwake,
  };
};

const safeStorage = (storage) => {
  if (storage !== undefined) return storage;
  try {
    return typeof window !== 'undefined' ? window.localStorage : null;
  } catch {
    return null; // حالت خصوصی یا دسترسی مسدود
  }
};

export const loadSettings = (storage) => {
  try {
    const raw = safeStorage(storage)?.getItem(STORAGE_KEY);
    return normalizeSettings(raw ? JSON.parse(raw) : null);
  } catch {
    return normalizeSettings(null);
  }
};

export const saveSettings = (settings, storage) => {
  const normalized = normalizeSettings(settings);
  try {
    safeStorage(storage)?.setItem(STORAGE_KEY, JSON.stringify(normalized));
  } catch {
    /* ذخیره نشد؛ تا پایان همین نشست از حافظه استفاده می‌شود */
  }
  return normalized;
};

export const isCarModeActive = (mode, landscapeWide) =>
  mode === 'on' || (mode === 'auto' && !!landscapeWide);

export const isNight = (date = new Date()) => {
  const hour = date.getHours();
  return hour >= NIGHT_START_HOUR || hour < NIGHT_END_HOUR;
};

// حالت رنگی که حالت خودرو باید اعمال کند؛ null یعنی به تنظیم اپ دست نزن
export const desiredColorMode = (theme, night) => {
  if (theme === 'light' || theme === 'dark') return theme;
  if (theme === 'auto') return night ? 'dark' : 'light';
  return null;
};

export const textScale = (textSize) => TEXT_SCALE[textSize] ?? 1;
