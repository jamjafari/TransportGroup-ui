// راهنمای بخش‌های عمومی: ورود، نوار بالا، داشبورد، جدول‌ها، درخواست خودرو
const b = (fa, en) => ({ fa, en });
const item = (label, text, required) => ({ label, text, ...(required ? { required: true } : {}) });

const BUTTONS = b('دکمه‌ها', 'Buttons');
const FIELDS = b('فیلدها', 'Fields');
const TIPS = b('نکته‌ها', 'Tips');

export default [
  {
    id: 'login',
    group: 'general',
    paths: ['/login'],
    title: b('ورود به سامانه', 'Sign in'),
    summary: b('با نام کاربری و رمز عبوری که مدیر سازمان به شما داده است وارد شوید. پس از ۳۰ دقیقه بی‌کاری، سامانه شما را خودکار خارج می‌کند.', 'Sign in with the username and password your administrator gave you. After 30 minutes of inactivity you are signed out automatically.'),
    sections: [
      { kind: 'fields', title: FIELDS, items: [
        item(b('نام کاربری', 'Username'), b('نام کاربری حساب شما.', 'Your account username.'), true),
        item(b('رمز عبور', 'Password'), b('رمز عبور حساب. به حروف کوچک و بزرگ حساس است.', 'Your password. It is case-sensitive.'), true),
        item(b('کد امنیتی', 'Security code'), b('پس از یک تلاش ناموفق نمایش داده می‌شود. ارقام تصویر را وارد کنید؛ دکمه‌ی «کد جدید» تصویر تازه می‌آورد.', 'Appears after a failed attempt. Type the digits in the image; "New code" loads a fresh image.')),
      ] },
      { kind: 'buttons', title: BUTTONS, items: [
        item(b('ورود به سامانه', 'Sign In'), b('اطلاعات را بررسی و شما را وارد می‌کند. اگر مدیر رمز شما را تازه ساخته باشد، ابتدا به صفحه‌ی تغییر رمز هدایت می‌شوید.', 'Checks your details and signs you in. If your password was just set by an administrator, you are sent to change it first.')),
        item(b('مشاهده دموی تعاملی', 'Explore Interactive Demo'), b('نسخه‌ی نمایشی سامانه را با داده‌ی ساختگی و بدون نیاز به ورود باز می‌کند.', 'Opens a demo of the system with sample data, no sign-in needed.')),
      ] },
    ],
    keywords: { fa: ['لاگین', 'کپچا', 'خروج خودکار'], en: ['login', 'captcha', 'timeout'] },
  },
  {
    id: 'change-password',
    group: 'general',
    paths: ['/change-password', '/force-change-password'],
    title: b('تغییر رمز عبور', 'Change password'),
    summary: b('از منوی کاربر (بالای صفحه) در دسترس است. در اولین ورود یا پس از بازنشانی رمز توسط مدیر، تغییر رمز اجباری است.', 'Open it from the user menu at the top. It is mandatory on first sign-in or after an administrator resets your password.'),
    sections: [
      { kind: 'fields', title: FIELDS, items: [
        item(b('رمز عبور فعلی', 'Current password'), b('رمزی که الان با آن وارد شده‌اید.', 'The password you signed in with.'), true),
        item(b('رمز عبور جدید', 'New password'), b('حداقل ۸ کاراکتر، دست‌کم یک حرف، یک عدد و یک علامت (مثل ! @ # $ %). فهرست زیر فیلد، هر شرطِ برآورده‌شده را سبز می‌کند.', 'At least 8 characters with at least one letter, one digit and one symbol (such as ! @ # $ %). The checklist under the field turns green as each rule is met.'), true),
        item(b('تکرار رمز عبور جدید', 'Confirm new password'), b('باید دقیقاً با رمز جدید یکی باشد.', 'Must match the new password exactly.'), true),
      ] },
      { kind: 'buttons', title: BUTTONS, items: [
        item(b('ثبت', 'Submit'), b('رمز جدید را ذخیره می‌کند. تا همه‌ی شرط‌ها برآورده نشوند و تکرار رمز یکسان نباشد، غیرفعال است.', 'Saves the new password. Stays disabled until every rule is met and the confirmation matches.')),
        item(b('انصراف', 'Cancel'), b('بدون تغییر به صفحه‌ی قبل برمی‌گردد. در تغییر رمز اجباری این دکمه نمایش داده نمی‌شود.', 'Goes back without changing anything. Hidden when the change is mandatory.')),
      ] },
    ],
    keywords: { fa: ['رمز', 'پسورد'], en: ['password', 'reset'] },
  },
  {
    id: 'header',
    group: 'general',
    paths: [],
    title: b('نوار بالا و منوی کناری', 'Top bar and sidebar'),
    summary: b('نوار بالای همه‌ی صفحه‌ها نام و لوگوی سازمان و دکمه‌های عمومی را نشان می‌دهد. منوی کناری فقط بخش‌هایی را نشان می‌دهد که اجازه‌ی دسترسی به آن‌ها را دارید.', 'The bar at the top of every page shows your organization\'s name and logo and the general buttons. The sidebar lists only the sections you have permission to open.'),
    sections: [
      { kind: 'buttons', title: BUTTONS, items: [
        item(b('جمع کردن منو', 'Collapse menu'), b('منوی کناری را باریک می‌کند تا فقط آیکن‌ها دیده شوند (و دوباره باز می‌کند). انتخاب شما در همین مرورگر به خاطر سپرده می‌شود. در موبایل منو را باز و بسته می‌کند.', 'Narrows the sidebar to icons only, or expands it again. Your choice is remembered in this browser. On a phone it opens and closes the menu.')),
        item(b('مأموریت‌های باز', 'Open missions'), b('آیکن مسیر با عدد قرمز: تعداد ماموریت‌های در حال انجام، برنامه‌ریزی‌شده و در انتظار. با کلیک فهرست آن‌ها به تفکیک وضعیت باز می‌شود و با «به‌روزرسانی سریع» می‌توانید وضعیت و اطلاعات بازگشت (تاریخ، ساعت، کیلومتر) را ثبت کنید. هر دقیقه خودبه‌خود تازه می‌شود. فقط برای کسانی که اجازه‌ی دیدن ماموریت‌ها را دارند نمایش داده می‌شود.', 'The route icon with a red number: how many missions are in progress, planned or pending. Click it to list them by status; "Quick update" lets you set the status and the return details (date, time, odometer). It refreshes every minute. Shown only to users allowed to view missions.')),
        item(b('راهنما', 'Help'), b('دکمه‌ی «؟»: راهنمای همین صفحه‌ای را که در آن هستید باز می‌کند. اگر برای صفحه راهنمای جداگانه‌ای نباشد، فهرست کامل راهنما باز می‌شود.', 'The "?" button opens the help for the page you are on. If that page has no dedicated topic, the full guide opens.')),
        item(b('تغییر زبان', 'Change language'), b('بین فارسی و انگلیسی جابه‌جا می‌شود. جهت صفحه، فونت، تقویم (شمسی/میلادی) و قالب اعداد هم با زبان عوض می‌شوند و صفحه یک بار بازخوانی می‌شود.', 'Switches between Persian and English. Page direction, font, calendar (Persian/Gregorian) and number format change with it, and the page reloads once.')),
        item(b('حالت تیره', 'Dark mode'), b('بین حالت روشن و تیره جابه‌جا می‌شود. انتخاب شما در مرورگر ذخیره می‌شود.', 'Switches between light and dark mode. Your choice is saved in the browser.')),
        item(b('منوی کاربر', 'User menu'), b('آواتار سمت چپ بالا. شامل «تغییر رمز عبور» و «خروج» است.', 'The avatar at the top corner. It contains "Change Password" and "Sign Out".')),
        item(b('خروج', 'Sign Out'), b('از حساب خارج می‌شوید و به صفحه‌ی ورود برمی‌گردید.', 'Signs you out and returns to the sign-in page.')),
      ] },
    ],
    keywords: { fa: ['زبان', 'انگلیسی', 'تم', 'تاریک', 'منو', 'سایدبار'], en: ['language', 'theme', 'dark', 'sidebar', 'logout'] },
  },
  {
    id: 'help-page',
    group: 'general',
    paths: ['/help'],
    title: b('استفاده از راهنما', 'Using this guide'),
    summary: b('این راهنما همه‌ی صفحه‌ها، دکمه‌ها و فیلدهای سامانه را به فارسی و انگلیسی توضیح می‌دهد. فقط صفحه‌هایی را می‌بینید که اجازه‌ی دسترسی به آن‌ها را دارید.', 'This guide explains every page, button and field in Persian and English. You only see topics for pages you are allowed to open.'),
    sections: [
      { kind: 'tips', title: TIPS, items: [
        item(b('جستجو', 'Search'), b('نام دکمه یا فیلد را همان‌طور که روی صفحه می‌بینید بنویسید. جستجو به هر دو زبان کار می‌کند و ی/ک عربی، نیم‌فاصله و ارقام فارسی را یکسان در نظر می‌گیرد.', 'Type the button or field name as it appears on screen. Search works in both languages and ignores differences in Arabic/Persian letters, half-spaces and digits.')),
        item(b('چند کلمه', 'Several words'), b('اگر چند کلمه بنویسید، فقط موضوعاتی نمایش داده می‌شوند که همه‌ی آن کلمات را داشته باشند.', 'With several words, only topics containing all of them are shown.')),
        item(b('الزامی', 'Required'), b('فیلدهایی که برچسب «الزامی» دارند باید پر شوند تا فرم ذخیره شود.', 'Fields marked "Required" must be filled in before the form can be saved.')),
        item(b('لینک مستقیم', 'Direct link'), b('آدرس صفحه، موضوع و عبارت جستجو را نگه می‌دارد؛ می‌توانید آن را برای همکار بفرستید.', 'The page address keeps the topic and search text, so you can send it to a colleague.')),
      ] },
    ],
    keywords: { fa: ['راهنما', 'کمک', 'آموزش'], en: ['help', 'guide', 'manual'] },
  },
  {
    id: 'dashboard',
    group: 'general',
    paths: ['/dashboard'],
    title: b('داشبورد', 'Dashboard'),
    summary: b('نمای کلی ناوگان: آمار، هشدارها، نمودارها، جدول‌های آخرین رویدادها و نقشه‌ی خودروهای در مأموریت.', 'An overview of the fleet: statistics, alerts, charts, tables of recent events and a map of vehicles on mission.'),
    sections: [
      { kind: 'buttons', title: BUTTONS, items: [
        item(b('جستجو', 'Search'), b('پنجره‌ی «جستجوی داشبورد» را باز می‌کند تا داده‌های داشبورد را بر اساس خودرو، راننده، مأموریت، وضعیت، نوع سوخت یا وضعیت بیمه محدود کنید.', 'Opens "Dashboard search" to narrow the dashboard by vehicle, driver, mission, status, fuel type or insurance status.')),
        item(b('نقشه خودروها', 'Vehicles Map'), b('نقشه‌ی خودروهای در مأموریت را با آخرین موقعیت، مبدأ و مقصد هر کدام باز می‌کند. دکمه‌ی «تمام صفحه» نقشه را بزرگ می‌کند.', 'Opens the map of vehicles on mission with each one\'s last position, origin and destination. "Full screen" enlarges it.')),
        item(b('چرخاندن نقشه', 'Rotating the map'), b('دکمه‌های گوشه‌ی پایین نقشه آن را ۱۵ درجه به چپ یا راست می‌چرخانند و قطب‌نما (سوزن قرمز = شمال) نقشه را به شمال بالا برمی‌گرداند. در رایانه با Shift + کشیدن موس و در گوشی با پیچاندن دو انگشت هم می‌چرخد.', 'The buttons in the lower corner of the map turn it 15° left or right, and the compass (red needle = north) returns it to north up. On a computer you can also hold Shift and drag; on a phone, twist two fingers.')),
        item(b('سرعت مأموریت‌های فعال', 'Active mission speeds'), b('در کادر مأموریت‌های روی نقشه، زیر کد هر مأموریت: «میانگین» = مسافت طی‌شده از اولین نقطه‌ی ثبت‌شده تا اکنون تقسیم بر زمان (توقف‌ها هم حساب می‌شوند؛ پس از ۵ دقیقه و ۱ کیلومتر)، «لحظه‌ای» = از دو نقطه‌ی آخر، فقط اگر آخرین نقطه کمتر از ۱۰ دقیقه پیش ثبت شده باشد؛ وگرنه «—». با هر به‌روزرسانی نقشه (۳۰ ثانیه) دوباره حساب می‌شود. همین کادر در اپ دیسپچ هم هست.', 'In the missions box on the map, under each mission code: “Avg” = distance travelled since the first recorded point divided by the time until now (stops included; after 5 minutes and 1 km); “now” = from the last two points, only if the last point is under 10 minutes old, otherwise “—”. Recalculated with every map refresh (30 seconds). The same box is in the dispatch app.')),
        item(b('باز کردن نقشه', 'Open map'), b('نقشه در داشبورد به‌صورت یک نوار باریک جمع است. با کلیک روی نوار باز می‌شود و با «جمع کردن نقشه» دوباره بسته می‌شود. انتخاب شما در همین مرورگر به خاطر سپرده می‌شود. در نسخه‌ی اینترانت (بدون اینترنت) زمینه‌ی نقشه خالی است و فقط نشانگرها و مسیرها دیده می‌شوند.', 'On the dashboard the map starts collapsed as a thin bar. Click the bar to open it and "Collapse map" to close it again. Your choice is remembered in this browser. In the intranet version (no internet) the map background is blank and only markers and routes are shown.')),
        item(b('بروزرسانی', 'Update'), b('همه‌ی بخش‌های داشبورد را دوباره از سرور می‌خواند. زمان آخرین بروزرسانی کنار آن نمایش داده می‌شود.', 'Reloads every dashboard section from the server. The time of the last update is shown next to it.')),
        item(b('اعمال فیلترها', 'Apply filters'), b('در پنجره‌ی جستجو، فیلترهای انتخاب‌شده را اعمال می‌کند. «فیلترهای فعال» بالای داشبورد نمایش داده می‌شوند.', 'In the search dialog, applies the chosen filters. They then appear as "Active filters" at the top.')),
        item(b('حذف فیلترها', 'Clear filters'), b('همه‌ی فیلترها را پاک می‌کند و داشبورد کامل را نشان می‌دهد.', 'Removes all filters and shows the full dashboard.')),
        item(b('شروع راه‌اندازی', 'Start setup'), b('در سازمان تازه، کادر «راه‌اندازی اولیه‌ی سازمان» بالای داشبورد نمایش داده می‌شود و شما را به ویزارد ورود اطلاعات پایه از اکسل می‌برد.', 'For a new organization, the "Organization Setup" banner appears at the top and takes you to the wizard for importing master data from Excel.')),
      ] },
      { kind: 'tabs', title: b('بخش‌ها', 'Sections'), items: [
        item(b('آمار ناوگان', 'Fleet Statistics'), b('تعداد خودروها، رانندگان، مأموریت‌ها و جمع هزینه‌ها.', 'Counts of vehicles, drivers and missions, and total expenses.')),
        item(b('هشدارها', 'Warning'), b('پیغام‌های مهم مثل بیمه، معاینه یا گواهینامه‌ی راننده‌ی رو به انقضا، سرویس‌های عقب‌افتاده و جرایم معوق.', 'Important messages such as expiring insurance, inspections or driver licences, overdue services and overdue fines.')),
        item(b('نمودارها', 'Charts'), b('زبانه‌های مصرف سوخت، هزینه‌های ماهیانه، مسافت طی شده و مأموریت‌ها.', 'Tabs for fuel consumption, monthly expenses, distance travelled and missions.')),
        item(b('جداول', 'Tables'), b('زبانه‌های وضعیت خودروها، وضعیت رانندگان، آخرین مأموریت‌ها، آخرین فعالیت‌ها، آخرین هزینه‌ها، آخرین سوخت‌گیری، یادآوری بیمه، معاینه فنی و گواهینامه‌ی رانندگان، سرویس‌های دوره‌ای و جرایم پرداخت‌نشده.', 'Tabs for vehicle status, driver status, latest missions, latest activities, latest expenses, latest refuelling, insurance, inspection and driver licence reminders, scheduled services, and unpaid traffic fines.')),
      ] },
    ],
    keywords: { fa: ['صفحه اصلی', 'خلاصه', 'نقشه', 'هشدار'], en: ['home', 'overview', 'map', 'alerts', 'KPI'] },
  },
  {
    id: 'data-grid',
    group: 'general',
    paths: [],
    title: b('کار با جدول‌ها', 'Working with tables'),
    summary: b('همه‌ی صفحه‌های فهرست (خودروها، رانندگان، هزینه‌ها و ...) از یک جدول مشترک استفاده می‌کنند.', 'Every list page (vehicles, drivers, expenses, and so on) uses the same table.'),
    sections: [
      { kind: 'buttons', title: BUTTONS, items: [
        item(b('جستجو...', 'Search...'), b('کادر بالای جدول: ردیف‌ها را با هر متنی که در ستون‌ها باشد فیلتر می‌کند.', 'The box above the table filters rows by any text in their columns.')),
        item(b('Excel', 'Excel'), b('ردیف‌های فعلی جدول (با در نظر گرفتن جستجو) را به فایل اکسل خروجی می‌دهد.', 'Exports the current rows, after any search, to an Excel file.')),
        item(b('PDF', 'PDF'), b('همان ردیف‌ها را با نام و لوگوی سازمان به فایل PDF خروجی می‌دهد.', 'Exports the same rows to a PDF with your organization\'s name and logo.')),
        item(b('عنوان ستون', 'Column header'), b('کلیک روی عنوان، جدول را بر اساس آن ستون مرتب می‌کند. اگر عنوان جا نشود خلاصه می‌شود و با نگه داشتن نشانگر، متن کامل نمایش داده می‌شود.', 'Click a header to sort by that column. Long headers are shortened; hover to see the full text.')),
        item(b('کلیک روی ردیف', 'Row click'), b('در بیشتر جدول‌ها، فرم ویرایش همان رکورد را باز می‌کند.', 'In most tables, opens the edit form for that record.')),
        item(b('تعداد ردیف در هر صفحه', 'Rows per page'), b('پایین جدول: ۱۰، ۲۵، ۵۰ یا ۱۰۰ ردیف در هر صفحه. دکمه‌های کناری بین صفحه‌ها جابه‌جا می‌شوند.', 'At the bottom: 10, 25, 50 or 100 rows per page. The buttons next to it move between pages.')),
      ] },
      { kind: 'tips', title: TIPS, items: [
        item(b('حذف', 'Delete'), b('دکمه‌ی «حذف» هر ردیف ابتدا پنجره‌ی تأیید باز می‌کند. با «حذف» رکورد پاک می‌شود و با «انصراف» هیچ تغییری انجام نمی‌شود.', 'Each row\'s "Delete" button first opens a confirmation. "Delete" removes the record; "Cancel" changes nothing.')),
      ] },
    ],
    keywords: { fa: ['خروجی', 'اکسل', 'پی دی اف', 'مرتب سازی', 'صفحه بندی', 'چاپ'], en: ['export', 'sort', 'pagination', 'print', 'grid'] },
  },
  {
    id: 'vehicle-request',
    group: 'general',
    paths: [],
    feature: 'vehicleRequests',
    title: b('درخواست خودرو', 'Vehicle requests'),
    summary: b('دکمه‌ی شناور «درخواست خودرو» در گوشه‌ی پایین صفحه. کارکنان درخواست خودرو ثبت می‌کنند و مدیر نقلیه آن را تأیید (با ساخت خودکار مأموریت) یا رد می‌کند. عدد قرمز روی دکمه، درخواست‌های در انتظار پاسخ یا پاسخ‌های تازه را نشان می‌دهد.', 'The floating "Request a vehicle" button at the bottom of the page. Staff submit requests; the fleet manager approves them (a mission is created automatically) or rejects them. The red number shows pending requests or new responses.'),
    sections: [
      { kind: 'tabs', title: b('زبانه‌ها', 'Tabs'), items: [
        item(b('درخواست جدید', 'New request'), b('فرم ثبت درخواست.', 'The request form.')),
        item(b('درخواست‌های من', 'My requests'), b('درخواست‌های خودتان با وضعیت و پاسخ مدیر. درخواستِ در انتظار را می‌توانید با «لغو درخواست» پس بگیرید.', 'Your own requests with status and the manager\'s reply. A pending request can be withdrawn with "Cancel request".')),
        item(b('مدیریت درخواست‌ها', 'Manage requests'), b('فقط برای مدیر نقلیه: همه‌ی درخواست‌ها با فیلتر وضعیت، و دکمه‌های «تأیید» و «رد کردن».', 'Fleet manager only: every request with a status filter, plus "Approve" and "Reject" buttons.')),
      ] },
      { kind: 'fields', title: b('فرم درخواست جدید', 'New request form'), items: [
        item(b('مبدا', 'Origin'), b('محل حرکت، از فهرست مکان‌ها.', 'Starting point, from the locations list.'), true),
        item(b('مقصد', 'Destination'), b('محل مقصد، از فهرست مکان‌ها.', 'Destination, from the locations list.'), true),
        item(b('موضوع', 'Subject'), b('هدف سفر به‌طور خلاصه.', 'A short purpose for the trip.'), true),
        item(b('تاریخ رفت', 'Departure date'), b('روز حرکت.', 'Day of departure.'), true),
        item(b('ساعت رفت', 'Departure time'), b('ساعت حرکت (اختیاری).', 'Departure time (optional).')),
        item(b('تاریخ برگشت', 'Return date'), b('روز برگشت (اختیاری).', 'Return day (optional).')),
        item(b('ساعت برگشت', 'Return time'), b('ساعت برگشت (اختیاری).', 'Return time (optional).')),
        item(b('توضیحات', 'Notes'), b('توضیح بیشتر برای مدیر نقلیه.', 'Extra details for the fleet manager.')),
        item(b('ثبت درخواست', 'Submit request'), b('درخواست را می‌فرستد. پیش از آن، تعداد خودرو و راننده‌ی آزاد در بازه‌ی انتخابی نمایش داده می‌شود.', 'Sends the request. Before that, the number of free vehicles and drivers in the chosen period is shown.')),
      ] },
      { kind: 'fields', title: b('پاسخ مدیر نقلیه', 'Fleet manager response'), items: [
        item(b('خودرو', 'Vehicle'), b('هنگام تأیید: فقط خودروهای آزاد در بازه‌ی درخواست نمایش داده می‌شوند.', 'When approving: only vehicles free during the request period are listed.'), true),
        item(b('راننده', 'Driver'), b('هنگام تأیید: فقط رانندگان آزاد در همان بازه.', 'When approving: only drivers free in that period.'), true),
        item(b('دلیل رد', 'Reason for rejection'), b('هنگام رد، نوشتن دلیل الزامی است و برای درخواست‌دهنده نمایش داده می‌شود. هنگام تأیید همین کادر «توضیح (اختیاری)» است.', 'Required when rejecting and shown to the requester. When approving, the same box is "Note (optional)".')),
        item(b('تأیید و ساخت مأموریت', 'Approve and create mission'), b('درخواست را تأیید و مأموریت را با خودرو و راننده‌ی انتخابی می‌سازد.', 'Approves the request and creates a mission with the chosen vehicle and driver.')),
        item(b('رد درخواست', 'Reject request'), b('درخواست را با دلیل نوشته‌شده رد می‌کند.', 'Rejects the request with the reason you wrote.')),
      ] },
    ],
    keywords: { fa: ['ماشین خواستن', 'تایید درخواست', 'مدیر نقلیه'], en: ['booking', 'reservation', 'approve'] },
  },
  {
    id: 'voice-help',
    group: 'general',
    paths: [],
    title: b('راهنمای صوتی', 'Voice help'),
    summary: b('دکمه‌ی شناور «راهنمای صوتی» در پایین صفحه. پرسش خود را بگویید یا بنویسید تا موضوعات مرتبط راهنما نمایش داده شوند.', 'The floating "Voice help" button at the bottom of the page. Say or type your question to see the related help topics.'),
    sections: [
      { kind: 'buttons', title: BUTTONS, items: [
        item(b('میکروفون', 'Microphone'), b('شروع ضبط؛ بار اول مرورگر اجازه‌ی میکروفون می‌خواهد. پس از کمی سکوت، ضبط خودکار تمام و جستجو انجام می‌شود. دوباره زدن، ضبط را متوقف می‌کند.', 'Starts recording; the first time, the browser asks for microphone permission. After a short silence, recording ends and the search runs. Tap again to stop.')),
        item(b('یا پرسش خود را بنویسید', 'Or type your question'), b('اگر میکروفون ندارید یا مرورگر تشخیص گفتار ندارد، پرسش را بنویسید و Enter بزنید.', 'If you have no microphone or the browser has no speech recognition, type the question and press Enter.')),
        item(b('موضوعات مرتبط', 'Related topics'), b('با کلیک روی هر موضوع، صفحه‌ی راهنما با همان موضوع باز می‌شود.', 'Click a topic to open it in the help page.')),
      ] },
      { kind: 'tips', title: TIPS, items: [
        item(b('زبان', 'Language'), b('زبان گفتار همان زبان فعلی برنامه است (فارسی یا انگلیسی).', 'Speech uses the app\'s current language (Persian or English).')),
        item(b('مرورگر', 'Browser'), b('تشخیص گفتار در Chrome و Edge کار می‌کند و به اینترنت نیاز دارد؛ صدا برای تبدیل به متن به سرویس ابری مرورگر فرستاده می‌شود. در Firefox فقط تایپ در دسترس است.', 'Speech recognition works in Chrome and Edge and needs internet; the audio is sent to the browser\'s cloud service to be converted to text. In Firefox only typing is available.')),
      ] },
    ],
    keywords: { fa: ['صدا', 'میکروفون', 'گفتار', 'صحبت'], en: ['voice', 'microphone', 'speech', 'speak'] },
  },
  {
    id: 'error-pages',
    group: 'general',
    paths: ['/403', '/subscription-expired'],
    title: b('صفحه‌های عدم دسترسی و پایان اشتراک', 'Access denied and subscription expired'),
    summary: b('اگر صفحه‌ای را باز کنید که مجوز آن را ندارید، صفحه‌ی ۴۰۳ نمایش داده می‌شود؛ برای گرفتن دسترسی با مدیر سازمان تماس بگیرید. اگر اشتراک سازمان تمام شده باشد، صفحه‌ی «اشتراک شما منقضی شده است» نمایش داده می‌شود و تا تمدید اشتراک نمی‌توانید از سامانه استفاده کنید.', 'Opening a page you lack permission for shows the 403 page; ask your administrator for access. When the organization\'s subscription has ended, "Your subscription has expired" appears and the system is unavailable until it is renewed.'),
    sections: [
      { kind: 'buttons', title: BUTTONS, items: [
        item(b('بازگشت به داشبورد', 'Back to dashboard'), b('از صفحه‌ی ۴۰۳ به داشبورد برمی‌گردد.', 'Returns from the 403 page to the dashboard.')),
        item(b('بازگشت به صفحه ورود', 'Back to sign-in'), b('از صفحه‌ی پایان اشتراک به صفحه‌ی ورود برمی‌گردد.', 'Returns from the expired-subscription page to sign-in.')),
      ] },
    ],
    keywords: { fa: ['دسترسی ندارم', 'مجوز', 'تمدید'], en: ['forbidden', 'permission', 'renew'] },
  },
  {
    id: 'conversational-entry',
    group: 'general',
    title: b('ورود با گفتگو', 'Conversational entry'),
    summary: b('بالای فرم‌های ثبت (مأموریت، سوخت، هزینه، سرویس، بیمه، معاینه، خودرو، راننده، کارت سوخت، تصادف، جریمه، تایر، بارنامه، تأمین‌کننده، مکان، انواع هزینه و سرویس، کاربر) دکمه‌ی «ورود با گفتگو» هست: یک جمله بگویید یا بنویسید تا خانه‌ها پر شوند، سپس فرم را بررسی و ذخیره کنید.', 'Entry forms (missions, fuel, expenses, services, insurance, inspections, vehicles, drivers, fuel cards, accidents, fines, tyres, waybills, vendors, locations, expense and service types, users) have a Conversational entry button at the top: say or type one sentence to fill the fields, then check and save the form.'),
    sections: [
      { kind: 'steps', title: b('مراحل', 'Steps'), items: [
        item(b('ورود با گفتگو', 'Conversational entry'), b('پنل را باز می‌کند و جمله‌ی نمونه‌ی همان فرم را نشان می‌دهد.', 'Opens the panel and shows the example sentence for that form.')),
        item(b('گفتن با میکروفون', 'Speak with the microphone'), b('گفته به متن تبدیل و در کادر «بگویید یا بنویسید» افزوده می‌شود. می‌توانید متن را ویرایش کنید.', 'Your speech is turned into text and added to the "Say or type" box. You can edit the text.')),
        item(b('پر کردن فرم', 'Fill the form'), b('خانه‌های خوانده‌شده پر و به‌صورت برچسب سبز نشان داده می‌شوند؛ خانه‌هایی که نامشان آمده ولی مقدارشان خوانده نشد زیر «خوانده نشد» می‌آیند. Ctrl+Enter هم همین کار را می‌کند.', 'Fields that were read are filled and shown as green chips; fields that were named but not understood are listed under "Not read". Ctrl+Enter does the same.')),
      ] },
      { kind: 'tips', title: TIPS, items: [
        item(null, b('نام هر خانه را پیش از مقدارش بگویید، مثل «کیلومتر صد و بیست هزار»، «تاریخ دیروز»، «مبلغ دو میلیون تومان». پلاک را با رقم‌ها بگویید؛ تاریخ شمسی، میلادی و نسبی («سه روز پیش»، «یک ماه بعد») پذیرفته می‌شود.', 'Say each field\'s name before its value, e.g. "odometer 120000", "date yesterday", "amount 2 million toman". Say plates by their digits; Jalali, Gregorian and relative dates ("3 days ago", "1 month later") are accepted.')),
        item(null, b('هیچ چیز خودکار ذخیره نمی‌شود؛ فرم را بررسی و با دکمه‌ی ذخیره‌ی خود فرم ثبت کنید.', 'Nothing is saved automatically; check the form and save it with the form\'s own Save button.')),
        item(null, b('اگر دکمه را نمی‌بینید، مدیر سامانه یا سازمان آن فرم را خاموش کرده یا مجوز ثبت آن را ندارید.', 'If you don\'t see the button, the system or organization admin has turned that form off, or you are not allowed to create it.')),
      ] },
    ],
    keywords: { fa: ['گفتگو', 'صوتی', 'میکروفون', 'جمله', 'پر کردن خودکار', 'گفتار'], en: ['voice', 'speech', 'microphone', 'sentence', 'autofill'] },
  },
];
