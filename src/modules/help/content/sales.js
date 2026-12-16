// راهنمای بخش «فروش و اشتراک» (سطح پلتفرم: سوپرادمین و مدیر فروش)
const b = (fa, en) => ({ fa, en });
const item = (label, text, required) => ({ label, text, ...(required ? { required: true } : {}) });

const BUTTONS = b('دکمه‌ها', 'Buttons');
const COLUMNS = b('ستون‌های جدول', 'Table columns');
const FIELDS = b('فیلدهای فرم', 'Form fields');
const TIPS = b('نکته‌ها', 'Tips');

export default [
  {
    id: 'sales-partner-applications',
    group: 'admin',
    paths: ['/admin/sales/partner-applications'],
    permission: 'SalesPartners.View',
    title: b('درخواست‌های همکاری', 'Partner Applications'),
    summary: b(
      'درخواست‌هایی که متقاضیان از صفحه‌ی عمومی «همکاری در فروش» ثبت کرده‌اند. تأیید یک درخواست، حساب کاربری ورود، بازاریاب فعال، قرارداد نسخه‌ی ۱ و کد معرفی را یک‌جا می‌سازد.',
      'Applications submitted from the public "Partner with us" page. Approving one creates the sign-in account, the active partner, a version-1 agreement and a referral code in one step.',
    ),
    sections: [
      { kind: 'fields', title: b('فیلترها', 'Filters'), items: [
        item(b('وضعیت', 'Status'), b('در انتظار بررسی، تأیید شده، رد شده یا همه.', 'Pending review, approved, rejected, or all.')),
      ] },
      { kind: 'columns', title: COLUMNS, items: [
        item(b('کد', 'Code'), b('کد پیگیری PA-XXXXXXXX که متقاضی برای دیدن وضعیت نگه می‌دارد.', 'The PA-XXXXXXXX tracking code the applicant keeps to check the status.')),
        item(b('نام / شرکت', 'Name / company'), b('اطلاعات هویتی متقاضی که در فرم وارد کرده است.', 'The applicant details entered on the form.')),
        item(b('تاریخ ارسال درخواست', 'Submitted'), b('زمان ثبت درخواست از سایت.', 'When the application was submitted from the site.')),
      ] },
      { kind: 'buttons', title: BUTTONS, items: [
        item(b('مشاهده', 'View'), b('جزئیات کامل: تجربه، مخاطب، نام کاربری انتخاب‌شده و یادداشت‌های بررسی.', 'Full detail: experience, audience, chosen username and review notes.')),
        item(b('تأیید و ساخت حساب', 'Approve and create account'), b('کاربر و بازاریاب فعال، قرارداد با نرخ‌های پیش‌فرض تنظیمات و کد معرفی ساخته می‌شود. تاریخ شروع قرارداد اختیاری است (خالی = امروز). متقاضی با همان نام کاربری و رمزی که خودش انتخاب کرده وارد می‌شود. اگر نام کاربری یا کد ملی قبلاً استفاده شده باشد، تأیید با پیام خطا متوقف می‌شود.', 'Creates the active user and partner, an agreement with the default rates and a referral code. The agreement start date is optional (empty = today). The applicant signs in with the username and password they chose. If the username or national ID is already used, approval stops with an error.')),
        item(b('رد', 'Reject'), b('دلیل الزامی است و در صفحه‌ی پیگیری متقاضی نمایش داده می‌شود. درخواست ردشده مانع ثبت دوباره با همان شماره نیست.', 'A reason is required and is shown on the applicant\'s tracking page. A rejected application does not prevent a new one with the same phone number.')),
      ] },
      { kind: 'tips', title: TIPS, items: [
        item(null, b('تأیید یا رد فقط با مجوز «ثبت بازاریاب» ممکن است؛ مشاهده با مجوز «مشاهده‌ی بازاریابان». هر تصمیم در «تاریخچه‌ی تغییرات» ثبت می‌شود.', 'Approving or rejecting needs the "Create Sales Partner" permission; viewing needs "View Sales Partners". Every decision is recorded in Change History.')),
        item(null, b('پس از تأیید، نرخ‌های قرارداد را در پروفایل بازاریاب بررسی کنید؛ قرارداد اولیه با نرخ‌های پیش‌فرض تنظیمات ساخته می‌شود.', 'After approval, review the agreement rates on the partner profile; the first agreement uses the default rates from the settings.')),
      ] },
    ],
    keywords: { fa: ['درخواست', 'همکاری', 'تأیید', 'متقاضی'], en: ['application', 'partner', 'approve', 'applicant'] },
  },
  {
    id: 'sales-reports',
    group: 'admin',
    paths: ['/admin/sales/reports'],
    permission: 'SalesReports.View',
    title: b('داشبورد و گزارش‌های فروش', 'Sales Dashboard & Reports'),
    summary: b(
      'تصویر مدیریتی فروش در یک بازه: درآمد و استرداد، پورسانت بازاریابان، عملکرد هر بازاریاب و مبلغ فروش در برابر هزینه‌ی هوش مصنوعی. همه‌ی اعداد از اسناد ثبت‌شده محاسبه می‌شوند و خروجی Excel/CSV دارند.',
      'A management view of sales for a period: revenue and refunds, partner commissions, each partner\'s performance, and AI revenue versus provider cost. Every figure is computed from recorded documents and can be exported to Excel/CSV.',
    ),
    sections: [
      { kind: 'fields', title: b('فیلترها', 'Filters'), items: [
        item(b('از تاریخ', 'From date'), b('شروع بازه. پیش‌فرض ابتدای ماه جاری است.', 'Start of the period. Defaults to the first day of the current month.')),
        item(b('تا تاریخ', 'To date'), b('پایان بازه (همان روز کامل حساب می‌شود). حداکثر بازه دو سال است.', 'End of the period (that whole day is included). The range is capped at two years.')),
      ] },
      { kind: 'columns', title: b('ستون‌های جدول', 'Table columns'), items: [
        item(b('درآمد و پورسانت', 'Revenue & commissions'), b('به تفکیک ماه: پرداخت‌های موفق، استردادها، درآمد خالص، پورسانت و مانده پس از پورسانت. پرداخت ناموفق حساب نمی‌شود و پرداختی که بعداً مسترد شده در ماه خودش درآمد است و استرداد جدا کم می‌شود.', 'By month: successful payments, refunds, net revenue, commissions and the remainder after commissions. Failed payments are excluded; a payment refunded later still counts as revenue in its own month and the refund is subtracted separately.')),
        item(b('عملکرد بازاریابان', 'Partner performance'), b('تعداد سرنخ و تبدیل در بازه، شرکت‌های فعال، مبلغ پایه‌ی پورسانت، پورسانت کسب‌شده/پرداخت‌شده و مانده‌ی قابل پرداخت هر بازاریاب.', 'Leads and conversions in the period, active companies, commission revenue base, commissions earned/paid and the payable balance for each partner.')),
        item(b('هوش مصنوعی', 'AI'), b('به تفکیک سازمان: تعداد درخواست، اعتبار مصرف‌شده، مبلغ فروش، هزینه‌ی ارائه‌دهنده (دلار با نرخ تنظیمات) و حاشیه. هزینه‌ی ارزی که نرخ تبدیل ندارد جدا نمایش داده می‌شود.', 'By organization: requests, credits used, revenue, provider cost (USD converted at the configured rate) and margin. Foreign-currency cost without a conversion rate is shown separately.')),
      ] },
      { kind: 'buttons', title: BUTTONS, items: [
        item(b('اعمال بازه', 'Apply range'), b('گزارش‌ها را برای تاریخ‌های انتخاب‌شده دوباره می‌خواند.', 'Reloads the reports for the selected dates.')),
        item(b('خروجی Excel / CSV', 'Excel / CSV export'), b('فایل همان جدولِ تب فعال را دانلود می‌کند. CSV با UTF-8 و BOM است تا Excel فارسی را درست نشان دهد.', 'Downloads the active tab\'s table. CSV is UTF-8 with a BOM so Excel displays Persian correctly.')),
      ] },
      { kind: 'tips', title: TIPS, items: [
        item(null, b('«درآمد» یعنی پولی که واقعاً دریافت شده (پرداخت موفق)، نه مبلغ فاکتورهای صادرشده. برای دیدن صورتحساب‌ها به «فاکتورها و پرداخت‌ها» بروید.', '"Revenue" means money actually collected (successful payments), not the total of issued invoices. See "Invoices & payments" for the documents themselves.')),
        item(null, b('پورسانت کسب‌شده شامل ردیف‌های برگشتی نیست؛ مانده با احتساب ردیف منفی برگشت محاسبه می‌شود.', 'Commissions earned exclude reversal rows; the payable balance does include the negative reversal rows.')),
      ] },
    ],
    keywords: { fa: ['گزارش', 'درآمد', 'حاشیه', 'عملکرد', 'خروجی'], en: ['report', 'revenue', 'margin', 'performance', 'export'] },
  },
  {
    id: 'sales-billing-settings',
    group: 'admin',
    paths: ['/admin/sales/settings'],
    permission: 'BillingSettings.Manage',
    title: b('تنظیمات فروش و صورت‌حساب', 'Sales & Billing Settings'),
    summary: b(
      'نرخ‌های کلی فروش که در کد ثابت نیستند و فقط از همین فرم تغییر می‌کنند. اسناد قبلی (سفارش، فاکتور، پورسانت) با تغییر این مقادیر عوض نمی‌شوند، چون هر سند مقدار لحظه‌ی ثبت خودش را نگه می‌دارد.',
      'The general sales rates. None of them is fixed in code; they change only through this form. Existing orders, invoices and commissions are not affected by a change, because each record keeps the value it was created with.',
    ),
    sections: [
      { kind: 'fields', title: FIELDS, items: [
        item(b('پنجره‌ی انتساب سرنخ', 'Lead attribution window'), b('تعداد روز (۱ تا ۳۶۵۰). سرنخی که در این مدت توسط یک بازاریاب ثبت شده باشد به نام همان بازاریاب می‌ماند. پیش‌فرض ۹۰ روز.', 'Number of days (1–3650). A lead registered by a sales partner within this period stays credited to that partner. Default 90 days.'), true),
        item(b('تخفیف پرداخت سالانه', 'Annual payment discount'), b('درصد (۰ تا ۱۰۰). تخفیف پیش‌فرض پرداخت یکجای اشتراک یک‌ساله. پیش‌فرض ۱۵٪.', 'Percent (0–100). Default discount for paying a one-year subscription up front. Default 15%.'), true),
        item(b('سقف تخفیف بدون تأیید', 'Maximum discount without approval'), b('درصد (۰ تا ۱۰۰). تخفیف کل بیشتر از این مقدار در یک سفارش فقط با تأیید مدیر فروش یا سوپرادمین ممکن است.', 'Percent (0–100). A total discount above this on an order needs approval from a sales manager or super admin.'), true),
        item(b('نرخ مالیات بر ارزش افزوده', 'VAT rate'), b('درصد (۰ تا ۱۰۰). روی فاکتورها جداگانه نمایش داده می‌شود. مقدار پیش‌فرض ۱۰٪ فقط پیشنهاد است؛ با نرخ قانونی روز تطبیق دهید.', 'Percent (0–100). Shown separately on invoices. The 10% default is only a suggestion; keep it in line with the current legal rate.'), true),
        item(b('هزینه‌ی پیش‌فرض راه‌اندازی اولیه', 'Default onboarding fee'), b('به تومان. مبلغ پیشنهادی ورود اطلاعات، آموزش و تنظیم اولیه؛ در هر سفارش قابل تغییر یا حذف است.', 'In Toman. Suggested fee for data entry, training and setup; it can be changed or waived on each order.'), true),
        item(b('مدت و سقف‌های دوره‌ی آزمایشی', 'Trial length and limits'), b('بخش «دوره‌ی آزمایشی»: مدت (روز) و سقف خودرو، راننده، مأموریت، سوخت‌گیری، هزینه و کاربر. ۰ یعنی بی‌سقف. این مقادیر هنگام ساخت سازمان آزمایشی (توسط بازاریاب یا سوپرادمین) روی سازمان اعمال می‌شوند؛ سازمان‌های قبلی تغییر نمی‌کنند.', 'The "Trial" section: length in days and limits for vehicles, drivers, missions, fuel entries, expenses and users. 0 means unlimited. The values are applied when a trial organization is created (by a partner or super admin); existing organizations are not changed.'), true),
      ] },
      { kind: 'buttons', title: BUTTONS, items: [
        item(b('ذخیره', 'Save'), b('مقادیر را بررسی و ذخیره می‌کند. اگر مقداری خارج از بازه باشد دکمه غیرفعال است. هر ذخیره با مقدار قبل و بعد در «تاریخچه‌ی تغییرات» ثبت می‌شود.', 'Validates and saves the values. The button is disabled while a value is out of range. Each save is recorded with the old and new values in "Change History".')),
      ] },
      { kind: 'tips', title: TIPS, items: [
        item(null, b('تا اولین ذخیره، پیام «این مقادیر پیش‌فرض هستند» نمایش داده می‌شود. پیش از شروع فروش، فرم را بررسی و یک بار ذخیره کنید.', 'Until the first save, a "These are default values" message is shown. Review and save the form once before you start selling.')),
      ] },
    ],
    keywords: { fa: ['مالیات', 'تخفیف', 'انتساب', 'نرخ'], en: ['vat', 'tax', 'discount', 'attribution', 'rates'] },
  },
  {
    id: 'sales-audit-log',
    group: 'admin',
    paths: ['/admin/sales/audit-log'],
    permission: 'AuditLog.View',
    title: b('تاریخچه‌ی تغییرات', 'Change History'),
    summary: b(
      'فهرست فقط‌خواندنیِ تغییرات حساس: چه کسی، چه زمانی و چه چیزی را تغییر داده است. هیچ ردیفی قابل ویرایش یا حذف نیست.',
      'A read-only list of sensitive changes: who changed what, and when. No row can be edited or deleted.',
    ),
    sections: [
      { kind: 'fields', title: b('فیلترها', 'Filters'), items: [
        item(b('بخش', 'Section'), b('فقط تغییرات یک بخش، مثل تنظیمات فروش و صورت‌حساب.', 'Only changes to one section, such as the sales & billing settings.')),
        item(b('از تاریخ', 'From date'), b('تغییرات از ابتدای این روز.', 'Changes from the start of this day.')),
        item(b('تا تاریخ', 'To date'), b('تغییرات تا پایان این روز.', 'Changes up to the end of this day.')),
        item(b('تعداد آخرین ردیف‌ها', 'Latest rows'), b('حداکثر تعداد ردیف‌های جدیدتر که نمایش داده می‌شود (تا ۱۰۰۰).', 'How many of the newest rows to show (up to 1000).')),
      ] },
      { kind: 'columns', title: COLUMNS, items: [
        item(b('زمان', 'Time'), b('زمان ثبت تغییر.', 'When the change was saved.')),
        item(b('کاربر', 'User'), b('کاربری که تغییر را انجام داده است.', 'The user who made the change.')),
        item(b('عملیات', 'Actions'), b('نوع تغییر، مثل ایجاد یا ویرایش.', 'The kind of change, such as create or edit.')),
        item(b('سازمان', 'Organization'), b('سازمانی که تغییر به آن مربوط است (اگر باشد).', 'The organization the change concerns, if any.')),
        item(b('جزئیات', 'Details'), b('«مشاهده» مقدار قبل و بعد هر فیلد را کنار هم نشان می‌دهد؛ فیلدهای تغییرکرده پررنگ‌اند. اطلاعات حساس مثل شماره شبا فقط با چهار رقم آخر نمایش داده می‌شود.', '"View" shows each field\'s old and new value side by side; changed fields are highlighted. Sensitive data such as bank account numbers shows only the last four digits.')),
      ] },
      { kind: 'buttons', title: BUTTONS, items: [
        item(b('بازخوانی', 'Reload'), b('فهرست را دوباره از سرور می‌خواند.', 'Reloads the list from the server.')),
      ] },
    ],
    keywords: { fa: ['حسابرسی', 'لاگ', 'سابقه'], en: ['audit', 'log', 'history'] },
  },
  {
    id: 'sales-partners-list',
    group: 'admin',
    paths: ['/admin/sales/partners'],
    permission: 'SalesPartners.View',
    title: b('بازاریابان', 'Sales Partners'),
    summary: b(
      'فهرست همکاران فروش: معرف، نماینده فروش و بازفروشنده، با وضعیت، نسخه‌ی قرارداد و کد معرفی هر کدام. با کلیک روی هر ردیف صفحه‌ی جزئیات باز می‌شود.',
      "The list of sales partners (referrers, sales agents and resellers) with each one's status, agreement version and referral code. Click a row to open its details.",
    ),
    sections: [
      { kind: 'buttons', title: BUTTONS, items: [
        item(b('افزودن بازاریاب', 'Add sales partner'), b('فرم ثبت بازاریاب، حساب ورود او و قرارداد اول را باز می‌کند.', 'Opens the form for a new partner, their sign-in account and first agreement.')),
      ] },
      { kind: 'fields', title: b('فیلترها', 'Filters'), items: [
        item(b('نوع همکاری', 'Partnership type'), b('معرف فقط سرنخ معرفی می‌کند؛ نماینده فروش پیگیری و دمو هم انجام می‌دهد؛ بازفروشنده با تخفیف می‌خرد و می‌فروشد.', 'A referrer only refers leads; a sales agent also follows up and demos; a reseller buys at a discount and resells.')),
        item(b('وضعیت', 'Status'), b('فقط بازاریاب «فعال» می‌تواند وارد پنل بازاریاب شود.', 'Only an "Active" partner can sign in to the partner portal.')),
      ] },
    ],
    keywords: { fa: ['همکار فروش', 'نماینده', 'معرف', 'بازفروشنده'], en: ['partner', 'agent', 'referrer', 'reseller', 'affiliate'] },
  },
  {
    id: 'sales-partners-create',
    group: 'admin',
    paths: ['/admin/sales/partners/create'],
    permission: 'SalesPartners.Create',
    title: b('افزودن بازاریاب', 'Add sales partner'),
    summary: b(
      'بازاریاب، حساب ورود او به پنل بازاریاب، قرارداد اول با نرخ‌های پیش‌فرض و یک کد معرفی یکتا را یک‌جا می‌سازد.',
      "Creates the partner, their partner-portal sign-in, a first agreement with the default rates and a unique referral code in one step.",
    ),
    sections: [
      { kind: 'fields', title: FIELDS, items: [
        item(b('نام و نام‌خانوادگی', 'Full name'), b('نام بازاریاب؛ نام نمایشی حساب کاربری او هم همین است.', "The partner's name; also the display name of their account."), true),
        item(b('شماره تماس', 'Phone number'), b('ارقام فارسی و خط تیره پذیرفته و یکسان‌سازی می‌شوند.', 'Persian digits and dashes are accepted and normalised.'), true),
        item(b('کد ملی / شناسه ملی شرکت', 'National ID / company ID'), b('۱۰ رقم برای اشخاص، ۱۱ رقم برای شرکت‌ها. دو بازاریاب نمی‌توانند شناسه‌ی یکسان داشته باشند.', '10 digits for a person, 11 for a company. Two partners cannot share an ID.')),
        item(b('شماره شبا', 'IBAN (Sheba)'), b('IR و ۲۴ رقم؛ برای تسویه‌ی پورسانت. در همه‌جا فقط چهار رقم آخر نمایش داده می‌شود.', 'IR followed by 24 digits, for commission payouts. Only the last four digits are ever shown.')),
        item(b('نام کاربری', 'Username'), b('نام ورود بازاریاب به پنل؛ باید در کل سامانه یکتا باشد.', "The partner's sign-in name; must be unique across the system."), true),
        item(b('رمز عبور موقت', 'Temporary password'), b('حداقل ۶ کاراکتر. بازاریاب در اولین ورود باید رمز خودش را بسازد.', 'At least 6 characters. The partner must choose their own password at first sign-in.'), true),
        item(b('وضعیت اولیه', 'Initial status'), b('«در انتظار»: حساب ساخته می‌شود ولی تا فعال‌سازی امکان ورود ندارد.', '"Pending": the account exists but cannot sign in until activated.')),
        item(b('تاریخ شروع', 'Start date'), b('شروع قرارداد اول؛ نرخ‌های پورسانت از همین تاریخ معتبرند.', 'Start of the first agreement; commission rates apply from this date.'), true),
      ] },
      { kind: 'tips', title: TIPS, items: [
        item(null, b('نرخ‌های پورسانت قرارداد اول از «نرخ‌های پیش‌فرض پورسانت» در تنظیمات فروش کپی می‌شوند. نرخ صفر یعنی آن نوع پورسانت ساخته نمی‌شود.', "The first agreement's rates are copied from \"Default commission rates\" in the sales settings. A zero rate means that commission type is not created.")),
      ] },
    ],
  },
  {
    id: 'sales-partner-detail',
    group: 'admin',
    paths: ['/admin/sales/partners/:id'],
    permission: 'SalesPartners.View',
    title: b('جزئیات بازاریاب', 'Sales partner details'),
    summary: b(
      'پروفایل، قرارداد و نرخ‌های پورسانت، کد معرفی و تاریخچه‌ی کامل تغییرات یک بازاریاب. هر دکمه فقط برای کسی که مجوز آن را دارد نمایش داده می‌شود.',
      "A partner's profile, agreement and commission rates, referral code and full change history. Each button appears only for users with the matching permission.",
    ),
    sections: [
      { kind: 'tabs', title: b('تب‌ها', 'Tabs'), items: [
        item(b('پروفایل', 'Profile'), b('ویرایش مشخصات. شبا خالی بماند یعنی بدون تغییر.', 'Edit the details. Leave the IBAN empty to keep the current one.')),
        item(b('قرارداد و نرخ پورسانت', 'Agreement & commission rates'), b('قرارداد فعال و نرخ‌های آن، و قراردادهای قبلی. «قرارداد تازه» نسخه‌ی بعدی را می‌سازد و قرارداد فعلی را در تاریخ شروع آن می‌بندد.', 'The active agreement with its rates, plus earlier agreements. "New agreement" creates the next version and ends the current one on its start date.')),
        item(b('کد معرفی', 'Referral code'), b('کد و لینک معرفی برای کپی. «ساخت کد تازه» کد فعلی را غیرفعال می‌کند (مثلاً اگر کد لو رفته باشد).', 'The referral code and link to copy. "Create new code" deactivates the current code (for example if it leaked).')),
        item(b('تاریخچه', 'History'), b('همه‌ی تغییرات این بازاریاب با کاربر، زمان، دلیل و مقدار قبل و بعد.', 'Every change to this partner with the user, time, reason and old and new values.')),
      ] },
      { kind: 'buttons', title: BUTTONS, items: [
        item(b('تغییر وضعیت', 'Change status'), b('فعال، در انتظار، تعلیق یا پایان همکاری. برای تعلیق و پایان همکاری نوشتن دلیل الزامی است و نشست‌های باز بازاریاب بسته می‌شود.', "Active, pending, suspended or ended. Suspending or ending requires a reason and closes the partner's open sessions.")),
        item(b('نسخه‌ی تازه', 'New version'), b('نرخ تازه برای یک نوع درآمد از تاریخ مشخص؛ نرخ قبلی در همان تاریخ بسته می‌شود و پورسانت‌های گذشته تغییر نمی‌کنند. نوشتن دلیل الزامی است.', 'A new rate for one revenue type from a given date; the old rate ends on that date and past commissions do not change. A reason is required.')),
        item(b('اصلاح', 'Correct'), b('اصلاح همان نرخ (مثلاً اشتباه ورود). نرخی که در محاسبه‌ی پورسانت استفاده شده قفل است و فقط نسخه‌ی تازه می‌گیرد.', 'Corrects the same rate (for example a typo). A rate already used for commissions is locked and can only get a new version.')),
      ] },
    ],
    keywords: { fa: ['قرارداد', 'پورسانت', 'نرخ', 'کد معرفی', 'لینک معرفی'], en: ['agreement', 'commission', 'rate', 'referral code', 'referral link'] },
  },
  {
    id: 'partner-my-profile',
    group: 'admin',
    paths: ['/partner'],
    permission: 'PartnerPortal.Access',
    title: b('پروفایل من (پنل بازاریاب)', 'My Profile (partner portal)'),
    summary: b(
      'مشخصات همکاری شما، قرارداد فعال، نرخ‌های جاری پورسانت و کد و لینک معرفی. این صفحه فقط خواندنی است؛ برای تغییر با مدیر فروش تماس بگیرید.',
      'Your partnership details, active agreement, current commission rates and referral code and link. This page is read-only; contact the sales manager for changes.',
    ),
    sections: [
      { kind: 'tips', title: TIPS, items: [
        item(null, b('لینک یا کد معرفی را برای شرکت‌ها بفرستید؛ شرکتی که با آن ثبت شود به نام شما ثبت می‌شود.', 'Send the referral link or code to companies; a company that signs up with it is credited to you.')),
        item(null, b('پورسانت فقط از مبلغ وصول‌شده و پس از کسر تخفیف و استرداد محاسبه می‌شود.', 'Commission is calculated only on amounts actually collected, after discounts and refunds.')),
      ] },
    ],
    keywords: { fa: ['بازاریاب', 'پورسانت', 'کد معرفی'], en: ['partner', 'commission', 'referral'] },
  },
  {
    id: 'partner-dashboard',
    group: 'admin',
    paths: ['/partner/dashboard', '/partner/app'],
    permission: 'PartnerPortal.Access',
    title: b('داشبورد من (پنل بازاریاب)', 'My Dashboard (partner portal)'),
    summary: b(
      'همه‌ی داده‌ی خودتان در یک صفحه: سرنخ‌ها و ثبت سرنخ تازه، شرکت‌های معرفی‌شده، پورسانت و مانده، نشان و رتبه، و تابلوی رقابت ماهانه.',
      'All your own data in one page: leads and new lead entry, referred companies, commissions and balance, badge and rank, and the monthly competition.',
    ),
    sections: [
      { kind: 'buttons', title: BUTTONS, items: [
        item(b('ثبت سرنخ جدید', 'New lead'), b('در تب «سرنخ‌های من». سرنخ به نام خودتان و با منبع «بازاریاب» ثبت می‌شود؛ نیازی به فرستادن کد معرفی نیست.', 'In the "My leads" tab. The lead is recorded under your name with the "Partner" source; no referral code needed.')),
        item(b('ساخت سازمان آزمایشی', 'Create trial organization'), b('سازمان مشتری با دوره‌ی آزمایشی یک‌ماهه می‌سازد: نام شرکت، نام و نام کاربری مدیر سازمان، رمز اولیه. سازمان با سقف ۳ خودرو و ۳ مورد از هر فعالیت و ۴ کاربر شروع می‌کند؛ پس از پایان دوره فقط خواندن ممکن است و برای ادامه باید اشتراک خریداری شود. مشخصات ورود در پایان همان لحظه نمایش داده می‌شود و سازمان به انتساب شما اضافه می‌شود.', 'Creates a customer organization with a one-month trial: company name, admin name and username, initial password. The organization starts with limits of 3 vehicles and 3 of each activity, and 4 users; after the trial it is read-only and a subscription is needed to continue. The sign-in details are shown immediately and the organization is attributed to you.')),
      ] },
      { kind: 'fields', title: FIELDS, items: [
        item(b('نام شرکت یا سازمان', 'Company name'), b('الزامی. همین نام در فهرست سرنخ‌های شما و تیم فروش دیده می‌شود.', 'Required. This name appears in your list and the sales team\'s.')),
        item(b('نام شخص تماس و شماره تماس', 'Contact person and phone'), b('الزامی. اگر شرکت قبلاً با همین شماره ثبت شده باشد، سرنخ رد نمی‌شود؛ فقط علامت «احتمال تکرار» می‌خورد تا تیم فروش بررسی کند.', 'Required. If a company with the same phone already exists, the lead is not rejected; it is only flagged as a possible duplicate for the sales team to check.')),
        item(b('پیگیری بعدی', 'Next follow-up'), b('تاریخ یادآوری برای خودتان و تیم فروش؛ اختیاری.', 'A reminder date for you and the sales team; optional.')),
      ] },
      { kind: 'columns', title: COLUMNS, items: [
        item(b('وضعیت', 'Status'), b('وضعیت سرنخ را تیم فروش تغییر می‌دهد؛ تبدیل‌شده یعنی شرکت مشتری شده است و پورسانت از پرداخت واقعی محاسبه می‌شود.', 'The sales team changes the lead status; Converted means the company became a customer and commission is calculated from actual payment.')),
        item(b('نشان و رتبه', 'Badge and rank'), b('نشان بر اساس پورسانت ۱۲ ماه اخیر و آستانه‌های تنظیمات است. مبلغ باقی‌مانده تا نشان بعدی در نوار پیشرفت دیده می‌شود.', 'The badge is based on the last 12 months\' commission and the configured thresholds. The amount remaining to the next badge is shown in the progress bar.')),
        item(b('رقابت ماهانه', 'Monthly competition'), b('ده بازاریاب اول همان ماه بر اساس پورسانت؛ نام دیگران نیمه‌پنهان است و ردیف شما مشخص می‌شود.', 'The top ten partners of that month by commission; other names are partly hidden and your row is marked.')),
        item(b('مقایسه با میانگین', 'Comparison with the average'), b('نمودار شش ماه اخیر، پورسانت شما را با میانگین همه‌ی بازاریابان فعال مقایسه می‌کند. با بردن نشانگر روی ستون‌ها مقدار همان ماه دیده می‌شود و دکمه‌ی «نمایش جدول» اعداد را جدولی نشان می‌دهد.', 'The last-six-months chart compares your commission with the average of all active partners. Hovering or focusing a column shows that month, and "Show table" lists the numbers.')),
        item(b('شرکت‌های من', 'My companies'), b('برای هر شرکت معرفی‌شده: پلن و پایان اشتراک، اعتبار AI، تعداد خودروی فعال از کل، راننده‌ی فعال و پورسانتی که از همان شرکت کسب کرده‌اید.', 'For each referred company: plan and subscription end, AI credits, active vehicles out of the total, active drivers and the commission you earned from that company.')),
      ] },
      { kind: 'tips', title: TIPS, items: [
        item(null, b('چک‌لیست شروع کار (پروفایل و شبا، قرارداد فعال، اولین سرنخ، اولین تبدیل) بالای داشبورد نشان داده می‌شود.', 'The getting-started checklist (profile and IBAN, active agreement, first lead, first conversion) is shown above the dashboard.')),
      ] },
    ],
    keywords: { fa: ['داشبورد', 'سرنخ', 'نشان', 'رتبه', 'رقابت', 'آزمایشی', 'دمو'], en: ['dashboard', 'lead', 'badge', 'rank', 'competition', 'trial', 'demo'] },
  },
  {
    id: 'sales-leads-list',
    group: 'admin',
    paths: ['/admin/sales/leads'],
    permission: 'SalesLeads.View',
    title: b('سرنخ‌ها', 'Leads'),
    summary: b(
      'شرکت‌هایی که بازاریاب معرفی کرده، از فرم سایت درخواست داده‌اند یا کارشناس فروش ثبت کرده است. پیش‌فرض فقط سرنخ‌های باز نمایش داده می‌شوند.',
      'Companies referred by a partner, sent through the website form or entered by sales staff. By default only open leads are shown.',
    ),
    sections: [
      { kind: 'columns', title: COLUMNS, items: [
        item(b('وضعیت', 'Status'), b('جدید، تماس گرفته شد، واجد شرایط، درخواست دمو و در حال مذاکره «باز»اند؛ تبدیل‌شده، ردشده و از دست رفته «بسته».', 'New, Contacted, Qualified, Demo requested and In negotiation are open; Converted, Rejected and Lost are closed.')),
        item(b('منبع', 'Source'), b('ثبت مدیر، لینک معرفی، کد معرفی یا فرم سایت؛ برای فرم سایت موضوع درخواست هم نمایش داده می‌شود.', 'Entered by staff, referral link, referral code or website form; for the website form the request topic is shown too.')),
        item(b('نام شرکت', 'Company name'), b('نشان کپی کنار نام یعنی درخواست سایت احتمالاً تکراری است و باید بررسی شود.', 'A copy icon next to the name means a website request is probably a duplicate and should be checked.')),
        item(b('عملیات', 'Actions'), b('«پیامک»: متن دلخواه یا یکی از متن‌های آماده به موبایل سرنخ فرستاده و در تاریخچه‌ی آن ثبت می‌شود (درگاه پیامک باید تنظیم شده باشد). «تبدیل به مشتری»: برای سرنخ‌های باز، همان فرم صفحه‌ی جزئیات؛ سازمان مشتری ساخته و سرنخ «تبدیل‌شده» می‌شود.', '"SMS": sends your text or a ready template to the lead\'s mobile and records it in its history (the SMS gateway must be set up). "Convert to customer": for open leads, the same form as the details page; a customer organization is created and the lead becomes "Converted".')),
      ] },
      { kind: 'tips', title: b('نکته‌ها', 'Tips'), items: [
        item(null, b('آیکن نامه در نوار بالا درخواست‌های تازه‌ی سایت و درخواست‌های همکاری در انتظار را با هم می‌شمارد؛ همین دو در داشبورد مالک هم نمایش داده می‌شوند.', 'The envelope icon in the top bar counts new website requests and pending partner applications together; both also appear on the owner dashboard.')),
      ] },
    ],
    keywords: { fa: ['سرنخ', 'مشتری بالقوه', 'پیگیری', 'قیف فروش', 'پیامک', 'تبدیل به مشتری', 'درخواست سایت'], en: ['lead', 'prospect', 'follow-up', 'pipeline', 'crm', 'sms', 'convert', 'website request'] },
  },
  {
    id: 'sales-leads-create',
    group: 'admin',
    paths: ['/admin/sales/leads/create'],
    permission: 'SalesLeads.Create',
    title: b('افزودن سرنخ', 'Add lead'),
    summary: b(
      'سرنخ تازه با مشخصات شرکت، بازاریاب معرف و مسئول پیگیری. اگر شرکت با همان شناسه ملی، شماره تماس یا نام قبلاً سرنخ باز یا سازمان مشتری داشته باشد، هشدار نمایش داده می‌شود و ذخیره انجام نمی‌شود.',
      'A new lead with the company details, referring partner and follow-up owner. If the company already has an open lead or customer organization with the same national ID, phone or name, a warning is shown and it is not saved.',
    ),
    sections: [
      { kind: 'fields', title: FIELDS, items: [
        item(b('نام شرکت', 'Company name'), b('برای تشخیص تکرار، «شرکت»، «سهامی خاص»، فاصله و حروف عربی یکسان‌سازی می‌شوند.', 'For duplicate checks, words like "company", spacing and Arabic letters are normalised.'), true),
        item(b('معرف', 'Referrer'), b('بازاریاب یا کد معرفی. با انتخاب بازاریاب، پنجره‌ی انتساب (پیش‌فرض ۹۰ روز، در تنظیمات فروش) از همین حالا شروع می‌شود.', 'A partner or a referral code. Choosing a partner starts the attribution window (default 90 days, in the sales settings) now.')),
        item(b('مسئول پیگیری', 'Follow-up owner'), b('فقط کاربرانی که مجوز سرنخ‌ها را دارند (مثل مدیر فروش). خالی بماند یعنی خود شما.', 'Only users with the leads permission (such as sales managers). Leave empty for yourself.')),
      ] },
    ],
  },
  {
    id: 'sales-lead-detail',
    group: 'admin',
    paths: ['/admin/sales/leads/:id'],
    permission: 'SalesLeads.View',
    title: b('جزئیات سرنخ', 'Lead details'),
    summary: b(
      'خلاصه‌ی سرنخ، پیگیری‌ها (تماس، جلسه، دمو، پیش‌فاکتور)، مشخصات و تاریخچه، و دکمه‌های تغییر وضعیت، مسئول، بازاریاب و تبدیل به مشتری.',
      'The lead summary, follow-ups (calls, meetings, demos, quotes), details and history, with buttons to change the status, owner and partner, and to convert to a customer.',
    ),
    sections: [
      { kind: 'buttons', title: BUTTONS, items: [
        item(b('تغییر وضعیت', 'Change status'), b('رد، ازدست‌رفتن و بازگشایی سرنخ بسته دلیل لازم دارد. بازگشایی اگر سرنخ باز دیگری برای همان شرکت باشد انجام نمی‌شود.', 'Rejecting, losing or reopening a closed lead requires a reason. Reopening is refused if another open lead exists for the same company.')),
        item(b('بازاریاب', 'Partner'), b('تغییر بازاریاب با دلیل؛ پنجره‌ی انتساب از همان لحظه دوباره شروع می‌شود.', 'Changes the partner with a reason; the attribution window restarts at that moment.')),
        item(b('تبدیل به مشتری', 'Convert to customer'), b('سازمان تازه (با Slug یکتا و در صورت نیاز مدیر سازمان) می‌سازد یا سرنخ را به سازمان موجود وصل می‌کند. اگر پنجره‌ی انتساب معتبر باشد سازمان به بازاریاب منتسب می‌شود؛ پس از پایان پنجره فقط با گزینه‌ی مخصوص و دلیل. همه در یک مرحله انجام یا هیچ‌کدام انجام نمی‌شود.', 'Creates a new organization (with a unique slug and optionally its admin) or links an existing one. If the attribution window is valid the organization is credited to the partner; after it ends only with the override option and a reason. Everything happens in one step or not at all.')),
      ] },
      { kind: 'tabs', title: b('تب‌ها', 'Tabs'), items: [
        item(b('پیگیری', 'Follow-up'), b('ثبت تماس، جلسه، دمو، پیش‌فاکتور، ایمیل یا یادداشت. «اقدام بعدی» تاریخ پیگیری بعدی سرنخ را تعیین می‌کند. تغییر وضعیت و مسئول خودکار اینجا ثبت می‌شوند.', 'Record calls, meetings, demos, quotes, emails or notes. "Next action" sets the lead\'s next follow-up date. Status and owner changes are added here automatically.')),
        item(b('مشخصات', 'Details'), b('ویرایش مشخصات شرکت؛ سرنخ تبدیل‌شده قابل ویرایش نیست.', 'Edit the company details; a converted lead cannot be edited.')),
      ] },
    ],
  },
  {
    id: 'sales-referred-companies',
    group: 'admin',
    paths: ['/admin/sales/companies'],
    permission: 'SalesLeads.View',
    title: b('شرکت‌های معرفی‌شده', 'Referred Companies'),
    summary: b(
      'سازمان‌های مشتری و بازاریابی که به او منتسب‌اند. هر سازمان در هر زمان حداکثر یک بازاریاب دارد و تاریخچه‌ی تغییرها حذف نمی‌شود.',
      'Customer organizations and the partner each is credited to. An organization has at most one partner at a time, and the history of changes is never deleted.',
    ),
    sections: [
      { kind: 'buttons', title: BUTTONS, items: [
        item(b('تغییر انتساب', 'Change attribution'), b('انتساب فعلی را می‌بندد و بازاریاب تازه (یا هیچ‌کس) را از همین لحظه جایگزین می‌کند. دلیل الزامی است.', 'Closes the current attribution and credits a new partner (or nobody) from now on. A reason is required.')),
        item(b('منتسب کردن سازمان', 'Credit an organization'), b('برای سازمانی که هنوز بازاریاب ندارد (مثلاً مشتری قدیمی).', 'For an organization that has no partner yet (for example an older customer).')),
      ] },
    ],
    keywords: { fa: ['انتساب', 'مشتری معرفی‌شده'], en: ['attribution', 'referred customer'] },
  },
  {
    id: 'sales-pricing',
    group: 'admin',
    paths: ['/admin/sales/pricing'],
    permission: 'Pricing.Manage',
    title: b('پلن‌ها و قیمت', 'Plans & Pricing'),
    summary: b(
      'پلن‌های اشتراک با حقوق و پله‌های قیمت بر اساس تعداد خودرو، دوره‌های پرداخت با تخفیف هر دوره، افزونه‌ها با قیمت نسخه‌دار، و پیش‌فاکتور تعاملی. هیچ نرخی در کد ثابت نیست.',
      'Subscription plans with features and per-vehicle price tiers, billing periods with their discounts, add-ons with versioned prices, and an interactive quote. No rate is fixed in code.',
    ),
    sections: [
      { kind: 'buttons', title: BUTTONS, items: [
        item(b('پلن تازه', 'New plan'), b('کد پلن (بعداً تغییر نمی‌کند)، نام، تعداد پیش‌فرض خودرو، حقوق و پله‌های قیمت اولیه. پلن «توافقی» پله ندارد.', 'Plan code (cannot change later), name, default vehicle count, features and the first price tiers. A "custom" plan has no tiers.')),
        item(b('نسخه‌ی قیمت تازه', 'New price version'), b('نرخ تازه از تاریخ انتخاب‌شده؛ نسخه‌ی فعلی در همان تاریخ بسته می‌شود. دلیل الزامی است. نسخه‌ای که در سفارش استفاده شده قفل می‌شود.', 'New rates from the chosen date; the current version ends on that date. A reason is required. A version used by an order becomes locked.')),
      ] },
      { kind: 'fields', title: b('پله‌های قیمت', 'Price tiers'), items: [
        item(b('از خودرو', 'From vehicle'), b('پله‌ها باید بدون فاصله از خودرو ۱ شروع شوند؛ مثلاً ۱ تا ۱۰، ۱۱ تا ۵۰، ۵۱ تا ۱۰۰ و سپس بدون سقف.', 'Tiers must start at vehicle 1 with no gaps, e.g. 1–10, 11–50, 51–100 and then open-ended.')),
        item(b('نرخ ماهانه‌ی هر خودرو', 'Monthly rate per vehicle'), b('نرخ هر خودرو در همان بازه؛ برای خودروهای بیشتر از آخرین سقف همان نرخ پله‌ی بدون سقف اعمال می‌شود.', 'The per-vehicle rate for that band; vehicles above the last limit use the open-ended tier\'s rate.')),
      ] },
      { kind: 'fields', title: b('پیش‌فاکتور', 'Quote'), items: [
        item(b('تخفیف اضافه (٪)', 'Extra discount (%)'), b('بر فراز تخفیف دوره. اگر مجموع تخفیف از سقف «بدون تأیید» در تنظیمات فروش بیشتر شود، پیش‌فاکتور برچسب «نیازمند تأیید» می‌گیرد.', 'On top of the period discount. If the total discount exceeds the "without approval" limit in the sales settings, the quote is flagged as needing approval.')),
        item(b('هزینه‌ی راه‌اندازی', 'Onboarding fee'), b('دستی قابل تغییر است و تخفیف روی آن اعمال نمی‌شود؛ مالیات روی آن هم حساب می‌شود.', 'Can be changed by hand and does not receive the discount; VAT still applies.')),
      ] },
      { kind: 'tips', title: TIPS, items: [
        item(null, b('حداقل هوش مصنوعیِ هر پلن با سه ویژگی تنظیم می‌شود: AiExcelFree (پیش‌فرض true، آپلود اکسل رایگان)، AiImageReadsPerVehicle (پیش‌فرض ۱، خواندن تصویر در ماه به ازای هر خودرو) و AiVoicePerVehicle (پیش‌فرض ۳، راهنمای صوتی در ماه به ازای هر خودرو). اگر ویژگی‌ای تنظیم نشود، همین پیش‌فرض‌ها اعمال می‌شود.', 'Each plan AI minimum is set with three features: AiExcelFree (default true, free Excel upload), AiImageReadsPerVehicle (default 1, image reads per month per vehicle) and AiVoicePerVehicle (default 3, voice guidance per month per vehicle). When a feature is absent the default applies.')),
      ] },
    ],
    keywords: { fa: ['قیمت', 'پلن', 'پله', 'پیش‌فاکتور', 'تخفیف', 'افزونه', 'هوش مصنوعی'], en: ['pricing', 'plan', 'tier', 'quote', 'discount', 'add-on', 'ai'] },
  },
  {
    id: 'sales-subscriptions',
    group: 'admin',
    paths: ['/admin/sales/subscriptions'],
    permission: 'Subscriptions.View',
    title: b('اشتراک‌ها', 'Subscriptions'),
    summary: b(
      'اشتراک هر سازمان مشتری با پلن، تعداد خودرو، دوره و مبلغ ثبت‌شده. پس از ثبت، مبلغ و نسخه‌های قیمتِ استفاده‌شده ذخیره و قفل می‌شوند و پلن، سقف خودرو/کاربر و افزونه‌ها روی سازمان اعمال می‌شوند.',
      "Each customer organization's subscription with its plan, vehicle count, period and recorded amount. Once saved, the amount and the price versions used are stored and locked, and the plan, vehicle/user limits and add-ons are applied to the organization.",
    ),
    sections: [
      { kind: 'buttons', title: BUTTONS, items: [
        item(b('ثبت اشتراک', 'New subscription'), b('سازمان، پلن قیمت‌دار، تعداد خودرو، دوره، افزونه‌ها، تخفیف اضافه و هزینه‌ی راه‌اندازی. با «محاسبه‌ی پیش‌نمایش» مبلغ نهایی را پیش از ثبت ببینید. اگر تخفیف از سقف «بدون تأیید» بیشتر باشد، تا روشن‌کردن «تأیید تخفیف» ذخیره نمی‌شود.', 'Organization, priced plan, vehicle count, period, add-ons, extra discount and onboarding fee. Use "Calculate preview" to see the total before saving. If the discount is above the "without approval" limit it is not saved until "discount approval" is switched on.')),
        item(b('مهاجرت مشتریان فعلی', 'Migrate existing customers'), b('برای سازمان‌هایی که هنوز اشتراک ندارند، از پلن و سقف خودروی فعلی‌شان اشتراک می‌سازد. پیش‌نمایش نشان می‌دهد چه ساخته می‌شود؛ اجرای دوباره چیزی را تکرار نمی‌کند.', 'Creates subscriptions from the current plan and vehicle limit for organizations that have none. The preview shows what will be created, and running it again creates nothing new.')),
        item(b('فعال‌سازی', 'Activate'), b('اشتراک «در انتظار پرداخت» یا «پیش‌نویس» را فعال و محدودیت‌ها را روی سازمان اعمال می‌کند.', 'Activates a "pending payment" or "draft" subscription and applies its limits to the organization.')),
        item(b('لغو', 'Cancel'), b('با دلیل. اگر همین اشتراک اشتراک جاری سازمان باشد، دسترسی سازمان پایان می‌یابد و افزونه‌ها خاموش می‌شوند؛ سابقه باقی می‌ماند.', 'Requires a reason. If it is the organization\'s current subscription, access ends and add-ons switch off; the history is kept.')),
      ] },
      { kind: 'tips', title: TIPS, items: [
        item(null, b('ثبت اشتراک تازه برای سازمانی که اشتراک فعال دارد، اشتراک قبلی را در تاریخ شروع اشتراک تازه پایان می‌دهد (تمدید یا ارتقا).', 'Saving a new subscription for an organization that already has an active one ends the previous one on the new start date (renewal or upgrade).')),
        item(null, b('سازمانی که اشتراک دارد، پلن و سقف‌هایش را فقط از همین صفحه می‌توان تغییر داد؛ فرم سازمان برای این فیلدها قفل است.', 'For an organization with a subscription, the plan and limits can only be changed from this page; the organization form is locked for those fields.')),
      ] },
    ],
    keywords: { fa: ['اشتراک', 'تمدید', 'ارتقا', 'لغو'], en: ['subscription', 'renew', 'upgrade', 'cancel'] },
  },
  {
    id: 'sales-ai-packages',
    group: 'admin',
    paths: ['/admin/sales/ai-packages'],
    permission: 'AiPackages.Manage',
    title: b('بسته‌ها و نرخ اعتبار هوش مصنوعی', 'AI Packages & Credit Rates'),
    summary: b(
      'بسته‌های اعتبار، نرخ هر عملیات، قیمت مدل‌ها و سیاست مصرف. هیچ نرخی در کد ثابت نیست؛ هر تغییر نسخه‌ی تازه با تاریخ اعتبار است و در تاریخچه ثبت می‌شود.',
      'Credit packages, the rate of each operation, model prices and the consumption policy. No rate is fixed in code; each change is a new version with an effective date and is audited.',
    ),
    sections: [
      { kind: 'fields', title: FIELDS, items: [
        item(b('بسته', 'Package'), b('کد، نام، نوع (خریداری، توافقی، رایگان، همراه اشتراک)، تعداد اعتبار، قیمت و مدت اعتبار. بسته‌ی توافقی قیمت ثابت ندارد و هنگام شارژ، قیمت دستی وارد می‌شود.', 'Code, name, kind (purchased, negotiated, free, subscription), credits, price and validity. A negotiated package has no fixed price; a manual price is entered when granting it.')),
        item(b('نرخ عملیات', 'Operation rate'), b('هر عملیات چند اعتبار مصرف می‌کند: پرسش دستیار، خواندن سند محلی/ابری و نگاشت هوشمند اکسل. پیش‌فرض: پرسش ۱، OCR محلی ۰ (رایگان) و بقیه ۱.', 'How many credits each operation costs: assistant question, local/cloud document reading and smart Excel mapping. Defaults: question 1, local OCR 0 (free), the rest 1.')),
        item(b('قیمت مدل', 'Model price'), b('قیمت ورودی/خروجی هر میلیون توکن و هزینه‌ی هر درخواست، برای محاسبه‌ی هزینه‌ی واقعی ابری (Billed) یا برآورد داخلی مدل محلی. قیمت‌های appsettings فقط تا وقتی این جدول خالی است استفاده می‌شوند.', 'Input/output price per million tokens and cost per request, used for the real cloud cost (Billed) or the local model estimate. appsettings prices are used only while this table is empty.')),
        item(b('تنظیمات اعتبار', 'Credit settings'), b('اعتبار رایگان ماهانه، آستانه‌های هشدار ۷۵/۹۰/۱۰۰، ترتیب مصرف، سیاست اتمام (توقف، پیشنهاد خرید، مصرف معوق)، ارزش اعتبار معوق، انتقال به ماه بعد و نرخ دلار برای گزارش حاشیه.', 'Monthly free credits, 75/90/100 warning thresholds, consumption order, exhaustion policy (stop, offer purchase, overage), overage credit value, rollover and the USD rate for the margin report.')),
      ] },
      { kind: 'buttons', title: BUTTONS, items: [
        item(b('نسخه‌ی تازه', 'New version'), b('نسخه‌ی تازه‌ی قیمت یا نرخ با تاریخ شروع بعد از نسخه‌ی فعلی. نسخه‌ای که در یک شارژ استفاده شده قفل است و فقط با نسخه‌ی تازه تغییر می‌کند.', 'A new price or rate version starting after the current one. A version used in a grant is locked and can only be superseded by a new version.')),
        item(b('بازخوانی', 'Reload'), b('کاتالوگ را از سرور دوباره می‌خواند.', 'Reloads the catalog from the server.')),
      ] },
      { kind: 'tips', title: TIPS, items: [
        item(null, b('تغییر نرخ روی مصرف گذشته اثر ندارد؛ هر مصرف، نرخ و ارزش لحظه‌ی خودش را در دفترکل نگه می‌دارد.', 'A rate change never affects past usage; each consumption keeps its own rate and value in the ledger.')),
        item(null, b('اگر برای عملیاتی نرخ ثبت نکرده باشید، مقدار پیش‌فرض (Seed) استفاده می‌شود؛ OCR محلی رایگان است مگر خودتان نرخ تعیین کنید.', 'Until a rate is recorded, the seed default applies; local OCR is free unless you set a rate yourself.')),
      ] },
    ],
    keywords: { fa: ['اعتبار', 'بسته', 'نرخ', 'هوش مصنوعی'], en: ['credit', 'package', 'rate', 'ai'] },
  },
  {
    id: 'sales-ai-credits',
    group: 'admin',
    paths: ['/admin/sales/ai-credits'],
    permission: 'Subscriptions.View',
    title: b('اعتبار هوش مصنوعی سازمان‌ها', 'Organizations’ AI Credits'),
    summary: b(
      'مانده و مصرف ماه هر سازمان، سبدهای اعتبار، دفترکل، شارژ بسته، اصلاح دستی و گزارش هزینه‌ی واقعی سرویس‌دهنده در برابر مبلغ فروش.',
      'Each organization’s balance and monthly usage, credit buckets, ledger, package grants, manual adjustments and the report of real provider cost against the customer charge.',
    ),
    sections: [
      { kind: 'columns', title: COLUMNS, items: [
        item(b('مانده', 'Balance'), b('اعتبار قابل مصرف در سبدهای فعال. اعتبار منقضی خودکار بسته می‌شود.', 'Usable credits across active buckets. Expired credits are closed automatically.')),
        item(b('درصد مصرف', 'Usage percent'), b('مصرف این ماه نسبت به مجموع مصرف و مانده. آستانه‌های هشدار از تنظیمات می‌آیند.', 'This month’s usage against usage plus balance. Warning thresholds come from the settings.')),
      ] },
      { kind: 'buttons', title: BUTTONS, items: [
        item(b('شارژ بسته', 'Grant package'), b('بسته‌ای را به سازمان اضافه می‌کند؛ مبلغ و ارزش هر اعتبار از نسخه‌ی بسته گرفته می‌شود. فاکتور و پرداخت آنلاین در فاز ۷ اضافه می‌شود.', 'Adds a package to the organization; the price and per-credit value come from the package version. Invoices and online payment arrive in Phase 7.')),
        item(b('اصلاح', 'Adjust'), b('افزایش یا کاهش دستی با دلیل اجباری؛ در تاریخچه ثبت می‌شود. کاهش بیشتر از مانده ممکن نیست.', 'A manual increase or decrease with a required reason, audited. A decrease larger than the balance is not allowed.')),
        item(b('اجرای شارژ ماهانه', 'Run monthly grants'), b('شارژ رایگان/حق پلن و اعتبار افزونه‌ی هوش مصنوعی را برای همه‌ی سازمان‌ها برای ماه جاری (یک‌بار) می‌سازد و سبدهای منقضی را می‌بندد.', 'Creates the free/plan credits and the AI add-on credits for every organization for the current month (once) and closes expired buckets.')),
        item(b('جزئیات و دفترکل', 'Details & ledger'), b('سبدهای فعال با تاریخ انقضا و ارزش هر اعتبار، و ۲۰۰ ردیف آخر دفترکل (شارژ، مصرف، آزادسازی، انقضا، اصلاح).', 'Active buckets with expiry and per-credit value, and the last 200 ledger rows (grant, consumption, release, expiry, adjustment).')),
      ] },
      { kind: 'tips', title: TIPS, items: [
        item(null, b('سبدها به ترتیب تنظیم‌شده مصرف می‌شوند (پیش‌فرض: رایگان/پلن ← افزونه ← بسته) و مصرف هم‌زمان هرگز مانده را منفی نمی‌کند.', 'Buckets are consumed in the configured order (default: free/plan, add-on, package) and concurrent usage never drives the balance negative.')),
        item(null, b('سیاست «مصرف معوق» اجازه‌ی عبور از مانده را می‌دهد و اعتبار معوق با ارزش تعیین‌شده در گزارش و صورت‌حساب بعدی می‌آید.', 'The "overage" policy allows usage beyond the balance; overage credits appear in the report and the next invoice at the configured value.')),
        item(null, b('گزارش ماهانه، اعتبار مصرف‌شده، مبلغ فروش، هزینه‌ی واقعی/برآوردی سرویس‌دهنده و حاشیه‌ی تخمینی را جدا نشان می‌دهد؛ این دو هزینه با هم جمع نمی‌شوند.', 'The monthly report shows credits used, customer charge, the provider’s real/estimated cost and the estimated margin separately; the two cost types are never mixed.')),
      ] },
    ],
    keywords: { fa: ['اعتبار', 'مصرف', 'هزینه', 'حاشیه'], en: ['credit', 'usage', 'cost', 'margin'] },
  },

  {
    id: 'sales-invoices',
    group: 'admin',
    paths: ['/admin/sales/invoices', '/admin/sales/payment-gateways'],
    permission: 'Invoices.View',
    title: b('فاکتورها و پرداخت‌ها', 'Invoices & Payments'),
    summary: b(
      'فاکتور از سفارش اشتراک یا بسته‌ی اعتبار ساخته می‌شود. پرداخت دستی و درگاه هر دو ثبت می‌شوند، اما فقط پس از تأیید مستقل پرداخت، اشتراک فعال یا بسته شارژ می‌شود. فاکتور و پرداخت حذف نمی‌شوند؛ استرداد سند برگشت می‌سازد.',
      'Invoices are built from a subscription order or a credit package. Manual and gateway payments are both recorded, but the subscription is activated or the package granted only after the payment is verified independently. Invoices and payments are never deleted; a refund creates a reversal document.',
    ),
    sections: [
      { kind: 'buttons', title: BUTTONS, items: [
        item(b('پرداخت دستی', 'Manual payment'), b('مبلغ واریز، شماره‌ی پیگیری بانکی، تاریخ و یادداشت را ثبت می‌کند. شماره‌ی تکراری پذیرفته نمی‌شود. پرداخت کامل، فاکتور را «پرداخت شده» و سند مبنا را اعمال می‌کند.', 'Records the amount, bank tracking number, date and note. A duplicate tracking number is rejected. A full payment marks the invoice paid and applies the underlying document.')),
        item(b('پرداخت آنلاین', 'Pay online'), b('درگاه فعال و پیکربندی‌شده را انتخاب می‌کند و کاربر را به درگاه می‌فرستد. بازگشت از درگاه فقط اعلان است؛ سرور پرداخت را مستقل تأیید و مبلغ را تطبیق می‌دهد.', 'Chooses an enabled, configured gateway and sends the user to it. Returning from the gateway is only a notification; the server verifies the payment itself and matches the amount.')),
        item(b('استرداد', 'Refund'), b('کامل یا جزئی، با دلیل. فاکتور دوباره محاسبه می‌شود؛ اشتراک خودکار لغو نمی‌شود.', 'Full or partial, with a reason. The invoice is recalculated; the subscription is not cancelled automatically.')),
        item(b('ابطال', 'Void'), b('فقط برای فاکتور بدون پرداخت تأییدشده. فاکتور و شماره‌اش باقی می‌مانند.', 'Only for an invoice without a verified payment. The invoice and its number remain.')),
        item(b('دانلود PDF', 'Download PDF'), b('در جزئیات فاکتور: فایل PDF فاکتور با ردیف‌ها، تخفیف، مالیات، مبلغ نهایی، پرداخت‌شده، مانده و پرداخت‌ها. مبالغ دقیق با نام پولِ تنظیم «واحد پول» هستند. در «صورت‌حساب من» هم هست.', 'In the invoice details: a PDF of the invoice with its lines, discount, tax, total, paid, balance and payments. Amounts are exact with the currency name from the “Currency” setting. Also available in “My billing”.')),
        item(b('تطبیق پرداخت‌ها', 'Reconcile payments'), b('پرداخت‌های آنلاین معلق را دوباره با درگاه بررسی و مبالغ فاکتورها را بازمحاسبه می‌کند.', 'Re-checks pending online payments with the gateway and recomputes invoice amounts.')),
      ] },
      { kind: 'tips', title: TIPS, items: [
        item(null, b('کلید و Merchant ID درگاه فقط در تنظیمات امن سرور است؛ صفحه‌ی «درگاه‌های پرداخت» فقط وضعیت پیکربندی و فعال/غیرفعال را نشان می‌دهد.', 'Gateway keys and merchant IDs live only in the secure server configuration; the "Payment gateways" page shows only configuration status and the enabled switch.')),
        item(null, b('Callback جعلی یا تکراری، پرداخت ناموفق یا مبلغ ناهمخوان چیزی را فعال نمی‌کند.', 'A fake or repeated callback, a failed payment or a mismatched amount never activates anything.')),
      ] },
    ],
    keywords: { fa: ['فاکتور', 'پرداخت', 'استرداد', 'درگاه'], en: ['invoice', 'payment', 'refund', 'gateway'] },
  },
  {
    id: 'billing-me',
    group: 'admin',
    paths: ['/billing'],
    permission: 'Billing.ViewOwn',
    title: b('اشتراک و صورت‌حساب', 'Subscription & Billing'),
    summary: b(
      'پلن، تعداد خودرو، تاریخ تمدید، اعتبار هوش مصنوعی، فاکتورها و خرید بسته‌ی اعتبار سازمان شما. پرداخت آنلاین از همین صفحه انجام می‌شود.',
      'Your organization’s plan, vehicle count, renewal date, AI credits, invoices and credit package purchase. Online payment starts from this page.',
    ),
    sections: [
      { kind: 'columns', title: COLUMNS, items: [
        item(b('مانده‌ی بدهی', 'Outstanding balance'), b('جمع مانده‌ی فاکتورهای باز.', 'The total remaining on open invoices.')),
        item(b('اعتبار هوش مصنوعی', 'AI credits'), b('مانده‌ی قابل مصرف حساب اعتبار سازمان.', 'The usable balance of the organization’s credit account.')),
        item(b('هوش مصنوعی سازمان', 'Organization AI'), b('کلید روشن/خاموش هوش مصنوعی فقط برای سازمان شما (فقط مدیر سازمان تغییر می‌دهد). خاموش یعنی هیچ داده‌ای از سازمان به سرویس هوش مصنوعی فرستاده نمی‌شود و خواندن اسناد، گفتار به متن، دستیار و نگاشت اکسل بدون هوش مصنوعی کار می‌کنند. اگر مدیر سامانه هوش مصنوعی را برای همه خاموش کرده باشد، همین‌جا اطلاع داده می‌شود.', 'Turns AI on or off for your organization only (organization admin only). Off means no data from your organization is sent to the AI service; document reading, speech-to-text, the assistant and Excel mapping work without AI. If the system administrator has turned AI off for everyone, this card says so.')),
      ] },
      { kind: 'fields', title: FIELDS, items: [
        item(b('انتخاب پلن', 'Plan'), b('کارت هر پلن فعال قیمت‌دار قابل انتخاب است؛ پلن توافقی برای خرید آنلاین نمایش داده نمی‌شود. سقف کاربران و قابلیت‌ها در همان کارت نوشته شده است.', 'Each active, priced plan card can be selected; custom-priced plans are not offered for online purchase. The user limit and features are shown on the card.')),
        item(b('تعداد خودرو', 'Vehicle count'), b('قیمت پلن پله‌ای است؛ با تغییر تعداد، پیش‌فاکتور دوباره محاسبه می‌شود. پس از فعال‌سازی، همین تعداد سقف خودروی سازمان می‌شود.', 'Plan pricing is tiered; changing the count recalculates the quote. Once activated, this count becomes the organization’s vehicle limit.')),
        item(b('دوره‌ی پرداخت', 'Billing period'), b('دوره‌های فعال از تنظیمات قیمت‌گذاری می‌آیند؛ دوره‌ی بلندتر تخفیف دوره دارد و در پیش‌فاکتور جدا نمایش داده می‌شود.', 'Active periods come from the pricing settings; a longer period carries a period discount, shown separately in the quote.')),
        item(b('افزونه‌ها', 'Add-ons'), b('درخواست خودرو و دستیار هوش مصنوعی به‌صورت ماهانه به مبلغ اضافه می‌شوند؛ هر افزونه پس از پرداخت روی سازمان فعال می‌شود.', 'Vehicle requests and the AI assistant are added monthly; each add-on is enabled on the organization after payment.')),
        item(b('هوش مصنوعی پلن (ماهانه)', 'Plan AI allowance (monthly)'), b('هر پلن حداقل ماهانه دارد: آپلود فایل اکسل رایگان، خواندن تصویر به تعداد خودرو و راهنمای صوتی ۳ برابر خودروها. مصرف این ماه در آمار بالای صفحه دیده می‌شود؛ پس از تمام‌شدن سهمیه، عملیات با پیام خرید اشتراک هوش مصنوعی مسدود می‌شود.', 'Every plan includes a monthly minimum: free Excel upload, image reading equal to the vehicle count and voice guidance 3× the vehicles. This month usage is shown in the stats at the top; once used up, the operation is blocked with a purchase message.')),
      ] },
      { kind: 'buttons', title: BUTTONS, items: [
        item(b('ثبت سفارش و صدور فاکتور', 'Place order and issue invoice'), b('اشتراک را در انتظار پرداخت ثبت و فاکتور آن را با اقلام، تخفیف و مالیات صادر می‌کند. تا وقتی این فاکتور پرداخت‌نشده است سفارش جدید ثبت نمی‌شود. پس از پرداخت کامل، اشتراک فعال، اشتراک قبلی پایان و دوره‌ی آزمایشی تمام می‌شود.', 'Creates the subscription pending payment and issues its invoice with lines, discount and VAT. While that invoice is unpaid no new order can be placed. After full payment the subscription activates, the previous one ends and any trial finishes.')),
        item(b('پرداخت', 'Pay'), b('فاکتور باز را به درگاه فعال می‌فرستد؛ پس از تأیید، فاکتور پرداخت‌شده و سند آن اعمال می‌شود.', 'Sends an open invoice to an enabled gateway; after verification the invoice is paid and its document is applied.')),
        item(b('صدور فاکتور', 'Issue invoice'), b('برای بسته‌ی انتخاب‌شده فاکتور می‌سازد؛ پس از پرداخت، اعتبار به حساب سازمان اضافه می‌شود.', 'Issues an invoice for the chosen package; after payment the credits are added to the organization.')),
        item(b('تمدید زودهنگام', 'Early renewal'), b('اگر همان پلن فعلی را پیش از پایانش بخرید، دوره‌ی جدید از پایان اشتراک فعلی شروع می‌شود و هیچ روزی از دست نمی‌رود؛ سقف‌های فعلی تا پایان دوره‌ی قبلی می‌ماند و سپس خودکار به دوره‌ی جدید می‌رود. ارتقا یا تغییر به پلن دیگر هم از پایان اشتراک فعلی شروع می‌شود و تا آن روز پلن فعلی برقرار است.', 'Buying your current plan before it ends starts the new period when the current one ends, so no days are lost; current limits stay until then and switch automatically. An upgrade or change to another plan also starts when the current subscription ends; the current plan stays until then.')),
        item(b('لغو سفارش', 'Cancel order'), b('سفارش پرداخت‌نشده را لغو و فاکتور باز آن را باطل می‌کند؛ فاکتور دارای پرداخت تأییدشده ابطال نمی‌شود.', 'Cancels the unpaid order and voids its open invoice; an invoice with a confirmed payment cannot be voided.')),
      ] },
    ],
    keywords: { fa: ['صورت‌حساب', 'فاکتور', 'پرداخت', 'اعتبار', 'خرید اشتراک', 'تمدید', 'پلن'], en: ['billing', 'invoice', 'payment', 'credit', 'subscribe', 'renew', 'plan'] },
  },

  {
    id: 'sales-commissions',
    group: 'admin',
    paths: ['/admin/sales/commissions'],
    permission: 'Commissions.View',
    title: b('پورسانت‌ها و تسویه', 'Commissions & Payouts'),
    summary: b(
      'پورسانت از هر پرداخت تأییدشده و فقط برای سازمان‌هایی که انتساب فعال به یک بازاریاب دارند ساخته می‌شود. تخفیف به نسبت بین پلن و افزونه‌ها تقسیم می‌شود؛ مالیات و راه‌اندازی در مبنا نیستند. تأیید، مهلت پرداخت، درخواست تسویه و ثبت تسویه از همین صفحه انجام می‌شود.',
      'A commission is created from each verified payment, only for organizations with an active partner attribution. The discount is shared proportionally across the plan and add-ons; VAT and onboarding are not in the base. Approval, the hold period, payout requests and payouts are handled here.',
    ),
    sections: [
      { kind: 'buttons', title: BUTTONS, items: [
        item(b('تأیید', 'Approve'), b('پورسانت را از «در انتظار» به «تأییدشده» می‌برد. پس از گذشت مهلت تنظیمات، خودکار «قابل پرداخت» می‌شود.', 'Moves a commission from pending to approved. After the configured hold period it becomes payable automatically.')),
        item(b('اختلاف', 'Dispute'), b('با دلیل؛ تا رفع اختلاف در تسویه حساب نمی‌شود.', 'With a reason; it is not settled until resolved.')),
        item(b('ثبت تسویه', 'Record payout'), b('همه‌ی پورسانت‌های قابل پرداخت بازاریاب را با یک سند بانکی تسویه می‌کند. هر تسویه سند مستقل دارد.', 'Settles all of the partner’s payable commissions with one bank document. Each payout is an independent document.')),
      ] },
      { kind: 'tips', title: TIPS, items: [
        item(null, b('استرداد، سند برگشت منفی می‌سازد و از مانده‌ی آینده کم می‌شود؛ رکورد اصلی حذف نمی‌شود.', 'A refund writes a negative reversal that reduces the future balance; the original row is never deleted.')),
        item(null, b('بازاریاب می‌تواند تا مانده‌ی قابل پرداخت درخواست تسویه ثبت کند؛ هر بازاریاب یک درخواست باز دارد.', 'A partner can request up to the payable balance; each partner has one open request at a time.')),
      ] },
    ],
    keywords: { fa: ['پورسانت', 'تسویه', 'برگشت'], en: ['commission', 'payout', 'reversal'] },
  },
  {
    id: 'partner-app-messages',
    group: 'admin',
    paths: ['/partner/app/messages', '/partner/app/messages/platform', '/partner/app/messages/customer/:tenantId'],
    permission: 'PartnerPortal.Access',
    title: b('اپ بازاریاب و پیام‌ها', 'Partner app and messages'),
    summary: b('اپ موبایل نصب‌شدنی بازاریاب با دو بخش «داشبورد» و «پیام‌ها». پیام‌ها فقط از داخل برنامه رد و بدل می‌شوند: با پشتیبانی پلتفرم و با مدیر سازمان‌هایی که مشتری شما هستند.', 'The installable partner mobile app with two tabs, "Dashboard" and "Messages". Messages are exchanged only inside the app: with platform support and with the admins of organizations that are your customers.'),
    sections: [
      { kind: 'tabs', title: b('بخش‌ها', 'Tabs'), items: [
        item(b('داشبورد', 'Dashboard'), b('همان داشبورد پنل بازاریاب: درآمد، رتبه، سرنخ‌ها، شرکت‌ها و پورسانت‌ها.', 'The same partner dashboard: income, standing, leads, companies and commissions.')),
        item(b('پشتیبانی پلتفرم', 'Platform support'), b('گفت‌وگو با مدیران فروش و سوپرادمین درباره‌ی پورسانت، تسویه، سرنخ و همکاری؛ نام پاسخ‌دهنده کنار هر پاسخ دیده می‌شود.', 'A conversation with sales managers and super admins about commissions, payouts, leads and the partnership; the replier\'s name appears on each reply.')),
        item(b('مشتریان من', 'My customers'), b('هر سازمانی که به شما منتسب است یک گفت‌وگو با مدیر همان سازمان دارد. پس از پایان انتساب، تاریخچه فقط خواندنی می‌ماند. پشتیبانی پلتفرم برای رسیدگی به اختلاف می‌تواند این گفت‌وگوها را (فقط خواندنی) ببیند.', 'Each organization attributed to you has one conversation with that organization\'s admin. After the attribution ends the history stays read-only. Platform support can view these conversations (read-only) to resolve disputes.')),
        item(b('روشن کردن اعلان پیام', 'Turn on message notifications'), b('پیام تازه حتی وقتی اپ بسته است اعلان می‌شود. در آیفون ابتدا اپ را به صفحه‌ی اصلی اضافه کنید.', 'New messages raise a notification even when the app is closed. On iPhone, add the app to the home screen first.')),
      ] },
      { kind: 'tips', title: b('نکته‌ها', 'Tips'), items: [
        item(null, b('نصب: آدرس /partner/app را در مرورگر گوشی باز کنید و «افزودن به صفحه‌ی اصلی» را بزنید؛ پس از ورود به همان اپ برمی‌گردید.', 'Install: open /partner/app in the phone browser and choose "Add to home screen"; after sign-in you return to the app.')),
        item(null, b('شما فقط پیام‌ها را می‌بینید، نه اطلاعات داخلی سازمان مشتری.', 'You only see the messages, not the customer organization\'s internal data.')),
      ] },
    ],
    keywords: { fa: ['اپ بازاریاب', 'پیام', 'پشتیبانی', 'مشتری', 'اعلان'], en: ['partner app', 'message', 'support', 'customer', 'notification'] },
  },
  {
    id: 'sales-partner-messages',
    group: 'admin',
    paths: ['/admin/sales/partner-messages'],
    permission: 'PartnerMessages.Manage',
    title: b('پیام بازاریابان', 'Partner messages'),
    summary: b('صندوق مشترک پلتفرم برای پیام بازاریابان: همه‌ی سوپرادمین‌ها و مدیران فروش همین گفت‌وگوها را می‌بینند و پاسخ هر نفر با نامش نمایش داده می‌شود.', 'The platform\'s shared inbox for partner messages: all super admins and sales managers see the same conversations, and each reply shows who sent it.'),
    sections: [
      { kind: 'buttons', title: b('صفحه', 'Page'), items: [
        item(b('فهرست بازاریابان', 'Partner list'), b('خوانده‌نشده‌ها و گفت‌وگوهای اخیر بالاتر؛ جستجو با نام یا کد معرف.', 'Unread and recent conversations first; search by name or referral code.')),
        item(b('گفت‌وگو با بازاریاب', 'Conversation with the partner'), b('پاسخ از داخل برنامه برای بازاریاب فرستاده و روی گوشی او اعلان می‌شود.', 'Replies are sent inside the app and notify the partner\'s phone.')),
        item(b('گفت‌وگو با مشتریان — فقط خواندنی', 'Customer conversations — read-only'), b('گفت‌وگوی بازاریاب با مدیر هر سازمانِ مشتری، برای پشتیبانی و رسیدگی به اختلاف. پلتفرم در این گفت‌وگوها پیام نمی‌فرستد و باز کردن آن‌ها وضعیت «خوانده‌شده» را تغییر نمی‌دهد.', 'The partner\'s conversation with each customer organization\'s admin, for support and disputes. The platform does not post in these conversations and opening them does not change their read state.')),
      ] },
    ],
    keywords: { fa: ['پیام', 'بازاریاب', 'پشتیبانی', 'صندوق'], en: ['message', 'partner', 'support', 'inbox'] },
  },
  {
    id: 'customer-partner-messages',
    group: 'admin',
    paths: ['/partner-messages'],
    permission: 'PartnerMessages.Customer',
    title: b('پیام با بازاریاب', 'Messages with your sales partner'),
    summary: b('مدیر سازمان می‌تواند از داخل برنامه با بازاریاب (نماینده‌ی فروش) سازمان گفت‌وگو کند؛ مثلاً برای تمدید، ارتقای پلن یا سؤال درباره‌ی اشتراک.', 'The organization admin can talk to the organization\'s sales partner inside the app, e.g. about renewal, plan upgrades or subscription questions.'),
    sections: [
      { kind: 'tips', title: b('نکته‌ها', 'Tips'), items: [
        item(null, b('فقط وقتی دیده می‌شود که سازمان شما بازاریاب فعال داشته باشد؛ بعد از پایان همکاری، تاریخچه فقط خواندنی است.', 'Available only while your organization has an active sales partner; after the partnership ends the history is read-only.')),
        item(null, b('پشتیبانی پلتفرم برای رسیدگی به اختلاف می‌تواند این گفت‌وگو را ببیند.', 'Platform support can view this conversation to resolve disputes.')),
        item(null, b('با «روشن کردن اعلان پیام»، پیام تازه‌ی بازاریاب در همین مرورگر اعلان می‌شود.', 'With "Turn on message notifications", a new message from the partner raises a notification in this browser.')),
      ] },
    ],
    keywords: { fa: ['بازاریاب', 'نماینده فروش', 'پیام', 'تمدید'], en: ['sales partner', 'message', 'renewal'] },
  },
  {
    id: 'owner-dashboard',
    group: 'admin',
    paths: ['/owner'],
    permission: 'Tenant.ManageAll',
    title: b('داشبورد مالک', 'Owner dashboard'),
    summary: b('صفحه‌ی اول مالک (سوپرادمین). مالک و مدیران فروش عضو هیچ سازمان مشتری نیستند (در سازمان سیستمیِ پنهان «پلتفرم» هستند)؛ پس ناوگان، اشتراک و منوی سازمان ندارند و فقط مشتریان، فروش و بازاریابان را مدیریت می‌کنند.', 'The owner\'s (super admin\'s) home page. The owner and sales managers belong to no customer organization (they are in the hidden "Platform" system organization), so they have no fleet, subscription or organization menu; they manage customers, sales and partners only.'),
    sections: [
      { kind: 'tabs', title: b('بخش‌ها', 'Sections'), items: [
        item(b('مشتریان فعال', 'Active customers'), b('تعداد سازمان‌های مشتری فعال، کل و جدید این ماه؛ سازمان‌های سیستمی (پلتفرم، شرکای فروش) شمرده نمی‌شوند.', 'Active, total and new-this-month customer organizations; system organizations (Platform, Sales Partners) are not counted.')),
        item(b('اشتراک رو به پایان', 'Expiring subscriptions'), b('سازمان‌هایی که اشتراکشان در ۳۰ روز آینده تمام می‌شود، به‌علاوه‌ی تعداد معتبر، منقضی و بدون اشتراک.', 'Organizations whose subscription ends within 30 days, plus the number of valid, expired and unsubscribed ones.')),
        item(b('درآمد و صورت‌حساب', 'Revenue and billing'), b('درآمد این ماه (همان محاسبه‌ی گزارش فروش) و مقایسه با ماه قبل، صورت‌حساب‌های پرداخت‌نشده و سررسیدگذشته، و نمودار درآمد خالص شش ماه اخیر در تقویم فعال (با نمایش جدول).', 'This month\'s revenue (same calculation as the sales report) compared with last month, unpaid and overdue invoices, and a six-month net revenue chart in the active calendar (with a table view).')),
        item(b('درخواست‌های در انتظار', 'Pending requests'), b('آخرین درخواست‌های تازه‌ی فرم تماس سایت و درخواست‌های همکاری بازاریابان، با تعداد و پیوند بررسی.', 'The latest new website contact requests and partner applications, with counts and review links.')),
        item(b('بازاریابان و هوش مصنوعی', 'Partners and AI'), b('بازاریابان فعال، درخواست‌های همکاری در انتظار، سرنخ‌های باز، پورسانت قابل پرداخت، پیام‌های خوانده‌نشده‌ی بازاریابان و سود فروش اعتبار هوش مصنوعی.', 'Active partners, pending applications, open leads, payable commissions, unread partner messages and AI credit margin.')),
        item(b('ناوگان مشتریان', 'Customers\' fleet'), b('فقط تعداد خودرو، راننده، کاربر و مأموریت در حال اجرای همه‌ی مشتریان؛ مالک به داده‌ی ناوگان هیچ سازمانی دسترسی ندارد.', 'Only counts of vehicles, drivers, users and running missions across customers; the owner has no access to any organization\'s fleet data.')),
      ] },
      { kind: 'tips', title: b('نکته‌ها', 'Tips'), items: [
        item(null, b('«کارکنان پلتفرم» (مدیریت کاربران) فقط سوپرادمین و مدیر فروش می‌سازد؛ کاربران مشتری از صفحه‌ی همان سازمان (مدیر سازمان) ساخته می‌شوند و نقش‌های پلتفرم به آن‌ها داده نمی‌شود.', '"Platform staff" (user management) creates only super admins and sales managers; customer users are created from that organization\'s page (organization admin) and can never receive platform roles.')),
        item(null, b('مدیر فروش هم کارمند پلتفرم است و پس از ورود به داشبورد فروش می‌رود.', 'Sales managers are platform staff too and land on the sales dashboard after sign-in.')),
      ] },
    ],
    keywords: { fa: ['مالک', 'سوپرادمین', 'پلتفرم', 'مشتریان', 'داشبورد'], en: ['owner', 'super admin', 'platform', 'customers', 'dashboard'] },
  },
];
