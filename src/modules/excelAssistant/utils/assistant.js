import { MAX_FILES, MAX_FILE_MB, SESSION_STATUS, STEP } from '../constants';

// ✅ منطق خالص دستیار (بدون React)؛ تست‌ها در assistant.test.js

// بررسی اولیه در مرورگر (بررسی اصلی روی سرور). خروجی: کلید ترجمه‌ی خطا یا null
export const validateFiles = (files, existingCount = 0) => {
  if (!files?.length) return 'فایلی انتخاب نشده است.';
  if (existingCount + files.length > MAX_FILES) return 'هر جلسه حداکثر ۱۰ فایل می‌تواند داشته باشد.';
  if (files.some((f) => !/\.xlsx$/i.test(f.name))) return 'فقط فایل اکسل با پسوند .xlsx پذیرفته می‌شود.';
  if (files.some((f) => f.size > MAX_FILE_MB * 1024 * 1024)) return 'حجم هر فایل نباید بیشتر از ۵ مگابایت باشد.';
  return null;
};

export const confidenceColor = (confidence, threshold = 0.75) => {
  if (confidence >= threshold) return 'success';
  if (confidence >= 0.5) return 'warning';
  return 'error';
};

export const formatConfidence = (confidence) => `${Math.round((confidence ?? 0) * 100)}%`;

// مشکلات نگاشت یک برگه پیش از ذخیره/بررسی
export const sheetIssues = (sheet, catalog = []) => {
  const entity = catalog.find((e) => e.entityType === sheet?.entityType);
  const mapped = (sheet?.columns ?? []).filter((c) => c.field);
  const counts = mapped.reduce((acc, c) => ({ ...acc, [c.field]: (acc[c.field] ?? 0) + 1 }), {});

  return {
    noEntity: !!sheet?.included && !sheet?.entityType,
    entityUnconfirmed: !!sheet?.included && !!sheet?.entityType && !sheet?.entityConfirmed,
    missingRequired: entity
      ? entity.fields.filter((f) => f.required && !counts[f.key]).map((f) => f.title)
      : [],
    unconfirmed: mapped.filter((c) => !c.confirmed).map((c) => c.header),
    duplicateFields: Object.keys(counts).filter((k) => counts[k] > 1),
  };
};

export const hasBlockingIssues = (issues) =>
  issues.noEntity ||
  issues.entityUnconfirmed ||
  issues.missingRequired.length > 0 ||
  issues.unconfirmed.length > 0 ||
  issues.duplicateFields.length > 0;

// فقط برگه‌های انتخاب‌شده مانع‌اند
export const mappingReady = (sheets = [], catalog = []) =>
  sheets.some((s) => s.included) &&
  sheets.filter((s) => s.included).every((s) => !hasBlockingIssues(sheetIssues(s, catalog)));

// پذیرش همه‌ی پیشنهادهای یک برگه توسط کاربر (تأیید صریح)
export const confirmAll = (sheet) => ({
  ...sheet,
  entityConfirmed: !!sheet.entityType,
  columns: sheet.columns.map((c) => (c.field ? { ...c, confirmed: true } : c)),
});

// تغییر فیلد یک ستون: انتخاب کاربر = تأییدشده؛ فیلد تکراری از ستون دیگر برداشته می‌شود
export const setColumnField = (sheet, columnIndex, field) => ({
  ...sheet,
  columns: sheet.columns.map((c) => {
    if (c.columnIndex === columnIndex) return { ...c, field: field || null, confirmed: true, confidence: field ? 1 : 0 };
    if (field && c.field === field) return { ...c, field: null, confirmed: true, confidence: 0 };
    return c;
  }),
});

// بدنه‌ی PUT نگاشت‌ها: فقط انتخاب‌های کاربر (عنوان‌ها از سرور است)
export const toMappingPayload = (sheets = []) =>
  sheets.map((s) => ({
    fileId: s.fileId,
    sheetIndex: s.sheetIndex,
    included: !!s.included,
    entityType: s.entityType ?? null,
    entityConfirmed: !!s.entityConfirmed,
    columns: s.columns.map((c) => ({
      columnIndex: c.columnIndex,
      field: c.field ?? null,
      confirmed: !!c.confirmed,
      transform: c.transform ?? 'auto',
    })),
  }));

// مرحله‌ی شروع هنگام ادامه‌ی یک جلسه‌ی ذخیره‌شده
export const stepForStatus = (status) => {
  switch (status) {
    case SESSION_STATUS.INSPECTED:
      return STEP.INSPECT;
    case SESSION_STATUS.MAPPED:
      return STEP.MAP;
    case SESSION_STATUS.VALIDATED:
      return STEP.CONFIRM;
    case SESSION_STATUS.COMMITTED:
    case SESSION_STATUS.FAILED:
      return STEP.RESULT;
    default:
      return STEP.UPLOAD;
  }
};

export const isClosed = (status) =>
  [SESSION_STATUS.COMMITTED, SESSION_STATUS.CANCELLED, SESSION_STATUS.EXPIRED].includes(status);

export const newIdempotencyKey = () =>
  globalThis.crypto?.randomUUID?.() ?? `${Date.now()}-${Math.random().toString(36).slice(2)}`;

// منبع پیشنهاد نگاشت ⇐ متن قابل نمایش (t از صدازننده)
export const providerLabel = (t, provider) => {
  if (!provider) return '—';
  if (provider === 'cloud') return t('هوش مصنوعی ابری');
  if (provider === 'template') return t('قالب ذخیره‌شده');
  if (provider.startsWith('local (cloud')) return t('تطبیق محلی (ابر در دسترس نبود)');
  return t('تطبیق محلی');
};
