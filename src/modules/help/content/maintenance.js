// راهنمای سرویس، بیمه، معاینه فنی، تصادفات و داده‌های پایه (تامین‌کننده، نوع سرویس، مکان)
const b = (fa, en) => ({ fa, en });
const item = (label, text, required) => ({ label, text, ...(required ? { required: true } : {}) });

const BUTTONS = b('دکمه‌ها', 'Buttons');
const COLUMNS = b('ستون‌های جدول', 'Table columns');
const FIELDS = b('فیلدهای فرم', 'Form fields');
const TIPS = b('نکته‌ها', 'Tips');

const rowActions = (entityFa, entityEn) => [
  item(b('ویرایش', 'Edit'), b(`فرم ویرایش این ${entityFa} را باز می‌کند. کلیک روی خود ردیف هم همین کار را می‌کند.`, `Opens the edit form for this ${entityEn}. Clicking the row does the same.`)),
  item(b('حذف', 'Delete'), b(`پس از تأیید در پنجره‌ی هشدار، ${entityFa} حذف می‌شود.`, `Deletes the ${entityEn} after you confirm in the warning dialog.`)),
];

const importButton = item(
  b('ورود از اکسل', 'Import from Excel'),
  b('چند رکورد را یک‌جا از فایل اکسل وارد می‌کند. ابتدا قالب را دانلود و پر کنید، سپس فایل را بارگذاری کنید.', 'Imports many records at once from an Excel file. Download the template, fill it in, then upload it.'),
);

const formButtons = [
  item(b('ذخیره', 'Save'), b('اطلاعات را بررسی و ذخیره می‌کند. اگر فیلد الزامی خالی باشد، زیر همان فیلد پیام خطا نمایش داده می‌شود.', 'Validates and saves the form. If a required field is empty, an error appears under that field.')),
  item(b('انصراف', 'Cancel'), b('تغییرات واردشده را پاک می‌کند و فرم را به حالت اولیه برمی‌گرداند.', 'Clears your changes and resets the form.')),
];

const vehicleField = item(
  b('پلاک خودرو', 'Vehicle plate'),
  b('خودرو را با تایپ بخشی از پلاک جستجو و انتخاب کنید.', 'Search for the vehicle by typing part of its plate, then select it.'),
  true,
);

const documentsSection = (titleFa, titleEn, categoriesFa, categoriesEn) => ({
  kind: 'fields',
  title: b(titleFa, titleEn),
  items: [
    item(b('نوع مدرک', 'Document type'), b(`نوع فایل را انتخاب کنید: ${categoriesFa}.`, `Choose the kind of file: ${categoriesEn}.`)),
    item(b('تاریخ صدور', 'Issue date'), b('تاریخ صدور مدرک (اختیاری).', 'The date the document was issued (optional).')),
    item(b('فایل', 'File'), b('فایل عکس یا PDF را از رایانه یا گوشی انتخاب کنید.', 'Choose an image or PDF from your computer or phone.')),
    item(b('افزودن مدرک', 'Add document'), b('فایل را بارگذاری و به این رکورد پیوست می‌کند. تا نوع مدرک و فایل انتخاب نشوند فعال نیست.', 'Uploads the file and attaches it to this record. Disabled until a type and a file are chosen.')),
    item(b('پیش‌نمایش فایل', 'File preview'), b('آیکن چشم کنار هر مدرک، فایل را در همین صفحه نمایش می‌دهد. آیکن سطل زباله آن را حذف می‌کند.', 'The eye icon next to a document shows the file in place. The bin icon deletes it.')),
  ],
});

const docsTip = b('بخش مدارک فقط در صفحه‌ی ویرایش نمایش داده می‌شود؛ ابتدا رکورد را ذخیره کنید.', 'The documents section appears only on the edit page, so save the record first.');

export default [
  // ================= سرویس خودرو =================
  {
    id: 'services-list',
    group: 'maintenance',
    paths: ['/services'],
    permission: 'VehicleService.View',
    title: b('فهرست سرویس‌های خودرو', 'Vehicle services list'),
    summary: b('همه‌ی سرویس‌ها و تعمیرات انجام‌شده روی خودروها (تعویض روغن، فیلتر و ...) در این صفحه فهرست می‌شوند.', 'Lists every service and repair done on the vehicles, such as oil or filter changes.'),
    sections: [
      { kind: 'buttons', title: BUTTONS, items: [
        item(b('سرویس جدید', 'New service'), b('فرم ثبت یک سرویس تازه را باز می‌کند.', 'Opens the form to record a new service.')),
        importButton,
        ...rowActions('سرویس', 'service'),
      ] },
      { kind: 'columns', title: COLUMNS, items: [
        item(b('پلاک خودرو', 'Vehicle plate'), b('خودرویی که سرویس شده است.', 'The vehicle that was serviced.')),
        item(b('نام تامین کننده', 'Vendor name'), b('تعمیرگاه یا تامین‌کننده‌ای که سرویس را انجام داده است.', 'The workshop or vendor that did the work.')),
        item(b('نوع سرویس', 'Service type'), b('نوع سرویس از فهرست «نوع سرویس» در داده‌های پایه.', 'The service type, taken from Master Data → Service Types.')),
        item(b('شماره فاکتور', 'Invoice number'), b('شماره فاکتور تعمیرگاه.', 'The workshop invoice number.')),
        item(b('کیلومتر خودرو', 'Odometer'), b('کارکرد خودرو در زمان سرویس.', 'The odometer reading at the time of service.')),
        item(b('تاریخ سرویس', 'Service date'), b('روزی که سرویس انجام شده است.', 'The day the service was done.')),
      ] },
    ],
    keywords: { fa: ['تعمیر', 'تعویض روغن', 'تعمیرگاه'], en: ['repair', 'maintenance', 'oil change'] },
  },
  {
    id: 'services-form',
    group: 'maintenance',
    paths: ['/services/create', '/services/edit/:id'],
    permission: 'VehicleService.View',
    title: b('فرم ثبت و ویرایش سرویس', 'Service form'),
    summary: b('اطلاعات یک سرویس یا تعمیر را ثبت می‌کند. بعد از ذخیره، در صفحه‌ی ویرایش می‌توانید فاکتور و عکس‌ها را پیوست کنید.', 'Records a service or repair. After saving, you can attach the invoice and photos on the edit page.'),
    sections: [
      { kind: 'fields', title: b('اطلاعات سرویس', 'Service details'), items: [
        vehicleField,
        item(b('نام تامین کننده', 'Vendor name'), b('تعمیرگاهی که کار را انجام داده است (اختیاری). فقط تامین‌کنندگان ثبت‌شده در داده‌های پایه نمایش داده می‌شوند.', 'The workshop that did the work (optional). Only vendors registered in Master Data appear.')),
        item(b('نوع سرویس', 'Service type'), b('نوع کار انجام‌شده. فاصله‌ی سرویس بعدی بر اساس تنظیمات همین نوع سرویس محاسبه می‌شود.', 'What kind of work was done. The next service reminder is calculated from this type\'s interval settings.'), true),
        item(b('کیلومتر خودرو', 'Odometer'), b('کارکرد خودرو هنگام سرویس؛ باید عدد و غیرمنفی باشد. زیر فیلد، کارکرد فعلی ثبت‌شده‌ی خودرو برای مقایسه نمایش داده می‌شود.', 'Odometer at service time; must be a non-negative number. The vehicle\'s current recorded odometer is shown below the field for comparison.'), true),
        item(b('تاریخ سرویس', 'Service date'), b('روز انجام سرویس.', 'The day of the service.'), true),
        item(b('هزینه (تومان)', 'Cost (Toman)'), b('مبلغ پرداختی برای سرویس. در گزارش‌های مالی و هزینه‌ی خودرو جمع زده می‌شود.', 'The amount paid. It is included in the financial and vehicle cost reports.')),
        item(b('شماره فاکتور', 'Invoice number'), b('برای جلوگیری از ثبت دوباره: یک فاکتور با همان تعمیرگاه و همان شماره دو بار ثبت نمی‌شود.', 'Prevents duplicates: the same invoice number from the same workshop cannot be saved twice.')),
      ] },
      documentsSection('مدارک سرویس', 'Service documents', 'مستندات سرویس، عکس یا سایر', 'service records, photo or other'),
      { kind: 'buttons', title: BUTTONS, items: formButtons },
      { kind: 'tips', title: TIPS, items: [item(null, docsTip)] },
    ],
    keywords: { fa: ['فاکتور', 'تعمیر'], en: ['invoice', 'repair'] },
  },

  // ================= بیمه =================
  {
    id: 'insurances-list',
    group: 'maintenance',
    paths: ['/insurances'],
    permission: 'Mission.View',
    title: b('فهرست بیمه‌نامه‌ها', 'Insurance policies list'),
    summary: b('بیمه‌نامه‌های شخص ثالث، بدنه و بار همه‌ی خودروها با تاریخ شروع، پایان و وضعیت.', 'Third-party, comprehensive and cargo policies for every vehicle, with start date, end date and status.'),
    sections: [
      { kind: 'buttons', title: BUTTONS, items: [
        item(b('بیمه جدید', 'New insurance'), b('فرم ثبت بیمه‌نامه‌ی تازه را باز می‌کند.', 'Opens the form to add a new policy.')),
        ...rowActions('بیمه‌نامه', 'policy'),
      ] },
      { kind: 'columns', title: COLUMNS, items: [
        item(b('پلاک خودرو', 'Vehicle plate'), b('خودروی بیمه‌شده.', 'The insured vehicle.')),
        item(b('نوع بیمه', 'Insurance type'), b('شخص ثالث، بدنه یا بار.', 'Third-party, comprehensive or cargo.')),
        item(b('شماره بیمه', 'Policy number'), b('شماره‌ی بیمه‌نامه.', 'The policy number.')),
        item(b('شرکت بیمه کننده', 'Insurer'), b('شرکت بیمه‌ای که بیمه‌نامه را صادر کرده است.', 'The company that issued the policy.')),
        item(b('مبلغ حق بیمه', 'Premium amount'), b('مبلغ پرداختی برای بیمه‌نامه.', 'The amount paid for the policy.')),
        item(b('سقف تعهد بیمه', 'Coverage limit'), b('حداکثر مبلغی که بیمه پوشش می‌دهد.', 'The maximum amount the policy covers.')),
        item(b('تاریخ شروع', 'Start date'), b('آغاز اعتبار بیمه‌نامه.', 'When the policy starts.')),
        item(b('تاریخ پایان', 'End date'), b('پایان اعتبار. نزدیک شدن این تاریخ در داشبورد و گزارش بیمه هشدار داده می‌شود.', 'When the policy ends. The dashboard and insurance report warn as this date approaches.')),
        item(b('وضعیت', 'Status'), b('فعال، منقضی شده، کنسل شده یا در حال بررسی.', 'Active, expired, cancelled or under review.')),
      ] },
    ],
    keywords: { fa: ['ثالث', 'بدنه', 'انقضای بیمه'], en: ['policy', 'third party', 'expiry'] },
  },
  {
    id: 'insurances-form',
    group: 'maintenance',
    paths: ['/insurances/create', '/insurances/edit/:id'],
    permission: 'Mission.View',
    title: b('فرم ثبت و ویرایش بیمه', 'Insurance form'),
    summary: b('اطلاعات یک بیمه‌نامه را ثبت می‌کند. اگر فرم را از دستیار اسناد باز کرده باشید، بعد از ذخیره فرم هزینه‌ی همین بیمه‌نامه باز می‌شود.', 'Records an insurance policy. If you opened the form from the document assistant, the matching expense form opens after saving.'),
    sections: [
      { kind: 'fields', title: b('اطلاعات پایه بیمه', 'Basic insurance details'), items: [
        vehicleField,
        item(b('نام شرکت بیمه گذار', 'Policyholder company'), b('شرکت بیمه را از فهرست تامین‌کنندگان انتخاب کنید. اگر در فهرست نیست، ابتدا آن را در «داده‌های پایه ← تامین‌کننده» ثبت کنید.', 'Pick the insurance company from the vendor list. If it is missing, add it first under Master Data → Vendors.'), true),
      ] },
      { kind: 'fields', title: b('اطلاعات فنی بیمه', 'Policy details'), items: [
        item(b('نوع بیمه', 'Insurance type'), b('بیمه شخص ثالث، بیمه بدنه یا بیمه بار.', 'Third-party, comprehensive or cargo insurance.'), true),
        item(b('شماره بیمه', 'Policy number'), b('شماره‌ی چاپ‌شده روی بیمه‌نامه.', 'The number printed on the policy.')),
        item(b('تاریخ شروع بیمه', 'Policy start date'), b('اولین روز اعتبار.', 'The first day of cover.'), true),
        item(b('تاریخ پایان بیمه', 'Policy end date'), b('آخرین روز اعتبار؛ برای هشدار انقضا استفاده می‌شود.', 'The last day of cover; used for expiry warnings.'), true),
        item(b('مبلغ حق بیمه', 'Premium amount'), b('مبلغ پرداختی؛ نمی‌تواند منفی باشد.', 'The amount paid; cannot be negative.'), true),
        item(b('سقف تعهد بیمه', 'Coverage limit'), b('حداکثر پوشش بیمه؛ نمی‌تواند منفی باشد.', 'The maximum cover; cannot be negative.'), true),
        item(b('وضعیت بیمه', 'Insurance status'), b('فعال، منقضی شده، کنسل شده یا در حال بررسی.', 'Active, expired, cancelled or under review.'), true),
      ] },
      documentsSection('مدارک بیمه', 'Insurance documents', 'بیمه شخص ثالث، بیمه بدنه یا بیمه بار (برای این بخش تاریخ انقضا هم قابل ثبت است)', 'third-party, comprehensive or cargo insurance (an expiry date can also be entered here)'),
      { kind: 'buttons', title: BUTTONS, items: formButtons },
      { kind: 'tips', title: TIPS, items: [item(null, docsTip)] },
    ],
  },

  // ================= معاینه فنی =================
  {
    id: 'inspections-list',
    group: 'maintenance',
    paths: ['/inspections'],
    permission: 'Mission.View',
    title: b('فهرست معاینه‌های فنی', 'Technical inspections list'),
    summary: b('سوابق معاینه فنی خودروها با تاریخ انجام، تاریخ انقضا و نتیجه.', 'Technical inspection records with inspection date, expiry date and result.'),
    sections: [
      { kind: 'buttons', title: BUTTONS, items: [
        item(b('ثبت معاینه فنی', 'New inspection'), b('فرم ثبت یک معاینه‌ی تازه را باز می‌کند.', 'Opens the form to record a new inspection.')),
        ...rowActions('رکورد معاینه فنی', 'inspection record'),
      ] },
      { kind: 'columns', title: COLUMNS, items: [
        item(b('خودرو', 'Vehicle'), b('پلاک خودروی معاینه‌شده.', 'Plate of the inspected vehicle.')),
        item(b('مرکز معاینه', 'Inspection centre'), b('مرکزی که معاینه را انجام داده است.', 'The centre that carried out the inspection.')),
        item(b('تاریخ انجام', 'Inspection date'), b('روز انجام معاینه.', 'The day of the inspection.')),
        item(b('تاریخ انقضا', 'Expiry date'), b('پایان اعتبار برگه‌ی معاینه.', 'When the inspection certificate expires.')),
        item(b('نتیجه', 'Result'), b('قبول، رد یا مشروط.', 'Pass, fail or conditional.')),
      ] },
    ],
    keywords: { fa: ['معاینه', 'برگه معاینه'], en: ['MOT', 'safety inspection'] },
  },
  {
    id: 'inspections-form',
    group: 'maintenance',
    paths: ['/inspections/create', '/inspections/edit/:id'],
    permission: 'Mission.View',
    title: b('فرم ثبت و ویرایش معاینه فنی', 'Technical inspection form'),
    summary: b('نتیجه‌ی معاینه فنی یک خودرو را ثبت می‌کند. تاریخ انقضا برای هشدار تمدید معاینه استفاده می‌شود.', 'Records a vehicle\'s inspection result. The expiry date drives the renewal warnings.'),
    sections: [
      { kind: 'fields', title: b('اطلاعات معاینه فنی', 'Inspection details'), items: [
        vehicleField,
        item(b('مرکز معاینه فنی', 'Inspection centre'), b('مرکز معاینه را از فهرست تامین‌کنندگان انتخاب کنید (اختیاری).', 'Choose the inspection centre from the vendor list (optional).')),
        item(b('تاریخ انجام معاینه', 'Inspection date'), b('روزی که خودرو معاینه شد.', 'The day the vehicle was inspected.'), true),
        item(b('تاریخ انقضا', 'Expiry date'), b('آخرین روز اعتبار معاینه.', 'The last valid day of the inspection.'), true),
        item(b('نتیجه معاینه', 'Inspection result'), b('قبول، رد یا مشروط.', 'Pass, fail or conditional.'), true),
      ] },
      { kind: 'fields', title: b('جزئیات تکمیلی', 'Additional details'), items: [
        item(b('شماره گواهی معاینه فنی', 'Inspection certificate number'), b('شماره‌ی درج‌شده روی برگه‌ی معاینه.', 'The number on the inspection certificate.')),
        item(b('کیلومتر خودرو', 'Odometer'), b('کارکرد خودرو در روز معاینه. کارکرد فعلی ثبت‌شده زیر فیلد نمایش داده می‌شود.', 'Odometer on the inspection day. The current recorded reading is shown below the field.')),
        item(b('هزینه (تومان)', 'Cost (Toman)'), b('هزینه‌ی معاینه؛ در گزارش‌های مالی جمع زده می‌شود.', 'The inspection fee; included in financial reports.')),
        item(b('توضیحات', 'Notes'), b('یادداشت آزاد، مثلاً ایرادهای اعلام‌شده در معاینه‌ی مشروط.', 'Free notes, for example the defects listed on a conditional result.')),
      ] },
      documentsSection('مدارک معاینه فنی', 'Inspection documents', 'مستندات معاینه فنی، عکس یا سایر', 'inspection records, photo or other'),
      { kind: 'buttons', title: BUTTONS, items: formButtons },
      { kind: 'tips', title: TIPS, items: [item(null, docsTip)] },
    ],
  },

  // ================= تصادفات =================
  {
    id: 'accidents-list',
    group: 'maintenance',
    paths: ['/accidents'],
    permission: 'Accident.View',
    title: b('فهرست تصادفات', 'Accidents list'),
    summary: b('تصادف‌های ثبت‌شده‌ی خودروها با راننده، شدت، وضعیت پیگیری و مأموریت مرتبط.', 'Recorded vehicle accidents with driver, severity, follow-up status and related mission.'),
    sections: [
      { kind: 'buttons', title: BUTTONS, items: [
        item(b('ثبت تصادف', 'New accident'), b('فرم ثبت یک تصادف تازه را باز می‌کند.', 'Opens the form to record a new accident.')),
        ...rowActions('رکورد تصادف', 'accident record'),
      ] },
      { kind: 'columns', title: COLUMNS, items: [
        item(b('خودرو', 'Vehicle'), b('پلاک خودروی درگیر.', 'Plate of the vehicle involved.')),
        item(b('راننده', 'Driver'), b('راننده‌ی پشت فرمان هنگام تصادف.', 'Who was driving at the time.')),
        item(b('تاریخ تصادف', 'Accident date'), b('روز وقوع تصادف.', 'The day of the accident.')),
        item(b('شدت', 'Severity'), b('خفیف، متوسط، شدید یا خسارت کلی.', 'Minor, moderate, severe or total damage.')),
        item(b('وضعیت', 'Status'), b('مرحله‌ی پیگیری: گزارش‌شده، در حال بررسی یا بسته‌شده.', 'Follow-up stage: reported, under review or closed.')),
        item(b('ماموریت', 'Mission'), b('کد مأموریتی که تصادف در آن رخ داده است، اگر ثبت شده باشد.', 'The mission code during which it happened, if recorded.')),
      ] },
    ],
    keywords: { fa: ['حادثه', 'خسارت', 'کروکی'], en: ['incident', 'crash', 'damage'] },
  },
  {
    id: 'accidents-form',
    group: 'maintenance',
    paths: ['/accidents/create', '/accidents/edit/:id'],
    permission: 'Accident.View',
    title: b('فرم ثبت و ویرایش تصادف', 'Accident form'),
    summary: b('جزئیات یک تصادف، خسارت و شماره‌های پیگیری پلیس و بیمه را ثبت می‌کند.', 'Records an accident, its damage and the police and insurance reference numbers.'),
    sections: [
      { kind: 'fields', title: b('اطلاعات تصادف', 'Accident details'), items: [
        item(b('پلاک خودرو', 'Vehicle plate'), b('خودروی درگیر. با تغییر خودرو، مأموریت انتخاب‌شده پاک می‌شود.', 'The vehicle involved. Changing it clears the selected mission.'), true),
        item(b('راننده', 'Driver'), b('راننده‌ی هنگام تصادف (اختیاری).', 'The driver at the time (optional).')),
        item(b('ماموریت مرتبط (اختیاری)', 'Related mission (optional)'), b('فقط مأموریت‌های باز همان خودرو نمایش داده می‌شوند. تا خودرو انتخاب نشود غیرفعال است.', 'Only open missions of the chosen vehicle are listed. Disabled until a vehicle is chosen.')),
        item(b('تاریخ تصادف', 'Accident date'), b('روز وقوع تصادف.', 'The day of the accident.'), true),
        item(b('ساعت تصادف', 'Accident time'), b('ساعت تقریبی وقوع (اختیاری).', 'Approximate time (optional).')),
      ] },
      { kind: 'fields', title: b('جزئیات و خسارت', 'Details and damage'), items: [
        item(b('شدت تصادف', 'Accident severity'), b('خفیف، متوسط، شدید یا خسارت کلی.', 'Minor, moderate, severe or total damage.'), true),
        item(b('کیلومتر خودرو در لحظه تصادف', 'Odometer at time of accident'), b('کارکرد خودرو؛ کارکرد فعلی ثبت‌شده زیر فیلد نمایش داده می‌شود.', 'Odometer reading; the current recorded value is shown below the field.')),
        item(b('توضیحات', 'Notes'), b('شرح ماجرا و محل تصادف.', 'What happened and where.')),
        item(b('طرف مقابل داشته است؟', 'Was a third party involved?'), b('با روشن کردن این کلید، فیلد «اطلاعات طرف مقابل» نمایش داده می‌شود.', 'Turning this on shows the "Third-party information" field.')),
        item(b('اطلاعات طرف مقابل', 'Third-party information'), b('نام، پلاک یا شماره تماس طرف مقابل.', 'Name, plate or phone of the other party.')),
        item(b('برآورد هزینه خسارت (تومان)', 'Estimated damage cost (Toman)'), b('برآورد اولیه‌ی هزینه‌ی تعمیر.', 'Initial estimate of the repair cost.')),
        item(b('شماره گزارش پلیس', 'Police report number'), b('شماره‌ی کروکی یا گزارش پلیس.', 'The police report reference.')),
        item(b('شماره پرونده بیمه', 'Insurance claim number'), b('شماره‌ی پرونده‌ی خسارت در شرکت بیمه.', 'The claim number at the insurer.')),
      ] },
      documentsSection('مدارک تصادف', 'Accident documents', 'مستندات تصادف، عکس یا سایر', 'accident records, photo or other'),
      { kind: 'buttons', title: BUTTONS, items: formButtons },
      { kind: 'tips', title: TIPS, items: [item(null, docsTip)] },
    ],
  },

  // ================= داده‌های پایه: تامین‌کننده =================
  {
    id: 'vendors-list',
    group: 'masterData',
    paths: ['/vendors'],
    permission: 'Vendor.View',
    title: b('فهرست تامین‌کنندگان', 'Vendors list'),
    summary: b('تعمیرگاه‌ها، لاستیک‌فروشی‌ها، شرکت‌های بیمه، جایگاه‌های سوخت، مراکز معاینه فنی و سایر طرف‌های حساب. در فرم‌های سرویس، بیمه، معاینه و هزینه از همین فهرست انتخاب می‌کنید.', 'Workshops, tire shops, insurers, fuel stations, inspection centres and other suppliers. Service, insurance, inspection and expense forms pick from this list.'),
    sections: [
      { kind: 'buttons', title: BUTTONS, items: [
        item(b('افزودن تامین کننده جدید', 'Add new supplier'), b('فرم ثبت تامین‌کننده را باز می‌کند.', 'Opens the vendor form.')),
        importButton,
        ...rowActions('تامین‌کننده', 'vendor'),
      ] },
      { kind: 'columns', title: COLUMNS, items: [
        item(b('نام تامین کننده', 'Vendor name'), b('نام تجاری یا نام شخص.', 'Business or person name.')),
        item(b('کد تامین کننده', 'Vendor code'), b('کد داخلی سازمان برای این تامین‌کننده.', 'Your internal code for the vendor.')),
        item(b('شماره موبایل', 'Mobile number'), b('شماره همراه برای تماس.', 'Mobile phone for contact.')),
        item(b('شخص مرتبط', 'Contact person'), b('نام فرد مسئول در آن مجموعه.', 'The person to contact there.')),
        item(b('شماره تلفن', 'Phone number'), b('تلفن ثابت.', 'Landline phone.')),
        item(b('ایمیل', 'Email'), b('نشانی ایمیل.', 'Email address.')),
        item(b('آدرس', 'Address'), b('نشانی محل.', 'Street address.')),
      ] },
    ],
    keywords: { fa: ['تعمیرگاه', 'شرکت بیمه', 'جایگاه سوخت', 'فروشنده'], en: ['supplier', 'workshop', 'garage'] },
  },
  {
    id: 'vendors-form',
    group: 'masterData',
    paths: ['/vendors/create', '/vendors/edit/:id'],
    permission: 'Vendor.View',
    title: b('فرم تامین‌کننده', 'Vendor form'),
    summary: b('مشخصات و راه‌های تماس یک تامین‌کننده را ثبت می‌کند.', 'Records a vendor\'s details and contact information.'),
    sections: [
      { kind: 'fields', title: FIELDS, items: [
        item(b('نام تامین کننده', 'Vendor name'), b('نامی که در فهرست‌های انتخاب نمایش داده می‌شود.', 'The name shown in pick lists.'), true),
        item(b('کد تامین کننده', 'Vendor code'), b('کد داخلی (اختیاری).', 'Internal code (optional).')),
        item(b('نوع تامین کننده', 'Vendor type'), b('تعمیرگاه، لاستیک فروشی، شرکت بیمه، جایگاه سوخت، تامین کننده قطعه، معاینه فنی یا سایر.', 'Workshop, tire shop, insurance company, fuel station, parts supplier, technical inspection or other.'), true),
        item(b('شماره موبایل', 'Mobile number'), b('باید یک شماره‌ی معتبر باشد.', 'Must be a valid phone number.'), true),
        item(b('شخص مسئول', 'Responsible person'), b('نام فرد رابط.', 'Name of your contact.')),
        item(b('شماره تلفن', 'Phone number'), b('تلفن ثابت؛ در صورت ورود باید معتبر باشد.', 'Landline; must be valid if entered.')),
        item(b('ایمیل', 'Email'), b('در صورت ورود باید قالب درست ایمیل داشته باشد.', 'Must be a valid email address if entered.')),
        item(b('آدرس', 'Address'), b('نشانی محل.', 'Street address.')),
      ] },
      { kind: 'fields', title: b('تصاویر', 'Images'), items: [
        item(b('محل تصویر', 'Image location'), b('دسته‌ی تصویر را انتخاب کنید.', 'Choose what the picture shows.')),
        item(b('تاریخ تصویر', 'Image date'), b('تاریخ گرفتن تصویر (اختیاری).', 'When the picture was taken (optional).')),
        item(b('فایل', 'File'), b('فایل تصویر را انتخاب کنید.', 'Choose the image file.')),
        item(b('افزودن تصویر', 'Add picture'), b('تصویر را بارگذاری و به تامین‌کننده پیوست می‌کند.', 'Uploads the picture and attaches it to the vendor.')),
      ] },
      { kind: 'buttons', title: BUTTONS, items: formButtons },
    ],
  },

  // ================= داده‌های پایه: نوع سرویس =================
  {
    id: 'servicetypes',
    group: 'masterData',
    paths: ['/servicetypes', '/servicetypes/create', '/servicetypes/edit/:id'],
    permission: 'ServiceType.View',
    title: b('انواع سرویس', 'Service types'),
    summary: b('فهرست کارهای دوره‌ای مثل تعویض روغن یا فیلتر و فاصله‌ی تکرار هر کدام. سیستم با این فاصله‌ها خودروهای نزدیک به سرویس را مشخص می‌کند.', 'The list of periodic jobs, such as oil or filter changes, and how often each repeats. The system uses these intervals to flag vehicles that are due for service.'),
    sections: [
      { kind: 'buttons', title: BUTTONS, items: [
        item(b('افزودن نوع سرویس', 'Add service type'), b('فرم تعریف نوع سرویس تازه را باز می‌کند.', 'Opens the form for a new service type.')),
        ...rowActions('نوع سرویس', 'service type'),
        ...formButtons,
      ] },
      { kind: 'fields', title: FIELDS, items: [
        item(b('کد', 'Code'), b('کد کوتاه یکتا برای این نوع سرویس.', 'A short unique code for this type.'), true),
        item(b('عنوان سرویس', 'Service title'), b('نامی که در فرم سرویس و گزارش‌ها نمایش داده می‌شود.', 'The name shown in the service form and reports.'), true),
        item(b('سرویس دوره ای کیلومتر', 'Service interval (km)'), b('هر چند کیلومتر یک بار باید انجام شود؛ مثلاً ۵۰۰۰.', 'How many kilometres between services, for example 5000.'), true),
        item(b('سرویس دوره ای روزانه', 'Service interval (days)'), b('هر چند روز یک بار باید انجام شود، حتی اگر کیلومتر نرسیده باشد.', 'How many days between services, even if the kilometre limit is not reached.'), true),
      ] },
    ],
    keywords: { fa: ['تعویض روغن', 'یادآور سرویس', 'دوره'], en: ['interval', 'reminder', 'oil change'] },
  },

  // ================= داده‌های پایه: مکان =================
  {
    id: 'locations',
    group: 'masterData',
    paths: ['/locations', '/locations/create', '/locations/edit/:id'],
    permission: 'Location.View',
    title: b('مکان‌ها', 'Locations'),
    summary: b('شعب، انبارها، پارکینگ‌ها و مقصدهای پرتکرار. در فرم مأموریت و درخواست خودرو، مبدأ و مقصد از همین فهرست انتخاب می‌شود.', 'Branches, depots, car parks and frequent destinations. Mission and vehicle-request forms pick origin and destination from this list.'),
    sections: [
      { kind: 'tips', title: b('نکته‌ها', 'Tips'), items: [
        item(null, b('برای مسیریابی (مسیر پیشنهادی، مسافت برنامه‌ریزی‌شده و دکمه‌ی «مسیریابی») مکان باید عرض و طول جغرافیایی داشته باشد؛ بالای فهرست تعداد مکان‌های بدون مختصات نمایش داده می‌شود.', 'For routing (suggested route, planned distance and the Navigate button) a location needs latitude and longitude; the number of locations without coordinates is shown above the list.')),
      ] },
      { kind: 'buttons', title: BUTTONS, items: [
        item(b('افزودن مکان', 'Add location'), b('فرم ثبت مکان تازه را باز می‌کند.', 'Opens the form for a new location.')),
        ...rowActions('مکان', 'location'),
        ...formButtons,
      ] },
      { kind: 'fields', title: FIELDS, items: [
        item(b('نام مکان', 'Location name'), b('نامی که در فهرست‌های انتخاب نمایش داده می‌شود.', 'The name shown in pick lists.'), true),
        item(b('کد مکان', 'Location code'), b('کد کوتاه داخلی.', 'A short internal code.'), true),
        item(b('آدرس', 'Address'), b('نشانی کامل.', 'Full address.')),
        item(b('عرض جغرافیایی', 'Latitude'), b('مختصات جغرافیایی مکان (اختیاری)؛ مثلاً ۳۵٫۶۹ برای تهران.', 'The place\'s map coordinate (optional), for example 35.69 for Tehran.')),
        item(b('طول جغرافیای', 'Longitude'), b('مختصات روی نقشه؛ مثلاً ۵۱٫۳۹ برای تهران.', 'Map coordinate, for example 51.39 for Tehran.')),
        item(b('توضیحات', 'Notes'), b('یادداشت آزاد.', 'Free notes.')),
      ] },
    ],
    keywords: { fa: ['شعبه', 'انبار', 'مبدا', 'مقصد', 'مختصات'], en: ['branch', 'depot', 'origin', 'destination', 'coordinates'] },
  },
];
