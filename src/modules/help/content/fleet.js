export default [
  {
    id: 'vehicles-list',
    group: 'fleet',
    paths: ['/fleet/vehicles'],
    permission: 'Vehicle.View',
    title: { fa: 'فهرست خودروها', en: 'Vehicles list' },
    summary: {
      fa: 'در این صفحه همه‌ی خودروهای ناوگان را می‌بینید و می‌توانید خودروی تازه ثبت کنید، خودروها را ویرایش یا حذف کنید و اطلاعات را از اکسل وارد کنید.',
      en: 'This page lists every vehicle in the fleet. From here you can add a vehicle, edit or delete one, and import vehicles from Excel.',
    },
    sections: [
      {
        kind: 'buttons',
        title: { fa: 'دکمه‌ها', en: 'Buttons' },
        items: [
          {
            label: { fa: 'افزودن خودرو', en: 'Add Vehicle' },
            text: {
              fa: 'فرم ثبت خودروی جدید را باز می‌کند. اگر به سقف تعداد خودروی اشتراک خود رسیده باشید، در آن فرم هشدار می‌بینید.',
              en: 'Opens the new-vehicle form. If you have reached the vehicle limit of your subscription plan, the form shows a warning.',
            },
          },
          {
            label: { fa: 'ورود از اکسل', en: 'Import from Excel' },
            text: {
              fa: 'چند خودرو را یک‌جا از فایل اکسل ثبت می‌کند. پس از پایان کار، فهرست خودبه‌خود تازه می‌شود.',
              en: 'Adds many vehicles at once from an Excel file. The list refreshes when the import finishes.',
            },
          },
          {
            label: { fa: 'ورود تخصیص خودرو از اکسل', en: 'Import vehicle assignments' },
            text: {
              fa: 'تخصیص راننده به خودروها را از فایل اکسل وارد می‌کند؛ مثلاً وقتی می‌خواهید راننده‌ی همه‌ی خودروها را یک‌باره ثبت کنید.',
              en: 'Imports driver-to-vehicle assignments from an Excel file, for example to record the driver of every vehicle in one go.',
            },
          },
          {
            label: { fa: 'ویرایش', en: 'Edit' },
            text: {
              fa: 'صفحه‌ی ویرایش همان خودرو را باز می‌کند. راننده، مدارک و لاستیک‌های خودرو هم در همان صفحه مدیریت می‌شوند.',
              en: 'Opens the edit page for that vehicle. The vehicle\'s driver, documents and tires are also managed on that page.',
            },
          },
          {
            label: { fa: 'حذف', en: 'Delete' },
            text: {
              fa: 'پس از گرفتن تأیید، خودرو را حذف می‌کند. پیام تأیید شماره پلاک خودرو را نشان می‌دهد تا اشتباه حذف نکنید.',
              en: 'Deletes the vehicle after you confirm. The confirmation message shows the plate number so you can check you picked the right one.',
            },
          },
        ],
      },
      {
        kind: 'columns',
        title: { fa: 'ستون‌ها', en: 'Columns' },
        items: [
          {
            label: { fa: 'شماره پلاک', en: 'Plate number' },
            text: {
              fa: 'پلاک خودرو به شکل پلاک واقعی ایران و با رنگ نوع کاربری آن (مثلاً سفید برای شخصی) نمایش داده می‌شود.',
              en: 'The plate is drawn like a real Iranian plate, in the color of its use type (for example white for private).',
            },
          },
          {
            label: { fa: 'برند', en: 'Make' },
            text: { fa: 'سازنده‌ی خودرو.', en: 'The vehicle manufacturer.' },
          },
          {
            label: { fa: 'مدل', en: 'Model' },
            text: { fa: 'مدل خودرو.', en: 'The vehicle model.' },
          },
          {
            label: { fa: 'سال ساخت (شمسی)', en: 'Year of manufacture' },
            text: {
              fa: 'سال ساخت خودرو که به سال شمسی نمایش داده می‌شود.',
              en: 'The year the vehicle was built, shown in the Persian (Jalali) calendar.',
            },
          },
          {
            label: { fa: 'تاریخ خرید', en: 'Purchase date' },
            text: { fa: 'تاریخی که خودرو خریداری شده است.', en: 'The date the vehicle was bought.' },
          },
          {
            label: { fa: 'نوع سوخت', en: 'Fuel type' },
            text: {
              fa: 'یکی از بنزین، گازوئیل، دوگانه سوز یا برقی.',
              en: 'One of Petrol, Diesel, Bi-fuel or Electric.',
            },
          },
          {
            label: { fa: 'وضعیت', en: 'Status' },
            text: {
              fa: 'وضعیت فعلی خودرو: فعال، در حال تعمیر، غیرفعال یا فروخته‌شده.',
              en: 'The current vehicle status: Active, Under Repair, Inactive or Sold.',
            },
          },
          {
            label: { fa: 'کارکرد (کیلومتر)', en: 'Odometer (km)' },
            text: {
              fa: 'آخرین کیلومتر ثبت‌شده برای خودرو.',
              en: 'The latest odometer reading recorded for the vehicle.',
            },
          },
          {
            label: { fa: 'عملیات', en: 'Actions' },
            text: {
              fa: 'دکمه‌های ویرایش و حذف هر ردیف.',
              en: 'The Edit and Delete buttons for each row.',
            },
          },
        ],
      },
    ],
    keywords: { fa: ['ماشین', 'ناوگان', 'پلاک'], en: ['car', 'fleet', 'plate'] },
  },
  {
    id: 'vehicle-form',
    group: 'fleet',
    paths: ['/fleet/vehicles/create', '/fleet/vehicles/edit/:id'],
    permission: 'Vehicle.View',
    title: { fa: 'ثبت و ویرایش خودرو', en: 'Add or edit a vehicle' },
    summary: {
      fa: 'مشخصات عمومی و فنی خودرو را در این فرم وارد کنید. پس از اولین ذخیره، صفحه‌ی ویرایش باز می‌شود و در آن می‌توانید راننده، مدارک و لاستیک‌های خودرو را هم ثبت کنید.',
      en: 'Enter the vehicle\'s general and technical details in this form. After the first save the edit page opens, where you can also record the vehicle\'s driver, documents and tires.',
    },
    sections: [
      {
        kind: 'fields',
        title: { fa: 'اطلاعات عمومی خودرو', en: 'General vehicle information' },
        items: [
          {
            label: { fa: 'شماره پلاک', en: 'Plate number' },
            required: true,
            text: {
              fa: 'پلاک را در چهار خانه وارد کنید: دو رقم، یک حرف از فهرست، سه رقم و دو رقم کد شهر (بعد از «ایران»). خانه‌ها فقط عدد می‌پذیرند و پلاک باید کامل باشد، وگرنه پیام «فرمت پلاک کامل نیست» نمایش داده می‌شود.',
              en: 'Enter the plate in four boxes: two digits, a letter from the list, three digits, and the two-digit city code after "Iran". The boxes accept digits only, and an incomplete plate shows the error "plate format is incomplete".',
            },
          },
          {
            label: { fa: 'رنگ پلاک (نوع کاربری)', en: 'Plate color (vehicle use)' },
            required: true,
            text: {
              fa: 'نوع کاربری پلاک را انتخاب کنید؛ مثلاً سفید برای شخصی، زرد برای عمومی و باری، قرمز برای دولتی. پیش‌فرض سفید است و پیش‌نمایش پلاک زیر همین بخش با رنگ انتخابی نمایش داده می‌شود.',
              en: 'Choose the plate use type, for example white for private, yellow for public/freight, red for government. The default is white, and a live preview of the plate in that color appears below.',
            },
          },
          {
            label: { fa: 'برند', en: 'Make' },
            required: true,
            text: { fa: 'نام سازنده‌ی خودرو، مثلاً ایران‌خودرو.', en: 'The manufacturer, for example Iran Khodro.' },
          },
          {
            label: { fa: 'مدل', en: 'Model' },
            required: true,
            text: { fa: 'مدل خودرو، مثلاً سمند یا پژو ۴۰۵.', en: 'The vehicle model, for example Samand or Peugeot 405.' },
          },
          {
            label: { fa: 'سال ساخت (شمسی)', en: 'Year of manufacture' },
            required: true,
            text: {
              fa: 'سال ساخت را به عدد و به سال شمسی وارد کنید (مثلاً ۱۴۰۰). سال باید معادل ۱۹۵۰ تا ۲۰۲۷ میلادی باشد.',
              en: 'Enter the year as a number in the Persian (Jalali) calendar, for example 1400. It must correspond to a Gregorian year between 1950 and 2027.',
            },
          },
          {
            label: { fa: 'تاریخ خرید', en: 'Purchase date' },
            required: true,
            text: { fa: 'تاریخ خرید خودرو را از تقویم انتخاب کنید.', en: 'Pick the date the vehicle was bought from the calendar.' },
          },
          {
            label: { fa: 'وضعیت خودرو', en: 'Vehicle status' },
            required: true,
            text: {
              fa: 'یکی از فعال، در حال تعمیر، غیرفعال یا فروخته‌شده را انتخاب کنید.',
              en: 'Choose Active, Under Repair, Inactive or Sold.',
            },
          },
        ],
      },
      {
        kind: 'fields',
        title: { fa: 'اطلاعات فنی خودرو', en: 'Vehicle technical information' },
        items: [
          {
            label: { fa: 'شماره موتور', en: 'Engine number' },
            required: true,
            text: { fa: 'شماره‌ی حک‌شده روی موتور، مطابق کارت خودرو.', en: 'The number stamped on the engine, as shown on the vehicle card.' },
          },
          {
            label: { fa: 'شماره شاسی', en: 'Chassis number' },
            required: true,
            text: {
              fa: 'شماره شاسی (VIN) خودرو. باید دست‌کم ۵ کاراکتر باشد.',
              en: 'The vehicle\'s chassis number (VIN). It must be at least 5 characters long.',
            },
          },
          {
            label: { fa: 'نوع سوخت', en: 'Fuel type' },
            required: true,
            text: { fa: 'بنزین، گازوئیل، دوگانه سوز یا برقی.', en: 'Petrol, Diesel, Bi-fuel or Electric.' },
          },
          {
            label: { fa: 'کارکرد فعلی (کیلومتر)', en: 'Current odometer (km)' },
            required: true,
            text: {
              fa: 'عدد فعلی کیلومترشمار خودرو. باید عدد باشد و منفی نباشد.',
              en: 'The vehicle\'s current odometer reading. It must be a number and cannot be negative.',
            },
          },
        ],
      },
      {
        kind: 'fields',
        title: { fa: 'راننده‌ی خودرو', en: 'Vehicle driver' },
        items: [
          {
            label: { fa: 'راننده', en: 'Driver' },
            required: true,
            text: {
              fa: 'راننده‌ای را که از این پس با این خودرو کار می‌کند انتخاب کنید. این بخش فقط در صفحه‌ی ویرایش و فقط وقتی خودرو راننده‌ی فعلی ندارد نمایش داده می‌شود.',
              en: 'Choose the driver who will use this vehicle from now on. This part appears only on the edit page, and only while the vehicle has no current driver.',
            },
          },
          {
            label: { fa: 'تاریخ شروع', en: 'Start date' },
            required: true,
            text: { fa: 'تاریخی که راننده کار با این خودرو را شروع می‌کند.', en: 'The date the driver starts using this vehicle.' },
          },
          {
            label: { fa: 'توضیحات', en: 'Notes' },
            text: { fa: 'یادداشت اختیاری درباره‌ی این تخصیص.', en: 'An optional note about this assignment.' },
          },
          {
            label: { fa: 'تخصیص راننده', en: 'Driver assignment' },
            text: {
              fa: 'راننده را به خودرو وصل می‌کند. پس از آن، نام راننده زیر «راننده‌ی فعلی» نمایش داده می‌شود.',
              en: 'Links the driver to the vehicle. The driver\'s name then appears under "Current driver".',
            },
          },
          {
            label: { fa: 'پایان تخصیص', en: 'End assignment' },
            text: {
              fa: 'کار راننده‌ی فعلی با این خودرو را پایان می‌دهد و آن را به «تاریخچه» منتقل می‌کند. پس از آن می‌توانید راننده‌ی دیگری تخصیص دهید.',
              en: 'Ends the current driver\'s assignment and moves it to "History". You can then assign another driver.',
            },
          },
        ],
      },
      {
        kind: 'fields',
        title: { fa: 'مدارک خودرو', en: 'Vehicle documents' },
        items: [
          {
            label: { fa: 'نوع مدرک', en: 'Document type' },
            required: true,
            text: {
              fa: 'بیمه‌نامه، معاینه فنی، سند مالکیت، کارت خودرو، عکس یا سایر.',
              en: 'Insurance policy, Technical Inspection, Ownership document, Vehicle card, Photo or Other.',
            },
          },
          {
            label: { fa: 'تاریخ صدور', en: 'Issue date' },
            text: { fa: 'تاریخ صدور مدرک (اختیاری).', en: 'The date the document was issued (optional).' },
          },
          {
            label: { fa: 'تاریخ انقضا', en: 'Expiry date' },
            text: {
              fa: 'تاریخ پایان اعتبار مدرک، مثلاً پایان بیمه. در فهرست مدارک کنار نام فایل نمایش داده می‌شود.',
              en: 'The date the document stops being valid, for example when insurance ends. It is shown next to the file name in the document list.',
            },
          },
          {
            label: { fa: 'فایل', en: 'File' },
            required: true,
            text: { fa: 'فایل اسکن یا عکس مدرک را انتخاب کنید.', en: 'Choose the scan or photo of the document.' },
          },
          {
            label: { fa: 'افزودن مدرک', en: 'Add document' },
            text: {
              fa: 'مدرک را ذخیره می‌کند. این دکمه تا وقتی نوع مدرک و فایل انتخاب نشده باشند غیرفعال است. در فهرست زیر آن، با آیکون چشم مدرک را می‌بینید و با آیکون سطل زباله حذفش می‌کنید.',
              en: 'Saves the document. The button stays disabled until you choose a document type and a file. In the list below, the eye icon previews a document and the bin icon deletes it.',
            },
          },
        ],
      },
      {
        kind: 'fields',
        title: { fa: 'لاستیک‌های خودرو', en: 'Vehicle tires' },
        items: [
          {
            label: { fa: 'لاستیک', en: 'Tire' },
            required: true,
            text: {
              fa: 'لاستیکی را که روی خودرو نصب می‌شود انتخاب کنید. فقط لاستیک‌هایی که روی خودروی دیگری نصب نیستند در فهرست هستند.',
              en: 'Choose the tire being mounted. Only tires that are not mounted on another vehicle are listed.',
            },
          },
          {
            label: { fa: 'موقعیت نصب', en: 'Mounting position' },
            required: true,
            text: {
              fa: 'جای لاستیک روی خودرو: جلو چپ، جلو راست، عقب چپ، عقب راست، یا جلو/عقب (عمومی).',
              en: 'Where the tire goes: Front left, Front right, Rear left, Rear right, or Front/Rear (general).',
            },
          },
          {
            label: { fa: 'کارکرد نصب (KM)', en: 'Odometer at installation (km)' },
            required: true,
            text: {
              fa: 'کیلومتر خودرو در زمان نصب. با آن کارکرد هر لاستیک محاسبه می‌شود.',
              en: 'The vehicle\'s odometer reading when the tire was mounted. It is used to work out how far each tire has run.',
            },
          },
          {
            label: { fa: 'تاریخ نصب', en: 'Installation date' },
            required: true,
            text: { fa: 'تاریخی که لاستیک روی خودرو نصب شده است.', en: 'The date the tire was mounted.' },
          },
          {
            label: { fa: 'تخصیص لاستیک', en: 'Tire assignment' },
            text: {
              fa: 'لاستیک را روی خودرو ثبت می‌کند و آن را به فهرست «لاستیک‌های نصب‌شده» می‌برد.',
              en: 'Records the tire on this vehicle and adds it to the "Mounted tires" list.',
            },
          },
          {
            label: { fa: 'خارج کردن', en: 'Remove' },
            text: {
              fa: 'لاستیک را از خودرو باز می‌کند. سیستم کیلومتر فعلی خودرو را می‌پرسد، سپس لاستیک به «تاریخچه» می‌رود و دوباره برای خودروهای دیگر قابل انتخاب می‌شود.',
              en: 'Takes the tire off the vehicle. You are asked for the current odometer reading, then the tire moves to "History" and becomes available for other vehicles again.',
            },
          },
        ],
      },
      {
        kind: 'buttons',
        title: { fa: 'دکمه‌ها', en: 'Buttons' },
        items: [
          {
            label: { fa: 'ذخیره', en: 'Save' },
            text: {
              fa: 'فیلدها را بررسی و خودرو را ذخیره می‌کند. هنگام ثبت خودروی جدید، پس از ذخیره صفحه‌ی ویرایش همان خودرو باز می‌شود؛ هنگام ویرایش، به فهرست خودروها برمی‌گردید.',
              en: 'Checks the fields and saves the vehicle. For a new vehicle, its edit page opens after saving; when editing, you return to the vehicles list.',
            },
          },
          {
            label: { fa: 'انصراف', en: 'Cancel' },
            text: {
              fa: 'تغییرات واردشده در فرم را پاک می‌کند و فرم را به مقادیر اولیه برمی‌گرداند.',
              en: 'Clears your changes and resets the form to its starting values.',
            },
          },
        ],
      },
      {
        kind: 'tips',
        title: { fa: 'نکته‌ها', en: 'Tips' },
        items: [
          {
            label: { fa: 'پر شدن خودکار از روی سند', en: 'Filled in from a document' },
            text: {
              fa: 'اگر از «دستیار هوش مصنوعی» گزینه‌ی ساخت خودروی جدید را زده باشید، فرم از روی سند پر می‌شود. موارد خالی را کامل کنید؛ پس از ذخیره، سند در «مدارک خودرو» ثبت می‌شود.',
              en: 'If you started from the AI document assistant, the form is pre-filled from the document. Complete the empty fields; after saving, the document is stored under "Vehicle documents".',
            },
          },
        ],
      },
    ],
    keywords: { fa: ['پلاک', 'شاسی', 'تخصیص', 'بیمه'], en: ['plate', 'VIN', 'assign', 'insurance'] },
  },
  {
    id: 'drivers-list',
    group: 'fleet',
    paths: ['/drivers'],
    permission: 'Driver.View',
    title: { fa: 'فهرست رانندگان', en: 'Drivers list' },
    summary: {
      fa: 'در این صفحه همه‌ی رانندگان را می‌بینید و می‌توانید راننده‌ی تازه ثبت کنید، اطلاعات راننده را ویرایش یا حذف کنید و رانندگان را از اکسل وارد کنید. با کلیک روی هر ردیف، صفحه‌ی ویرایش آن راننده باز می‌شود.',
      en: 'This page lists all drivers. You can add a driver, edit or delete one, and import drivers from Excel. Clicking a row opens that driver\'s edit page.',
    },
    sections: [
      {
        kind: 'buttons',
        title: { fa: 'دکمه‌ها', en: 'Buttons' },
        items: [
          {
            label: { fa: 'افزودن راننده', en: 'Add driver' },
            text: { fa: 'فرم ثبت راننده‌ی جدید را باز می‌کند.', en: 'Opens the new-driver form.' },
          },
          {
            label: { fa: 'ورود از اکسل', en: 'Import from Excel' },
            text: {
              fa: 'چند راننده را یک‌جا از فایل اکسل ثبت می‌کند. پس از پایان کار، فهرست خودبه‌خود تازه می‌شود.',
              en: 'Adds many drivers at once from an Excel file. The list refreshes when the import finishes.',
            },
          },
          {
            label: { fa: 'ویرایش', en: 'Edit' },
            text: {
              fa: 'صفحه‌ی ویرایش راننده را باز می‌کند؛ مدارک و حساب کاربری موبایل راننده هم در همان صفحه است.',
              en: 'Opens the driver\'s edit page, which also holds the driver\'s documents and mobile user account.',
            },
          },
          {
            label: { fa: 'حذف', en: 'Delete' },
            text: {
              fa: 'پس از گرفتن تأیید، راننده را حذف می‌کند.',
              en: 'Deletes the driver after you confirm.',
            },
          },
        ],
      },
      {
        kind: 'columns',
        title: { fa: 'ستون‌ها', en: 'Columns' },
        items: [
          {
            label: { fa: 'نام و نام خانوادگی', en: 'Name & Last Name' },
            text: { fa: 'نام کامل راننده.', en: 'The driver\'s full name.' },
          },
          {
            label: { fa: 'کد ملی', en: 'National ID' },
            text: { fa: 'کد ملی ده‌رقمی راننده.', en: 'The driver\'s 10-digit national ID.' },
          },
          {
            label: { fa: 'شماره موبایل', en: 'Mobile number' },
            text: { fa: 'شماره تماس همراه راننده.', en: 'The driver\'s mobile phone number.' },
          },
          {
            label: { fa: 'کد پرسنلی', en: 'Personnel code' },
            text: { fa: 'شماره پرسنلی راننده در سازمان.', en: 'The driver\'s personnel number in your organisation.' },
          },
          {
            label: { fa: 'شماره گواهی نامه', en: 'Licence number' },
            text: { fa: 'شماره گواهینامه‌ی رانندگی.', en: 'The driving licence number.' },
          },
          {
            label: { fa: 'تاریخ اعتبار', en: 'Valid until' },
            text: {
              fa: 'تاریخ انقضای گواهینامه. پیش از رسیدن این تاریخ، گواهینامه باید تمدید شود.',
              en: 'The licence expiry date. The licence must be renewed before this date.',
            },
          },
          {
            label: { fa: 'فعال', en: 'Active' },
            text: {
              fa: 'نشان می‌دهد راننده فعال است یا غیرفعال.',
              en: 'Shows whether the driver is active or inactive.',
            },
          },
          {
            label: { fa: 'توضیحات', en: 'Notes' },
            text: { fa: 'یادداشت ثبت‌شده برای راننده.', en: 'Any note recorded for the driver.' },
          },
          {
            label: { fa: 'عملیات', en: 'Actions' },
            text: { fa: 'دکمه‌های ویرایش و حذف هر ردیف.', en: 'The Edit and Delete buttons for each row.' },
          },
        ],
      },
    ],
    keywords: { fa: ['راننده', 'گواهینامه', 'پرسنل', 'اضافه کردن راننده'], en: ['driver', 'licence', 'license', 'staff'] },
  },
  {
    id: 'driver-form',
    group: 'fleet',
    paths: ['/drivers/create', '/drivers/edit/:id'],
    permission: 'Driver.View',
    title: { fa: 'ثبت و ویرایش راننده', en: 'Add or edit a driver' },
    summary: {
      fa: 'مشخصات شخصی و گواهینامه‌ی راننده را در این فرم وارد کنید. پس از اولین ذخیره، صفحه‌ی ویرایش باز می‌شود و در آن می‌توانید مدارک راننده را بارگذاری کنید و برایش حساب کاربری موبایل بسازید.',
      en: 'Enter the driver\'s personal and licence details in this form. After the first save the edit page opens, where you can upload the driver\'s documents and create a mobile user account.',
    },
    sections: [
      {
        kind: 'fields',
        title: { fa: 'اطلاعات عمومی راننده', en: 'General driver information' },
        items: [
          {
            label: { fa: 'نام', en: 'First name' },
            required: true,
            text: { fa: 'نام کوچک راننده.', en: 'The driver\'s first name.' },
          },
          {
            label: { fa: 'نام خانوادگی', en: 'Last name' },
            required: true,
            text: { fa: 'نام خانوادگی راننده.', en: 'The driver\'s last name.' },
          },
          {
            label: { fa: 'کد ملی', en: 'National ID' },
            required: true,
            text: {
              fa: 'کد ملی راننده؛ باید دقیقاً ۱۰ رقم باشد.',
              en: 'The driver\'s national ID. It must be exactly 10 digits.',
            },
          },
          {
            label: { fa: 'شماره موبایل', en: 'Mobile number' },
            text: {
              fa: 'شماره همراه راننده، فقط به صورت عدد. کنار این فیلد ستاره دیده می‌شود، اما فرم بدون آن هم ذخیره می‌شود.',
              en: 'The driver\'s mobile number, digits only. The field shows a star, but the form still saves without it.',
            },
          },
        ],
      },
      {
        kind: 'fields',
        title: { fa: 'اطلاعات فنی راننده', en: 'Driver technical information' },
        items: [
          {
            label: { fa: 'شماره پرسنلی', en: 'Personnel number' },
            required: true,
            text: {
              fa: 'شماره پرسنلی راننده در سازمان؛ دست‌کم ۴ کاراکتر.',
              en: 'The driver\'s personnel number in your organisation, at least 4 characters.',
            },
          },
          {
            label: { fa: 'شماره گواهی نامه', en: 'Licence number' },
            required: true,
            text: { fa: 'شماره گواهینامه‌ی رانندگی، همان‌طور که روی کارت آمده است.', en: 'The driving licence number as printed on the card.' },
          },
          {
            label: { fa: 'تاریخ انقضاء', en: 'Expiry date' },
            required: true,
            text: {
              fa: 'تاریخ پایان اعتبار گواهینامه. در فهرست رانندگان با عنوان «تاریخ اعتبار» نمایش داده می‌شود.',
              en: 'The date the licence expires. It appears as "Valid until" in the drivers list.',
            },
          },
          {
            label: { fa: 'راننده فعال است', en: 'Driver is active' },
            text: {
              fa: 'برای راننده‌ای که دیگر با سازمان کار نمی‌کند این کلید را خاموش کنید. پیش‌فرض روشن است.',
              en: 'Turn this off for a driver who no longer works for you. It is on by default.',
            },
          },
        ],
      },
      {
        kind: 'fields',
        title: { fa: 'حساب کاربری موبایل', en: 'Mobile user account' },
        items: [
          {
            label: { fa: 'نام کاربری', en: 'Username' },
            required: true,
            text: {
              fa: 'نامی که راننده با آن از موبایل وارد سیستم می‌شود؛ ۳ تا ۵۰ نویسه، فقط حروف و رقم انگلیسی و . _ - (بدون فاصله). این بخش فقط در صفحه‌ی ویرایش و فقط وقتی راننده هنوز حساب ندارد نمایش داده می‌شود.',
              en: 'The name the driver signs in with on their phone: 3–50 characters, English letters, digits and . _ - only (no spaces). This part appears only on the edit page, and only while the driver has no account yet.',
            },
          },
          {
            label: { fa: 'رمز عبور اولیه', en: 'Initial password' },
            required: true,
            text: {
              fa: 'رمز عبور اولیه‌ی راننده؛ دست‌کم ۶ کاراکتر، بدون فاصله، فقط حروف و رقم و علامت انگلیسی (رقم فارسی خودکار انگلیسی می‌شود؛ حرف فارسی پذیرفته نمی‌شود چون راننده در گوشی نمی‌تواند همان را وارد کند). آن را به راننده بدهید؛ در اولین ورود باید آن را به رمزی با دست‌کم ۸ کاراکتر شامل حرف، رقم و علامت تغییر دهد. اگر چیزی پذیرفته نشود، علت دقیق زیر همان فیلد نوشته می‌شود.',
              en: "The driver's first password: at least 6 characters, no spaces, English letters, digits and symbols only (Persian digits are turned into English ones automatically; Persian letters are refused because the driver could not type them back on the phone). Give it to the driver; at first sign-in they must change it to at least 8 characters with a letter, a digit and a symbol. If something is refused, the exact reason appears under that field.",
            },
          },
          {
            label: { fa: 'ساخت حساب کاربری', en: 'Create user account' },
            text: {
              fa: 'حساب را می‌سازد. از این پس راننده می‌تواند با موبایل خودش وارد شود و موقعیت مأموریت‌هایش را ثبت کند. اگر راننده از قبل حساب داشته باشد، به‌جای این فرم پیام سبز «این راننده از قبل حساب کاربری… دارد» نمایش داده می‌شود.',
              en: 'Creates the account. The driver can then sign in on their own phone and record the location of their missions. If the driver already has an account, a green message says so instead of this form.',
            },
          },
        ],
      },
      {
        kind: 'fields',
        title: { fa: 'مدارک راننده', en: 'Driver documents' },
        items: [
          {
            label: { fa: 'نوع مدرک', en: 'Document type' },
            required: true,
            text: {
              fa: 'گواهی نامه، کارت ملی، کارت پرسنلی، شناسنامه، عکس یا سایر.',
              en: 'Driving licence, National ID card, Personnel card, Birth certificate, Photo or Other.',
            },
          },
          {
            label: { fa: 'تاریخ صدور', en: 'Issue date' },
            text: { fa: 'تاریخ صدور مدرک (اختیاری).', en: 'The date the document was issued (optional).' },
          },
          {
            label: { fa: 'تاریخ انقضا', en: 'Expiry date' },
            text: { fa: 'تاریخ پایان اعتبار مدرک (اختیاری).', en: 'The date the document expires (optional).' },
          },
          {
            label: { fa: 'فایل', en: 'File' },
            required: true,
            text: { fa: 'فایل اسکن یا عکس مدرک.', en: 'The scan or photo of the document.' },
          },
          {
            label: { fa: 'افزودن مدرک', en: 'Add document' },
            text: {
              fa: 'مدرک را ذخیره می‌کند؛ تا نوع مدرک و فایل انتخاب نشوند غیرفعال است. در فهرست زیر آن، با آیکون چشم مدرک را می‌بینید و با آیکون سطل زباله حذفش می‌کنید.',
              en: 'Saves the document; it stays disabled until you choose a type and a file. In the list below, the eye icon previews a document and the bin icon deletes it.',
            },
          },
        ],
      },
      {
        kind: 'buttons',
        title: { fa: 'دکمه‌ها', en: 'Buttons' },
        items: [
          {
            label: { fa: 'ذخیره', en: 'Save' },
            text: {
              fa: 'فیلدها را بررسی و راننده را ذخیره می‌کند. هنگام ثبت راننده‌ی جدید، پس از ذخیره صفحه‌ی ویرایش او باز می‌شود؛ هنگام ویرایش، به فهرست رانندگان برمی‌گردید.',
              en: 'Checks the fields and saves the driver. For a new driver, their edit page opens after saving; when editing, you return to the drivers list.',
            },
          },
          {
            label: { fa: 'انصراف', en: 'Cancel' },
            text: {
              fa: 'تغییرات واردشده در فرم را پاک می‌کند و فرم را به مقادیر اولیه برمی‌گرداند.',
              en: 'Clears your changes and resets the form to its starting values.',
            },
          },
        ],
      },
      {
        kind: 'tips',
        title: { fa: 'نکته‌ها', en: 'Tips' },
        items: [
          {
            label: { fa: 'پر شدن خودکار از روی گواهینامه', en: 'Filled in from a licence' },
            text: {
              fa: 'اگر از «دستیار هوش مصنوعی» گزینه‌ی ساخت راننده‌ی جدید را زده باشید، فرم از روی گواهینامه پر می‌شود. نام را بررسی و موارد خالی را کامل کنید؛ پس از ذخیره، سند در «مدارک راننده» ثبت می‌شود.',
              en: 'If you started from the AI document assistant, the form is pre-filled from the licence. Check the name and complete the empty fields; after saving, the document is stored under "Driver documents".',
            },
          },
        ],
      },
    ],
    keywords: { fa: ['گواهینامه', 'کد ملی', 'موبایل', 'رمز'], en: ['licence', 'license', 'national id', 'mobile', 'password', 'login'] },
  },
  {
    id: 'missions-list',
    group: 'fleet',
    paths: ['/missions'],
    permission: 'Mission.View',
    title: { fa: 'فهرست ماموریت‌ها', en: 'Missions list' },
    summary: {
      fa: 'در این صفحه همه‌ی ماموریت‌های خودروها را با مبدا، مقصد، زمان و کیلومتر می‌بینید. با کلیک روی هر ردیف، صفحه‌ی ویرایش آن ماموریت باز می‌شود.',
      en: 'This page lists all vehicle missions with their origin, destination, times and odometer readings. Clicking a row opens that mission\'s edit page.',
    },
    sections: [
      {
        kind: 'buttons',
        title: { fa: 'دکمه‌ها', en: 'Buttons' },
        items: [
          {
            label: { fa: 'مسیر مبدأ تا مقصد (آیکن)', en: 'Route from origin to destination (icon)' },
            text: { fa: 'مسیر مأموریت را در Google Maps یا OpenStreetMap (در گوشی: برنامه‌ی مسیریاب) با ترافیک و مسیرهای جایگزین باز می‌کند. اگر مبدأ یا مقصد مختصات نداشته باشد غیرفعال است؛ مختصات را در «مکان‌ها» ثبت کنید.', en: 'Opens the mission route in Google Maps or OpenStreetMap (on a phone: the navigation app) with traffic and alternative routes. Disabled if the destination has no coordinates; add them under Locations.' },
          },
          {
            label: { fa: 'ماموریت جدید', en: 'New mission' },
            text: { fa: 'فرم ثبت ماموریت جدید را باز می‌کند.', en: 'Opens the new-mission form.' },
          },
          {
            label: { fa: 'ورود از اکسل', en: 'Import from Excel' },
            text: {
              fa: 'چند ماموریت را یک‌جا از فایل اکسل ثبت می‌کند. پس از پایان کار، فهرست خودبه‌خود تازه می‌شود.',
              en: 'Adds many missions at once from an Excel file. The list refreshes when the import finishes.',
            },
          },
          {
            label: { fa: 'به‌روزرسانی سریع', en: 'Quick update' },
            text: {
              fa: 'پنجره‌ای باز می‌کند که بالای آن اطلاعات ثبت‌شده‌ی ماموریت (خودرو، راننده، مسیر، شروع) فقط برای دیدن است. در آن می‌توانید وضعیت را عوض کنید و تاریخ، ساعت و کیلومتر بازگشت، مسافت و توضیحات را ثبت یا اصلاح کنید. ساعت و کیلومتر شروع اگر خالی مانده باشند هم همین‌جا ثبت می‌شوند. برای «به پایان رسیده» تاریخ و کیلومتر بازگشت الزامی است و تاریخ و ساعت خالی با زمان فعلی پر می‌شوند. اگر کیلومتر بازگشت از کارکرد فعلی خودرو بیشتر باشد، کارکرد خودرو هم به‌روز می‌شود. همین پنجره از دکمه‌ی «ماموریت‌های باز» در نوار بالا و کارت «ماموریت‌های باز» در داشبورد هم باز می‌شود.',
              en: 'Opens a window whose top part shows the mission as recorded (vehicle, driver, route, start) for reference only. There you can change the status and enter or correct the return date, time and odometer, the distance and notes. A start time or start odometer that was left empty can also be added here. "Finished" requires a return date and odometer, and an empty date and time are filled with the current time. If the return odometer is higher than the vehicle\'s current reading, the vehicle is updated too. The same window opens from the "Open missions" button in the top bar and the "Open missions" card on the dashboard.',
            },
          },
          {
            label: { fa: 'ویرایش', en: 'Edit' },
            text: {
              fa: 'صفحه‌ی ویرایش ماموریت را باز می‌کند؛ تاریخچه‌ی موقعیت GPS هم در همان صفحه است.',
              en: 'Opens the mission\'s edit page, which also shows its GPS location history.',
            },
          },
          {
            label: { fa: 'حذف', en: 'Delete' },
            text: {
              fa: 'پس از گرفتن تأیید، ماموریت را حذف می‌کند. پیام تأیید کد ماموریت را نشان می‌دهد.',
              en: 'Deletes the mission after you confirm. The confirmation message shows the mission code.',
            },
          },
        ],
      },
      {
        kind: 'columns',
        title: { fa: 'ستون‌ها', en: 'Columns' },
        items: [
          {
            label: { fa: 'کد ماموریت', en: 'Mission code' },
            text: { fa: 'شناسه‌ی ماموریت که سیستم به آن می‌دهد.', en: 'The mission identifier assigned by the system.' },
          },
          {
            label: { fa: 'پلاک خودرو', en: 'Vehicle plate' },
            text: { fa: 'پلاک خودرویی که ماموریت را انجام می‌دهد.', en: 'The plate of the vehicle doing the mission.' },
          },
          {
            label: { fa: 'نام راننده', en: 'Driver name' },
            text: { fa: 'راننده‌ی ماموریت، اگر ثبت شده باشد.', en: 'The mission\'s driver, if one was recorded.' },
          },
          {
            label: { fa: 'نوع', en: 'Type' },
            text: {
              fa: '«رفت» یا «رفت و برگشت». در رفت و برگشت، مأموریت با بازگشت به مبدا پایان می‌یابد و تاریخ، کیلومتر و مسافت پایان مربوط به بازگشت است.',
              en: '"One-way" or "Round trip". For a round trip the mission ends back at the origin, and the end date, odometer and distance refer to the return.',
            },
          },
          {
            label: { fa: 'مسیر', en: 'Route' },
            text: {
              fa: 'مبدا ← مقصد؛ در رفت و برگشت «مبدا ← مقصد ← مبدا»، چون مأموریت با بازگشت به مبدا پایان می‌یابد.',
              en: 'Origin → destination; for a round trip "origin → destination → origin", because the mission ends back at the origin.',
            },
          },
          {
            label: { fa: 'تاریخ شروع', en: 'Start date' },
            text: { fa: 'روز شروع ماموریت.', en: 'The day the mission starts.' },
          },
          {
            label: { fa: 'تاریخ پایان', en: 'End date' },
            text: { fa: 'روز پایان ماموریت.', en: 'The day the mission ends.' },
          },
          {
            label: { fa: 'ساعت شروع', en: 'Start time' },
            text: { fa: 'ساعت شروع ماموریت.', en: 'The time the mission starts.' },
          },
          {
            label: { fa: 'ساعت پایان', en: 'End time' },
            text: { fa: 'ساعت پایان ماموریت.', en: 'The time the mission ends.' },
          },
          {
            label: { fa: 'کیلومتر خودرو در شروع', en: 'Odometer at start' },
            text: { fa: 'عدد کیلومترشمار هنگام حرکت.', en: 'The odometer reading when the vehicle set off.' },
          },
          {
            label: { fa: 'کیلومتر خودرو در پایان', en: 'Odometer at end' },
            text: { fa: 'عدد کیلومترشمار هنگام بازگشت.', en: 'The odometer reading when the vehicle got back.' },
          },
          {
            label: { fa: 'مسافت (KM)', en: 'Distance (km)' },
            text: { fa: 'مسافت ثبت‌شده به کیلومتر؛ در رفت و برگشت، کل مسیر رفت و برگشت.', en: 'The recorded distance in kilometres; for a round trip, the whole trip there and back.' },
          },
          {
            label: { fa: 'وضعیت ماموریت', en: 'Mission status' },
            text: {
              fa: 'برنامه ریزی شده، در حال انجام، به پایان رسیده، لغو شده یا در انتظار.',
              en: 'Planned, In Progress, Finished, Cancelled or Pending.',
            },
          },
          {
            label: { fa: 'عملیات', en: 'Actions' },
            text: { fa: 'دکمه‌های ویرایش و حذف هر ردیف.', en: 'The Edit and Delete buttons for each row.' },
          },
        ],
      },
    ],
    keywords: { fa: ['سفر', 'مأموریت', 'مسیر', 'رفت و برگشت', 'بازگشت'], en: ['trip', 'journey', 'route', 'round trip', 'return'] },
  },
  {
    id: 'mission-form',
    group: 'fleet',
    paths: ['/missions/create', '/missions/edit/:id'],
    permission: 'Mission.View',
    title: { fa: 'ثبت و ویرایش ماموریت', en: 'Add or edit a mission' },
    summary: {
      fa: 'در این فرم خودرو، راننده، مبدا و مقصد و زمان‌ها و کیلومترهای شروع و پایان ماموریت را ثبت می‌کنید. در صفحه‌ی ویرایش، نقاط GPS ثبت‌شده‌ی ماموریت هم نمایش داده می‌شود.',
      en: 'Use this form to record the mission\'s vehicle, driver, origin and destination, and its start and end times and odometer readings. The edit page also shows the GPS points recorded for the mission.',
    },
    sections: [
      {
        kind: 'fields',
        title: { fa: 'اطلاعات پایه ماموریت', en: 'Mission basic information' },
        items: [
          {
            label: { fa: 'مسیر پیشنهادی', en: 'Suggested route' },
            text: { fa: 'پس از انتخاب مبدأ و مقصد، تا ۳ مسیر با مسافت و زمان (بدون ترافیک) روی نقشه نمایش داده می‌شود؛ روی یکی بزنید تا مسیر مأموریت شود. پس از ذخیره، «مسیر برنامه‌ریزی‌شده» (در رفت و برگشت با بازگشت) روی مأموریت ثبت و در فهرست و نقشه‌ها نمایش داده می‌شود. «مسافت» واقعی مأموریت فقط با دکمه‌ی «استفاده به‌عنوان مسافت» پر می‌شود. نوبت‌دهی فقط وقتی مسافت واقعی و کیلومتر ثبت نشده باشد از مسافت برنامه‌ریزی‌شده استفاده می‌کند. زیر مسیرها ممکن است دو خط دیگر بیاید: «با ترافیک همین حالا» (اگر ترافیک زنده روشن باشد، نسخه‌ی اینترنت) و زمان معمول رفت از مأموریت‌های قبلی ناوگان در همین مسیر (دست‌کم ۳ مأموریت با ردیابی در ۶ ماه اخیر). نقشه شمال‌بالاست و با دکمه‌های چرخش (گوشه‌ی پایین)، Shift + کشیدن یا پیچاندن دو انگشت می‌چرخد؛ قطب‌نما آن را به شمال برمی‌گرداند. «کل مسیر» (گوشه‌ی بالا) همه‌ی مسیرها را با مبدأ و مقصد دوباره در قاب جا می‌دهد، با هر چرخشی.', en: 'After choosing origin and destination, up to 3 routes with distance and time (without traffic) appear on a map; tap one to make it the mission route. After saving, the planned route (including the return for round trips) is stored and shown in the list and on the maps. The mission\'s actual distance is only filled by "Use as distance". Rotation uses the planned distance only when no actual distance or odometer readings exist. Two more lines may appear under the routes: "With traffic right now" (if live traffic is on, internet edition) and the usual outbound time from earlier fleet missions on the same route (at least 3 tracked missions in the last 6 months). The map is north-up and turns with the rotate buttons (lower corner), Shift + drag or a two-finger twist; the compass turns it back to north. "Whole route" (top corner) fits all routes with origin and destination back into the frame, at any rotation.' },
          },
          {
            label: { fa: 'پلاک خودرو', en: 'Vehicle plate' },
            required: true,
            text: {
              fa: 'خودروی ماموریت را با تایپ یا انتخاب پلاک مشخص کنید. فهرست فقط خودروهای «فعال» را نشان می‌دهد که در بازه‌ی تاریخ همین ماموریت، ماموریت باز دیگری (برنامه‌ریزی‌شده، در انتظار یا در حال انجام) ندارند. خودروی در حال ماموریت بدون تاریخ بازگشت تا پایان ماموریتش آزاد نیست. زیر فیلد نوشته می‌شود چند خودرو به این دلیل نمایش داده نشده است. با تغییر تاریخ، فهرست دوباره بررسی می‌شود.',
              en: 'Pick the mission\'s vehicle by typing or choosing its plate. The list shows only active vehicles that have no other open mission (planned, pending or in progress) in this mission\'s dates. A vehicle on a mission in progress without a return date stays unavailable until that mission ends. A note under the field says how many vehicles are hidden for this reason. The list is checked again when you change the dates.',
            },
          },
          {
            label: { fa: 'نام راننده', en: 'Driver name' },
            required: true,
            text: {
              fa: 'راننده‌ی ماموریت. فقط راننده‌های فعالی نمایش داده می‌شوند که در همین بازه ماموریت دیگری ندارند. اگر اعتبار گواهینامه‌ی راننده پیش از پایان ماموریت تمام شود، هشدار نمایش داده می‌شود.',
              en: 'The mission\'s driver. Only active drivers with no other mission in this period are listed. A warning appears if the driver\'s licence expires before the mission ends.',
            },
          },
          {
            label: { fa: 'موضوع ماموریت و افراد حاظر', en: 'Mission subject and participants' },
            text: {
              fa: 'شرح کوتاه کار ماموریت و نام سرنشینان یا افراد همراه.',
              en: 'A short description of the mission and the people travelling on it.',
            },
          },
        ],
      },
      {
        kind: 'fields',
        title: { fa: 'مبدا و مقصد', en: 'Origin and destination' },
        items: [
          {
            label: { fa: 'نوع مأموریت', en: 'Mission type' },
            required: true,
            text: {
              fa: '«رفت و برگشت» (پیش‌فرض): خودرو به مقصد می‌رود و مأموریت با بازگشت به مبدأ پایان می‌یابد. «رفت»: مأموریت در مقصد پایان می‌یابد. مأموریت‌های قدیمی «رفت» هستند.',
              en: '"Round trip" (default): the vehicle goes to the destination and the mission ends back at the origin. "One-way": the mission ends at the destination. Older missions are one-way.',
            },
          },
          {
            label: { fa: 'مبدا', en: 'Origin' },
            required: true,
            text: {
              fa: 'مکان شروع را از فهرست مکان‌ها انتخاب کنید. مکان‌ها از قبل در بخش مکان‌ها تعریف می‌شوند. در رفت و برگشت، همین‌جا محل پایان مأموریت هم هست.',
              en: 'Choose the starting place from the locations list. Locations are set up beforehand in the Locations section. For a round trip this is also where the mission ends.',
            },
          },
          {
            label: { fa: 'مقصد', en: 'Destination' },
            required: true,
            text: {
              fa: 'در «رفت»، مکان پایان مأموریت؛ در «رفت و برگشت»، نقطه‌ای که خودرو از آن برمی‌گردد (برچسب «مقصد (نقطه‌ی برگشت)»). نمی‌تواند همان مبدا باشد.',
              en: 'For one-way, where the mission ends; for a round trip, the point the vehicle turns back from (labelled "Destination (turnaround point)"). It cannot be the same as the origin.',
            },
          },
        ],
      },
      {
        kind: 'fields',
        title: { fa: 'اطلاعات شروع و پایان', en: 'Start and end information' },
        items: [
          {
            label: { fa: 'تاریخ شروع ماموریت', en: 'Mission start date' },
            required: true,
            text: { fa: 'روز شروع ماموریت را از تقویم انتخاب کنید.', en: 'Pick the day the mission starts from the calendar.' },
          },
          {
            label: { fa: 'تاریخ پایان ماموریت', en: 'Mission end date' },
            text: {
              fa: 'روز پایان ماموریت؛ می‌توانید پس از بازگشت خودرو پر کنید. در رفت و برگشت برچسب آن «تاریخ بازگشت به مبدأ» است. نمی‌تواند قبل از تاریخ شروع باشد: اگر تاریخ‌ها جابه‌جا وارد شوند، فوراً پیام قرمز با دکمه‌ی «جابه‌جا کردن تاریخ‌ها» نمایش داده می‌شود. هشدار زرد (مانع ذخیره نیست) برای شروع بیش از ۳۰ روز پیش، شروع بیش از یک سال بعد و ماموریت طولانی‌تر از ۳۰ روز.',
              en: 'The day the mission ends. You can fill it in once the vehicle is back. For a round trip it is labelled "Return date to origin". It cannot be before the start date: if the dates are entered the wrong way round, a red message appears at once with a "Swap the dates" button. A yellow warning (it does not block saving) appears for a start more than 30 days ago, a start more than a year away, or a mission longer than 30 days.',
            },
          },
          {
            label: { fa: 'زمان شروع مأموریت', en: 'Mission start time' },
            text: { fa: 'ساعت حرکت.', en: 'The departure time.' },
          },
          {
            label: { fa: 'زمان پایان مأموریت', en: 'Mission end time' },
            text: {
              fa: 'ساعت بازگشت (در رفت و برگشت: «زمان بازگشت به مبدأ»). اگر بازگشت روز بعد است، ساعت می‌تواند از ساعت حرکت کمتر باشد.',
              en: 'The return time ("Return time to origin" for a round trip). If the return is on a later day, it can be earlier than the departure time.',
            },
          },
          {
            label: { fa: 'کیلومتر خودرو در شروع', en: 'Odometer at start' },
            text: {
              fa: 'عدد کیلومترشمار هنگام حرکت. زیر این فیلد، آخرین کارکرد ثبت‌شده‌ی خودروی انتخابی نمایش داده می‌شود تا راحت‌تر وارد کنید.',
              en: 'The odometer reading at departure. Below the field you see the last recorded odometer of the chosen vehicle, as a guide.',
            },
          },
          {
            label: { fa: 'کیلومتر خودرو در پایان', en: 'Odometer at end' },
            text: {
              fa: 'عدد کیلومترشمار هنگام بازگشت (در رفت و برگشت: «کیلومتر خودرو در بازگشت به مبدأ»).',
              en: 'The odometer reading on return ("Odometer on return to origin" for a round trip).',
            },
          },
          {
            label: { fa: 'مسافت مبدا و مقصد (کیلومتر)', en: 'Distance origin to destination (km)' },
            text: {
              fa: 'فاصله به کیلومتر؛ در رفت و برگشت «مسافت کل رفت و برگشت». اگر خالی باشد و هر دو کیلومتر وارد شده باشند، اختلاف آن‌ها زیر فیلد پیشنهاد می‌شود.',
              en: 'The distance in kilometres; "Total round-trip distance" for a round trip. If it is empty and both odometer readings are filled, their difference is suggested below the field.',
            },
          },
          {
            label: { fa: 'وضعیت ماموریت', en: 'Mission status' },
            text: {
              fa: 'برنامه ریزی شده، در حال انجام، به پایان رسیده، لغو شده یا در انتظار. کنار این فیلد ستاره دیده می‌شود، اما فرم بدون آن هم ذخیره می‌شود.',
              en: 'Planned, In Progress, Finished, Cancelled or Pending. The field shows a star, but the form still saves without it.',
            },
          },
        ],
      },
      {
        kind: 'tips',
        title: { fa: 'تاریخچه‌ی موقعیت مکانی (GPS)', en: 'Location history (GPS)' },
        items: [
          {
            label: { fa: 'نقطه', en: 'Point' },
            text: {
              fa: 'در صفحه‌ی ویرایش، هر موقعیتی که راننده با موبایل برای این ماموریت ثبت کرده، با مختصات و تاریخ به ترتیب نمایش داده می‌شود. اگر موقعیتی ثبت نشده باشد، پیام «هیچ موقعیتی… ثبت نشده است» می‌بینید.',
              en: 'On the edit page, each location the driver recorded on their phone for this mission is listed in order, with its coordinates and date. If none were recorded, a message says so.',
            },
          },
          {
            label: { fa: 'نقشه', en: 'Map' },
            text: {
              fa: 'همان نقطه را در یک زبانه‌ی جدید روی نقشه‌ی گوگل باز می‌کند.',
              en: 'Opens that point on Google Maps in a new browser tab.',
            },
          },
        ],
      },
      {
        kind: 'buttons',
        title: { fa: 'دکمه‌ها', en: 'Buttons' },
        items: [
          {
            label: { fa: 'ذخیره', en: 'Save' },
            text: {
              fa: 'فیلدها را بررسی و ماموریت را ذخیره می‌کند و شما را به فهرست ماموریت‌ها برمی‌گرداند.',
              en: 'Checks the fields, saves the mission and takes you back to the missions list.',
            },
          },
          {
            label: { fa: 'انصراف', en: 'Cancel' },
            text: {
              fa: 'تغییرات واردشده در فرم را پاک می‌کند و فرم را به مقادیر اولیه برمی‌گرداند.',
              en: 'Clears your changes and resets the form to its starting values.',
            },
          },
        ],
      },
    ],
    keywords: { fa: ['مأموریت', 'جی‌پی‌اس', 'کیلومتر', 'مسیر'], en: ['trip', 'gps', 'odometer', 'route', 'location'] },
  },
  {
    id: 'tires-list',
    group: 'fleet',
    paths: ['/tires'],
    permission: 'Tire.View',
    title: { fa: 'فهرست تایرها', en: 'Tires list' },
    summary: {
      fa: 'در این صفحه همه‌ی تایرهای ثبت‌شده را می‌بینید و می‌توانید تایر تازه ثبت کنید، تایرها را ویرایش یا حذف کنید و اطلاعات را از اکسل وارد کنید. نصب تایر روی خودرو در صفحه‌ی ویرایش خودرو انجام می‌شود.',
      en: 'This page lists all recorded tires. You can add, edit or delete tires and import them from Excel. Mounting a tire on a vehicle is done on the vehicle\'s edit page.',
    },
    sections: [
      {
        kind: 'buttons',
        title: { fa: 'دکمه‌ها', en: 'Buttons' },
        items: [
          {
            label: { fa: 'افزودن تایر', en: 'Add Tire' },
            text: { fa: 'فرم ثبت تایر جدید را باز می‌کند.', en: 'Opens the new-tire form.' },
          },
          {
            label: { fa: 'ورود از اکسل', en: 'Import from Excel' },
            text: {
              fa: 'چند تایر را یک‌جا از فایل اکسل ثبت می‌کند. پس از پایان کار، فهرست خودبه‌خود تازه می‌شود.',
              en: 'Adds many tires at once from an Excel file. The list refreshes when the import finishes.',
            },
          },
          {
            label: { fa: 'ورود تخصیص تایر از اکسل', en: 'Import tire assignments' },
            text: {
              fa: 'نصب تایرها روی خودروها را از فایل اکسل وارد می‌کند.',
              en: 'Imports which tires are mounted on which vehicles from an Excel file.',
            },
          },
          {
            label: { fa: 'ویرایش', en: 'Edit' },
            text: {
              fa: 'صفحه‌ی ویرایش تایر را باز می‌کند؛ مدارک تایر هم در همان صفحه است.',
              en: 'Opens the tire\'s edit page, which also holds its documents.',
            },
          },
          {
            label: { fa: 'حذف', en: 'Delete' },
            text: { fa: 'پس از گرفتن تأیید، تایر را حذف می‌کند.', en: 'Deletes the tire after you confirm.' },
          },
        ],
      },
      {
        kind: 'columns',
        title: { fa: 'ستون‌ها', en: 'Columns' },
        items: [
          {
            label: { fa: 'برند', en: 'Make' },
            text: { fa: 'سازنده‌ی تایر.', en: 'The tire manufacturer.' },
          },
          {
            label: { fa: 'مدل', en: 'Model' },
            text: { fa: 'مدل تایر.', en: 'The tire model.' },
          },
          {
            label: { fa: 'شماره سریال', en: 'Serial number' },
            text: { fa: 'شماره سریال حک‌شده روی تایر.', en: 'The serial number printed on the tire.' },
          },
          {
            label: { fa: 'اندازه', en: 'Size' },
            text: { fa: 'سایز تایر، مثلاً 185/65R14.', en: 'The tire size, for example 185/65R14.' },
          },
          {
            label: { fa: 'تاریخ خرید', en: 'Purchase date' },
            text: { fa: 'تاریخی که تایر خریداری شده است.', en: 'The date the tire was bought.' },
          },
          {
            label: { fa: 'فعال', en: 'Active' },
            text: { fa: 'نشان می‌دهد تایر فعال است یا غیرفعال.', en: 'Shows whether the tire is active or inactive.' },
          },
          {
            label: { fa: 'عملیات', en: 'Actions' },
            text: { fa: 'دکمه‌های ویرایش و حذف هر ردیف.', en: 'The Edit and Delete buttons for each row.' },
          },
        ],
      },
    ],
    keywords: { fa: ['لاستیک', 'تایر'], en: ['tyre', 'tire', 'wheel'] },
  },
  {
    id: 'tire-form',
    group: 'fleet',
    paths: ['/tires/create', '/tires/edit/:id'],
    permission: 'Tire.View',
    title: { fa: 'ثبت و ویرایش تایر', en: 'Add or edit a tire' },
    summary: {
      fa: 'مشخصات تایر را در این فرم وارد کنید. در صفحه‌ی ویرایش، می‌توانید فاکتور خرید یا عکس تایر را هم بارگذاری کنید.',
      en: 'Enter the tire\'s details in this form. On the edit page you can also upload the purchase invoice or a photo of the tire.',
    },
    sections: [
      {
        kind: 'fields',
        title: { fa: 'اطلاعات  تایر', en: 'Tire information' },
        items: [
          {
            label: { fa: 'برند', en: 'Make' },
            required: true,
            text: { fa: 'نام سازنده‌ی تایر.', en: 'The tire manufacturer.' },
          },
          {
            label: { fa: 'مدل', en: 'Model' },
            required: true,
            text: { fa: 'مدل تایر.', en: 'The tire model.' },
          },
          {
            label: { fa: 'شماره سریال', en: 'Serial number' },
            text: {
              fa: 'شماره سریال روی دیواره‌ی تایر. با آن تایر را هنگام نصب روی خودرو پیدا می‌کنید. کنار این فیلد ستاره دیده می‌شود، اما فرم پیش از ذخیره آن را بررسی نمی‌کند.',
              en: 'The serial number on the tire sidewall, used to find the tire when mounting it on a vehicle. The field shows a star, but the form does not check it before saving.',
            },
          },
          {
            label: { fa: 'سایز', en: 'Size' },
            required: true,
            text: { fa: 'سایز تایر، مثلاً 185/65R14.', en: 'The tire size, for example 185/65R14.' },
          },
          {
            label: { fa: 'تاریخ خرید', en: 'Purchase date' },
            text: {
              fa: 'تاریخ خرید تایر. کنار این فیلد ستاره دیده می‌شود، اما فرم پیش از ذخیره آن را بررسی نمی‌کند.',
              en: 'The date the tire was bought. The field shows a star, but the form does not check it before saving.',
            },
          },
          {
            label: { fa: 'تایر فعال است', en: 'Tire is active' },
            text: {
              fa: 'برای تایر فرسوده یا کنارگذاشته این کلید را خاموش کنید. پیش‌فرض روشن است.',
              en: 'Turn this off for a worn-out or retired tire. It is on by default.',
            },
          },
        ],
      },
      {
        kind: 'fields',
        title: { fa: 'مدارک لاستیک', en: 'Tire documents' },
        items: [
          {
            label: { fa: 'نوع مدرک', en: 'Document type' },
            required: true,
            text: { fa: 'فاکتور خرید یا عکس. این بخش فقط در صفحه‌ی ویرایش است.', en: 'Purchase invoice or Photo. This part appears only on the edit page.' },
          },
          {
            label: { fa: 'تاریخ صدور', en: 'Issue date' },
            text: { fa: 'تاریخ صدور فاکتور یا مدرک (اختیاری).', en: 'The date of the invoice or document (optional).' },
          },
          {
            label: { fa: 'فایل', en: 'File' },
            required: true,
            text: { fa: 'فایل اسکن یا عکس مدرک.', en: 'The scan or photo of the document.' },
          },
          {
            label: { fa: 'افزودن مدرک', en: 'Add document' },
            text: {
              fa: 'مدرک را ذخیره می‌کند؛ تا نوع مدرک و فایل انتخاب نشوند غیرفعال است.',
              en: 'Saves the document; it stays disabled until you choose a type and a file.',
            },
          },
        ],
      },
      {
        kind: 'buttons',
        title: { fa: 'دکمه‌ها', en: 'Buttons' },
        items: [
          {
            label: { fa: 'ذخیره', en: 'Save' },
            text: {
              fa: 'فیلدها را بررسی و تایر را ذخیره می‌کند و به فهرست تایرها برمی‌گرداند.',
              en: 'Checks the fields, saves the tire and takes you back to the tires list.',
            },
          },
          {
            label: { fa: 'انصراف', en: 'Cancel' },
            text: {
              fa: 'تغییرات واردشده در فرم را پاک می‌کند و فرم را به مقادیر اولیه برمی‌گرداند.',
              en: 'Clears your changes and resets the form to its starting values.',
            },
          },
        ],
      },
      {
        kind: 'tips',
        title: { fa: 'نکته‌ها', en: 'Tips' },
        items: [
          {
            label: { fa: 'تخصیص لاستیک', en: 'Tire assignment' },
            text: {
              fa: 'برای نصب تایر روی خودرو، صفحه‌ی ویرایش همان خودرو را باز کنید و از بخش «لاستیک‌های خودرو» استفاده کنید. تایری که روی خودرویی نصب است، تا خارج نشود برای خودروی دیگر قابل انتخاب نیست.',
              en: 'To mount a tire, open the vehicle\'s edit page and use the "Vehicle tires" section. A tire mounted on one vehicle cannot be chosen for another until it is removed.',
            },
          },
          {
            label: { fa: 'پر شدن خودکار از روی فاکتور', en: 'Filled in from an invoice' },
            text: {
              fa: 'اگر از «دستیار هوش مصنوعی» شروع کرده باشید، تاریخ خرید از فاکتور پر می‌شود. پس از ذخیره، فاکتور به تایر پیوست و فرم «افزودن هزینه» برای همان فاکتور باز می‌شود.',
              en: 'If you started from the AI document assistant, the purchase date comes from the invoice. After saving, the invoice is attached to the tire and the add-expense form opens for that invoice.',
            },
          },
        ],
      },
    ],
    keywords: { fa: ['لاستیک', 'سریال', 'نصب'], en: ['tyre', 'serial', 'mount', 'install'] },
  },
  {
    id: 'import-excel-button',
    group: 'fleet',
    paths: [],
    title: { fa: 'دکمه‌ی ورود از اکسل', en: 'Import from Excel button' },
    summary: {
      fa: 'در صفحه‌های فهرست (مثل خودروها، رانندگان، ماموریت‌ها و تایرها) با این دکمه می‌توانید چندین ردیف را یک‌جا از فایل اکسل ثبت کنید. دکمه فقط برای کاربرانی دیده می‌شود که هم اجازه‌ی ورود اطلاعات و هم اجازه‌ی ثبت در همان بخش را دارند.',
      en: 'On list pages such as Vehicles, Drivers, Missions and Tires, this button adds many rows at once from an Excel file. It is shown only to users allowed both to import data and to create records in that section.',
    },
    sections: [
      {
        kind: 'steps',
        title: { fa: 'مراحل', en: 'Steps' },
        items: [
          {
            label: { fa: 'بارگذاری فایل', en: 'Upload file' },
            text: {
              fa: 'با «دریافت قالب اکسل» فایل نمونه را بگیرید، اطلاعات را در برگه‌ی «داده‌ها» وارد کنید و با «انتخاب فایل اکسل» آن را بارگذاری کنید. فقط فایل ‎.xlsx‎ و حداکثر ۲۰۰۰ ردیف پذیرفته می‌شود.',
              en: 'Use "Download Excel template" to get the sample file, fill in the "Data" sheet, then upload it with "Choose Excel file". Only .xlsx files with up to 2000 rows are accepted.',
            },
          },
          {
            label: { fa: 'نگاشت ستون‌ها', en: 'Map columns' },
            text: {
              fa: 'اگر عنوان ستون‌های فایل با قالب یکی نباشد، برای هر فیلد سیستم ستون مربوط در فایل خود را انتخاب کنید و «بررسی اطلاعات» را بزنید. همه‌ی ستون‌های الزامی باید انتخاب شوند و هر ستون فایل فقط یک بار.',
              en: 'If your column titles differ from the template, choose the matching file column for each system field and press "Check data". Every required field must be mapped, and each file column can be used only once.',
            },
          },
          {
            label: { fa: 'پیش‌نمایش و بررسی', en: 'Preview & check' },
            text: {
              fa: 'تعداد ردیف‌های معتبر و دارای خطا نمایش داده می‌شود. تا وقتی حتی یک ردیف خطا دارد، هیچ ردیفی ذخیره نمی‌شود؛ با «دریافت گزارش خطاها» فهرست خطاها را بگیرید، فایل را اصلاح و با «بارگذاری فایل دیگر» دوباره بفرستید.',
              en: 'You see how many rows are valid and how many have errors. While any row has an error nothing is saved; use "Download error report" to get the list, fix the file and send it again with "Upload another file".',
            },
          },
          {
            label: { fa: 'تأیید و ذخیره', en: 'Confirm & save' },
            text: {
              fa: 'پس از تأیید، همه‌ی ردیف‌های معتبر در یک مرحله ذخیره می‌شوند و تعداد ردیف‌های ثبت‌شده نمایش داده می‌شود. سابقه‌ی هر ورود در صفحه‌ی «سابقه ورود اطلاعات» می‌ماند.',
              en: 'After you confirm, all valid rows are saved in one go and the number of saved rows is shown. Every import is kept on the "Import History" page.',
            },
          },
        ],
      },
    ],
    keywords: { fa: ['اکسل', 'ورود گروهی', 'قالب'], en: ['excel', 'bulk', 'upload', 'template', 'xlsx'] },
  },
];
