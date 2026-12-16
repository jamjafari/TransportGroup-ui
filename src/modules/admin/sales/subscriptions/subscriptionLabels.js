// ✅ برچسب‌ها و کمکی‌های اشتراک سازمان

export const SUBSCRIPTION_STATUSES = [
  { id: 'Draft', label: 'پیش‌نویس', color: 'default' },
  { id: 'PendingPayment', label: 'در انتظار پرداخت', color: 'warning' },
  { id: 'Active', label: 'فعال', color: 'success' },
  { id: 'Expired', label: 'منقضی', color: 'default' },
  { id: 'Cancelled', label: 'لغوشده', color: 'error' },
];

const byId = (id) => SUBSCRIPTION_STATUSES.find((s) => s.id === id) ?? { id, label: id, color: 'default' };
export const subscriptionStatus = byId;

// وضعیت‌های قابل انتخاب هنگام ثبت
export const CREATE_STATUSES = SUBSCRIPTION_STATUSES.filter((s) => ['Active', 'PendingPayment', 'Draft'].includes(s.id));

// روزها تا پایان اشتراک؛ منفی ⇐ گذشته
export const daysLeft = (endDate, now = Date.now()) =>
  Math.ceil((new Date(endDate).getTime() - now) / 86400000);

export const isExpiringSoon = (endDate, days = 30, now = Date.now()) => {
  const left = daysLeft(endDate, now);
  return left >= 0 && left <= days;
};
