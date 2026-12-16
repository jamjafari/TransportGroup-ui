// ✅ برچسب‌ها و کمکی‌های بخش کاتالوگ قیمت
import { formatMoneyExact } from '@/utils';

export const ADD_ON_KINDS = [
  { id: 'VehicleRequests', code: 'VehicleRequests', label: 'سامانه درخواست خودرو', credits: false },
  { id: 'AiAssistant', code: 'AiAssistant', label: 'دستیار هوش مصنوعی', credits: true },
  { id: 'Combined', code: 'Combined', label: 'بسته‌ی هر دو افزونه', credits: true },
];

const KNOWN_CODES = { VehicleRequests: 'سامانه درخواست خودرو', AiAssistant: 'دستیار هوش مصنوعی', Combined: 'بسته‌ی هر دو افزونه' };

export const kindLabel = (addOn) => KNOWN_CODES[addOn?.code] ?? addOn?.name ?? '';

// پیشنهاد کلید حقوق پلن (کلید ذخیره‌سازی؛ مقدار آزاد است)
export const FEATURE_SUGGESTIONS = [
  { key: 'MaxUsers', label: 'حداکثر کاربر' },
  { key: 'MaxVehicles', label: 'حداکثر خودرو' },
  { key: 'ApiAccess', label: 'دسترسی API' },
  { key: 'Gps', label: 'ردیابی GPS' },
  { key: 'SupportLevel', label: 'سطح پشتیبانی' },
  { key: 'StorageGb', label: 'حجم ذخیره‌سازی (گیگابایت)' },
  { key: 'Reports', label: 'گزارش‌ها' },
];

export const featureLabel = (key) => FEATURE_SUGGESTIONS.find((f) => f.key === key)?.label ?? key;

// بازه‌ی خودرو به متن
export const tierLabel = (tier, t) =>
  tier.toVehicle == null
    ? t('از {{from}} خودرو به بالا', { from: tier.fromVehicle.toLocaleString() })
    : t('{{from}} تا {{to}} خودرو', { from: tier.fromVehicle.toLocaleString(), to: tier.toVehicle.toLocaleString() });

// پله‌های خالی شروع: آخرین پله تا بی‌نهایت
export const emptyTiers = () => [
  { fromVehicle: 1, toVehicle: 10, unitPrice: '' },
  { fromVehicle: 11, toVehicle: 50, unitPrice: '' },
  { fromVehicle: 51, toVehicle: 100, unitPrice: '' },
  { fromVehicle: 101, toVehicle: null, unitPrice: '' },
];

export const tiersFromDto = (tiers) => (tiers ?? []).map((x) => ({ fromVehicle: x.fromVehicle, toVehicle: x.toVehicle, unitPrice: x.unitPrice }));

// اعتبارسنجی سمت فرم؛ پاسخ آرایه‌ای از پیام‌هاست
export const validateTiers = (tiers, t) => {
  const errors = [];
  if (!tiers.length) return [t('دست‌کم یک پله‌ی قیمت لازم است.')];
  const sorted = [...tiers].sort((a, b) => a.fromVehicle - b.fromVehicle);
  let expected = 1;
  sorted.forEach((tier, index) => {
    if (tier.fromVehicle !== expected) errors.push(t('پله‌ها باید بدون فاصله از خودرو ۱ شروع شوند؛ پله‌ی بعدی از {{n}} است.', { n: expected }));
    if (tier.toVehicle != null && tier.toVehicle < tier.fromVehicle) errors.push(t('پایان پله نمی‌تواند قبل از شروع آن باشد.'));
    const price = Number(tier.unitPrice);
    if (tier.unitPrice === '' || Number.isNaN(price) || price < 0) errors.push(t('نرخ هر خودرو معتبر نیست.'));
    if (tier.toVehicle == null && index !== sorted.length - 1) errors.push(t('فقط آخرین پله می‌تواند بدون سقف باشد.'));
    expected = (tier.toVehicle ?? Number.MAX_SAFE_INTEGER) + 1;
  });
  return errors;
};

// پارامترهای درخواست پیش‌فاکتور؛ لیست افزونه‌ها به‌صورت تکرار پرس‌وجو می‌رود
export const quoteParams = ({ planId, vehicleCount, periodMonths, addOnCodes = [], requesters, extraDiscountPercent, onboardingFee }) => {
  const params = { planId, vehicleCount, periodMonths };
  if (addOnCodes.length) params.addOnCodes = addOnCodes;
  if (requesters != null && requesters !== '') params.requesters = Number(requesters);
  if (extraDiscountPercent != null && extraDiscountPercent !== '' && Number(extraDiscountPercent) > 0) params.extraDiscountPercent = Number(extraDiscountPercent);
  if (onboardingFee != null && onboardingFee !== '') params.onboardingFee = Number(onboardingFee);
  return params;
};

// مبلغ یک پله برای تعداد خودروی آن بازه (یا تعداد داده‌شده)؛ فقط برای نمایش نمونه در فرم
export const quoteTierPrice = (tier, t, vehicles) => {
  const quantity = vehicles ?? (tier.toVehicle == null ? Math.max(0, tier.fromVehicle - 1) : tier.toVehicle - tier.fromVehicle + 1);
  return formatMoneyExact(Number(tier.unitPrice || 0) * Math.max(0, quantity));
};
