// ✅ برچسب‌ها و رنگ‌های مشترک صفحه‌های اعتبار هوش مصنوعی
export const PACKAGE_KIND = {
  Free: { label: 'رایگان', color: 'success' },
  Purchased: { label: 'خریداری', color: 'primary' },
  Subscription: { label: 'همراه اشتراک', color: 'info' },
  Negotiated: { label: 'توافقی', color: 'warning' },
};

export const ENTRY_TYPE = {
  FreeGrant: { label: 'شارژ رایگان/پلن', color: 'success' },
  AddOnGrant: { label: 'شارژ افزونه', color: 'info' },
  PackageGrant: { label: 'خرید بسته', color: 'primary' },
  Rollover: { label: 'انتقال از ماه قبل', color: 'secondary' },
  Adjustment: { label: 'اصلاح دستی', color: 'warning' },
  Consumption: { label: 'مصرف', color: 'default' },
  Release: { label: 'آزادسازی رزرو', color: 'default' },
  Expiry: { label: 'انقضا', color: 'error' },
  Overage: { label: 'مصرف معوق', color: 'error' },
};

export const EXHAUSTION_POLICY = {
  Stop: { label: 'توقف', description: 'با تمام‌شدن اعتبار، دستیار پاسخ نمی‌دهد.' },
  OfferPackage: { label: 'توقف و پیشنهاد خرید', description: 'با تمام‌شدن اعتبار، پیام خرید بسته نمایش داده می‌شود.' },
  Overage: { label: 'مصرف معوق', description: 'مصرف ادامه می‌یابد و در صورت‌حساب بعدی محاسبه می‌شود.' },
};

export const OPERATION_LABEL = {
  'fleet-assistant': 'پرسش از دستیار ناوگان',
  'document-ocr': 'خواندن سند (OCR محلی)',
  'document-cloud': 'خواندن سند با مدل ابری',
  'excel-cloud-mapping': 'نگاشت هوشمند اکسل',
};

export const SOURCE_LABEL = {
  Free: 'رایگان / حق پلن',
  AddOn: 'افزونه‌ی اشتراک',
  Package: 'بسته / اصلاح',
};

export const packageKind = (kind) => PACKAGE_KIND[kind] ?? { label: kind, color: 'default' };
export const entryType = (type) => ENTRY_TYPE[type] ?? { label: type, color: 'default' };

// سفارش مصرف برای نمایش: Free,AddOn,Package
export const ORDER_OPTIONS = [
  { value: 'Free,AddOn,Package', label: 'رایگان ← افزونه ← بسته' },
  { value: 'AddOn,Free,Package', label: 'افزونه ← رایگان ← بسته' },
  { value: 'Package,AddOn,Free', label: 'بسته ← افزونه ← رایگان' },
  { value: 'AddOn,Package,Free', label: 'افزونه ← بسته ← رایگان' },
];
