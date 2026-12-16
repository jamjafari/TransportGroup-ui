// ✅ برچسب‌های فارسی (کلید ترجمه) برای مقادیر enum سرنخ‌ها

export const LEAD_STATUSES = [
  { id: 'New', label: 'جدید', color: 'info', open: true },
  { id: 'Contacted', label: 'تماس گرفته شد', color: 'primary', open: true },
  { id: 'Qualified', label: 'واجد شرایط', color: 'primary', open: true },
  { id: 'DemoRequested', label: 'درخواست دمو', color: 'secondary', open: true },
  { id: 'Negotiation', label: 'در حال مذاکره', color: 'warning', open: true },
  { id: 'Converted', label: 'تبدیل‌شده به مشتری', color: 'success', open: false },
  { id: 'Rejected', label: 'ردشده', color: 'default', open: false },
  { id: 'Lost', label: 'از دست رفته', color: 'error', open: false },
];

export const LEAD_SOURCES = [
  { id: 'Admin', label: 'ثبت مدیر' },
  { id: 'ReferralLink', label: 'لینک معرفی' },
  { id: 'ReferralCode', label: 'کد معرفی' },
  { id: 'Website', label: 'فرم سایت' },
  { id: 'Partner', label: 'ثبت بازاریاب' },
];

// انواع قابل ثبت دستی (تغییر وضعیت و تخصیص خودکارند)
export const ACTIVITY_TYPES = [
  { id: 'Call', label: 'تماس تلفنی' },
  { id: 'Meeting', label: 'جلسه' },
  { id: 'Demo', label: 'دمو' },
  { id: 'Quote', label: 'پیش‌فاکتور' },
  { id: 'Email', label: 'ایمیل' },
  { id: 'Note', label: 'یادداشت' },
];

const ACTIVITY_LABELS = {
  ...Object.fromEntries(ACTIVITY_TYPES.map((a) => [a.id, a.label])),
  StatusChange: 'تغییر وضعیت',
  Sms: 'پیامک',
  Assignment: 'تخصیص',
};

export const TOPIC_LABELS = {
  demo: 'درخواست دمو',
  sales: 'مشاوره و فروش',
  quote: 'پیش‌فاکتور',
  register: 'ثبت‌نام سازمان',
  partner: 'همکاری در فروش',
  trial: 'دوره‌ی آزمایشی',
};

export const LEAD_HISTORY_ACTIONS = {
  Create: 'ثبت سرنخ',
  CreateFromWebsite: 'ثبت از فرم سایت',
  Update: 'ویرایش مشخصات',
  StatusChanged: 'تغییر وضعیت',
  OwnerChanged: 'تغییر مسئول',
  PartnerChanged: 'تغییر بازاریاب',
  Converted: 'تبدیل به مشتری',
};

export const DUPLICATE_FIELDS = { NationalId: 'شناسه ملی', Phone: 'شماره تماس', CompanyName: 'نام شرکت' };

const find = (list, id) => list.find((x) => x.id === id);
export const leadStatus = (id) => find(LEAD_STATUSES, id) ?? { id, label: id, color: 'default', open: false };
export const leadSourceLabel = (id) => find(LEAD_SOURCES, id)?.label ?? id;
export const activityLabel = (id) => ACTIVITY_LABELS[id] ?? id;
export const OPEN_STATUSES = LEAD_STATUSES.filter((s) => s.open).map((s) => s.id);

// اسلاگ پیشنهادی از نام انگلیسی (فقط حروف کوچک، رقم و خط تیره)
export const suggestSlug = (text) =>
  (text || '')
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '')
    .slice(0, 50);
