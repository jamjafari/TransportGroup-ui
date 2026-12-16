// راهنمای جرایم رانندگی: فهرست، فرم و گزارش
const b = (fa, en) => ({ fa, en });
const item = (label, text, required) => ({ label, text, ...(required ? { required: true } : {}) });

const BUTTONS = b('دکمه‌ها', 'Buttons');
const COLUMNS = b('ستون‌های جدول', 'Table columns');
const TIPS = b('نکته‌ها', 'Tips');

const STATUS_TEXT = b(
  'پرداخت‌نشده، پرداخت‌شده، اعتراض‌شده یا ابطال‌شده. جریمه‌ی پرداخت‌نشده‌ای که مهلتش گذشته «معوق» (قرمز) نمایش داده می‌شود.',
  'Unpaid, paid, objected or cancelled. An unpaid fine past its deadline is shown as "Overdue" (red).',
);

export default [
  {
    id: 'traffic-fines-list',
    group: 'maintenance',
    paths: ['/traffic-fines'],
    permission: 'TrafficFine.View',
    title: b('فهرست جرایم رانندگی', 'Traffic fines list'),
    summary: b(
      'همه‌ی جریمه‌های رانندگی خودروها. کارت‌های بالای صفحه تعداد، جمع مبلغ، مبلغ پرداخت‌نشده و تعداد جرایم معوق را نشان می‌دهند.',
      'All traffic fines for your vehicles. The cards at the top show the count, the total, the unpaid amount and how many fines are overdue.',
    ),
    sections: [
      { kind: 'buttons', title: BUTTONS, items: [
        item(b('ثبت جریمه', 'New fine'), b('فرم ثبت جریمه‌ی تازه را باز می‌کند.', 'Opens the form for a new fine.')),
        item(b('ویرایش', 'Edit'), b('فرم ویرایش جریمه را باز می‌کند؛ کلیک روی ردیف هم همین کار را می‌کند.', 'Opens the fine for editing; clicking the row does the same.')),
        item(b('حذف', 'Delete'), b('پس از تأیید حذف می‌شود. فقط برای کاربرانی که مجوز حذف دارند نمایش داده می‌شود.', 'Deletes after confirmation. Shown only to users allowed to delete.')),
      ] },
      { kind: 'columns', title: COLUMNS, items: [
        item(b('خودرو', 'Vehicle'), b('پلاک خودرویی که جریمه برایش صادر شده.', 'The plate the fine was issued to.')),
        item(b('راننده', 'Driver'), b('راننده‌ی هنگام تخلف، اگر ثبت شده باشد.', 'The driver at the time, if recorded.')),
        item(b('تاریخ تخلف', 'Violation date'), b('روز وقوع تخلف.', 'The day of the violation.')),
        item(b('نوع تخلف', 'Violation type'), b('مثل سرعت غیرمجاز یا توقف ممنوع.', 'For example speeding or illegal parking.')),
        item(b('مبلغ (تومان)', 'Amount (Toman)'), b('مبلغ جریمه.', 'The fine amount.')),
        item(b('نمره منفی', 'Negative points'), b('نمره‌ی منفی ثبت‌شده برای گواهینامه.', 'Penalty points on the licence.')),
        item(b('وضعیت', 'Status'), STATUS_TEXT),
        item(b('مهلت پرداخت', 'Payment deadline'), b('آخرین روز پرداخت بدون معوق شدن.', 'The last day to pay before it becomes overdue.')),
      ] },
    ],
    keywords: { fa: ['جریمه', 'تخلف', 'قبض', 'پلیس راهور', 'دوربین'], en: ['fine', 'ticket', 'violation', 'penalty', 'speeding'] },
  },
  {
    id: 'traffic-fines-form',
    group: 'maintenance',
    paths: ['/traffic-fines/create', '/traffic-fines/edit/:id'],
    permission: 'TrafficFine.View',
    title: b('فرم ثبت و ویرایش جریمه', 'Traffic fine form'),
    summary: b(
      'اطلاعات یک جریمه‌ی رانندگی را ثبت می‌کند. پس از ذخیره، در صفحه‌ی ویرایش می‌توانید تصویر قبض یا رسید پرداخت را پیوست کنید.',
      'Records a traffic fine. After saving, you can attach the ticket or payment receipt on the edit page.',
    ),
    sections: [
      { kind: 'fields', title: b('اطلاعات تخلف', 'Violation details'), items: [
        item(b('پلاک خودرو', 'Vehicle plate'), b('خودرویی که جریمه به پلاک آن صادر شده است.', 'The vehicle whose plate the fine was issued to.'), true),
        item(b('راننده', 'Driver'), b('راننده‌ای که پشت فرمان بوده، اگر مشخص است. در گزارش «رانندگان پرجریمه» استفاده می‌شود.', 'Who was driving, if known. Used in the "Drivers with the most fines" report.')),
        item(b('نوع تخلف', 'Violation type'), b('یکی از تخلف‌های فهرست؛ اگر در فهرست نیست «سایر تخلفات» را انتخاب و در توضیحات بنویسید.', 'Pick from the list; if it is not there choose "Other violations" and describe it in Notes.'), true),
        item(b('مأموریت مرتبط (اختیاری)', 'Related mission (optional)'), b('مأموریت‌های باز همان خودرو. تا خودرو انتخاب نشود غیرفعال است.', 'Open missions of the chosen vehicle. Disabled until a vehicle is chosen.')),
        item(b('تاریخ تخلف', 'Violation date'), b('روز وقوع تخلف.', 'The day of the violation.'), true),
        item(b('ساعت تخلف', 'Violation time'), b('ساعت تقریبی (اختیاری).', 'Approximate time (optional).')),
        item(b('محل تخلف', 'Violation location'), b('شهر، خیابان یا جاده‌ای که تخلف ثبت شده (حداکثر ۲۰۰ کاراکتر).', 'City, street or road where it was recorded (up to 200 characters).')),
      ] },
      { kind: 'fields', title: b('مبلغ و پرداخت', 'Amount and payment'), items: [
        item(b('مبلغ جریمه (تومان)', 'Fine amount (Toman)'), b('باید بیشتر از صفر باشد.', 'Must be greater than zero.'), true),
        item(b('شماره قبض جریمه', 'Ticket number'), b('شماره‌ی سریال قبض. یک قبض در یک سازمان دو بار ثبت نمی‌شود.', 'The ticket serial number. The same ticket cannot be entered twice in one organization.')),
        item(b('نمره منفی', 'Negative points'), b('عددی بین ۰ تا ۳۰.', 'A number from 0 to 30.')),
        item(b('مهلت پرداخت', 'Payment deadline'), b('نمی‌تواند قبل از تاریخ تخلف باشد. پس از آن، جریمه‌ی پرداخت‌نشده «معوق» می‌شود و در هشدارهای داشبورد نمایش داده می‌شود.', 'Cannot be before the violation date. After it, an unpaid fine becomes "Overdue" and appears in the dashboard alerts.')),
        item(b('وضعیت جریمه', 'Fine status'), STATUS_TEXT, true),
        item(b('تاریخ پرداخت', 'Payment date'), b('فقط برای وضعیت «پرداخت‌شده» نمایش داده می‌شود و الزامی است؛ نمی‌تواند قبل از تاریخ تخلف باشد.', 'Shown and required only when the status is "Paid"; cannot be before the violation date.')),
        item(b('پرداخت‌کننده', 'Paid by'), b('شرکت یا راننده (کسر از حقوق). سهم رانندگان در گزارش جدا نمایش داده می‌شود.', 'The company or the driver (deducted from pay). The drivers\' share is shown separately in the report.')),
        item(b('توضیحات', 'Notes'), b('یادداشت آزاد، مثلاً نتیجه‌ی اعتراض.', 'Free notes, for example the outcome of an objection.')),
      ] },
      { kind: 'fields', title: b('مدارک جریمه', 'Fine documents'), items: [
        item(b('نوع مدرک', 'Document type'), b('«تصویر قبض، رسید یا مدرک» یا «سایر».', '"Ticket, receipt or document image" or "Other".')),
        item(b('افزودن مدرک', 'Add document'), b('فایل را به جریمه پیوست می‌کند؛ آیکن چشم آن را نمایش می‌دهد.', 'Attaches the file to the fine; the eye icon previews it.')),
      ] },
      { kind: 'tips', title: TIPS, items: [
        item(null, b('جرایم جدا از هزینه‌ها نگه داشته می‌شوند و در گزارش‌های مالی جمع زده نمی‌شوند؛ برای آن‌ها گزارش «جرایم رانندگی» را ببینید.', 'Fines are kept separate from expenses and are not included in financial reports; use the "Traffic fines" report instead.')),
      ] },
    ],
  },
  {
    id: 'reports-traffic-fines',
    group: 'reports',
    paths: ['/reports/traffic-fines'],
    permission: 'Report.View',
    title: b('گزارش جرایم رانندگی', 'Traffic fines report'),
    summary: b(
      'تحلیل جرایم بر اساس خودرو، راننده و بازه‌ی زمانی. جرایم ابطال‌شده در مبالغ و نمره‌ها حساب نمی‌شوند.',
      'Analyses fines by vehicle, driver and period. Cancelled fines are left out of amounts and points.',
    ),
    sections: [
      { kind: 'fields', title: b('جستجو', 'Search'), items: [
        item(b('خودرو', 'Vehicle'), b('فقط جرایم این خودرو.', 'Only this vehicle\'s fines.')),
        item(b('راننده', 'Driver'), b('فقط جرایم ثبت‌شده برای این راننده.', 'Only fines recorded against this driver.')),
        item(b('بازه زمانی', 'Date range'), b('بر اساس تاریخ تخلف؛ روز پایانی کامل حساب می‌شود.', 'By violation date; the end day is included in full.')),
      ] },
      { kind: 'tabs', title: b('بخش‌ها', 'Sections'), items: [
        item(b('خلاصه', 'Summary'), b('تعداد، جمع، پرداخت‌شده (و سهم رانندگان)، پرداخت‌نشده، معوق و جمع نمره منفی.', 'Count, total, paid (and the drivers\' share), unpaid, overdue and total negative points.')),
        item(b('روند ماهانه‌ی جرایم', 'Monthly fines trend'), b('مبلغ جرایم ۱۲ ماه اخیر؛ در حالت فارسی ماه‌های شمسی و در حالت انگلیسی ماه‌های میلادی.', 'Fine amounts for the last 12 months; Persian months in Persian mode, Gregorian in English mode.')),
        item(b('وضعیت جرایم', 'Fine status'), b('تعداد جرایم در هر وضعیت پرداخت.', 'How many fines are in each payment status.')),
        item(b('مبلغ بر اساس نوع تخلف', 'Amount by violation type'), b('پرهزینه‌ترین تخلف‌ها به ترتیب مبلغ.', 'The costliest violation types, by amount.')),
        item(b('رانندگان پرجریمه', 'Drivers with the most fines'), b('۵ راننده با بیشترین مبلغ جریمه.', 'The 5 drivers with the highest fine totals.')),
        item(b('فهرست جرایم', 'Fines list'), b('جدول کامل با خروجی اکسل/PDF و مشاهده‌ی مدارک هر جریمه.', 'The full table with Excel/PDF export and each fine\'s documents.')),
      ] },
    ],
    keywords: { fa: ['گزارش جریمه', 'تخلفات'], en: ['fines report', 'violations'] },
  },
];
