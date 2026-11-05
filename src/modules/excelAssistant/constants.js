// ✅ ثابت‌های دستیار هوشمند ورود اطلاعات (هم‌شماره با enumهای بک‌اند)

export const STEPS = [
  'بارگذاری فایل‌ها',
  'بررسی فایل‌ها',
  'تشخیص نوع داده',
  'نگاشت ستون‌ها',
  'روابط بین فایل‌ها',
  'بررسی اطلاعات',
  'پیش‌نمایش ردیف‌ها',
  'تأیید ورود',
  'نتیجه',
];

export const STEP = {
  UPLOAD: 0,
  INSPECT: 1,
  IDENTIFY: 2,
  MAP: 3,
  RELATIONSHIPS: 4,
  VALIDATE: 5,
  PREVIEW: 6,
  CONFIRM: 7,
  RESULT: 8,
};

// ExcelImportSessionStatus
export const SESSION_STATUS = {
  DRAFT: 1,
  INSPECTED: 2,
  MAPPED: 3,
  VALIDATED: 4,
  COMMITTING: 5,
  COMMITTED: 6,
  FAILED: 7,
  CANCELLED: 8,
  EXPIRED: 9,
};

export const SESSION_STATUS_META = {
  1: { label: 'پیش‌نویس', color: 'default' },
  2: { label: 'بررسی‌شده', color: 'info' },
  3: { label: 'نگاشت‌شده', color: 'info' },
  4: { label: 'آماده‌ی تأیید', color: 'warning' },
  5: { label: 'در حال ثبت', color: 'warning' },
  6: { label: 'ثبت شده', color: 'success' },
  7: { label: 'ناموفق', color: 'error' },
  8: { label: 'لغو شده', color: 'default' },
  9: { label: 'منقضی شده', color: 'default' },
};

// ImportEntityType (۱ تا ۶ همان ورود ساده؛ ۷ و ۸ فقط در دستیار)
export const ENTITY_TITLES = {
  1: 'خودروها',
  2: 'رانندگان',
  3: 'کارت‌های سوخت',
  4: 'تامین‌کنندگان',
  5: 'انواع هزینه',
  6: 'شعب و مکان‌ها',
  7: 'هزینه‌ها',
  8: 'تخصیص خودرو به راننده',
  9: 'سوخت‌گیری‌ها',
  10: 'سرویس‌ها و تعمیرات',
  11: 'تایرها',
  12: 'بیمه‌نامه‌ها',
  13: 'معاینه‌های فنی',
  14: 'تخصیص تایر',
  15: 'مأموریت‌ها',
  16: 'تصادفات',
};

export const ROW_STATUS_META = {
  valid: { label: 'معتبر', color: 'success' },
  invalid: { label: 'نامعتبر', color: 'error' },
  duplicate: { label: 'تکراری', color: 'warning' },
  needsReview: { label: 'نیاز به بررسی', color: 'info' },
  skipped: { label: 'کنار گذاشته', color: 'default' },
};

export const TRANSFORMS = [
  { value: 'auto', label: 'خودکار' },
  { value: 'dayMonthYear', label: 'تاریخ روز/ماه/سال' },
  { value: 'monthDayYear', label: 'تاریخ ماه/روز/سال' },
];

export const DETECTED_TYPE_LABELS = {
  empty: 'خالی',
  text: 'متن',
  integer: 'عدد صحیح',
  decimal: 'عدد اعشاری',
  date: 'تاریخ',
  boolean: 'بله/خیر',
  plate: 'پلاک',
  mobile: 'موبایل',
  nationalCode: 'کد ملی',
  mixed: 'مختلط',
};

// علت پیشنهاد محلی (کد) ⇐ متن قابل نمایش؛ متن پیشنهاد ابری همان‌طور نمایش داده می‌شود
export const REASON_LABELS = {
  'header-exact': 'عنوان ستون دقیقاً مطابق است',
  'header-similar': 'عنوان ستون مشابه است',
  'value-pattern': 'فقط از روی الگوی مقادیر',
};

export const MAX_FILES = 10;
export const MAX_FILE_MB = 5;
