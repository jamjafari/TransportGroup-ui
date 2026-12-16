const RETURN_KEY = 'batoro_return_to';

// ✅ اپ‌های نصب‌شده (دیسپچ /dispatch، بازاریاب /partner/app) اگر ورود لازم شد، بعد از ورود به همان‌جا برمی‌گردند
const APP_PATHS = [
  { prefix: '/dispatch', permissions: ['Dispatch.View', 'DriverMessages.Send'] },
  { prefix: '/partner/app', permissions: ['PartnerPortal.Access'] },
];

export const rememberReturnPath = (path) => {
  if (!APP_PATHS.some((app) => path?.startsWith(app.prefix))) return;
  try {
    sessionStorage.setItem(RETURN_KEY, path);
  } catch {
    // حالت خصوصی مرورگر: فقط به صفحه‌ی پیش‌فرض نقش می‌رود
  }
};

const consumeReturnPath = () => {
  try {
    const path = sessionStorage.getItem(RETURN_KEY);
    sessionStorage.removeItem(RETURN_KEY);
    return path;
  } catch {
    return null;
  }
};

// تشخیص مسیر مقصد بعد از لاگین، بر اساس Permission های موجود در توکن کاربر
export const getPostLoginRedirect = (user, returnTo = consumeReturnPath()) => {
  const permissions = user?.Permission || [];
  const list = Array.isArray(permissions) ? permissions : [permissions];

  const app = APP_PATHS.find((a) => returnTo?.startsWith(a.prefix));
  if (app && app.permissions.some((permission) => list.includes(permission))) {
    return returnTo;
  }

  // چون فقط نقش راننده (DriverMobile) این Permission را دارد
  if (permissions.includes('Mission.RecordGps')) {
    return '/driver/missions';
  }

  // بازاریاب (نقش SalesPartner): پنل بازاریاب
  if (isPartnerOnly(user)) {
    return '/partner';
  }

  // مالک (سوپرادمین) و مدیر فروش: عضو سازمان سیستمیِ «پلتفرم»، بدون ناوگان
  if (isPlatformUser(user)) {
    return getPlatformHome(user);
  }

  return '/dashboard';
};

// ✅ کاربری که فقط پنل بازاریاب دارد (نه سوپرادمین)؛ منو و صفحه‌ی اول او جداست
export const isPartnerOnly = (user) => {
  const permissions = user?.Permission || [];
  const list = Array.isArray(permissions) ? permissions : [permissions];
  return list.includes('PartnerPortal.Access') && !list.includes('Tenant.ManageAll');
};

// ✅ کارکنان پلتفرم (مالک/سوپرادمین و مدیر فروش) در سازمان سیستمیِ «پلتفرم» هستند، نه در سازمان مشتری
export const isPlatformUser = (user) => user?.tenant_kind === 'platform';

// صفحه‌ی اول کارکنان پلتفرم: مالک ⇐ داشبورد مالک؛ مدیر فروش ⇐ داشبورد فروش
export const getPlatformHome = (user) => {
  const permissions = user?.Permission || [];
  const list = Array.isArray(permissions) ? permissions : [permissions];
  if (list.includes('Tenant.ManageAll')) return '/owner';
  if (list.includes('SalesReports.View')) return '/admin/sales/reports';
  return '/help';
};
