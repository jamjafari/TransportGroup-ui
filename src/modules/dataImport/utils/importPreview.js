import { MAX_IMPORT_FILE_MB } from '../constants/importTypes';

// ✅ منطق خالص (بدون React) پیش‌نمایش ورود اطلاعات؛ تست‌ها در importPreview.test.js

// بررسی اولیه‌ی فایل در مرورگر (بررسی اصلی روی سرور انجام می‌شود). خروجی: کلید ترجمه‌ی خطا یا null
export const validateImportFile = (file) => {
  if (!file) return 'فایلی انتخاب نشده است.';
  if (!/\.xlsx$/i.test(file.name)) return 'فقط فایل اکسل با پسوند .xlsx پذیرفته می‌شود.';
  if (file.size > MAX_IMPORT_FILE_MB * 1024 * 1024) return 'حجم فایل اکسل نباید بیشتر از ۵ مگابایت باشد.';
  return null;
};

export const filterPreviewRows = (rows = [], filter = 'all') => {
  if (filter === 'errors') return rows.filter((row) => row.errors?.length > 0);
  if (filter === 'valid') return rows.filter((row) => !row.errors?.length);
  return rows;
};

// خطاهای یک ردیف به تفکیک ستون: { plateNumber: 'پیام۱ / پیام۲' }
export const rowErrorsByColumn = (row) =>
  (row?.errors ?? []).reduce((result, error) => {
    if (!error.column) return result;
    result[error.column] = result[error.column]
      ? `${result[error.column]} / ${error.message}`
      : error.message;
    return result;
  }, {});

// بررسی نگاشت پیش از ارسال: ستون‌های الزامیِ نگاشت‌نشده و عنوان‌هایی که دو بار انتخاب شده‌اند
export const checkMapping = (columns = [], mapping = {}) => {
  const missingRequired = columns
    .filter((column) => column.required && !mapping[column.key])
    .map((column) => column.key);

  const counts = {};
  Object.values(mapping).forEach((header) => {
    if (header) counts[header] = (counts[header] ?? 0) + 1;
  });
  const duplicateHeaders = Object.keys(counts).filter((header) => counts[header] > 1);

  return {
    missingRequired,
    duplicateHeaders,
    isValid: missingRequired.length === 0 && duplicateHeaders.length === 0,
  };
};

// اگر پیش‌نمایش ستون الزامیِ نگاشت‌نشده داشته باشد، کاربر اول به مرحله‌ی نگاشت می‌رود
export const needsMapping = (preview) =>
  !!preview && (preview.columns ?? []).some((column) => column.required && !preview.mapping?.[column.key]);
