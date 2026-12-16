// ✅ کد معرفی از لینک بازاریاب (?ref=CODE) در مرورگر همین بازدیدکننده نگه داشته می‌شود
// تا اگر چند صفحه بعد فرم درخواست را فرستاد، کد همراه فرم برود. فقط یک راحتی است:
// اگر ذخیره‌سازی مرورگر در دسترس نباشد، فرم بدون کد کار می‌کند (کد را می‌توان دستی هم وارد کرد).
const KEY = 'tg.referral';
const TTL_MS = 30 * 24 * 60 * 60 * 1000;
const CODE_PATTERN = /^[A-Z0-9]{4,20}$/;

const browserStorage = () => {
  try {
    return globalThis.localStorage ?? null;
  } catch {
    return null;
  }
};

export const normalizeCode = (value) => (value || '').trim().toUpperCase();
export const isValidCode = (value) => CODE_PATTERN.test(normalizeCode(value));

export const captureReferral = (search, { now = Date.now(), storage = browserStorage() } = {}) => {
  const code = normalizeCode(new URLSearchParams(search || '').get('ref'));
  if (!CODE_PATTERN.test(code)) return null;
  try {
    storage?.setItem(KEY, JSON.stringify({ code, at: now }));
  } catch {
    // ذخیره‌سازی در دسترس نیست
  }
  return code;
};

export const getReferral = ({ now = Date.now(), storage = browserStorage() } = {}) => {
  try {
    const raw = storage?.getItem(KEY);
    if (!raw) return null;
    const { code, at } = JSON.parse(raw);
    if (!CODE_PATTERN.test(code) || now - at > TTL_MS) {
      storage.removeItem(KEY);
      return null;
    }
    return code;
  } catch {
    return null;
  }
};
