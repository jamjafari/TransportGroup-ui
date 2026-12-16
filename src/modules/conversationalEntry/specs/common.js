// ✅ نام‌ها و مترادف‌های پرتکرار خانه‌ها (فارسی و انگلیسی) برای شرح فرم‌ها.
// نام بلندتر بر کوتاه‌تر مقدم است، پس «کیلومتر پایان» با «کیلومتر» اشتباه نمی‌شود.

export const VEHICLE = ['پلاک خودرو', 'پلاک', 'خودروی', 'خودرو', 'ماشین', 'vehicle', 'car', 'plate'];
export const DRIVER = ['نام راننده', 'راننده', 'driver'];
export const VENDOR = ['نام تامین کننده', 'تامین کننده', 'تامین‌کننده', 'فروشنده', 'فروشگاه', 'vendor', 'supplier', 'shop'];
export const ODOMETER = ['کیلومتر خودرو', 'کیلومترشمار', 'کیلومتر', 'کارکرد', 'odometer', 'km', 'mileage'];
export const INVOICE = ['شماره فاکتور', 'فاکتور', 'رسید', 'invoice number', 'invoice', 'receipt'];
export const DESCRIPTION = ['توضیحات', 'توضیح', 'شرح', 'یادداشت', 'description', 'notes', 'note'];
export const COST = ['هزینه', 'مبلغ', 'قیمت', 'cost', 'amount', 'price'];
export const STATUS = ['وضعیت', 'status'];
export const ACTIVE = ['غیرفعال', 'غیر فعال', 'فعال است', 'فعال', 'inactive', 'not active', 'active'];
export const MOBILE = ['شماره موبایل', 'شماره همراه', 'موبایل', 'همراه', 'mobile number', 'mobile', 'phone'];
export const CODE = ['کد', 'code'];
export const TITLE = ['عنوان', 'نام', 'title', 'name'];

// گزینه‌های ثابت با مترادف‌های گفتاری: withAliases(options, { 1: ['بنزین', 'gasoline'] })
export const withAliases = (options, aliases) =>
  options.map((option) => ({ ...option, aliases: aliases[option.value] ?? [] }));
