// ✅ تنظیمات صفحه‌ی تجاری (فقط نسخه‌ی اینترنت). همه از env تا بدون تغییر کد عوض شوند.
//
// VITE_MARKETING_ENABLED=false  ⇒ «/» مستقیم به صفحه‌ی ورود می‌رود (نسخه‌ی اینترانت)
// VITE_SALES_PHONE / VITE_SALES_EMAIL  ⇒ اطلاعات تماس فروش؛ اگر خالی باشند، صفحه‌ی تماس
//   صادقانه می‌گوید که اطلاعات تماس هنوز اعلام نشده و هیچ دکمه‌ی بی‌عمل نمایش داده نمی‌شود.

export const MARKETING_ENABLED = import.meta.env.VITE_MARKETING_ENABLED !== 'false';

export const SALES_CONTACT = {
  phone: (import.meta.env.VITE_SALES_PHONE || '').trim(),
  email: (import.meta.env.VITE_SALES_EMAIL || '').trim(),
};

export const HAS_SALES_CONTACT = Boolean(SALES_CONTACT.phone || SALES_CONTACT.email);

// موضوع درخواست ⇐ پیش‌فرض صفحه‌ی تماس (/contact?topic=demo)
export const CONTACT_TOPICS = {
  DEMO: 'demo',
  SALES: 'sales',
  QUOTE: 'quote',
  PARTNER: 'partner',
  REGISTER: 'register',
  TRIAL: 'trial',
};

export const contactHref = (topic) => `/contact?topic=${topic}`;

// لینک mailto با موضوع آماده (فقط اگر ایمیل تنظیم شده باشد)
export const mailtoHref = (subject) =>
  SALES_CONTACT.email
    ? `mailto:${SALES_CONTACT.email}?subject=${encodeURIComponent(subject)}`
    : null;

export const telHref = () => (SALES_CONTACT.phone ? `tel:${SALES_CONTACT.phone.replace(/[^\d+]/g, '')}` : null);
