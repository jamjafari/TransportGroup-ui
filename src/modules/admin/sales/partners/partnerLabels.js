// ✅ برچسب‌های فارسی (کلید ترجمه) برای مقادیر enum بخش بازاریابان

export const PARTNER_TYPES = [
  { id: 'Referral', label: 'معرف', help: 'فقط سرنخ معرفی می‌کند؛ دمو، مذاکره و قرارداد با شرکت است.' },
  { id: 'SalesAgent', label: 'نماینده فروش', help: 'سرنخ را پیگیری می‌کند، دمو هماهنگ می‌کند و در مذاکره شرکت دارد.' },
  { id: 'Reseller', label: 'بازفروشنده', help: 'با تخفیف همکاری خرید و به مشتری نهایی می‌فروشد.' },
];

export const PARTNER_STATUSES = [
  { id: 'Pending', label: 'در انتظار', color: 'default' },
  { id: 'Active', label: 'فعال', color: 'success' },
  { id: 'Suspended', label: 'تعلیق', color: 'warning' },
  { id: 'Inactive', label: 'پایان همکاری', color: 'error' },
];

export const REVENUE_TYPES = [
  { id: 'Initial', label: 'فروش اولیه', kind: 'percent' },
  { id: 'Renewal', label: 'تمدید', kind: 'percent', months: true },
  { id: 'AddOnVehicleRequests', label: 'افزونه درخواست خودرو', kind: 'percent' },
  { id: 'AddOnAi', label: 'افزونه هوش مصنوعی', kind: 'percent' },
  { id: 'FixedBonus', label: 'پاداش ثابت معرفی', kind: 'amount' },
  { id: 'ResellerDiscount', label: 'تخفیف بازفروشنده', kind: 'percent' },
];

export const AGREEMENT_STATUSES = { Active: 'فعال', Ended: 'پایان‌یافته' };

export const HISTORY_ACTIONS = {
  Create: 'ثبت بازاریاب',
  Update: 'ویرایش پروفایل',
  StatusChanged: 'تغییر وضعیت',
  AgreementCreated: 'قرارداد تازه',
  AgreementUpdated: 'ویرایش قرارداد',
  CommissionRuleCreated: 'نسخه‌ی تازه‌ی نرخ پورسانت',
  CommissionRuleUpdated: 'اصلاح نرخ پورسانت',
  ReferralCodeRegenerated: 'کد معرفی تازه',
};

const find = (list, id) => list.find((x) => x.id === id);
export const partnerTypeLabel = (id) => find(PARTNER_TYPES, id)?.label ?? id;
export const partnerStatus = (id) => find(PARTNER_STATUSES, id) ?? { id, label: id, color: 'default' };
export const revenueType = (id) => find(REVENUE_TYPES, id) ?? { id, label: id, kind: 'percent' };

// لینک معرفی روی سایت عمومی
export const referralLink = (code, origin = typeof window !== 'undefined' ? window.location.origin : '') =>
  code ? `${origin}/?ref=${encodeURIComponent(code)}` : '';

// تاریخ انتخاب‌شده (نیمه‌شب UTC) ⇐ رشته‌ی ISO برای API
export const toApiDate = (value) => (value ? new Date(value).toISOString() : null);
