// راهنمای بارنامه: فهرست و فرم دفتر + ثبت بارنامه در اپ راننده (فقط سازمان‌هایی که مدیر سامانه بارنامه را برایشان فعال کرده)
const b = (fa, en) => ({ fa, en });
const item = (label, text, required) => ({ label, text, ...(required ? { required: true } : {}) });

const TIPS = b('نکته‌ها', 'Tips');

const ENABLE_TIP = item(
  b('فعال‌سازی', 'Enabling'),
  b(
    'بارنامه یک امکان انتخابی است که برای باربری‌ها و سازمان‌هایی که برای هر بار کامیون بارنامه دارند مفید است. فقط مدیر سامانه می‌تواند آن را در فرم سازمان («بارنامه فعال است») روشن کند. تا روشن نشود، منو، دستیار اسناد و اپ راننده بخش بارنامه را نشان نمی‌دهند.',
    'Waybills are an optional feature, useful for freight carriers and organizations that have a waybill for every truck load. Only the system administrator can turn it on in the organization form ("Waybills enabled"). Until it is on, the menu, the document assistant and the driver app do not show waybills.',
  ),
);

export default [
  {
    id: 'waybills-list',
    group: 'fleet',
    feature: 'waybills',
    paths: ['/waybills'],
    permission: 'Waybill.View',
    title: b('بارنامه‌ها', 'Waybills'),
    summary: b(
      'بارنامه‌ی هر بار کامیون: شماره، فرستنده و گیرنده، مبدأ و مقصد، کالا، وزن و کرایه. کارت‌های بالا تعداد، بارهای در راه، تحویل‌شده‌ها و جمع کرایه را نشان می‌دهند.',
      'The waybill for every truck load: number, sender and receiver, origin and destination, cargo, weight and freight. The cards at the top show the count, loads in transit, delivered loads and total freight.',
    ),
    sections: [
      { kind: 'buttons', title: b('دکمه‌ها', 'Buttons'), items: [
        item(b('ثبت بارنامه', 'New waybill'), b('فرم ثبت بارنامه را باز می‌کند.', 'Opens the form for a new waybill.')),
        item(b('ویرایش', 'Edit'), b('بارنامه را برای ویرایش و پیوست سند باز می‌کند.', 'Opens the waybill for editing and attaching documents.')),
        item(b('حذف', 'Delete'), b('پس از تأیید حذف می‌شود؛ فقط با مجوز حذف.', 'Deletes after confirmation; only with delete permission.')),
        item(b('اعلان ثبت‌های راننده', 'Notify me of driver entries'), b(
          'روی همین مرورگر یا گوشی برای هر بارنامه‌ی تازه‌ای که راننده ثبت می‌کند اعلان می‌گیرید (فقط با مجوز ویرایش بارنامه). لمس اعلان همین فهرست را با «فقط موارد نیازمند تکمیل» باز می‌کند؛ اپ دیسپچ با اعلان روشن هم آن را می‌گیرد.',
          'This browser or phone is notified of every new waybill a driver records (needs waybill edit permission). Tapping the notification opens this list showing only the items to complete; the dispatch app with notifications on gets it too.')),
        item(b('تکمیل شد', 'Completed'), b(
          'بارنامه‌ای که راننده در اپ ثبت کرده، با رنگ نارنجی برجسته است و بالای فهرست هشداری با تعداد آن‌ها دیده می‌شود («فقط موارد نیازمند تکمیل» فهرست را به همین‌ها محدود می‌کند). بارنامه را بررسی کنید، خانه‌های خالی و سند را کامل کنید و سپس «تکمیل شد» را بزنید تا ردیف به حالت عادی برگردد. فقط با مجوز ویرایش بارنامه.',
          'A waybill a driver recorded in the app is highlighted in orange, and a warning above the list shows how many there are ("Only items to complete" narrows the list to them). Check the waybill, fill in missing fields and the document, then press "Completed" to return the row to normal. Needs waybill edit permission.')),
      ] },
      { kind: 'columns', title: b('ستون‌های جدول', 'Table columns'), items: [
        item(b('شماره بارنامه', 'Waybill number'), b('شماره‌ی چاپ‌شده روی بارنامه. شماره‌ی تکراری (با همان سری) پذیرفته نمی‌شود.', 'The number printed on the waybill. A duplicate number (with the same serial) is rejected.')),
        item(b('وضعیت', 'Status'), b('صادرشده، در راه، تحویل‌شده یا لغوشده.', 'Issued, in transit, delivered or cancelled.')),
        item(b('منبع', 'Source'), b('«دفتر» یا «اپ راننده» برای بارنامه‌هایی که راننده در جاده ثبت کرده.', '"Office" or "Driver app" for waybills a driver recorded on the road.')),
      ] },
      { kind: 'tips', title: TIPS, items: [ENABLE_TIP] },
    ],
    keywords: { fa: ['بارنامه', 'بار', 'کامیون', 'کرایه', 'محموله'], en: ['waybill', 'bill of lading', 'cargo', 'freight', 'truck'] },
  },
  {
    id: 'waybills-form',
    group: 'fleet',
    feature: 'waybills',
    paths: ['/waybills/create', '/waybills/edit/:id'],
    permission: 'Waybill.View',
    title: b('فرم بارنامه', 'Waybill form'),
    summary: b(
      'مشخصات یک بارنامه را ثبت می‌کند. می‌توانید عکس بارنامه را در «دستیار اسناد» بدهید تا هوش مصنوعی خانه‌ها را پر کند، و پس از ذخیره سند را در صفحه‌ی ویرایش پیوست کنید.',
      'Records one waybill. You can give a photo of the waybill to the Document Assistant so AI fills in the fields, and attach the document on the edit page after saving.',
    ),
    sections: [
      { kind: 'fields', title: b('خانه‌های اصلی', 'Main fields'), items: [
        item(b('شماره بارنامه', 'Waybill number'), b('ارقام فارسی خودکار به لاتین تبدیل می‌شوند.', 'Persian digits are converted automatically.'), true),
        item(b('تاریخ صدور', 'Issue date'), b('روز صدور بارنامه.', 'The day the waybill was issued.'), true),
        item(b('خودرو', 'Vehicle'), b('کامیونی که بار را حمل می‌کند.', 'The truck carrying the load.'), true),
        item(b('مأموریت (اختیاری)', 'Mission (optional)'), b('اتصال بارنامه به یک مأموریت باز همان خودرو.', 'Links the waybill to an open mission of the same vehicle.')),
        item(b('وزن (کیلوگرم)', 'Weight (kg)'), b('وزن بار به کیلوگرم؛ تن را در ۱۰۰۰ ضرب کنید.', 'Load weight in kilograms; multiply tonnes by 1000.')),
        item(b('کرایه و ارزش اظهارشده (تومان)', 'Freight and declared value (Toman)'), b('مبالغ به تومان.', 'Amounts in Toman.')),
        item(b('وضعیت', 'Status'), b('با انتخاب «تحویل‌شده»، تاریخ تحویل ثبت می‌شود.', 'Choosing "Delivered" records the delivery date.')),
      ] },
      { kind: 'tips', title: TIPS, items: [ENABLE_TIP] },
    ],
    keywords: { fa: ['بارنامه', 'سند بار', 'تصویر بارنامه'], en: ['waybill', 'waybill photo', 'cargo document'] },
  },
  {
    id: 'driver-waybills',
    group: 'driver',
    feature: 'waybills',
    paths: ['/driver/waybills'],
    title: b('ثبت بارنامه در اپ راننده', 'Recording waybills in the driver app'),
    summary: b(
      'راننده بارنامه‌ی بار خود را در جاده با گفتگو، عکس یا فرم ثبت می‌کند. از نوار پایین «بارنامه» یا دکمه‌ی «ثبت بارنامه» در صفحه‌ی مأموریت.',
      'A driver records the waybill for their load on the road by voice, photo or form, from "Waybill" in the bottom bar or the "Record waybill" button on the mission page.',
    ),
    sections: [
      { kind: 'buttons', title: b('روش‌های ثبت', 'Ways to record'), items: [
        item(b('گفتگو', 'Voice'), b('برنامه یکی‌یکی می‌پرسد (شماره، فرستنده، گیرنده، مبدأ، مقصد، کالا، وزن، تعداد بسته، کرایه) و راننده جواب می‌دهد. «ندارد» یا «بعدی» سؤال را خالی می‌گذارد. «تن» به کیلوگرم و «ریال» به تومان تبدیل می‌شود.', 'The app asks one question at a time (number, sender, receiver, origin, destination, cargo, weight, packages, freight) and the driver answers. "None" or "next" leaves it empty. Tonnes are converted to kg and rials to Toman.')),
        item(b('عکس', 'Photo'), b('از بارنامه عکس بگیرید؛ هوش مصنوعی خانه‌ها را پر می‌کند و عکس به بارنامه پیوست می‌شود. سهمیه‌ی هوش مصنوعی پلن مصرف می‌شود.', 'Take a photo of the waybill; AI fills the fields and the photo is attached to the waybill. Uses the plan\'s AI allowance.')),
        item(b('فرم', 'Form'), b('ورود دستی خانه‌ها.', 'Enter the fields by hand.')),
        item(b('تحویل شد', 'Delivered'), b('در فهرست بارنامه‌های اخیر، بار را تحویل‌شده ثبت می‌کند.', 'In recent waybills, marks the load as delivered.')),
      ] },
      { kind: 'tips', title: TIPS, items: [
        item(b('بدون اینترنت', 'Offline'), b('اگر اینترنت نباشد بارنامه (و عکس آن) در گوشی می‌ماند و با برگشتن اینترنت فرستاده می‌شود، بدون ثبت تکراری.', 'Without internet the waybill (and its photo) stays on the phone and is sent when the connection returns, without duplicates.')),
        item(b('خودرو', 'Vehicle'), b('فقط خودروی مأموریت‌های باز یا خودروی تحویلی راننده قابل انتخاب است.', 'Only the vehicle of an open mission or the driver\'s assigned vehicle can be chosen.')),
        ENABLE_TIP,
      ] },
    ],
    keywords: { fa: ['بارنامه', 'ثبت بار', 'گفتگو', 'راننده'], en: ['waybill', 'driver', 'voice', 'load'] },
  },
];
