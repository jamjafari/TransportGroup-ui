// راهنمای مدیریت کاربران، سازمان‌ها (سوپرادمین)، راه‌اندازی اولیه و پنل راننده
const b = (fa, en) => ({ fa, en });
const item = (label, text, required) => ({ label, text, ...(required ? { required: true } : {}) });

const BUTTONS = b('دکمه‌ها', 'Buttons');
const COLUMNS = b('ستون‌های جدول', 'Table columns');
const FIELDS = b('فیلدهای فرم', 'Form fields');

const formButtons = [
  item(b('ذخیره', 'Save'), b('فرم را بررسی و ذخیره می‌کند.', 'Validates and saves the form.')),
  item(b('انصراف', 'Cancel'), b('تغییرات را پاک می‌کند.', 'Clears your changes.')),
];

export default [
  {
    id: 'users-list',
    group: 'admin',
    paths: ['/admin/users'],
    permission: 'User.View',
    title: b('مدیریت کاربران', 'User Management'),
    summary: b('حساب‌های کاربری سازمان، نقش هر کاربر و وضعیت فعال یا قفل بودن آن‌ها. دسترسی هر کاربر به صفحه‌ها را نقش‌های او تعیین می‌کنند.', 'Your organization\'s user accounts, their roles, and whether each is active or locked. A user\'s roles decide which pages they can open.'),
    sections: [
      { kind: 'buttons', title: BUTTONS, items: [
        item(b('افزودن کاربر', 'Add User'), b('فرم ساخت کاربر تازه را باز می‌کند.', 'Opens the form for a new user.')),
        item(b('ویرایش', 'Edit'), b('مشخصات و نقش‌های کاربر را تغییر می‌دهد.', 'Changes the user\'s details and roles.')),
        item(b('ریست رمز', 'Reset password'), b('پیش‌فرض: سرور رمز موقت می‌سازد و به موبایل کاربر (یا موبایل سازمان) پیامک می‌کند؛ ورود بعدی تغییر رمز اجباری است. اگر پیامک نرود (بدون موبایل یا درگاه غیرفعال)، رمز موقت یک‌بار به شما نمایش داده می‌شود. می‌توانید رمز را خودتان تعیین و فقط پیامک اطلاع‌رسانی بفرستید.', 'By default the server generates a temporary password, texts it to the user mobile (or the organization mobile), and forces a change at next sign-in. If the SMS cannot be sent (no mobile or gateway disabled), the temporary password is shown to you once. You can also set the password yourself and send a notice SMS only.')),
        item(b('حذف', 'Delete'), b('پس از تأیید، کاربر حذف می‌شود.', 'Deletes the user after confirmation.')),
      ] },
      { kind: 'columns', title: COLUMNS, items: [
        item(b('نام کاربری', 'Username'), b('نامی که کاربر با آن وارد می‌شود.', 'The name the user signs in with.')),
        item(b('نام و نام‌خانوادگی', 'Full name'), b('نام نمایشی کاربر.', 'The user\'s display name.')),
        item(b('نقش‌ها', 'Roles'), b('نقش‌های اختصاص‌یافته، مثل مدیر نقلیه یا مشاهده‌کننده.', 'Assigned roles, such as fleet manager or viewer.')),
        item(b('وضعیت', 'Status'), b('فعال یا غیرفعال. کاربر غیرفعال نمی‌تواند وارد شود.', 'Active or inactive. Inactive users cannot sign in.')),
        item(b('قفل', 'Locked'), b('حساب قفل‌شده تا باز شدن قفل نمی‌تواند وارد شود.', 'A locked account cannot sign in until unlocked.')),
      ] },
    ],
    keywords: { fa: ['کاربر', 'نقش', 'دسترسی', 'مجوز'], en: ['users', 'roles', 'permissions', 'access'] },
  },
  {
    id: 'users-form',
    group: 'admin',
    paths: ['/admin/users/create', '/admin/users/edit/:id'],
    permission: 'User.View',
    title: b('فرم کاربر', 'User form'),
    summary: b('یک حساب کاربری می‌سازد یا ویرایش می‌کند.', 'Creates or edits a user account.'),
    sections: [
      { kind: 'fields', title: FIELDS, items: [
        item(b('نام کاربری', 'Username'), b('نام ورود؛ باید یکتا باشد.', 'Sign-in name; must be unique.'), true),
        item(b('نام و نام‌خانوادگی', 'Full name'), b('نام نمایشی.', 'Display name.'), true),
        item(b('رمز عبور', 'Password'), b('فقط هنگام ساخت کاربر نمایش داده می‌شود؛ حداقل ۶ کاراکتر. کاربر در اولین ورود باید آن را عوض کند. برای تغییر رمز کاربر موجود از «ریست رمز» در فهرست استفاده کنید.', 'Shown only when creating a user; at least 6 characters. The user must change it at first sign-in. To change an existing user\'s password, use "Reset password" in the list.'), true),
        item(b('کاربر فعال است', 'User is active'), b('خاموش کردن آن، ورود کاربر را بدون حذف حساب متوقف می‌کند.', 'Turning it off blocks sign-in without deleting the account.')),
        item(b('حساب قفل باشد', 'Lock the account'), b('تا وقتی روشن باشد، کاربر نمی‌تواند وارد شود. (جدا از این، پس از ۵ ورود ناموفق، ورود آن نام کاربری ۱۵ دقیقه مسدود می‌شود.)', 'While on, the user cannot sign in. (Separately, after 5 failed sign-ins that username is blocked for 15 minutes.)')),
        item(b('نقش‌ها', 'Roles'), b('دست‌کم یک نقش انتخاب کنید. هر نقش مجموعه‌ای از مجوزهاست و تعیین می‌کند کدام منوها و دکمه‌ها نمایش داده شوند.', 'Choose at least one role. Each role is a set of permissions that decides which menus and buttons appear.'), true),
      ] },
      { kind: 'buttons', title: BUTTONS, items: formButtons },
    ],
  },
  {
    id: 'tenants',
    group: 'admin',
    paths: ['/admin/tenants', '/admin/tenants/create', '/admin/tenants/edit/:id'],
    permission: 'Tenant.ManageAll',
    title: b('مدیریت سازمان‌ها (سوپرادمین)', 'Organizations (super-admin)'),
    summary: b('هر سازمان (مشتری) داده‌ها و کاربران جداگانه دارد. سوپرادمین اشتراک، سقف‌ها و قابلیت‌های هر سازمان را تعیین می‌کند.', 'Each organization (customer) has its own data and users. The super-admin sets each one\'s subscription, limits and features.'),
    sections: [
      { kind: 'buttons', title: BUTTONS, items: [
        item(b('افزودن سازمان', 'Add tenant'), b('فرم ساخت سازمان تازه را باز می‌کند.', 'Opens the form for a new organization.')),
        item(b('مشاهده‌ی ادمین‌های سازمان‌ها', 'View organization admins'), b('فهرست مدیران همه‌ی سازمان‌ها؛ از آن‌جا می‌توانید برای هر سازمان ادمین بسازید یا حذف کنید.', 'Lists the admins of every organization; there you can add or remove an admin for each one.')),
        item(b('دوره آزمایشی', 'Trial'), b('برای سازمان انتخاب‌شده دوره‌ی آزمایشی یک‌ماهه با سقف ۳ خودرو و ۳ مورد از هر فعالیت شروع می‌کند (پس از تأیید). سازمانی که اشتراک فعال دارد دوره‌ی آزمایشی نمی‌گیرد. مدت و سقف‌ها در «تنظیمات فروش» قابل تغییرند و متن «برای گسترش فعالیت، اشتراک تهیه کنید» همیشه به کاربران سازمان نمایش داده می‌شود.', 'Starts a one-month trial for the selected organization with limits of 3 vehicles and 3 of each activity (after confirmation). An organization with an active subscription cannot start a trial. Length and limits are configurable in «Sales settings», and the purchase message is always shown to the users of the organization.')),
        item(b('ویرایش', 'Edit'), b('تنظیمات سازمان را باز می‌کند.', 'Opens the organization\'s settings.')),
        item(b('حذف', 'Delete'), b('پس از تأیید، سازمان حذف می‌شود.', 'Deletes the organization after confirmation.')),
      ] },
      { kind: 'columns', title: COLUMNS, items: [
        item(b('نام سازمان', 'Organization name'), b('نام فارسی.', 'Persian name.')),
        item(b('نام انگلیسی سازمان', 'Organization name (English)'), b('نامی که در حالت انگلیسی نمایش داده می‌شود.', 'The name shown in English mode.')),
        item(b('Slug', 'Slug'), b('شناسه‌ی یکتای لاتین.', 'Unique Latin identifier.')),
        item(b('پلن', 'Plan'), b('پلن اشتراک.', 'Subscription plan.')),
        item(b('خودرو', 'Vehicle'), b('تعداد خودروها نسبت به سقف مجاز.', 'Vehicle count against the limit.')),
        item(b('کاربر', 'User'), b('تعداد کاربران نسبت به سقف مجاز.', 'User count against the limit.')),
        item(b('وضعیت', 'Status'), b('فعال یا غیرفعال.', 'Active or inactive.')),
      ] },
      { kind: 'fields', title: FIELDS, items: [
        item(b('نام سازمان', 'Organization name'), b('نام فارسی سازمان؛ در نوار بالا نمایش داده می‌شود.', 'Persian name, shown in the top bar.'), true),
        item(b('نام انگلیسی سازمان', 'Organization name (English)'), b('اختیاری، حداکثر ۱۰۰ کاراکتر؛ در حالت انگلیسی جایگزین نام فارسی می‌شود.', 'Optional, up to 100 characters; replaces the Persian name in English mode.')),
        item(b('Slug (شناسه یکتا)', 'Slug (unique identifier)'), b('حداقل ۳ کاراکتر لاتین. بعد از ایجاد قابل تغییر نیست.', 'At least 3 Latin characters. It cannot be changed after creation.'), true),
        item(b('پلن اشتراک', 'Subscription plan'), b('Basic، Pro یا Enterprise.', 'Basic, Pro or Enterprise.')),
        item(b('تاریخ انقضاء', 'Expiry date'), b('پایان اشتراک. پس از آن کاربران سازمان صفحه‌ی «اشتراک شما منقضی شده است» را می‌بینند.', 'When the subscription ends. After it, the organization\'s users see "Your subscription has expired".'), true),
        item(b('حداکثر تعداد خودرو', 'Maximum vehicles'), b('خالی بگذارید برای نامحدود.', 'Leave empty for unlimited.')),
        item(b('حداکثر تعداد کاربر', 'Maximum users'), b('خالی بگذارید برای نامحدود.', 'Leave empty for unlimited.')),
        item(b('سازمان فعال است', 'Organization is active'), b('فقط در ویرایش؛ خاموش کردن آن دسترسی سازمان را قطع می‌کند.', 'Edit only; turning it off cuts off the organization\'s access.')),
        item(b('درخواست خودرو فعال است', 'Vehicle requests enabled'), b('دکمه‌ی «درخواست خودرو» و گزارش آن را برای این سازمان روشن می‌کند.', 'Turns on the "Request a vehicle" button and its report for this organization.')),
        item(b('خواندن ابری اسناد فعال است', 'Cloud document reading enabled'), b('اگر دستیار اسناد به‌تنهایی مطمئن نباشد، تصویر سند برای خواندن دقیق‌تر به سرویس ابری فرستاده می‌شود.', 'When the document assistant is unsure, the document image is sent to a cloud service for a more accurate reading.')),
        item(b('هوش مصنوعی ابری برای ورود اکسل فعال است', 'Cloud AI for Excel import is enabled'), b('فقط عنوان ستون‌ها و چند مقدار نمونه (نه کل فایل) برای پیشنهاد نگاشت ستون‌ها فرستاده می‌شود. خاموش = فقط تطبیق محلی.', 'Only column headers and a few sample values (not the whole file) are sent to suggest column mapping. Off = local matching only.')),
        item(b('تحلیل هوشمند ناوگان فعال است', 'AI fleet analytics enabled'), b('منوی «هوش مصنوعی» (داشبورد تحلیلی و دستیار) را برای مدیر نقلیه و مشاهده‌کننده روشن می‌کند.', 'Turns on the "AI" menu (analytics dashboard and assistant) for fleet managers and viewers.')),
        item(b('ارسال خلاصه‌ی تحلیلی به هوش مصنوعی ابری مجاز است', 'Allow sending analytics summaries to cloud AI'), b('خاموش = فقط مدل محلی سرور. روشن فقط وقتی اثر دارد که در تنظیمات هوش مصنوعی هم اجازه داده شده باشد.', 'Off = only the server\'s local model. On takes effect only if the AI settings also allow it.')),
        item(b('سقف ماهانه‌ی سؤال از دستیار', 'Monthly assistant question limit'), b('خالی بگذارید تا سقف پیش‌فرض پلن اعمال شود.', 'Leave empty to use the plan\'s default limit.')),
        item(b('نسخه‌ی پیامکی پیام دیسپچ به راننده فعال است', 'SMS copy of dispatch messages to drivers'), b('پیام مدیر نقلیه یا اپراتور همیشه در اپ راننده می‌رسد؛ روشن = از درگاه پیامک سامانه هم به موبایل ثبت‌شده‌ی راننده فرستاده می‌شود (هزینه‌دار، با سقف روزانه). فقط وقتی اثر دارد که درگاه روی سرور تنظیم شده باشد. راننده هیچ‌وقت مستقیم پیامک نمی‌فرستد.', 'Messages from a fleet manager or operator always appear in the driver app; on = they are also texted to the driver\'s registered mobile through the system SMS gateway (paid, with a daily limit). It takes effect only when the gateway is configured on the server. Drivers never send SMS directly.')),
        item(b('ارسال صدای پیام‌ها به سرویس ابری گفتار به متن مجاز است', 'Allow message audio to cloud speech-to-text'), b('برای میکروفونِ اپ راننده و اپ دیسپچ. خاموش = صدا فقط با مدل گفتار محلی سرور به متن تبدیل می‌شود. روشن = اگر مدل محلی نباشد یا خطا بدهد، سرویس ابری استفاده می‌شود. صدا در هیچ حالتی ذخیره نمی‌شود.', 'For the microphone in the driver app and the dispatch app. Off = audio is converted only by the server\'s local speech model. On = a cloud service is used when the local model is missing or fails. Audio is never stored.')),
        item(b('لوگو', 'Logo'), b('در صفحه‌ی ویرایش، لوگوی سازمان را بارگذاری کنید؛ در نوار بالا و خروجی‌های PDF نمایش داده می‌شود.', 'On the edit page, upload the organization logo; it appears in the top bar and in PDF exports.')),
      ] },
      { kind: 'buttons', title: b('دکمه‌های فرم', 'Form buttons'), items: formButtons },
    ],
    keywords: { fa: ['تننت', 'مشتری', 'اشتراک', 'پلن', 'سوپرادمین', 'آزمایشی', 'دمو'], en: ['tenant', 'customer', 'subscription', 'super admin', 'trial', 'demo'] },
  },
  {
    id: 'sms-gateway',
    group: 'admin',
    paths: ['/admin/sms'],
    permission: 'Tenant.ManageAll',
    title: b('درگاه پیامک', 'SMS gateway'),
    summary: b('وضعیت درگاه کاوه‌نگار، اعتبار حساب، ارسال آزمایشی و گزارش همه‌ی پیامک‌های سامانه (رمز موقت، نسخه‌ی پیامکی پیام دیسپچ). کلید درگاه فقط در تنظیمات سرور است و در این صفحه نمایش داده یا تغییر داده نمی‌شود.', 'Kavenegar gateway status, account credit, a test send and the log of every system SMS (temporary passwords, SMS copies of dispatch messages). The gateway key lives only in the server settings and is never shown or edited here.'),
    sections: [
      { kind: 'columns', title: COLUMNS, items: [
        item(b('اعتبار حساب', 'Account credit'), b('مانده‌ی حساب کاوه‌نگار به تومان (کاوه‌نگار به ریال گزارش می‌دهد). پیش از تمام‌شدن، حساب را در پنل کاوه‌نگار شارژ کنید.', 'The Kavenegar balance in Toman (Kavenegar reports Rial). Top it up in the Kavenegar panel before it runs out.')),
        item(b('ارسال موفق / ناموفق', 'Sent / failed'), b('تعداد پیامک‌های ۲۴ ساعت اخیر. علت ناموفق‌ها در جدول پایین است (مثلاً provider-411 یعنی شماره نامعتبر یا provider-418 یعنی اعتبار کافی نیست).', 'SMS in the last 24 hours. Failure reasons are in the table below (e.g. provider-411 invalid number, provider-418 insufficient credit).')),
        item(b('هشدار اتمام اعتبار', 'Low credit alert'), b('اعتبار و انقضای حساب کاوه‌نگار هر ساعت بررسی می‌شود. اگر اعتبار از «آستانه‌ی اعتبار» کمتر شود، تمام شود (یا پیامکی با provider-418 رد شود)، حساب منقضی یا تا «روز هشدار» منقضی شود، آیکن قرمز/نارنجی پیامک در نوار بالا و نوار هشدار در داشبورد مالک نمایش داده می‌شود و در صورت فعال بودن، به موبایل سوپرادمین‌ها پیامک می‌رود (هر سطح حداکثر روزی یک‌بار). مقدار ۰ آن هشدار را خاموش می‌کند.', 'The Kavenegar credit and account expiry are checked hourly. If the credit drops below the threshold, runs out (or an SMS is rejected with provider-418), or the account has expired or will within the warning days, a red/orange SMS icon appears in the top bar and a banner on the owner dashboard, and if enabled the super admins are texted (at most once a day per level). A value of 0 turns that warning off.')),
        item(b('آخرین پیامک‌ها', 'Latest SMS'), b('شماره فقط ماسک‌شده و بدون متن پیام نگه داشته می‌شود؛ رمز موقت هرگز ذخیره نمی‌شود.', 'Numbers are stored masked and without the message text; temporary passwords are never stored.')),
      ] },
      { kind: 'buttons', title: BUTTONS, items: [
        item(b('ارسال آزمایشی', 'Test send'), b('یک پیامک متنی آزمایشی، یا با «الگوی رمز موقت» یک نمونه‌ی الگو، به شماره‌ی واردشده می‌فرستد و در گزارش با نوع «آزمایشی» ثبت می‌شود.', 'Sends a test text SMS, or with the temporary password template a template sample, to the number entered; it is logged as a test.')),
      ] },
      { kind: 'tips', title: b('نکته‌ها', 'Tips'), items: [
        item(null, b('برای تحویل مطمئن رمز موقت، در پنل کاوه‌نگار یک الگوی «تأیید» با متن دارای %token% بسازید و نام آن را در Sms:Kavenegar:PasswordResetTemplate بگذارید.', 'For reliable delivery of temporary passwords, create a verify template with %token% in the Kavenegar panel and put its name in Sms:Kavenegar:PasswordResetTemplate.')),
        item(null, b('اگر «اتصال به حساب برقرار نشد» دیدید: کلید را بررسی کنید، IP سرور را در «محدودیت IP» پنل مجاز کنید و دسترسی سرور به api.kavenegar.com را باز کنید.', 'If you see “could not reach the account”: check the key, allow the server IP under IP restrictions in the panel, and open server access to api.kavenegar.com.')),
      ] },
    ],
    keywords: { fa: ['پیامک', 'کاوه‌نگار', 'اس‌ام‌اس', 'رمز موقت'], en: ['sms', 'kavenegar', 'text message'] },
  },
  {
    id: 'tenant-admins',
    group: 'admin',
    paths: ['/admin/tenants/admins'],
    permission: 'Tenant.ManageAll',
    title: b('ادمین‌های سازمان‌ها', 'Organization admins'),
    summary: b('مدیر اصلی هر سازمان که می‌تواند کاربران همان سازمان را بسازد.', 'Each organization\'s main administrator, who can create that organization\'s users.'),
    sections: [
      { kind: 'columns', title: COLUMNS, items: [
        item(b('سازمان', 'Organization'), b('سازمانی که ادمین به آن تعلق دارد.', 'The organization the admin belongs to.')),
        item(b('نام کاربری', 'Username'), b('نام ورود ادمین.', 'The admin\'s sign-in name.')),
        item(b('نام و نام‌خانوادگی', 'Full name'), b('نام نمایشی.', 'Display name.')),
        item(b('وضعیت', 'Status'), b('فعال یا غیرفعال.', 'Active or inactive.')),
        item(b('قفل', 'Locked'), b('قفل بودن حساب.', 'Whether the account is locked.')),
      ] },
      { kind: 'buttons', title: BUTTONS, items: [
        item(b('ریست رمز', 'Reset password'), b('رمز موقت می‌سازد و به موبایل ادمین (یا موبایل سازمان) پیامک می‌کند؛ ادمین در اولین ورود باید آن را تغییر دهد. اگر پیامک نرود، رمز موقت یک‌بار به شما نشان داده می‌شود.', 'Generates a temporary password and texts it to the admin mobile (or the organization mobile); the admin must change it at first sign-in. If the SMS cannot be sent, the temporary password is shown to you once.')),
      ] },
      { kind: 'fields', title: b('افزودن ادمین', 'Add admin'), items: [
        item(b('نام کاربری', 'Username'), b('نام ورود ادمین تازه.', 'Sign-in name for the new admin.'), true),
        item(b('نام و نام‌خانوادگی', 'Full name'), b('نام نمایشی.', 'Display name.'), true),
        item(b('رمز عبور اولیه', 'Initial password'), b('حداقل ۶ کاراکتر. ادمین در اولین ورود باید آن را تغییر دهد.', 'At least 6 characters. The admin must change it at first sign-in.'), true),
        item(b('موبایل', 'Mobile'), b('موبایل ادمین برای پیامک بازنشانی رمز (نمونه: 09121234567).', 'The admin mobile for password reset SMS (e.g. 09121234567).')),
      ] },
    ],
  },
  {
    id: 'mission-rotation',
    group: 'admin',
    paths: ['/missions/rotation'],
    permission: 'Rotation.View',
    title: b('نوبت‌دهی مأموریت', 'Mission rotation'),
    summary: b('برای تقسیم منصفانه‌ی کار: راننده و خودرویی که در بازه (یک یا سه ماه اخیر) کمترین مسافت را داشته، اول پیشنهاد می‌شود. تساوی با تعداد مأموریت کمتر و سپس دورترین مأموریت قبلی شکسته می‌شود. در فرم مأموریت هم همین پیشنهاد با دکمه‌ی «انتخاب» نمایش داده می‌شود و از نوار بالا (آیکن نوبت) هم در دسترس است.', 'For a fair share of work: the driver and vehicle with the least distance in the period (last 1 or 3 months) are suggested first. Ties go to fewer missions, then the longest time since the last mission. The mission form shows the same suggestion with a “Select” button, and the top-bar rotation icon gives quick access.'),
    sections: [
      { kind: 'columns', title: COLUMNS, items: [
        item(b('نوبت', 'Turn'), b('ترتیب میان موارد آماده؛ ۱ یعنی نوبت بعدی.', 'Order among available items; 1 is next.')),
        item(b('مسافت', 'Distance'), b('مجموع مسافت مأموریت‌های انجام‌شده یا در جریان بازه (مسافت ثبت‌شده یا اختلاف کیلومتر پایان و شروع). مأموریت لغوشده حساب نمی‌شود.', 'Total distance of completed or running missions in the period (recorded distance or end minus start odometer). Cancelled missions do not count.')),
        item(b('وضعیت', 'Status'), b('آماده، در مأموریت (مأموریت در جریان یا برنامه‌ی امروز)، در تعمیر، یا خارج از نوبت. فقط «آماده»ها پیشنهاد می‌شوند.', 'Available, on a mission (running or planned for today), in repair, or out of rotation. Only available items are suggested.')),
      ] },
      { kind: 'buttons', title: BUTTONS, items: [
        item(b('کنار گذاشتن', 'Exclude'), b('فقط مدیر نقلیه و مدیر سازمان: با نوع استثنا (راننده: مرخصی، مرخصی استعلاجی، مأموریت ویژه، سایر — خودرو: تعمیر، مأموریت ویژه، سایر)، دلیل و تاریخ پایان اختیاری. فقط مرخصی و مرخصی استعلاجی راننده را در داشبورد «در مرخصی» نشان می‌دهد. با گذشتن تاریخ خودکار به نوبت برمی‌گردد؛ همه‌ی تغییرات در تاریخچه ثبت می‌شود.', 'Fleet manager and org admin only: with an exclusion type (driver: leave, sick leave, special assignment, other — vehicle: repair, special assignment, other), a reason and an optional end date. Only leave and sick leave show the driver as “On leave” on the dashboard. It returns automatically after the date; every change is recorded in the history.')),
        item(b('بازگرداندن به نوبت', 'Return to rotation'), b('استثنا را زودتر از تاریخ پایان لغو می‌کند.', 'Ends the exclusion before its end date.')),
      ] },
      { kind: 'tips', title: b('نکته‌ها', 'Tips'), items: [
        item(null, b('این فهرست فقط پیشنهاد است؛ در فرم مأموریت هر راننده و خودرویی را می‌توانید انتخاب کنید.', 'This list is only a suggestion; you can still pick any driver or vehicle on the mission form.')),
        item(null, b('برای دقیق‌ترشدن رتبه‌بندی، کیلومتر شروع و پایان مأموریت‌ها را ثبت کنید.', 'Record start and end odometer on missions for a more accurate ranking.')),
      ] },
    ],
    keywords: { fa: ['نوبت', 'نوبت‌دهی', 'تقسیم کار', 'عدالت', 'راننده کم‌کار'], en: ['rotation', 'fairness', 'turn', 'dispatch'] },
  },
  {
    id: 'data-entry-order',
    group: 'admin',
    paths: ['/help/data-entry-order'],
    title: b('ترتیب پیشنهادی ثبت اطلاعات', 'Suggested data-entry order'),
    summary: b(
      'فرم‌ها به هم وابسته‌اند: مثلاً در فرم خودرو راننده تخصیص داده می‌شود، و مأموریت به خودرو، راننده و مکان نیاز دارد. اگر به این ترتیب پیش بروید، در هیچ فرمی با فهرست خالی روبه‌رو نمی‌شوید. ترتیب منوها هم بر همین اساس چیده شده است.',
      'Forms depend on each other: for example a driver is assigned on the vehicle form, and a mission needs a vehicle, a driver and locations. Following this order means you never meet an empty list on a form. The menus are arranged in the same order.',
    ),
    sections: [
      { kind: 'steps', title: b('مراحل (برای اپراتور و مدیر نقلیه)', 'Steps (for operators and fleet managers)'), items: [
        item(b('۱. اطلاعات پایه', '1. Base data'), b('منوی «داده‌های پایه»: مکان‌ها (دفتر، پارکینگ، مبدأ و مقصدهای پرتکرار)، تأمین‌کنندگان (تعمیرگاه، جایگاه سوخت، شرکت بیمه) و انواع خدمات. سپس در منوی «هزینه‌ها» انواع هزینه. این‌ها به چیزی وابسته نیستند و فرم‌های بعدی از آن‌ها انتخاب می‌کنند.', '“Base data” menu: locations (office, depot, frequent origins and destinations), vendors (repair shops, fuel stations, insurers) and service types. Then expense types in the “Expenses” menu. They depend on nothing and later forms pick from them.')),
        item(b('۲. رانندگان', '2. Drivers'), b('پیش از خودروها، چون در فرم خودرو راننده تخصیص داده می‌شود. اگر راننده از اپ راننده استفاده می‌کند، حساب کاربری اپ را هم در همین فرم بسازید.', 'Before vehicles, because the vehicle form assigns a driver. If the driver uses the driver app, create the app account on the same form.')),
        item(b('۳. خودروها', '3. Vehicles'), b('با پلاک، مشخصات و کارکرد فعلی (کیلومتر)؛ در بخش تخصیص، راننده‌ی خودرو را انتخاب کنید. کارکرد درست مهم است، چون سوخت‌گیری با کیلومتر کمتر پذیرفته نمی‌شود.', 'With plate, specs and current odometer; pick the driver in the assignment section. A correct odometer matters, since fuel entries with a lower km are rejected.')),
        item(b('۴. وابسته به خودرو', '4. Vehicle-dependent records'), b('کارت سوخت (به خودرو)، لاستیک‌ها و تخصیص آن‌ها به خودرو، بیمه‌نامه (شرکت بیمه از تأمین‌کنندگان) و معاینه فنی.', 'Fuel cards (per vehicle), tires and their vehicle assignment, insurance policies (insurer from vendors) and technical inspections.')),
        item(b('۵. کارهای روزانه', '5. Daily operations'), b('مأموریت (خودرو، راننده، مبدأ و مقصد)، سوخت‌گیری (خودرو و راننده)، سرویس و تعمیر (خودرو، نوع خدمت، تعمیرگاه) و هزینه‌ها (خودرو، نوع هزینه، تأمین‌کننده).', 'Missions (vehicle, driver, origin and destination), fuel entries (vehicle and driver), service and repair (vehicle, service type, repair shop) and expenses (vehicle, expense type, vendor).')),
        item(b('۶. رویدادها', '6. Events'), b('تصادف و جریمه‌ی رانندگی؛ هر دو به خودرو و در صورت امکان به راننده و مأموریت مربوط می‌شوند، پس پس از ثبت مأموریت‌ها دقیق‌تر ثبت می‌شوند.', 'Accidents and traffic fines; both refer to a vehicle and, where possible, a driver and mission, so they are most accurate once missions are recorded.')),
      ] },
      { kind: 'tips', title: b('نکته‌ها', 'Tips'), items: [
        item(null, b('برای ورود یکجا، «راه‌اندازی اولیه» همین ترتیب را با فایل اکسل دنبال می‌کند و دکمه‌ی همین راهنما را هم دارد.', 'For bulk entry, “Initial setup” follows the same order with Excel files and links to this guide.')),
        item(null, b('اگر در فرمی فهرست انتخاب خالی است (مثلاً راننده یا نوع هزینه)، یعنی مرحله‌ی قبلی هنوز ثبت نشده است.', 'If a picker on a form is empty (for example drivers or expense types), the earlier step has not been done yet.')),
        item(null, b('در دوره‌ی آزمایشی از هر مورد حداکثر سه رکورد ثبت می‌شود؛ ترتیب همین است.', 'During a trial, at most three records of each kind can be added; the order is the same.')),
      ] },
    ],
    keywords: { fa: ['ترتیب', 'شروع', 'ورود اطلاعات', 'وابستگی', 'اول چه', 'فرم'], en: ['order', 'getting started', 'data entry', 'dependency', 'first', 'forms'] },
  },
  {
    id: 'onboarding',
    group: 'admin',
    paths: ['/onboarding'],
    permission: 'Import.Execute',
    title: b('راه‌اندازی اولیه', 'Initial Setup'),
    summary: b('ویزارد ۸ مرحله‌ای برای آماده کردن سازمان تازه: اطلاعات پایه را مرحله‌به‌مرحله از اکسل وارد کنید یا دستی ثبت کنید. مرحله‌ی فعلی ذخیره می‌شود تا بعداً از همان‌جا ادامه دهید.', 'An 8-step wizard to prepare a new organization: import master data from Excel step by step, or enter it manually. Your current step is saved so you can resume later.'),
    sections: [
      { kind: 'steps', title: b('مراحل', 'Steps'), items: [
        item(b('مشخصات سازمان', 'Organization details'), b('نام سازمان (الزامی) و نام انگلیسی (اختیاری)، هر کدام حداکثر ۱۰۰ کاراکتر.', 'Organization name (required) and English name (optional), up to 100 characters each.')),
        item(b('شعب و مکان‌ها', 'Branches & Locations'), b('دفاتر، پارکینگ‌ها و مبدأ/مقصدهای پرتکرار مأموریت‌ها.', 'Offices, car parks and frequent mission origins/destinations.')),
        item(b('رانندگان', 'Drivers'), b('رانندگان با کد پرسنلی، کد ملی و مشخصات گواهینامه. پیش از خودروها ثبت می‌شوند تا در فرم خودرو راننده تخصیص داده شود.', 'Drivers with personnel code, national ID and licence details. They come before vehicles so a driver can be assigned on the vehicle form.')),
        item(b('خودروها', 'Vehicles'), b('خودروها با پلاک، مشخصات فنی، تاریخ خرید و راننده‌ی تخصیص‌یافته. کارت سوخت، لاستیک و بیمه به خودروها وابسته‌اند. برای فعال‌سازی دست‌کم یک خودرو لازم است.', 'Vehicles with plate, specs, purchase date and assigned driver. Fuel cards, tires and insurance depend on vehicles. At least one vehicle is needed to activate.')),
        item(b('کارت سوخت و تامین‌کنندگان', 'Fuel cards & vendors'), b('هر کارت سوخت با پلاک یکی از خودروها مرتبط می‌شود؛ تامین‌کنندگان شامل تعمیرگاه، جایگاه سوخت و شرکت بیمه‌اند.', 'Each fuel card is linked to a vehicle plate; vendors include workshops, fuel stations and insurers.')),
        item(b('انواع هزینه', 'Expense Types'), b('دسته‌بندی هزینه‌ها (سوخت، تعمیر، بیمه، عوارض و ...) برای گزارش‌های مالی.', 'Expense categories (fuel, repair, insurance, tolls, etc.) for financial reports.')),
        item(b('اتصال GPS (اختیاری)', 'GPS connection (optional)'), b('اگر خودروها ردیاب دارند، شناسه‌ی دستگاه (IMEI) را در ستون «شناسه دستگاه GPS» قالب اکسل خودروها وارد کنید.', 'If vehicles have trackers, enter each device ID (IMEI) in the "GPS device ID" column of the vehicles Excel template.')),
        item(b('بررسی نهایی و فعال‌سازی', 'Final review & activation'), b('خلاصه‌ی تعداد هر نوع اطلاعات. کلیک روی هر ردیف به همان مرحله برمی‌گردد.', 'A summary of how many of each item you have. Click a row to jump back to that step.')),
      ] },
      { kind: 'buttons', title: BUTTONS, items: [
        item(b('ورود از اکسل', 'Import from Excel'), b('در هر مرحله: قالب را دانلود کنید، پر کنید و بارگذاری کنید. شمارنده‌ی «مورد ثبت شده» پس از ورود به‌روز می‌شود.', 'On each step: download the template, fill it in and upload it. The "registered" counter updates afterwards.')),
        item(b('ثبت دستی', 'Enter manually'), b('فرم ثبت همان نوع اطلاعات را باز می‌کند (اگر مجوز ثبت داشته باشید).', 'Opens the normal form for that item (if you have permission to create it).')),
        item(b('قبلی', 'Previous'), b('مرحله‌ی قبل. با کلیک روی نام هر مرحله در بالای صفحه هم می‌توانید مستقیم به آن بروید.', 'The previous step. You can also click any step name at the top to jump to it.')),
        item(b('بعدی', 'Next'), b('مرحله‌ی بعد. در مرحله‌ی اول، نام سازمان پیش از رفتن ذخیره می‌شود.', 'The next step. On the first step, the organization name is saved before moving on.')),
        item(b('پایان راه‌اندازی و فعال‌سازی', 'Finish setup & activate'), b('راه‌اندازی را تمام می‌کند. تا دست‌کم یک خودرو ثبت نشده غیرفعال است.', 'Completes setup. Disabled until at least one vehicle exists.')),
        item(b('رفتن به داشبورد', 'Go to dashboard'), b('پس از پایان راه‌اندازی نمایش داده می‌شود.', 'Shown once setup is complete.')),
      ] },
    ],
    keywords: { fa: ['ویزارد', 'شروع', 'آنبوردینگ', 'سازمان جدید'], en: ['wizard', 'onboarding', 'getting started'] },
  },
  {
    id: 'driver-panel',
    group: 'driver',
    paths: ['/driver/missions', '/driver/missions/:id', '/driver/messages', '/driver/fuel'],
    title: b('پنل موبایل راننده', 'Driver mobile panel'),
    summary: b('راننده با حسابی که در فرم راننده برایش ساخته شده، از گوشی وارد می‌شود، مأموریت‌های خودش را می‌بیند و موقعیتش را ثبت می‌کند.', 'A driver signs in on their phone with the account created in the driver form, sees their own missions and records their location.'),
    sections: [
      { kind: 'tabs', title: b('مأموریت‌های من', 'My missions'), items: [
        item(b('کارت مأموریت', 'Mission card'), b('کد مأموریت، وضعیت، مبدأ ← مقصد و خودرو. مأموریت‌های تمام‌شده یا لغوشده کم‌رنگ و با آیکن قفل نمایش داده می‌شوند. با لمس کارت، جزئیات باز می‌شود.', 'Mission code, status, origin → destination and vehicle. Completed or cancelled missions are faded with a lock icon. Tap a card to open it.')),
      ] },
      { kind: 'fields', title: b('روی نقشه: سپری‌شده، میانگین سرعت، تا مقصد', 'On the map: elapsed, average speed, to destination'), items: [
        item(b('زمان سپری‌شده', 'Elapsed time'), b('از اولین نقطه‌ی ثبت‌شده‌ی مأموریت (اگر هنوز نقطه‌ای نیست، از تاریخ و ساعت شروع مأموریت).', 'From the first recorded point of the mission (or the mission start date and time if there is no point yet).')),
        item(b('میانگین سرعت', 'Average speed'), b('مسافت طی‌شده (جمع نقاط مسیر، بدون پرش‌های ناممکن GPS) تقسیم بر زمان سپری‌شده؛ توقف‌ها هم حساب می‌شوند. پس از ۵ دقیقه و ۱ کیلومتر حرکت نمایش داده می‌شود.', 'Distance travelled (sum of track points, ignoring impossible GPS jumps) divided by elapsed time; stops are included. Shown after 5 minutes and 1 km.')),
        item(b('زمان باقی‌مانده', 'Remaining time'), b('مسافت باقی‌مانده تقسیم بر میانگین سرعت، با ساعت تقریبی رسیدن. مسافت از مسیریابی جاده‌ای، وگرنه مسافت برنامه‌ریزی‌شده منهای طی‌شده، وگرنه خط مستقیم × ۱٫۲۵. در راه برگشت «تا مبدأ».', 'Remaining distance divided by the average speed, with an approximate arrival time. Distance comes from road routing, else planned minus travelled, else straight line × 1.25. On the way back it shows "to origin".')),
        item(b('جهت نقشه', 'Map direction'), b('نقشه به‌طور خودکار در جهت حرکت شما می‌چرخد (پیکان آبی همیشه رو به بالا). دکمه‌ی قطب‌نما زیر دکمه‌ی تمام‌صفحه بین «جهت حرکت» و «شمال بالا» جابه‌جا می‌کند؛ با پیچاندن دو انگشت روی نقشه هم می‌توانید آن را دستی بچرخانید. وقتی خودرو ایستاده، آخرین جهت حرکت می‌ماند.', 'The map turns automatically with your direction of travel (the blue arrow always points up). The compass button under the full-screen button switches between "Direction of travel" and "North up"; you can also turn the map by twisting two fingers on it. While the vehicle is stopped, the last direction is kept.')),
        item(b('نقشه‌ی تمام‌صفحه', 'Full-screen map'), b('در نقشه‌ی تمام‌صفحه فقط یک ردیف شفاف روی نقشه می‌ماند: زمان سپری‌شده، میانگین سرعت (درشت، وسط) و زمان باقی‌مانده، تا نقشه کامل دیده شود.', 'On the full-screen map only one see-through row stays on the map: elapsed time, average speed (large, centre) and remaining time, so the map stays fully visible.')),
        item(b('به‌روزرسانی', 'Refresh'), b('با باز شدن اپ و سپس هر ۵ دقیقه؛ بین دو محاسبه عددها ثابت می‌مانند. در صفحه‌ی مأموریت‌ها، جزئیات، نقشه‌ی تمام‌صفحه و حالت مانیتور خودرو (درشت‌تر) دیده می‌شود.', 'When the app opens and then every 5 minutes; figures stay fixed in between. Shown on the missions page, mission detail, full-screen map and car monitor mode (larger).')),
      ] },
      { kind: 'buttons', title: b('صفحه‌ی جزئیات مأموریت', 'Mission detail page'), items: [
        item(b('مسیر برنامه‌ریزی‌شده و باقی‌مانده', 'Planned route and remaining'), b('مسافت و زمان مسیر برنامه‌ریزی‌شده (در رفت و برگشت با بازگشت) و «باقی‌مانده تا مقصد/مبدأ» از موقعیت فعلی گوشی؛ هر ۲ دقیقه یا پس از ۳۰۰ متر جابه‌جایی تازه می‌شود. روی نقشه، مسیر برنامه‌ریزی‌شده خط‌چین است. اگر مدیر سامانه ترافیک زنده را روشن کرده باشد (نسخه‌ی اینترنت)، زمان باقی‌مانده با ترافیک فعلی است و تأخیر ترافیک («+۱۲ دقیقه تأخیر ترافیک») کنار آن می‌آید؛ وگرنه زمان‌ها بدون ترافیک‌اند.', 'The planned route distance and time (including the return for round trips) and "remaining to destination/origin" from the phone position; refreshed every 2 minutes or after moving 300 m. On the map the planned route is dashed. If the system administrator turned on live traffic (internet edition), the remaining time uses current traffic and the traffic delay ("+12 min traffic delay") is shown next to it; otherwise times are without traffic.')),
        item(b('مسیریابی', 'Navigate'), b('برنامه‌ی مسیریاب گوشی (نشان، بلد، Google Maps یا Apple Maps) را با مقصد مأموریت باز می‌کند؛ ترافیک، مسیرهای جایگزین و راهنمای صوتی را همان برنامه می‌دهد. در رفت و برگشت، «بازگشت به مبدأ» جداست. همین دکمه (آیکن) روی کارت مأموریت جاری روی نقشه هم هست. برنامه آخرین مسیریاب انتخاب‌شده را اول نشان می‌دهد. نکته: وقتی برنامه‌ی مسیریاب باز است، این اپ در پس‌زمینه است و گوشی معمولاً ارسال موقعیت آن را متوقف می‌کند (خودروهای دارای دستگاه GPS همچنان ردیابی می‌شوند). اگر مقصد مختصات نداشته باشد، دکمه غیرفعال است.', 'Opens the phone navigation app (Neshan, Balad, Google Maps or Apple Maps) with the mission destination; that app provides traffic, alternative routes and voice guidance. For round trips, "Return to origin" is a separate button. The same button (icon) is on the current-mission card on the map. The last navigator you chose is listed first. Note: while the navigation app is open, this app is in the background and the phone usually stops sending its location (vehicles with a GPS device are still tracked). If the destination has no coordinates, the button is disabled.')),
        item(b('ثبت موقعیت فعلی (دستی)', 'Record current location (manual)'), b('موقعیت GPS گوشی را یک بار ثبت می‌کند. مرورگر باید اجازه‌ی دسترسی به موقعیت را داشته باشد.', 'Records the phone\'s GPS position once. The browser must be allowed to access location.')),
        item(b('بازه‌ی زمانی ثبت', 'Recording interval'), b('هر ۱، ۵، ۱۰، ۱۵ یا ۳۰ دقیقه.', 'Every 1, 5, 10, 15 or 30 minutes.')),
        item(b('شروع ثبت خودکار', 'Start automatic recording'), b('موقعیت را در بازه‌ی انتخابی خودکار ثبت می‌کند. تا وقتی صفحه باز و روشن باشد ادامه دارد و با قفل شدن گوشی ممکن است متوقف شود.', 'Records the location automatically at the chosen interval. It continues while the page is open and the screen is on; locking the phone may stop it.')),
        item(b('توقف ثبت خودکار', 'Stop automatic recording'), b('ثبت خودکار را متوقف می‌کند.', 'Stops automatic recording.')),
      ] },
      { kind: 'tabs', title: b('نقشه‌ی مأموریت', 'Mission map'), items: [
        item(b('نقشه', 'Map'), b('موقعیت فعلی شما (نقطه‌ی آبی)، مسیر ثبت‌شده، مبدأ (A) و مقصد (B) را نشان می‌دهد. دو نما دارد: «زوم روی جاده» (پیش‌فرض) نقشه را در سطح خیابان روی خودرو نگه می‌دارد و در جهت حرکت، خودرو پایین‌تر از وسط است تا جلوی راه بیشتر دیده شود؛ «کل مسیر» مبدأ، مقصد و موقعیت فعلی را با هم در قاب جا می‌دهد. با کشیدن نقشه هیچ‌کدام انتخاب نیست (نقشه آزاد است)؛ با لمس دوباره‌ی «زوم روی جاده» به خودرو برمی‌گردد. دکمه‌ی تمام‌صفحه (گوشه‌ی بالا) نقشه را روی کل صفحه باز می‌کند؛ با دکمه‌ی بستن یا «بازگشت» گوشی برمی‌گردید. مسیر هر ۳۰ ثانیه تازه می‌شود.', 'Shows your current position (blue dot), the recorded track, origin (A) and destination (B). It has two views: "Road zoom" (default) keeps the map on your vehicle at street level and, when turned with the direction of travel, places the vehicle below the middle so more of the road ahead is visible; "Whole route" fits origin, destination and your current position in the frame. Dragging the map deselects both (free map); tap "Road zoom" again to return to the vehicle. The full-screen button (top corner) opens the map over the whole screen; close it with the close button or the phone\'s Back button. The track refreshes every 30 seconds.')),
        item(b('صف آفلاین', 'Offline queue'), b('اگر اینترنت قطع باشد، نقاط در گوشی نگه داشته می‌شوند و با بازگشت اتصال خودکار ارسال می‌شوند؛ تعداد نقاط در انتظار بالای صفحه دیده می‌شود. ثبت دوباره‌ی همان نقطه با شناسه‌ی یکتا، ردیف تکراری نمی‌سازد.', 'If the internet drops, points are kept on the phone and sent automatically when the connection returns; the pending count is shown at the top. Retrying the same point with its unique id does not create a duplicate row.')),
      ] },
      { kind: 'buttons', title: b('پیام با دیسپچ', 'Messages with dispatch'), items: [
        item(b('پیام‌ها', 'Messages'), b('از فهرست مأموریت‌ها یا صفحه‌ی مأموریت باز می‌شود. پیام شما فقط از داخل برنامه برای همه‌ی مدیران نقلیه و اپراتورهای سازمان فرستاده می‌شود و پاسخ آن‌ها همین‌جا با نام پاسخ‌دهنده دیده می‌شود. عدد قرمز روی دکمه یعنی پیام خوانده‌نشده.', 'Opens from the mission list or a mission page. Your message goes, only through the app, to all fleet managers and operators of your organization, and their replies appear here with the sender\'s name. The red number on the button means unread messages.')),
        item(b('پیام‌های آماده', 'Quick messages'), b('شروع مأموریت، رسیدن به مقصد، تأخیر، سوخت‌گیری و مشکل خودرو؛ کد مأموریت انتخاب‌شده خودکار در متن قرار می‌گیرد.', 'Mission started, arrived, delay, refuelled and vehicle problem; the selected mission code is filled in automatically.')),
        item(b('میکروفون (گفتن به‌جای تایپ)', 'Microphone (speak instead of typing)'), b('صدا را ضبط و با هوش مصنوعی سرور به متن فارسی تبدیل می‌کند (حداکثر ۶۰ ثانیه)؛ اگر سرویس سرور در دسترس نباشد از تشخیص گفتار خود مرورگر استفاده می‌شود. متن پیش از ارسال قابل ویرایش است و صدا ذخیره نمی‌شود.', 'Records your voice and converts it to Persian text with the server AI (up to 60 seconds); if the server service is unavailable the browser\'s own speech recognition is used. The text can be edited before sending and the audio is not stored.')),
        item(b('روشن کردن اعلان پیام', 'Turn on message notifications'), b('با اجازه‌ی شما، پاسخ دیسپچ حتی وقتی اپ بسته است به‌صورت اعلان روی گوشی می‌آید. در آیفون ابتدا اپ را به صفحه‌ی اصلی اضافه کنید. اگر سازمان فعال کرده باشد، نسخه‌ی پیامکی پاسخ هم به موبایل شما می‌رسد.', 'With your permission, dispatch replies arrive as phone notifications even when the app is closed. On iPhone, add the app to the home screen first. If your organization enabled it, an SMS copy of the reply is also sent to your mobile.')),
      ] },
      { kind: 'tabs', title: b('خودروی من', 'My vehicle'), items: [
        item(b('خلاصه', 'Summary'), b('از نوار پایین «خودروی من»: کیلومتر فعلی، کیلومتر این ماه، میانگین مصرف سوخت ۶ ماه (لیتر در ۱۰۰ کیلومتر) در کنار میانگین ناوگان، و هزینه‌ی سوخت این ماه در کنار میانگین هر خودرو. سبز یعنی مصرف شما از میانگین ناوگان کمتر یا برابر است.', 'From the bottom bar “My vehicle”: current odometer, km this month, 6-month average fuel consumption (litres per 100 km) next to the fleet average, and this month fuel cost next to the per-vehicle average. Green means your consumption is at or below the fleet average.')),
        item(b('نمودار مقایسه', 'Comparison chart'), b('شش ماه اخیر، مصرف یا هزینه‌ی خودروی شما (آبی) کنار میانگین ناوگان (نارنجی). با لمس ستون‌ها مقدار هر ماه و با «نمایش جدول» اعداد دیده می‌شود. مصرف از کیلومتر و لیتر سوخت‌گیری‌ها حساب می‌شود؛ پس کیلومتر را درست وارد کنید.', 'The last six months of your vehicle consumption or cost (blue) next to the fleet average (orange). Tap bars for each month, or “Show table” for numbers. Consumption comes from fuel-entry odometer and litres, so enter the odometer correctly.')),
        item(b('مدارک و سوخت‌گیری‌ها', 'Documents and fuel entries'), b('تاریخ پایان بیمه و معاینه فنی (زرد: کمتر از ۳۰ روز، قرمز: منقضی) و ۵ سوخت‌گیری آخر خودرو. فقط خودروی در اختیار خودتان نمایش داده می‌شود.', 'Insurance and technical inspection end dates (yellow: under 30 days, red: expired) and the vehicle last 5 fuel entries. Only the vehicle assigned to you is shown.')),
        item(b('مصرف دو سوخت‌گیری آخر', 'Last two refuellings'), b('لیتر سوخت‌گیری آخر تقسیم بر کیلومتر بین دو سوخت‌گیری آخر × ۱۰۰، با کیلومتر و لیتر همان بازه.', 'Litres of the last refuelling divided by the km between the last two refuellings × 100, with that interval\'s km and litres.')),
        item(b('هشدار سوخت‌گیری جاافتاده', 'Missed refuelling warning'), b('اگر مصرف این بازه کمتر از ۶۰٪ مصرف معمول خودرو باشد (میانه‌ی بازه‌های قبلی همین خودرو، یا اگر کم است میانه‌ی ناوگان با همان سوخت)، احتمالاً یک سوخت‌گیری ثبت نشده است. ۲ روز فرصت دارید با «ثبت سوخت‌گیری جاافتاده» آن را با کیلومتر و تاریخی بین دو سوخت‌گیری ثبت کنید. «تمدید ۲ روز» فقط یک بار؛ بعد از آن دفتر تمدید می‌کند. «چیزی جا نیفتاده» هشدار را می‌بندد و پاسخ شما را به دفتر نشان می‌دهد. تا ثبت نشدن (و پس از مهلت یا «چیزی جا نیفتاده»)، این بازه در میانگین مصرف شما و گزارش‌های دفتر حساب نمی‌شود. اگر اعلان‌ها را روشن کرده باشید، همان لحظه و دوباره وقتی کمتر از ۱۲ ساعت به پایان مهلت مانده، روی گوشی اعلان می‌گیرید؛ لمس اعلان فرم ثبت همان سوخت‌گیری را باز می‌کند.', 'If this interval\'s consumption is under 60% of the vehicle\'s normal consumption (median of its earlier intervals, or the fleet median for the same fuel when there are too few), a refuelling was probably not recorded. You have 2 days to add it with “Record the missed refuelling”, using an odometer and date between the two refuellings. “Extend 2 days” works once; after that the office extends. “Nothing was missed” closes the warning and shows your answer to the office. Until it is recorded (and after the deadline or “Nothing was missed”), the interval is left out of your average and the office reports. If notifications are on, your phone is notified right away and again when less than 12 hours of the deadline remain; tapping the notification opens the form for that refuelling.')),
      ] },
      { kind: 'buttons', title: b('ثبت سوخت‌گیری', 'Record refuelling'), items: [
        item(b('خودرو', 'Vehicle'), b('فقط خودروی مأموریت‌های باز یا خودروی تخصیص‌یافته‌ی فعلی شما. نوع سوخت از خودرو گرفته می‌شود و کارکرد فعلی آن نمایش داده می‌شود.', 'Only the vehicle of your open missions or your current assignment. The fuel type comes from the vehicle and its current odometer is shown.')),
        item(b('میکروفون', 'Microphone'), b('یک جمله بگویید، مثلاً «چهل لیتر زدم، لیتری سه هزار تومان، کیلومتر صد و بیست هزار، باک پر، جایگاه آزادی». لیتر، نرخ (یا مبلغ کل)، کیلومتر، باک پر، جایگاه و شماره‌ی فاکتور در فرم پر می‌شوند؛ عدد با حروف یا رقم، و ریال به تومان تبدیل می‌شود. مبلغ را با هر ضریبی می‌توانید بگویید («سه هزار تومان»، «یک و نیم میلیون»، «دو میلیون و نیم»، «سی هزار ریال»)؛ عدد کوچک محاوره‌ای مثل «لیتری سه تومن» سه هزار تومان فرض می‌شود و پیام زیر میکروفون قیمت برداشت‌شده را نشان می‌دهد. در فرم مبلغ تومانِ دقیق است و در سابقه و گزارش‌ها میلیون تومان (تنظیم «واحد پول»).', 'Say one sentence in Persian with litres, price per litre (or total), odometer, full tank, station and invoice number; they are filled into the form. Numbers can be words or digits, and rial is converted to toman. Amounts can be said with any multiplier (thousand, million, “one and a half million”, rial); a small colloquial number like “three toman a litre” is taken as three thousand, and the note under the microphone shows the price it understood. The form keeps the exact toman amount; history and reports show million toman (“Currency” setting).')),
        item(b('ثبت سوخت‌گیری', 'Record refuelling'), b('پیش از ثبت خلاصه را برای تأیید نشان می‌دهد. کیلومتر نباید کمتر از کارکرد خودرو باشد و رسید تکراری در همان روز پذیرفته نمی‌شود؛ پس از ثبت کارکرد خودرو به‌روز می‌شود. نرخ آخرین سوخت‌گیری شما برای همان نوع سوخت از پیش پر می‌شود.', 'Shows a summary for confirmation. The odometer cannot be below the vehicle reading and the same receipt on the same day is rejected; the vehicle odometer is updated after saving. Your last price for that fuel type is prefilled.')),
        item(b('بدون اینترنت', 'Without internet'), b('سوخت‌گیری در گوشی می‌ماند و با بازگشت اینترنت خودکار ثبت می‌شود؛ ارسال دوباره ردیف تکراری نمی‌سازد. اگر سرور آن را رد کند (مثلاً کیلومتر کمتر)، با پیام خطا باقی می‌ماند تا «اصلاح در فرم» یا «حذف» کنید.', 'The entry stays on the phone and is submitted automatically when the internet returns; resending never creates a duplicate. If the server rejects it (e.g. lower odometer) it stays with the error so you can "Fix in the form" or "Delete".')),
      ] },
      { kind: 'tips', title: b('نکته‌ها', 'Tips'), items: [
        item(null, b('میکروفون فقط روی HTTPS کار می‌کند و بار اول مرورگر اجازه‌ی دسترسی می‌خواهد.', 'The microphone works only over HTTPS, and the browser asks for permission the first time.')),
        item(null, b('برای مأموریت پایان‌یافته نمی‌توان موقعیت تازه ثبت کرد. تاریخچه‌ی موقعیت‌های ثبت‌شده پایین صفحه نمایش داده می‌شود.', 'A finished mission cannot receive new locations. The history of recorded locations is shown at the bottom of the page.')),
        item(null, b('این صفحه به‌صورت وب‌اپ نصب‌شدنی است: از منوی مرورگر گوشی «افزودن به صفحه‌ی اصلی» را بزنید. سرویس‌ورکر فقط در نسخه‌ی نهایی (build) فعال می‌شود و داده‌های /api هرگز از کش خوانده نمی‌شوند.', 'This page is installable: use the phone browser\'s "Add to home screen". The service worker is active only in the production build, and /api data is never served from cache.')),
      ] },
    ],
    keywords: { fa: ['موبایل', 'گوشی', 'جی پی اس', 'ردیابی', 'لوکیشن', 'پیامک', 'پیام', 'میکروفون', 'گفتار'], en: ['mobile', 'phone', 'GPS', 'tracking', 'location', 'SMS', 'message', 'microphone', 'voice'] },
  },
  {
    id: 'driver-car-display',
    group: 'driver',
    title: b('اپ راننده روی مانیتور خودرو', 'Driver app on a car monitor'),
    summary: b('اپ راننده را می‌توان روی مانیتور اندرویدی خودرو نصب کرد یا صفحه‌ی گوشی را روی مانیتور نمایش داد. در صفحه‌ی افقی و پهن، حالت «مانیتور خودرو» نقشه و یک پنل با دکمه‌های بزرگ را کنار هم نشان می‌دهد. Android Auto و Apple CarPlay پشتیبانی نمی‌شوند.', 'The driver app can be installed on an Android car monitor, or the phone screen can be shown on the monitor. On a wide landscape screen, "car monitor" mode shows the map next to a panel with large buttons. Android Auto and Apple CarPlay are not supported.'),
    sections: [
      { kind: 'steps', title: b('روش ۱: نصب روی مانیتور اندرویدی (پیشنهادی)', 'Method 1: install on an Android monitor (recommended)'), items: [
        item(b('۱. اینترنت مانیتور', '1. Monitor internet'), b('مانیتور را به اینترنت وصل کنید: سیم‌کارت خود مانیتور، یا هات‌اسپات گوشی راننده از تنظیمات Wi-Fi مانیتور.', 'Connect the monitor to the internet: its own SIM card, or the driver\'s phone hotspot from the monitor\'s Wi-Fi settings.')),
        item(b('۲. باز کردن اپ', '2. Open the app'), b('در Chrome مانیتور، آدرس سامانه را با https باز کنید و با حساب راننده وارد شوید. اگر Chrome نصب نیست، آن را از فروشگاه برنامه‌ی مانیتور نصب کنید؛ مرورگرهای ساده‌ی پیش‌فرض بعضی مانیتورها نصب اپ و روشن نگه داشتن صفحه را ندارند.', 'In Chrome on the monitor, open the system address over https and sign in with the driver account. If Chrome is missing, install it from the monitor\'s app store; the basic built-in browsers on some monitors cannot install apps or keep the screen on.')),
        item(b('۳. نصب', '3. Install'), b('از منوی Chrome «افزودن به صفحه‌ی اصلی» یا «نصب برنامه» را بزنید. آیکن «باتورو راننده» روی صفحه‌ی مانیتور می‌آید و اپ بدون نوار مرورگر و تمام‌صفحه باز می‌شود.', 'From the Chrome menu choose "Add to home screen" or "Install app". The driver app icon appears on the monitor and the app opens full screen without the browser bar.')),
        item(b('۴. اجازه‌ها', '4. Permissions'), b('بار اول اجازه‌ی موقعیت (و در صورت نیاز میکروفون و اعلان) را بدهید. GPS خود مانیتور یا آنتن آن موقعیت را می‌دهد؛ اگر مانیتور GPS ندارد، موقعیت را گوشی راننده با اپ نصب‌شده روی خودش ثبت کند.', 'Allow location the first time (and the microphone and notifications if needed). The monitor\'s own GPS or antenna provides the position; if the monitor has no GPS, let the driver\'s phone record the location with the app installed on it.')),
        item(b('۵. تنظیم نمایش', '5. Display settings'), b('در نوار اپ «تنظیم نمایش» را بزنید. حالت «خودکار» روی مانیتور افقی خودش فعال می‌شود؛ اگر مانیتور کوچک یا عمودی است «همیشه» را انتخاب کنید.', 'Tap "Display" in the app bar. "Automatic" turns on by itself on a landscape monitor; if the monitor is small or portrait, choose "Always".')),
      ] },
      { kind: 'steps', title: b('روش ۲: نمایش صفحه‌ی گوشی روی مانیتور', 'Method 2: show the phone screen on the monitor'), items: [
        item(b('قرینه‌سازی صفحه', 'Screen mirroring'), b('برای مانیتورهایی که اندرویدی نیستند ولی قرینه‌سازی دارند (Miracast یا برنامه‌هایی مثل EasyConnection، Carbit و مشابه که سازنده‌ی مانیتور معرفی می‌کند): گوشی را طبق دفترچه‌ی مانیتور با کابل USB یا Wi-Fi وصل کنید. همان چیزی که روی گوشی است روی مانیتور دیده می‌شود.', 'For monitors that are not Android but support mirroring (Miracast or apps such as EasyConnection, Carbit and similar named by the monitor maker): connect the phone by USB cable or Wi-Fi as the monitor manual describes. Whatever is on the phone appears on the monitor.')),
        item(b('چرخاندن گوشی', 'Rotate the phone'), b('چرخش خودکار گوشی را روشن کنید و گوشی را افقی در پایه بگذارید تا تصویر کل مانیتور را بگیرد. حالت «خودکار» با افقی شدن صفحه چیدمان خودرو را نشان می‌دهد. اپ نصب‌شده‌ی قدیمی ممکن است تا چند روز فقط عمودی باز شود (تا مرورگر مانیفست تازه را بگیرد)؛ برای تغییر فوری اپ را حذف و دوباره نصب کنید.', 'Turn on auto-rotate and put the phone landscape in its holder so the picture fills the monitor. "Automatic" switches to the car layout when the screen turns landscape. An app installed earlier may open portrait-only for a few days (until the browser picks up the new manifest); reinstall it to change this at once.')),
        item(b('لمس روی مانیتور', 'Touch on the monitor'), b('در بیشتر روش‌های قرینه‌سازی، لمس مانیتور فقط وقتی به گوشی برمی‌گردد که مانیتور و برنامه‌ی اتصال آن پشتیبانی کنند؛ وگرنه کارها را روی خود گوشی انجام دهید.', 'With most mirroring methods, touches on the monitor reach the phone only if the monitor and its connection app support it; otherwise use the phone itself.')),
      ] },
      { kind: 'fields', title: b('تنظیم نمایش', 'Display'), items: [
        item(b('حالت مانیتور خودرو', 'Car monitor mode'), b('خودکار: وقتی صفحه افقی و دست‌کم ۶۴۰ پیکسل (واحد مرورگر) پهن است. همیشه: در هر صفحه‌ای، حتی گوشی عمودی. خاموش: همیشه چیدمان گوشی. در حالت خودرو، نقشه یک طرف و پنلی با مأموریت جاری، زمان و مسافت باقی‌مانده، «مسیریابی تا مقصد»، «جزئیات» و دکمه‌های بزرگ مأموریت‌ها، پیام‌ها، سوخت‌گیری، خودروی من و تنظیم نمایش طرف دیگر است. پیام‌ها و فرم‌ها از کنار و روی نقشه باز می‌شوند. صفحه‌ی جزئیات مأموریت هم نقشه را کنار اطلاعات و دکمه‌ی «بازگشت به نقشه» را نشان می‌دهد.', 'Automatic: when the screen is landscape and at least 640 browser pixels wide. Always: on any screen, even a portrait phone. Off: always the phone layout. In car mode the map is on one side and the other side has a panel with the current mission, remaining time and distance, "Navigate to destination", "Details" and large buttons for missions, messages, refuelling, my vehicle and display. Messages and forms open from the side over the map. The mission detail page also shows the map next to the details, with a "Back to map" button.')),
        item(b('اندازه‌ی متن و دکمه‌ها', 'Text and button size'), b('معمولی، بزرگ (پیش‌فرض) یا خیلی بزرگ؛ فقط در حالت خودرو. پنجره‌ها و فرم‌ها هم بزرگ می‌شوند.', 'Normal, Large (default) or Extra large; car mode only. Dialogs and forms are enlarged too.')),
        item(b('رنگ صفحه', 'Screen colours'), b('خودکار (پیش‌فرض): ۶ صبح تا ۱۸ روشن و بعد از آن تیره، با ساعت خود دستگاه. «حالت روشن» یا «حالت تیره» ثابت. «مثل اپ» به حالت انتخابی اپ دست نمی‌زند. با خاموش شدن حالت خودرو یا خروج از اپ راننده، رنگ قبلی اپ برمی‌گردد.', 'Automatic (default): light from 06:00 to 18:00 and dark after that, by the device clock. "Light mode" or "Dark mode" are fixed. "Same as app" leaves the app\'s own choice alone. When car mode turns off or you leave the driver app, the previous colours return.')),
        item(b('صفحه در طول مأموریت خاموش نشود', 'Keep the screen on during a mission'), b('روشن (پیش‌فرض) ⇐ تا وقتی مأموریتی باز است و اپ روی صفحه است، صفحه خاموش نمی‌شود؛ در گوشی هم اثر دارد و به ادامه‌ی ثبت خودکار موقعیت کمک می‌کند. فقط با HTTPS و مرورگرهای جدید (Chrome) کار می‌کند؛ وگرنه زمان خاموش شدن صفحه را در تنظیمات دستگاه زیاد کنید. باتری بیشتری مصرف می‌کند، پس گوشی را به شارژر خودرو وصل کنید.', 'On (default) ⇒ while a mission is open and the app is on screen, the screen does not turn off; it also works on phones and helps automatic location recording keep going. It needs HTTPS and a recent browser (Chrome); otherwise increase the screen timeout in the device settings. It uses more battery, so connect the phone to the car charger.')),
      ] },
      { kind: 'tips', title: b('نکته‌ها', 'Tips'), items: [
        item(null, b('Android Auto و Apple CarPlay فقط برنامه‌های بومی تأییدشده‌ی Google و Apple را با قالب‌های ثابت اجرا می‌کنند؛ اپ وب (مثل اپ راننده) روی آن‌ها باز نمی‌شود. در این خودروها از روش ۲ (اگر مانیتور قرینه‌سازی دارد) یا گوشی در پایه استفاده کنید.', 'Android Auto and Apple CarPlay run only native apps approved by Google and Apple, with fixed templates; a web app such as the driver app cannot open there. In those cars use method 2 (if the monitor supports mirroring) or the phone in a holder.')),
        item(null, b('تنظیمات نمایش برای هر دستگاه جداست؛ گوشی و مانیتور هر کدام تنظیم خودشان را نگه می‌دارند.', 'Display settings are per device; the phone and the monitor each keep their own.')),
        item(null, b('روی مانیتور و گوشی هم‌زمان با یک حساب وارد شدن مشکلی ندارد، ولی «ثبت خودکار موقعیت» را فقط روی یکی روشن کنید تا نقاط دوبار ثبت نشوند.', 'Signing in with the same account on the monitor and the phone at the same time is fine, but turn on automatic location recording on only one of them so points are not recorded twice.')),
        item(null, b('هنگام رانندگی با اپ کار نکنید؛ پیش از حرکت مأموریت و مسیریابی را باز کنید و برای پیام از میکروفون استفاده کنید.', 'Do not operate the app while driving; open the mission and navigation before setting off, and use the microphone for messages.')),
      ] },
    ],
    keywords: { fa: ['مانیتور', 'مانیتور خودرو', 'مانیتور اندرویدی', 'ضبط', 'پخش', 'اندروید اتو', 'کارپلی', 'قرینه', 'افقی', 'حالت شب'], en: ['car monitor', 'head unit', 'Android Auto', 'CarPlay', 'mirroring', 'landscape', 'night mode', 'wake lock', 'screen on'] },
  },
  {
    id: 'dispatch-app',
    group: 'driver',
    paths: ['/dispatch', '/dispatch/messages', '/dispatch/messages/:driverId'],
    permission: 'Dispatch.View',
    title: b('اپ دیسپچ (مدیر نقلیه و اپراتور)', 'Dispatch app (fleet manager and operator)'),
    summary: b('اپ موبایل نصب‌شدنی برای مدیر نقلیه و اپراتور که فقط نقشه‌ی زنده‌ی خودروها و پیام با رانندگان را دارد. از منوی «اپ دیسپچ» یا آدرس /dispatch باز می‌شود.', 'An installable mobile app for fleet managers and operators with only the live vehicle map and messages with drivers. Open it from the "Dispatch app" menu item or /dispatch.'),
    sections: [
      { kind: 'tabs', title: b('بخش‌ها', 'Tabs'), items: [
        item(b('مسیر تا مقصد', 'Route to destination'), b('آیکن مسیریابی کنار هر خودرو در فهرست زیر نقشه: مسیر از موقعیت فعلی خودرو (یا مبدأ) تا مقصد را در Google Maps، OpenStreetMap یا مسیریاب گوشی با ترافیک و مسیرهای جایگزین نشان می‌دهد.', 'The navigation icon next to each vehicle under the map: shows the route from the current vehicle position (or the origin) to the destination in Google Maps, OpenStreetMap or the phone navigator, with traffic and alternative routes.')),
        item(b('زمان رسیدن', 'Arrival time'), b('دکمه‌ی «زمان رسیدن» زیر هر خودرو (و پاپ‌آپ خودرو روی نقشه) ساعت تقریبی رسیدن به مقصد را از آخرین موقعیت خودرو حساب می‌کند؛ در رفت و برگشت، اگر خودرو به مقصد رسیده باشد، زمان رسیدن به مبدأ. با ترافیک زنده (اگر روشن باشد) تأخیر ترافیک هم نمایش داده می‌شود. پاسخ یک دقیقه نگه داشته می‌شود.', 'The "Arrival time" button under each vehicle (and the vehicle popup on the map) estimates the arrival time at the destination from the last vehicle position; for round trips, once the vehicle has reached the destination, the arrival back at the origin. With live traffic (if on) the traffic delay is shown too. The answer is kept for one minute.')),
        item(b('نقشه', 'Map'), b('خودروهای در مأموریت با مسیر طی‌شده، مبدأ و مقصد؛ هر ۳۰ ثانیه تازه می‌شود. زیر نقشه فهرست مأموریت‌ها با آخرین زمان موقعیت و دکمه‌ی «پیام» به همان راننده است. دکمه‌ی گوشه‌ی نقشه آن را تمام‌صفحه می‌کند.', 'Vehicles on missions with their track, origin and destination; refreshed every 30 seconds. Below the map is the list of missions with the last position time and a "Message" button for that driver. The corner button opens the map full screen.')),
        item(b('پیام‌ها', 'Messages'), b('صندوق مشترک سازمان: همه‌ی رانندگان، با پیام‌های خوانده‌نشده و گفت‌وگوهای اخیر در بالا. همه‌ی مدیران نقلیه و اپراتورها همین پیام‌ها را می‌بینند و نام پاسخ‌دهنده کنار هر پاسخ ثبت می‌شود.', 'The organization\'s shared inbox: all drivers, with unread and recent conversations on top. All fleet managers and operators see the same messages, and each reply shows who sent it.')),
      ] },
      { kind: 'buttons', title: b('گفت‌وگو با راننده', 'Conversation with a driver'), items: [
        item(b('پیام‌های آماده', 'Quick messages'), b('«تماس بگیرید»، «تأیید» و «منتظر بمانید»؛ یا تایپ کنید یا با میکروفون بگویید.', '"Please call", "Confirmed" and "Please wait"; or type, or speak with the microphone.')),
        item(b('ارسال', 'Send'), b('پیام فقط از داخل برنامه به اپ راننده می‌رود (و اعلان روی گوشی او). اگر سازمان «نسخه‌ی پیامکی» را روشن کرده و موبایل راننده ثبت شده باشد، از درگاه پیامک سامانه هم ارسال می‌شود و وضعیت پیامک زیر پیام دیده می‌شود.', 'The message goes only through the app to the driver app (with a phone notification). If the organization turned on the SMS copy and the driver\'s mobile is registered, it is also sent through the system SMS gateway and the SMS status is shown under the message.')),
        item(b('علامت تیک', 'Ticks'), b('یک تیک: ارسال شد؛ دو تیک: طرف مقابل خوانده است.', 'One tick: sent; two ticks: read by the other side.')),
        item(b('روشن کردن اعلان پیام', 'Turn on message notifications'), b('پیام تازه‌ی راننده حتی وقتی اپ بسته است اعلان می‌شود. در آیفون ابتدا اپ را به صفحه‌ی اصلی اضافه کنید.', 'A new driver message raises a notification even when the app is closed. On iPhone, add the app to the home screen first.')),
      ] },
      { kind: 'tips', title: b('نکته‌ها', 'Tips'), items: [
        item(null, b('نصب: آدرس /dispatch را در مرورگر گوشی باز کنید و «افزودن به صفحه‌ی اصلی» را بزنید؛ اپ جدا از اپ راننده نصب می‌شود و پس از ورود به همان‌جا برمی‌گردد.', 'Install: open /dispatch in the phone browser and choose "Add to home screen"; it installs separately from the driver app and returns there after sign-in.')),
        item(null, b('دسترسی با مجوزهای «Dispatch.View» (نقشه) و «DriverMessages.Send» (پیام) است که به نقش‌های مدیر نقلیه، اپراتور و مدیر سازمان داده شده‌اند.', 'Access uses the "Dispatch.View" (map) and "DriverMessages.Send" (messages) permissions, granted to the fleet manager, operator and organization admin roles.')),
      ] },
    ],
    keywords: { fa: ['دیسپچ', 'اپراتور', 'مدیر نقلیه', 'پیام', 'پیامک', 'اعلان', 'نقشه', 'گفت‌وگو'], en: ['dispatch', 'operator', 'fleet manager', 'message', 'SMS', 'notification', 'map', 'chat'] },
  },
  {
    id: 'currency-settings',
    group: 'admin',
    paths: ['/admin/currency'],
    permission: 'Tenant.ManageAll',
    title: b('واحد پول', 'Currency'),
    summary: b('نام پول و نحوه‌ی نمایش مبالغ برای کل سامانه: صفحه‌ها، نمودارها، گزارش‌ها، اپ راننده، دمو و سایت. مقدار اولیه: تومان با ضریب میلیون. در هر دو نسخه کار می‌کند.', 'The currency name and how amounts are shown across the system: pages, charts, reports, the driver app, the demo and the website. Initial value: Toman shown in millions. Works on both editions.'),
    sections: [
      { kind: 'fields', title: FIELDS, items: [
        item(b('نام پول (فارسی / انگلیسی)', 'Currency name (Persian / English)'), b('برچسبی که کنار مبالغ می‌آید؛ نسخه‌ی انگلیسی در حالت انگلیسی.', 'The label shown next to amounts; the English one in English mode.')),
        item(b('ضریب نمایش مبالغ', 'Amount display scale'), b('مبالغ کلی (نمودار، شاخص، جدول و گزارش) بر این ضریب تقسیم و با نام آن نمایش داده می‌شوند، مثلاً ۱٬۲۵۰٬۰۰۰ ⇐ «۱٫۲۵ میلیون تومان». ورود مبلغ، قیمت هر لیتر، فاکتور و صورت‌حساب همیشه مبلغ دقیق با نام پول است.', 'Aggregate amounts (charts, indicators, tables and reports) are divided by this scale and shown with its name, e.g. 1,250,000 ⇒ "1.25 million Toman". Amount entry, price per litre, invoices and billing always show the exact amount with the currency name.')),
        item(b('رقم اعشار', 'Decimals'), b('بیشترین رقم اعشار برای مبالغ با ضریب؛ نمودارها همیشه گرد می‌شوند. مبلغ کمتر از یک واحد ضریب صفر نمی‌شود (۲۰ هزار ⇐ ۰٫۰۲ میلیون).', 'Maximum decimals for scaled amounts; charts are always rounded. An amount smaller than one scale unit never shows as zero (20 thousand ⇒ 0.02 million).')),
      ] },
      { kind: 'tips', title: b('نکته‌ها', 'Tips'), items: [
        item(null, b('این تنظیم فقط نام و نمایش است و مبالغ ثبت‌شده را تبدیل نمی‌کند.', 'This setting only changes the name and display; it does not convert recorded amounts.')),
        item(null, b('خروجی اکسل و PDF جدول‌ها مبالغ ستون‌های «(میلیون تومان)» را با همان ضریب می‌نویسد؛ PDF فاکتور فروش مبلغ دقیق با نام پول دارد؛ پیامک هشدار اعتبار درگاه و پاسخ دستیار تحلیل هم نام پول را از همین تنظیم می‌گیرند.', 'Excel and PDF exports of tables write amounts in “(million Toman)” columns with the same scale; the sales invoice PDF shows exact amounts with the currency name; the SMS-credit alert and the analytics assistant\'s answers also take the currency name from this setting.')),
        item(null, b('پس از ذخیره همین مرورگر بی‌درنگ و بقیه‌ی کاربران با بارگذاری بعدی برنامه قالب تازه را می‌بینند.', 'After saving, this browser updates at once; other users see the new format the next time the app loads.')),
      ] },
    ],
  },
  {
    id: 'routing-settings',
    group: 'admin',
    paths: ['/admin/routing'],
    permission: 'Tenant.ManageAll',
    title: b('تنظیمات مسیریابی', 'Routing settings'),
    summary: b('موتور مسیریابی داخلی (GraphHopper با نقشه‌ی OpenStreetMap ایران) روی همین سرور اجرا می‌شود و مسیر، مسافت، زمان و تا ۳ مسیر جایگزین را می‌دهد؛ بدون ترافیک زنده (زمان بر اساس نوع راه و سرعت مجاز). در نسخه‌ی اینترنت و اینترانت هر دو کار می‌کند.', 'The built-in routing engine (GraphHopper with the OpenStreetMap Iran map) runs on this server and gives the route, distance, time and up to 3 alternatives; without live traffic (times come from road type and speed limits). It works on both the internet and intranet editions.'),
    sections: [
      { kind: 'buttons', title: BUTTONS, items: [
        item(b('روشن/خاموش', 'On/off'), b('خاموش یعنی فرم مأموریت مسیر پیشنهادی نشان نمی‌دهد و مسافت برنامه‌ریزی‌شده حساب نمی‌شود. دکمه‌ی «مسیریابی» (برنامه‌ی مسیریاب گوشی) همچنان کار می‌کند.', 'Off means the mission form shows no suggested route and no planned distance is calculated. The Navigate button (phone navigation app) still works.')),
        item(b('آدرس موتور و «ذخیره و بررسی»', 'Engine address and Save and check'), b('آدرس موتور روی سرور، مثل http://127.0.0.1:8989. خالی یعنی تنظیمات سرور. اگر پورت اشغال است، موتور را روی پورت دیگری اجرا کنید و آدرسش را اینجا بنویسید. زیر کارت تاریخ داده‌ی نقشه نمایش داده می‌شود.', 'The engine address on the server, e.g. http://127.0.0.1:8989. Empty means the server setting. If the port is taken, run the engine on another port and enter its address here. The map data date is shown under the card.')),
        item(b('ترافیک زنده (نشان)', 'Live traffic (Neshan)'), b('فقط نسخه‌ی اینترنت. روشن ⇐ فرم مأموریت زمان سریع‌ترین مسیر با ترافیک فعلی و تأخیر ترافیک را نشان می‌دهد، اپ راننده زمان باقی‌مانده را با ترافیک حساب می‌کند و نقشه‌ی اعزام زمان رسیدن با ترافیک می‌دهد. فقط مختصات مبدأ و مقصد به نشان فرستاده می‌شود. کلید سرویس فقط در تنظیمات سرور (Routing:Traffic:ApiKey) است؛ تا ثبت نشود کلید غیرفعال است. هر پاسخ چند دقیقه کش می‌شود و سقف درخواست روزانه (پیش‌فرض ۵۰۰۰) هزینه را محدود می‌کند؛ پس از آن یا در خطای سرویس، موتور داخلی جایگزین می‌شود.', 'Internet edition only. On ⇒ the mission form shows the fastest route time with current traffic and the traffic delay, the driver app computes the remaining time with traffic, and the dispatch map gives arrival times with traffic. Only origin and destination coordinates are sent to Neshan. The service key lives only in the server settings (Routing:Traffic:ApiKey); until it is set the switch is disabled. Each answer is cached for a few minutes and a daily request cap (default 5000) limits cost; after that, or if the service fails, the built-in engine is used.')),
      ] },
      { kind: 'tips', title: b('نکته‌ها', 'Tips'), items: [
        item(null, b('مسیریابی فقط برای مکان‌هایی کار می‌کند که مختصات (عرض و طول جغرافیایی) دارند؛ صفحه‌ی «مکان‌ها» تعداد مکان‌های بدون مختصات را نشان می‌دهد.', 'Routing only works for locations with coordinates (latitude and longitude); the Locations page shows how many have none.')),
        item(null, b('«معمولاً چقدر طول می‌کشد»: وقتی برای همان مبدأ و مقصد دست‌کم ۳ مأموریت انجام‌شده با ردیابی GPS در ۶ ماه اخیر باشد، فرم مأموریت زمان معمول رفت را از سابقه‌ی خود ناوگان نشان می‌دهد (میانه‌ی نسبت زمان واقعی به برآورد). بدون اینترنت و در هر دو نسخه کار می‌کند.', '"How long it usually takes": when the same origin and destination have at least 3 completed missions with GPS tracking in the last 6 months, the mission form shows the usual outbound time from the fleet\'s own history (median of actual time over the estimate). It works without internet on both editions.')),
        item(null, b('داده‌ی نقشه را ماهی یک بار به‌روز کنید (راهنمای نصب). داده از OpenStreetMap است و در راه‌های فرعی و روستایی ممکن است دقیق نباشد.', 'Update the map data monthly (installation guide). The data is from OpenStreetMap and may be inaccurate on minor and rural roads.')),
      ] },
    ],
    keywords: { fa: ['مسیریابی', 'مسیر', 'نقشه', 'GraphHopper', 'مسافت', 'موتور', 'ترافیک', 'نشان', 'زمان رسیدن'], en: ['routing', 'route', 'map', 'GraphHopper', 'distance', 'engine', 'traffic', 'Neshan', 'arrival time'] },
  },
  {
    id: 'conversational-entry-settings',
    group: 'admin',
    paths: ['/admin/conversational-entry'],
    permission: 'Tenant.ManageAll',
    title: b('ورود با گفتگو', 'Conversational entry'),
    summary: b('تنظیم کل سامانه برای پر کردن فرم‌ها با گفتن یا نوشتن یک جمله: روشن/خاموش برای همه، موتور تشخیص و روشن/خاموش هر فرم. مدیر هر سازمان هم می‌تواند فرم‌هایی را فقط برای سازمان خود خاموش کند.', 'System-wide setting for filling forms by saying or typing one sentence: on/off for everyone, the recognition engine, and on/off per form. Each organization\'s admin can also turn forms off for their own organization only.'),
    sections: [
      { kind: 'fields', title: FIELDS, items: [
        item(b('روشن برای همه‌ی سازمان‌ها', 'On for all organizations'), b('خاموش ⇐ دکمه‌ی «ورود با گفتگو» در هیچ فرمی دیده نمی‌شود.', 'Off ⇒ the Conversational entry button appears in no form.')),
        item(b('موتور تشخیص', 'Recognition engine'), b('«داخل مرورگر (رایگان)»: بدون اینترنت و هزینه؛ جمله باید نام خانه‌ها را داشته باشد. «هوش مصنوعی»: جمله‌های آزادتر را می‌فهمد، با همان موتور گفتگوی صفحه‌ی تنظیمات هوش مصنوعی و همان سیاست ارسال (محلی اول؛ ابری فقط با اجازه)، و هر پر کردن یک واحد از سهمیه‌ی صوتی پلن سازمان مصرف می‌کند. اگر هوش مصنوعی خاموش، تمام‌شده یا در دسترس نباشد، موتور داخل مرورگر به کار می‌رود.', '"On-device (free)": works offline at no cost; the sentence must name the fields. "AI": understands freer sentences, uses the conversation engine from the AI settings page under the same transfer policy (local first; cloud only when allowed), and each fill uses one unit of the organization\'s plan voice allowance. If AI is off, used up or unavailable, the on-device engine is used.')),
        item(b('فرم‌ها', 'Forms'), b('۱۸ فرم عملیاتی و اطلاعات پایه، هر کدام با جمله‌ی نمونه. فرم خاموش برای هیچ سازمانی دکمه ندارد.', '18 operational and master-data forms, each with an example sentence. A form turned off here shows the button to no organization.')),
      ] },
      { kind: 'tips', title: b('نکته‌ها', 'Tips'), items: [
        item(null, b('دکمه فقط به کاربری نشان داده می‌شود که مجوز ثبت یا ویرایش همان فرم را دارد. هیچ فرمی خودکار ذخیره نمی‌شود.', 'The button is shown only to users allowed to create or edit that form. No form is ever saved automatically.')),
        item(null, b('مدیر سازمان در صفحه‌ی صورت‌حساب (نسخه‌ی اینترنت) یا «هوش مصنوعی سازمان» (اینترانت) کارت «ورود با گفتگو» را دارد.', 'Organization admins have the Conversational entry card on the billing page (internet edition) or the organization AI page (intranet).')),
      ] },
    ],
    keywords: { fa: ['گفتگو', 'صوتی', 'میکروفون', 'جمله', 'پر کردن خودکار'], en: ['voice', 'speech', 'microphone', 'sentence', 'autofill'] },
  },
];
