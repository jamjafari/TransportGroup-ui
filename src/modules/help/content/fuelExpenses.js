// Help topics: fuel cards, refuelling, expenses, expense types, Excel import and the document assistant.
export default [
  {
    id: 'fuelcards-list',
    group: 'fuel',
    paths: ['/fuelcards'],
    permission: 'FuelCard.View',
    title: { fa: 'فهرست کارت‌های سوخت', en: 'Fuel cards list' },
    summary: {
      fa: 'همه‌ی کارت‌های سوخت سازمان و خودرویی که هر کارت به آن تعلق دارد در این صفحه دیده می‌شود.',
      en: 'This page lists every fuel card in your organisation and the vehicle each card belongs to.',
    },
    sections: [
      {
        kind: 'buttons',
        title: { fa: 'دکمه‌ها', en: 'Buttons' },
        items: [
          {
            label: { fa: 'افزودن کارت سوخت', en: 'Add fuel card' },
            text: { fa: 'فرم ثبت کارت سوخت جدید را باز می‌کند.', en: 'Opens the form for registering a new fuel card.' },
          },
          {
            label: { fa: 'ورود از اکسل', en: 'Import from Excel' },
            text: {
              fa: 'چند کارت سوخت را یک‌جا از فایل اکسل وارد می‌کند. فقط برای کاربرانی دیده می‌شود که اجازه‌ی ورود اطلاعات و ثبت کارت سوخت را دارند.',
              en: 'Imports many fuel cards at once from an Excel file. Only shown to users allowed to import data and create fuel cards.',
            },
          },
          {
            label: { fa: 'ویرایش', en: 'Edit' },
            text: { fa: 'فرم ویرایش همان کارت را باز می‌کند. کلیک روی خود ردیف هم همین کار را می‌کند.', en: 'Opens the edit form for that card. Clicking the row itself does the same.' },
          },
          {
            label: { fa: 'حذف', en: 'Delete' },
            text: { fa: 'پس از پرسیدن تأیید، کارت سوخت را حذف می‌کند.', en: 'Deletes the fuel card after asking you to confirm.' },
          },
        ],
      },
      {
        kind: 'columns',
        title: { fa: 'ستون‌ها', en: 'Columns' },
        items: [
          { label: { fa: 'شماره کارت سوخت', en: 'Fuel card number' }, text: { fa: 'شماره‌ی چاپ‌شده روی کارت.', en: 'The number printed on the card.' } },
          { label: { fa: 'پلاک خودرو', en: 'Vehicle plate' }, text: { fa: 'پلاک خودرویی که کارت به آن اختصاص دارد.', en: 'Plate of the vehicle the card is assigned to.' } },
          { label: { fa: 'تاریخ اعتبار', en: 'Valid until' }, text: { fa: 'تاریخ پایان اعتبار کارت.', en: 'The date the card expires.' } },
          { label: { fa: 'عملیات', en: 'Actions' }, text: { fa: 'دکمه‌های ویرایش و حذف.', en: 'The Edit and Delete buttons.' } },
        ],
      },
    ],
    keywords: { fa: ['کارت سوخت', 'سهمیه'], en: ['fuel card', 'card'] },
  },
  {
    id: 'fuelcards-form',
    group: 'fuel',
    paths: ['/fuelcards/create', '/fuelcards/edit/:id'],
    permission: 'FuelCard.View',
    title: { fa: 'افزودن و ویرایش کارت سوخت', en: 'Add or edit a fuel card' },
    summary: {
      fa: 'در این فرم شماره‌ی کارت، خودروی صاحب کارت و تاریخ انقضای آن ثبت می‌شود. پس از ذخیره به فهرست کارت‌ها برمی‌گردید.',
      en: 'Use this form to record the card number, the vehicle that owns the card and its expiry date. After saving you return to the fuel cards list.',
    },
    sections: [
      {
        kind: 'fields',
        title: { fa: 'فیلدها', en: 'Fields' },
        items: [
          {
            label: { fa: 'شماره کارت', en: 'Card number' },
            text: { fa: 'شماره‌ی کارت سوخت را همان‌طور که روی کارت آمده وارد کنید. خالی گذاشتن آن مجاز نیست.', en: 'Enter the fuel card number exactly as printed on the card. It cannot be left empty.' },
            required: true,
          },
          {
            label: { fa: 'پلاک خودرو', en: 'Vehicle plate' },
            text: { fa: 'خودرویی را که کارت به آن تعلق دارد از فهرست انتخاب کنید. می‌توانید بخشی از پلاک را تایپ کنید تا فهرست کوتاه شود.', en: 'Choose the vehicle the card belongs to. Type part of the plate to narrow the list.' },
            required: true,
          },
          {
            label: { fa: 'تاریخ انقضاء', en: 'Expiry date' },
            text: { fa: 'تاریخ پایان اعتبار کارت را از تقویم انتخاب کنید. این تاریخ در ستون «تاریخ اعتبار» فهرست نمایش داده می‌شود.', en: 'Pick the date the card stops being valid. It is shown in the "Valid until" column of the list.' },
            required: true,
          },
        ],
      },
      {
        kind: 'buttons',
        title: { fa: 'دکمه‌ها', en: 'Buttons' },
        items: [
          {
            label: { fa: 'انصراف', en: 'Cancel' },
            text: { fa: 'تغییرات واردشده را پاک می‌کند و فرم را به حالت اول برمی‌گرداند. چیزی ذخیره نمی‌شود.', en: 'Clears what you typed and resets the form. Nothing is saved.' },
          },
          {
            label: { fa: 'ذخیره', en: 'Save' },
            text: { fa: 'فیلدها را بررسی و کارت را ذخیره می‌کند. اگر فیلد الزامی خالی باشد، پیام خطا زیر همان فیلد نمایش داده می‌شود.', en: 'Checks the fields and saves the card. If a required field is empty, an error appears under that field.' },
          },
        ],
      },
    ],
  },
  {
    id: 'fuelrecords-list',
    group: 'fuel',
    paths: ['/fuelrecords'],
    permission: 'FuelRecord.View',
    title: { fa: 'فهرست سوخت‌گیری‌ها', en: 'Refuelling records list' },
    summary: {
      fa: 'هر بار سوخت‌گیری خودروها با مقدار، قیمت، راننده و جایگاه در این فهرست ثبت می‌شود.',
      en: 'Every refuelling of your vehicles is listed here with its quantity, price, driver and fuel station.',
    },
    sections: [
      {
        kind: 'buttons',
        title: { fa: 'دکمه‌ها', en: 'Buttons' },
        items: [
          { label: { fa: 'سوختگیری جدید', en: 'New refuelling' }, text: { fa: 'فرم ثبت یک سوخت‌گیری تازه را باز می‌کند.', en: 'Opens the form for recording a new refuelling.' } },
          {
            label: { fa: 'ورود از اکسل', en: 'Import from Excel' },
            text: { fa: 'چند سوخت‌گیری را یک‌جا از فایل اکسل وارد می‌کند. فقط برای کاربران دارای اجازه‌ی ورود اطلاعات و ثبت سوخت‌گیری دیده می‌شود.', en: 'Imports many refuelling records at once from Excel. Only shown to users allowed to import data and create refuelling records.' },
          },
          { label: { fa: 'ویرایش', en: 'Edit' }, text: { fa: 'فرم ویرایش و مدارک همان سوخت‌گیری را باز می‌کند. کلیک روی ردیف هم همین کار را می‌کند.', en: 'Opens the edit form and documents of that record. Clicking the row does the same.' } },
          {
            label: { fa: 'هشدارهای فراموشی ثبت سوخت‌گیری', en: 'Missed-refuelling warnings' },
            text: {
              fa: 'بالای فهرست، وقتی مصرف بین دو سوخت‌گیری پشت سر هم کمتر از ۶۰٪ مصرف معمول همان خودرو باشد. وضعیت: منتظر راننده (۲ روز، یک بار تمدید توسط راننده)، سوخت‌گیری ثبت شد، «چیزی جا نیفتاده» (با پاسخ راننده) یا مهلت گذشت. «تمدید ۲ روز» (با مجوز ویرایش سوخت‌گیری) مهلت را بیشتر می‌کند و هشدار منقضی را دوباره باز می‌کند. بازه‌های حل‌نشده در میانگین مصرف داشبورد، گزارش مصرف و تحلیل هوشمند حساب نمی‌شوند.',
              en: 'Above the list, when consumption between two consecutive refuellings is below 60% of that vehicle\'s normal consumption. Status: waiting for driver (2 days, the driver can extend once), refuelling recorded, “nothing missed” (with the driver\'s answer) or deadline passed. “Extend 2 days” (needs refuelling edit permission) adds time and reopens an expired warning. Unresolved intervals are left out of the dashboard, the consumption report and AI analytics averages.',
            },
          },
          {
            label: { fa: 'تکمیل شد', en: 'Completed' },
            text: {
              fa: 'سوخت‌گیری‌ای که راننده در اپ ثبت کرده (از جمله سوخت‌گیری جاافتاده)، با رنگ نارنجی برجسته است و بالای فهرست هشداری با تعداد آن‌ها دیده می‌شود («فقط موارد نیازمند تکمیل» فهرست را به همین‌ها محدود می‌کند). رکورد را بررسی کنید، رسید و مدارک را پیوست کنید و سپس «تکمیل شد» را بزنید تا ردیف به حالت عادی برگردد. فقط با مجوز ویرایش سوخت‌گیری.',
              en: 'A refuelling a driver recorded in the app (including a missed one) is highlighted in orange, and a warning above the list shows how many there are ("Only items to complete" narrows the list to them). Check the record, attach the receipt and documents, then press "Completed" to return the row to normal. Needs refuelling edit permission.',
            },
          },
          {
            label: { fa: 'اعلان ثبت‌های راننده', en: 'Notify me of driver entries' },
            text: {
              fa: 'روی همین مرورگر یا گوشی برای هر سوخت‌گیری تازه‌ای که راننده ثبت می‌کند اعلان می‌گیرید (فقط با مجوز ویرایش سوخت‌گیری). لمس اعلان همین فهرست را با «فقط موارد نیازمند تکمیل» باز می‌کند. اگر اپ دیسپچ را روی گوشی دارید و اعلانش روشن است، اعلان آنجا هم می‌آید.',
              en: 'This browser or phone is notified of every new refuelling a driver records (needs refuelling edit permission). Tapping the notification opens this list showing only the items to complete. If the dispatch app on your phone has notifications on, it is notified too.',
            },
          },
          { label: { fa: 'حذف', en: 'Delete' }, text: { fa: 'پس از پرسیدن تأیید، سوخت‌گیری را حذف می‌کند.', en: 'Deletes the refuelling record after asking you to confirm.' } },
        ],
      },
      {
        kind: 'columns',
        title: { fa: 'ستون‌ها', en: 'Columns' },
        items: [
          { label: { fa: 'پلاک خودرو', en: 'Vehicle plate' }, text: { fa: 'خودرویی که سوخت گرفته است.', en: 'The vehicle that was refuelled.' } },
          { label: { fa: 'نام راننده', en: 'Driver name' }, text: { fa: 'راننده‌ای که سوخت‌گیری را انجام داده است.', en: 'The driver who refuelled.' } },
          { label: { fa: 'کیلومتر خودرو', en: 'Vehicle odometer' }, text: { fa: 'کیلومترشمار خودرو هنگام سوخت‌گیری.', en: 'The odometer reading at the time of refuelling.' } },
          { label: { fa: 'نوع سوخت', en: 'Fuel type' }, text: { fa: 'بنزین، گازوئیل، سی ان جی یا برق.', en: 'Petrol, Diesel, CNG or Electric.' } },
          { label: { fa: 'مقدار سوختگیری (لیتر)', en: 'Quantity (litres)' }, text: { fa: 'مقدار سوخت گرفته‌شده به لیتر.', en: 'Amount of fuel taken, in litres.' } },
          { label: { fa: 'قیمت هر واحد', en: 'Unit price' }, text: { fa: 'قیمت هر لیتر سوخت.', en: 'Price per litre.' } },
          { label: { fa: 'کل هزینه پرداختی', en: 'Total paid' }, text: { fa: 'مبلغ کل پرداخت‌شده که برنامه حساب می‌کند.', en: 'The total amount paid, calculated by the app.' } },
          { label: { fa: 'شماره کارت سوخت', en: 'Fuel card number' }, text: { fa: 'کارت سوخت مربوط به خودرو، اگر ثبت شده باشد.', en: 'The vehicle\'s fuel card, if one is registered.' } },
          { label: { fa: 'ایستگاه سوختگیری', en: 'Fuel station' }, text: { fa: 'نام جایگاهی که سوخت از آن گرفته شده است.', en: 'Name of the station where fuel was bought.' } },
          { label: { fa: 'شماره فاکتور', en: 'Invoice number' }, text: { fa: 'شماره‌ی رسید یا فاکتور سوخت.', en: 'Number of the fuel receipt or invoice.' } },
          { label: { fa: 'تاریخ سوختگیری', en: 'Refuelling date' }, text: { fa: 'روز سوخت‌گیری.', en: 'The day of refuelling.' } },
          { label: { fa: 'آیا باک پر شده است؟', en: 'Was the tank filled?' }, text: { fa: 'نشان می‌دهد باک کامل پر شده یا نه.', en: 'Shows whether the tank was filled completely.' } },
          { label: { fa: 'تعداد الحاقات', en: 'Attachments' }, text: { fa: 'تعداد مدارکی که به این سوخت‌گیری پیوست شده است.', en: 'Number of documents attached to this record.' } },
          { label: { fa: 'عملیات', en: 'Actions' }, text: { fa: 'دکمه‌های ویرایش و حذف.', en: 'The Edit and Delete buttons.' } },
        ],
      },
    ],
    keywords: { fa: ['سوخت', 'بنزین', 'لیتر'], en: ['fuel', 'refuel', 'petrol', 'litres'] },
  },
  {
    id: 'fuelrecords-form',
    group: 'fuel',
    paths: ['/fuelrecords/create', '/fuelrecords/edit/:id'],
    permission: 'FuelRecord.View',
    title: { fa: 'ثبت و ویرایش سوخت‌گیری', en: 'Add or edit a refuelling record' },
    summary: {
      fa: 'اطلاعات یک بار سوخت‌گیری را در این فرم وارد کنید. پس از ثبت سوخت‌گیری جدید، صفحه‌ی ویرایش باز می‌شود تا بتوانید رسید را در «مدارک سوختگیری» پیوست کنید.',
      en: 'Enter the details of one refuelling here. After you save a new record, its edit page opens so you can attach the receipt under "Refuelling documents".',
    },
    sections: [
      {
        kind: 'fields',
        title: { fa: 'اطلاعات اولیه', en: 'Basic information' },
        items: [
          { label: { fa: 'پلاک خودرو', en: 'Vehicle plate' }, text: { fa: 'خودرویی که سوخت گرفته را انتخاب کنید.', en: 'Choose the vehicle that was refuelled.' }, required: true },
          { label: { fa: 'نام راننده', en: 'Driver name' }, text: { fa: 'راننده‌ای که سوخت‌گیری کرده را انتخاب کنید. فهرست با نام خانوادگی راننده‌ها نمایش داده می‌شود.', en: 'Choose the driver who refuelled. Drivers are listed by surname.' }, required: true },
        ],
      },
      {
        kind: 'fields',
        title: { fa: 'اطلاعات سوختگیری', en: 'Refuelling information' },
        items: [
          { label: { fa: 'تاریخ سوختگیری', en: 'Refuelling date' }, text: { fa: 'روز سوخت‌گیری را از تقویم انتخاب کنید.', en: 'Pick the day of refuelling.' }, required: true },
          {
            label: { fa: 'کیلومتر خودرو', en: 'Vehicle odometer' },
            text: { fa: 'عدد کیلومترشمار هنگام سوخت‌گیری. باید عدد و غیرمنفی باشد. زیر فیلد، آخرین کارکرد ثبت‌شده‌ی خودرو برای مقایسه نشان داده می‌شود.', en: 'The odometer reading when refuelling. It must be a non-negative number. The vehicle\'s last recorded mileage is shown under the field for comparison.' },
            required: true,
          },
          { label: { fa: 'نوع سوخت', en: 'Fuel type' }, text: { fa: 'یکی از گزینه‌های بنزین، گازوئیل، سی ان جی یا برق را انتخاب کنید.', en: 'Choose Petrol, Diesel, CNG or Electric.' }, required: true },
          { label: { fa: 'مقدار سوختگیری (لیتر)', en: 'Quantity (litres)' }, text: { fa: 'مقدار سوخت به لیتر. این فیلد الزامی است و نمی‌تواند منفی باشد.', en: 'Amount of fuel in litres. It is required and cannot be negative.' }, required: true },
          { label: { fa: 'قیمت هر واحد', en: 'Unit price' }, text: { fa: 'قیمت هر لیتر سوخت. هزینه‌ی کل از ضرب این عدد در مقدار سوخت به دست می‌آید.', en: 'Price per litre. The total cost is this price multiplied by the quantity.' }, required: true },
          { label: { fa: 'آیا باک پر شده است؟', en: 'Was the tank filled?' }, text: { fa: 'اگر باک کامل پر شده، این کلید را روشن کنید.', en: 'Turn this switch on if the tank was filled completely.' } },
          { label: { fa: 'نام جایگاه سوختگیری', en: 'Fuel station name' }, text: { fa: 'نام جایگاه سوخت (اختیاری).', en: 'Name of the fuel station (optional).' } },
          { label: { fa: 'شماره فاکتور', en: 'Invoice number' }, text: { fa: 'شماره‌ی رسید سوخت (اختیاری). کمک می‌کند یک رسید دو بار ثبت نشود.', en: 'The receipt number (optional). It helps stop the same receipt being entered twice.' } },
        ],
      },
      {
        kind: 'buttons',
        title: { fa: 'دکمه‌ها', en: 'Buttons' },
        items: [
          { label: { fa: 'انصراف', en: 'Cancel' }, text: { fa: 'فرم را به حالت اول برمی‌گرداند و چیزی ذخیره نمی‌کند.', en: 'Resets the form without saving anything.' } },
          { label: { fa: 'ذخیره', en: 'Save' }, text: { fa: 'فیلدها را بررسی و سوخت‌گیری را ذخیره می‌کند. خطاها زیر هر فیلد نمایش داده می‌شوند.', en: 'Checks the fields and saves the record. Errors appear under each field.' } },
        ],
      },
      {
        kind: 'fields',
        title: { fa: 'مدارک سوختگیری (فقط در ویرایش)', en: 'Refuelling documents (edit only)' },
        items: [
          { label: { fa: 'نوع مدرک', en: 'Document type' }, text: { fa: '«تگ سوختگیری» یا «سایر مدرک سوختگیری» را انتخاب کنید. بدون انتخاب نوع، دکمه‌ی افزودن فعال نمی‌شود.', en: 'Choose "Refuelling tag" or "Other refuelling documents". The Add button stays disabled until you choose one.' } },
          { label: { fa: 'تاریخ صدور', en: 'Issue date' }, text: { fa: 'تاریخ صدور مدرک (اختیاری).', en: 'The date the document was issued (optional).' } },
          { label: { fa: 'فایل', en: 'File' }, text: { fa: 'فایل اسکن یا عکس مدرک را انتخاب کنید.', en: 'Choose the scan or photo of the document.' } },
          { label: { fa: 'افزودن مدرک', en: 'Add document' }, text: { fa: 'مدرک را به این سوخت‌گیری پیوست می‌کند. در فهرست زیر آن، با آیکن چشم پیش‌نمایش فایل را می‌بینید و با آیکن سطل آن را حذف می‌کنید.', en: 'Attaches the document to this record. In the list below, the eye icon previews a file and the bin icon removes it.' } },
        ],
      },
      {
        kind: 'tips',
        title: { fa: 'نکته‌ها', en: 'Tips' },
        items: [
          {
            label: { fa: 'پر شدن خودکار از روی رسید', en: 'Filled from a receipt' },
            text: { fa: 'اگر از «دستیار هوش مصنوعی» دکمه‌ی «ثبت سوخت‌گیری جدید» را زده باشید، فرم از روی رسید پر می‌شود. موارد خالی مثل کیلومتر را کامل کنید؛ پس از ذخیره رسید خودکار پیوست می‌شود.', en: 'If you came here from the AI assistant\'s "Register new fuel record" button, the form is filled from the receipt. Complete empty fields such as the odometer; the receipt is attached automatically after saving.' },
          },
        ],
      },
    ],
  },
  {
    id: 'expenses-list',
    group: 'expenses',
    paths: ['/expenses'],
    permission: 'Expense.View',
    title: { fa: 'فهرست هزینه‌ها', en: 'Expenses list' },
    summary: {
      fa: 'هزینه‌های ثبت‌شده برای خودروها، مثل تعمیر، خرید قطعه یا سرویس، با مبلغ و فاکتور در این صفحه دیده می‌شوند.',
      en: 'Expenses recorded for vehicles, such as repairs, parts or servicing, are listed here with their amount and invoice.',
    },
    sections: [
      {
        kind: 'buttons',
        title: { fa: 'دکمه‌ها', en: 'Buttons' },
        items: [
          { label: { fa: 'هزینه جدید', en: 'New Expense' }, text: { fa: 'فرم ثبت هزینه‌ی تازه را باز می‌کند.', en: 'Opens the form for recording a new expense.' } },
          { label: { fa: 'ورود از اکسل', en: 'Import from Excel' }, text: { fa: 'چند هزینه را یک‌جا از فایل اکسل وارد می‌کند. فقط برای کاربران دارای اجازه‌ی ورود اطلاعات و ثبت هزینه دیده می‌شود.', en: 'Imports many expenses at once from Excel. Only shown to users allowed to import data and create expenses.' } },
          { label: { fa: 'ویرایش', en: 'Edit' }, text: { fa: 'فرم ویرایش و مدارک همان هزینه را باز می‌کند. کلیک روی ردیف هم همین کار را می‌کند.', en: 'Opens the edit form and documents of that expense. Clicking the row does the same.' } },
          { label: { fa: 'حذف', en: 'Delete' }, text: { fa: 'پس از پرسیدن تأیید، هزینه را حذف می‌کند.', en: 'Deletes the expense after asking you to confirm.' } },
        ],
      },
      {
        kind: 'columns',
        title: { fa: 'ستون‌ها', en: 'Columns' },
        items: [
          { label: { fa: 'پلاک خودرو', en: 'Vehicle plate' }, text: { fa: 'خودرویی که هزینه برای آن انجام شده است.', en: 'The vehicle the expense was for.' } },
          { label: { fa: 'نوع هزینه', en: 'Expense Types' }, text: { fa: 'دسته‌ی هزینه، از فهرستی که در صفحه‌ی «نوع هزینه» تعریف شده است.', en: 'The expense category, from the list defined on the Expense Types page.' } },
          { label: { fa: 'مقدار هزینه (تومان)', en: 'Amount (Toman)' }, text: { fa: 'مبلغ هزینه به تومان.', en: 'The amount in Toman.' } },
          { label: { fa: 'شماره فاکتور', en: 'Invoice number' }, text: { fa: 'شماره‌ی فاکتور هزینه.', en: 'The invoice number for the expense.' } },
          { label: { fa: 'ریز اقلام', en: 'Lines' }, text: { fa: 'تعداد ردیف‌های فاکتور خرید (قطعات، لوازم، اجرت و ...). «—» یعنی هزینه‌ی ساده بدون ریز اقلام.', en: 'How many purchase-invoice lines (parts, accessories, labour, …) the expense has. “—” means a plain expense without lines.' } },
          { label: { fa: 'نام  تعمیرگاه  یا مغازه', en: 'Workshop or shop name' }, text: { fa: 'تامین‌کننده‌ای که هزینه به او پرداخت شده است.', en: 'The vendor that was paid.' } },
          { label: { fa: 'تاریخ هزینه', en: 'Expense date' }, text: { fa: 'تاریخ انجام هزینه.', en: 'The date of the expense.' } },
          { label: { fa: 'عملیات', en: 'Actions' }, text: { fa: 'دکمه‌های ویرایش و حذف.', en: 'The Edit and Delete buttons.' } },
        ],
      },
      {
        kind: 'fields',
        title: { fa: 'فاکتور خرید با ریز اقلام (زیر جدول)', en: 'Itemised purchase invoice (below the table)' },
        items: [
          { label: { fa: 'سربرگ فاکتور', en: 'Invoice header' }, text: { fa: 'پلاک خودرو، نوع هزینه (اگر نوعی مثل «قطعات» یا «تعمیر» تعریف شده باشد خودکار انتخاب می‌شود)، فروشنده یا تعمیرگاه (اختیاری)، تاریخ و شماره‌ی فاکتور.', en: 'Vehicle, expense type (a type such as “parts” or “repair” is picked automatically when it exists), vendor or workshop (optional), date and invoice number.' }, required: true },
          { label: { fa: 'فرم', en: 'Form' }, text: { fa: 'ردیف‌ها را در جدول وارد کنید: شرح کالا یا خدمت، دسته (قطعات موتوری، لوازم جانبی و متعلقات، روغن و فیلتر، ترمز و جلوبندی، برق و باتری، بدنه، لاستیک، اجرت، سایر)، تعداد، واحد و قیمت واحد به تومانِ دقیق. دسته از روی نام حدس زده می‌شود و قابل تغییر است.', en: 'Enter lines in the table: item or service, category (engine parts, accessories, oil and filters, brakes and suspension, electrical, body, tyres, labour, other), quantity, unit and the exact unit price. The category is guessed from the name and can be changed.' } },
          { label: { fa: 'صدا', en: 'Voice' }, text: { fa: 'میکروفون را بزنید و ردیف‌ها را پشت سر هم بگویید، مثلاً «فاکتور شماره ۴۵۲، دو تا فیلتر روغن هر کدوم سیصد و پنجاه هزار تومن، لنت ترمز جلو یک میلیون و دویست، اجرت پانصد تومن». متن در کادر قابل ویرایش می‌آید و با «افزودن به جدول» ردیف‌ها ساخته می‌شوند. «هر کدوم / عددی / فی» یعنی قیمت واحد و مبلغ بدون نشانه یعنی جمع ردیف؛ مبلغ با هر ضریبی پذیرفته می‌شود و «پانصد تومن» محاوره‌ای پانصد هزار تومان فرض می‌شود. تبدیل گفتار از سهم هوش مصنوعی سازمان کم می‌شود و اگر در دسترس نباشد تشخیص گفتار مرورگر به کار می‌رود.', en: 'Press the microphone and say the lines one after another, e.g. “invoice number 452, two oil filters 350 thousand each, front brake pads 1.2 million, labour 500 thousand”. The text appears in an editable box and “Add to table” builds the lines. “Each” means the unit price and an amount without a marker is the line total; any multiplier is accepted and a colloquial “500 toman” is taken as 500 thousand. Transcription uses the organisation\'s AI allowance; when it is unavailable the browser\'s speech recognition is used.' } },
          { label: { fa: 'چت', en: 'Chat' }, text: { fa: 'ردیف‌ها را مثل پیام بنویسید؛ پاسخ، ردیف‌های برداشت‌شده و جمع تا آن لحظه را نشان می‌دهد. برای اصلاح بنویسید «حذف ردیف ۲»، «حذف آخری» یا «پاک کن همه».', en: 'Write lines like messages; the reply shows the lines it understood and the running total. To correct, write “remove row 2”, “remove last” or “clear all”.' } },
          { label: { fa: 'ثبت فاکتور به‌عنوان هزینه', en: 'Save invoice as expense' }, text: { fa: 'یک هزینه با همه‌ی ردیف‌ها ثبت می‌کند؛ مبلغ هزینه جمع ردیف‌هاست (سرور حساب می‌کند). همیشه جدول را پیش از ثبت بررسی کنید.', en: 'Saves one expense with all lines; its amount is the line total (calculated by the server). Always check the table before saving.' } },
        ],
      },
    ],
    keywords: { fa: ['هزینه', 'فاکتور', 'تعمیر', 'ریز اقلام', 'قطعات', 'لوازم یدکی', 'فاکتور خرید'], en: ['expense', 'cost', 'invoice', 'line items', 'parts', 'purchase invoice'] },
  },
  {
    id: 'expenses-form',
    group: 'expenses',
    paths: ['/expenses/create', '/expenses/edit/:id'],
    permission: 'Expense.View',
    title: { fa: 'ثبت و ویرایش هزینه', en: 'Add or edit an expense' },
    summary: {
      fa: 'در این فرم هزینه‌ی یک خودرو را با نوع، مبلغ، فاکتور و تامین‌کننده ثبت می‌کنید. پس از ثبت هزینه‌ی جدید، صفحه‌ی ویرایش آن باز می‌شود تا فاکتور را پیوست کنید.',
      en: 'Record a vehicle expense with its type, amount, invoice and vendor. After you save a new expense, its edit page opens so you can attach the invoice.',
    },
    sections: [
      {
        kind: 'fields',
        title: { fa: 'اطلاعات  مورد نیاز هزینه جدید', en: 'New expense details' },
        items: [
          { label: { fa: 'پلاک خودرو', en: 'Vehicle plate' }, text: { fa: 'خودرویی که هزینه برای آن انجام شده را انتخاب کنید.', en: 'Choose the vehicle the expense was for.' }, required: true },
          { label: { fa: 'نوع هزینه', en: 'Expense Types' }, text: { fa: 'دسته‌ی هزینه را انتخاب کنید. اگر دسته‌ی مورد نظر در فهرست نیست، ابتدا آن را در صفحه‌ی «نوع هزینه» بسازید.', en: 'Choose the expense category. If it is missing, create it first on the Expense Types page.' }, required: true },
          { label: { fa: 'تاریخ هزینه', en: 'Expense date' }, text: { fa: 'تاریخ انجام هزینه را از تقویم انتخاب کنید.', en: 'Pick the date of the expense.' }, required: true },
          { label: { fa: 'مقدار هزینه (تومان)', en: 'Amount (Toman)' }, text: { fa: 'مبلغ به تومان. الزامی است و نمی‌تواند منفی باشد.', en: 'The amount in Toman. It is required and cannot be negative.' }, required: true },
          { label: { fa: 'شماره فاکتور', en: 'Invoice number' }, text: { fa: 'شماره‌ی فاکتور هزینه. الزامی است و حداکثر ۲۰ کاراکتر می‌پذیرد.', en: 'The invoice number. It is required and can be at most 20 characters.' }, required: true },
          { label: { fa: 'نام تامین کننده', en: 'Vendor name' }, text: { fa: 'تعمیرگاه یا مغازه‌ای که هزینه به آن پرداخت شده را انتخاب کنید. فهرست از صفحه‌ی تامین‌کنندگان می‌آید.', en: 'Choose the workshop or shop that was paid. The list comes from the Vendors page.' } },
          { label: { fa: 'ریز اقلام فاکتور (صفحه‌ی ویرایش)', en: 'Invoice lines (edit page)' }, text: { fa: 'ردیف‌های فاکتور را اضافه، اصلاح یا حذف و با «ذخیره‌ی ریز اقلام» ذخیره کنید؛ مبلغ هزینه برابر جمع ردیف‌ها می‌شود. اگر همه‌ی ردیف‌ها حذف شوند هزینه ساده می‌شود و مبلغ فرم به کار می‌رود.', en: 'Add, change or remove invoice lines and press “Save lines”; the expense amount becomes the line total. If all lines are removed the expense becomes a plain one and the form amount is used.' } },
        ],
      },
      {
        kind: 'buttons',
        title: { fa: 'دکمه‌ها', en: 'Buttons' },
        items: [
          { label: { fa: 'انصراف', en: 'Cancel' }, text: { fa: 'فرم را به حالت اول برمی‌گرداند و چیزی ذخیره نمی‌کند.', en: 'Resets the form without saving anything.' } },
          { label: { fa: 'ذخیره', en: 'Save' }, text: { fa: 'فیلدها را بررسی و هزینه را ذخیره می‌کند. خطاها زیر هر فیلد نمایش داده می‌شوند.', en: 'Checks the fields and saves the expense. Errors appear under each field.' } },
          { label: { fa: 'بدون ثبت هزینه', en: 'Skip the expense' }, text: { fa: 'فقط وقتی فرم از روی یک سند پر شده دیده می‌شود. فرم را بدون ثبت هزینه می‌بندد و به رکوردی که تازه ساخته‌اید برمی‌گردد.', en: 'Only shown when the form was filled from a document. It leaves without saving an expense and returns to the record you just created.' } },
        ],
      },
      {
        kind: 'fields',
        title: { fa: 'مدارک هزینه (فقط در ویرایش)', en: 'Expense documents (edit only)' },
        items: [
          { label: { fa: 'نوع مدرک', en: 'Document type' }, text: { fa: 'یکی از گزینه‌های فاکتور خرید، فاکتور تعمیر، فاکتور سرویس روغن، فاکتور وسایل جانبی، عکس یا سایر را انتخاب کنید.', en: 'Choose Purchase invoice, Repair invoice, Oil service invoice, Accessories invoice, Photo or Other.' } },
          { label: { fa: 'تاریخ صدور', en: 'Issue date' }, text: { fa: 'تاریخ صدور مدرک (اختیاری).', en: 'The date the document was issued (optional).' } },
          { label: { fa: 'فایل', en: 'File' }, text: { fa: 'فایل اسکن یا عکس مدرک را انتخاب کنید.', en: 'Choose the scan or photo of the document.' } },
          { label: { fa: 'افزودن مدرک', en: 'Add document' }, text: { fa: 'مدرک را به این هزینه پیوست می‌کند. تا نوع مدرک و فایل انتخاب نشوند فعال نمی‌شود.', en: 'Attaches the document to this expense. It stays disabled until you choose a document type and a file.' } },
        ],
      },
    ],
  },
  {
    id: 'expensetypes-list',
    group: 'expenses',
    paths: ['/expensetypes'],
    permission: 'ExpenseType.View',
    title: { fa: 'فهرست انواع هزینه', en: 'Expense types list' },
    summary: {
      fa: 'دسته‌بندی‌هایی که هنگام ثبت هزینه انتخاب می‌شوند، مثل تعمیر یا لاستیک، در این صفحه تعریف می‌شوند.',
      en: 'The categories you choose when recording an expense, such as repairs or tyres, are defined on this page.',
    },
    sections: [
      {
        kind: 'buttons',
        title: { fa: 'دکمه‌ها', en: 'Buttons' },
        items: [
          { label: { fa: 'افزودن نوع هزینه', en: 'Add expense type' }, text: { fa: 'فرم تعریف نوع هزینه‌ی جدید را باز می‌کند.', en: 'Opens the form for a new expense type.' } },
          { label: { fa: 'ورود از اکسل', en: 'Import from Excel' }, text: { fa: 'چند نوع هزینه را یک‌جا از فایل اکسل وارد می‌کند. فقط برای کاربران دارای اجازه‌ی ورود اطلاعات و ثبت نوع هزینه دیده می‌شود.', en: 'Imports many expense types at once from Excel. Only shown to users allowed to import data and create expense types.' } },
          { label: { fa: 'ویرایش', en: 'Edit' }, text: { fa: 'فرم ویرایش همان نوع هزینه را باز می‌کند. کلیک روی ردیف هم همین کار را می‌کند.', en: 'Opens the edit form for that expense type. Clicking the row does the same.' } },
          { label: { fa: 'حذف', en: 'Delete' }, text: { fa: 'پس از پرسیدن تأیید، نوع هزینه را حذف می‌کند.', en: 'Deletes the expense type after asking you to confirm.' } },
        ],
      },
      {
        kind: 'columns',
        title: { fa: 'ستون‌ها', en: 'Columns' },
        items: [
          { label: { fa: 'کد انحصاری', en: 'Unique code' }, text: { fa: 'کد کوتاهی که این نوع هزینه را از بقیه جدا می‌کند.', en: 'A short code that identifies this expense type.' } },
          { label: { fa: 'عنوان هزینه', en: 'Expense title' }, text: { fa: 'نامی که در فرم هزینه نمایش داده می‌شود.', en: 'The name shown in the expense form.' } },
          { label: { fa: 'فعال', en: 'Active' }, text: { fa: 'نشان می‌دهد این نوع هزینه فعال است یا غیرفعال.', en: 'Shows whether this expense type is active or inactive.' } },
          { label: { fa: 'عملیات', en: 'Actions' }, text: { fa: 'دکمه‌های ویرایش و حذف.', en: 'The Edit and Delete buttons.' } },
        ],
      },
    ],
    keywords: { fa: ['دسته هزینه'], en: ['expense category', 'category'] },
  },
  {
    id: 'expensetypes-form',
    group: 'expenses',
    paths: ['/expensetypes/create', '/expensetypes/edit/:id'],
    permission: 'ExpenseType.View',
    title: { fa: 'افزودن و ویرایش نوع هزینه', en: 'Add or edit an expense type' },
    summary: {
      fa: 'در این فرم کد و عنوان یک دسته‌ی هزینه را تعریف می‌کنید. پس از ذخیره به فهرست انواع هزینه برمی‌گردید.',
      en: 'Define the code and title of an expense category. After saving you return to the expense types list.',
    },
    sections: [
      {
        kind: 'fields',
        title: { fa: 'فیلدها', en: 'Fields' },
        items: [
          { label: { fa: 'کد انحصاری', en: 'Unique code' }, text: { fa: 'یک کد کوتاه و یکتا برای این نوع هزینه وارد کنید.', en: 'Enter a short, unique code for this expense type.' }, required: true },
          { label: { fa: 'عنوان نوع هزینه', en: 'Expense type title' }, text: { fa: 'نامی که کاربران هنگام ثبت هزینه در فهرست می‌بینند.', en: 'The name users see in the list when recording an expense.' }, required: true },
          { label: { fa: 'فعال', en: 'Active' }, text: { fa: 'با روشن کردن این کلید، نوع هزینه فعال می‌شود. در فرم جدید به‌طور پیش‌فرض خاموش است.', en: 'Turn this switch on to make the expense type active. It is off by default on a new form.' } },
        ],
      },
      {
        kind: 'buttons',
        title: { fa: 'دکمه‌ها', en: 'Buttons' },
        items: [
          { label: { fa: 'انصراف', en: 'Cancel' }, text: { fa: 'فرم را به حالت اول برمی‌گرداند و چیزی ذخیره نمی‌کند.', en: 'Resets the form without saving anything.' } },
          { label: { fa: 'ذخیره', en: 'Save' }, text: { fa: 'فیلدها را بررسی و نوع هزینه را ذخیره می‌کند. اگر کد یا عنوان خالی باشد، خطا نمایش داده می‌شود.', en: 'Checks the fields and saves the expense type. An error appears if the code or title is empty.' } },
        ],
      },
    ],
  },
  {
    id: 'import-excel-dialog',
    group: 'import',
    paths: [],
    permission: 'Import.Execute',
    title: { fa: 'ورود از اکسل در صفحه‌های فهرست', en: 'Import from Excel on list pages' },
    summary: {
      fa: 'دکمه‌ی «ورود از اکسل» در صفحه‌های فهرست، پنجره‌ای چهارمرحله‌ای باز می‌کند تا رکوردهای همان صفحه را از یک فایل اکسل وارد کنید. تا وقتی شما تأیید نکنید چیزی ذخیره نمی‌شود.',
      en: 'The "Import from Excel" button on list pages opens a four-step window for importing that page\'s records from one Excel file. Nothing is saved until you confirm.',
    },
    sections: [
      {
        kind: 'steps',
        title: { fa: 'مراحل', en: 'Steps' },
        items: [
          { label: { fa: 'بارگذاری فایل', en: 'Upload file' }, text: { fa: 'قالب را دریافت کنید، اطلاعات را در برگه‌ی «داده‌ها» وارد کنید و فایل را بکشید و رها کنید یا با کلیک انتخاب کنید. فقط ‎.xlsx‎ تا ۵ مگابایت و ۲۰۰۰ ردیف پذیرفته می‌شود.', en: 'Download the template, fill in the "Data" sheet, then drag the file in or click to choose it. Only .xlsx files up to 5 MB and 2,000 rows are accepted.' } },
          { label: { fa: 'نگاشت ستون‌ها', en: 'Map columns' }, text: { fa: 'فقط وقتی عنوان ستون‌های فایل با قالب یکی نباشد نمایش داده می‌شود. برای هر «فیلد سیستم» ستون متناظر در «ستون فایل شما» را انتخاب کنید. فیلدهای ستاره‌دار الزامی‌اند و هر ستون فایل فقط یک بار قابل انتخاب است.', en: 'Shown only when your file\'s headers differ from the template. For each "System field", pick the matching "Your file\'s column". Starred fields are required, and each file column can be used only once.' } },
          { label: { fa: 'پیش‌نمایش و بررسی', en: 'Preview & check' }, text: { fa: 'همه‌ی ردیف‌ها با تعداد کل، معتبر و دارای خطا نمایش داده می‌شوند. خانه‌های دارای خطا قرمز می‌شوند و با نگه داشتن نشانگر روی آن‌ها علت را می‌بینید.', en: 'All rows are shown with counts of total, valid and error rows. Cells with errors are outlined in red; hover over one to see why.' } },
          { label: { fa: 'نتیجه', en: 'Result' }, text: { fa: 'تعداد ردیف‌های ثبت‌شده نمایش داده می‌شود و فهرست صفحه به‌روز می‌شود. این ورود در «سابقه ورود اطلاعات» هم ثبت می‌شود.', en: 'Shows how many rows were saved and refreshes the list. The import also appears in Import History.' } },
        ],
      },
      {
        kind: 'buttons',
        title: { fa: 'دکمه‌ها', en: 'Buttons' },
        items: [
          { label: { fa: 'دریافت قالب اکسل', en: 'Download Excel template' }, text: { fa: 'فایل قالب خالی را با ستون‌های درست برای همین نوع اطلاعات دانلود می‌کند.', en: 'Downloads an empty template with the right columns for this type of data.' } },
          { label: { fa: 'بررسی اطلاعات', en: 'Check data' }, text: { fa: 'در مرحله‌ی نگاشت، فایل را با ستون‌های انتخابی دوباره بررسی می‌کند. تا همه‌ی فیلدهای الزامی نگاشت نشوند فعال نمی‌شود.', en: 'In the mapping step, re-checks the file with your chosen columns. It stays disabled until every required field is mapped.' } },
          { label: { fa: 'نگاشت ستون‌ها', en: 'Map columns' }, text: { fa: 'از پیش‌نمایش به مرحله‌ی نگاشت برمی‌گردد تا ستون‌ها را تغییر دهید.', en: 'Goes back from the preview to the mapping step so you can change the columns.' } },
          { label: { fa: 'دریافت گزارش خطاها', en: 'Download error report' }, text: { fa: 'اگر ردیف خطادار وجود داشته باشد، فایلی با فهرست خطاها دانلود می‌کند تا فایل را اصلاح کنید.', en: 'When some rows have errors, downloads a file listing them so you can fix your spreadsheet.' } },
          { label: { fa: 'همه / دارای خطا / معتبر', en: 'All / With errors / Valid' }, text: { fa: 'ردیف‌های جدول پیش‌نمایش را فیلتر می‌کند.', en: 'Filters the rows in the preview table.' } },
          { label: { fa: 'تأیید و ذخیره', en: 'Confirm & save' }, text: { fa: 'پس از یک پرسش تأیید، همه‌ی ردیف‌ها را در یک مرحله ذخیره می‌کند. تا وقتی حتی یک ردیف خطا داشته باشد فعال نمی‌شود و هیچ ردیفی ذخیره نمی‌شود.', en: 'After a confirmation prompt, saves all rows in one go. It stays disabled while any row has an error, and then no rows are saved.' } },
          { label: { fa: 'بارگذاری فایل دیگر', en: 'Upload another file' }, text: { fa: 'فایل فعلی را کنار می‌گذارد و به مرحله‌ی بارگذاری برمی‌گردد.', en: 'Discards the current file and returns to the upload step.' } },
          { label: { fa: 'ورود فایل دیگر', en: 'Import another file' }, text: { fa: 'پس از پایان ورود، پنجره را برای فایل بعدی آماده می‌کند.', en: 'After a finished import, resets the window for the next file.' } },
          { label: { fa: 'انصراف / بستن', en: 'Cancel / Close' }, text: { fa: 'پنجره را می‌بندد. فایلی که بررسی شده ولی تأیید نشده از سرور پاک می‌شود.', en: 'Closes the window. A checked but unconfirmed file is removed from the server.' } },
        ],
      },
    ],
    keywords: { fa: ['اکسل', 'قالب', 'ورود گروهی'], en: ['excel', 'xlsx', 'template', 'bulk import', 'upload'] },
  },
  {
    id: 'import-history',
    group: 'import',
    paths: ['/imports/history'],
    permission: 'Import.Execute',
    title: { fa: 'سابقه ورود اطلاعات', en: 'Import History' },
    summary: {
      fa: 'همه‌ی ورودهای اطلاعات از اکسل که در سازمان شما با دکمه‌ی «ورود از اکسل» انجام شده، با نتیجه‌ی هر کدام در این صفحه دیده می‌شود.',
      en: 'Every Excel import done in your organisation with the "Import from Excel" button is listed here with its outcome.',
    },
    sections: [
      {
        kind: 'buttons',
        title: { fa: 'دکمه‌ها و فیلترها', en: 'Buttons and filters' },
        items: [
          { label: { fa: 'نوع اطلاعات', en: 'Data type' }, text: { fa: 'فهرست را به یک نوع اطلاعات، مثلاً خودروها یا هزینه‌ها، محدود می‌کند. گزینه‌ی «همه» فیلتر را برمی‌دارد.', en: 'Limits the list to one data type, for example vehicles or expenses. "All" removes the filter.' } },
          { label: { fa: 'گزارش خطاها', en: 'Error report' }, text: { fa: 'فقط برای ورودهایی که ردیف خطادار داشته‌اند دیده می‌شود و فایل خطاها را دانلود می‌کند.', en: 'Shown only for imports that had error rows. Downloads the error file.' } },
        ],
      },
      {
        kind: 'columns',
        title: { fa: 'ستون‌ها', en: 'Columns' },
        items: [
          { label: { fa: 'تاریخ', en: 'Date' }, text: { fa: 'تاریخ و ساعت بارگذاری فایل.', en: 'Date and time the file was uploaded.' } },
          { label: { fa: 'نوع اطلاعات', en: 'Data type' }, text: { fa: 'نوع رکوردهایی که وارد شده‌اند.', en: 'The kind of records imported.' } },
          { label: { fa: 'نام فایل', en: 'File name' }, text: { fa: 'نام فایل اکسل بارگذاری‌شده.', en: 'Name of the uploaded Excel file.' } },
          { label: { fa: 'وضعیت', en: 'Status' }, text: { fa: 'یکی از حالت‌های در انتظار تأیید، ثبت شده، ناموفق یا لغو شده.', en: 'One of Awaiting confirmation, Imported, Failed or Cancelled.' } },
          { label: { fa: 'کل ردیف‌ها', en: 'Total rows' }, text: { fa: 'تعداد ردیف‌های داده در فایل.', en: 'Number of data rows in the file.' } },
          { label: { fa: 'ثبت‌شده', en: 'Imported' }, text: { fa: 'تعداد ردیف‌هایی که ذخیره شدند.', en: 'Number of rows that were saved.' } },
          { label: { fa: 'دارای خطا', en: 'With errors' }, text: { fa: 'تعداد ردیف‌هایی که خطا داشتند.', en: 'Number of rows that had errors.' } },
          { label: { fa: 'کاربر', en: 'User' }, text: { fa: 'کاربری که فایل را بارگذاری کرد.', en: 'The user who uploaded the file.' } },
          { label: { fa: 'عملیات', en: 'Actions' }, text: { fa: 'دکمه‌ی گزارش خطاها، در صورت وجود خطا.', en: 'The Error report button, when there were errors.' } },
        ],
      },
    ],
    keywords: { fa: ['اکسل', 'تاریخچه'], en: ['excel', 'import log', 'history'] },
  },
  {
    id: 'import-assistant',
    group: 'import',
    paths: ['/imports/assistant'],
    permission: 'Import.Execute',
    title: { fa: 'دستیار هوشمند ورود اطلاعات', en: 'AI Import Assistant' },
    summary: {
      fa: 'چند فایل اکسل با هر ساختاری را بارگذاری کنید؛ دستیار نوع هر برگه، ستون‌ها و روابط بین فایل‌ها را تشخیص می‌دهد و پس از تأیید شما همه را یک‌جا ذخیره می‌کند. کار در هر مرحله ذخیره می‌شود و بعداً از زبانه‌ی «سابقه» قابل ادامه است.',
      en: 'Upload several Excel files in any layout. The assistant detects each worksheet\'s data type, its columns and the links between files, then saves everything at once after you confirm. Progress is kept, so you can resume later from the History tab.',
    },
    sections: [
      {
        kind: 'tabs',
        title: { fa: 'زبانه‌ها', en: 'Tabs' },
        items: [
          { label: { fa: 'ورود اطلاعات', en: 'Import' }, text: { fa: 'مراحل ورود اطلاعات در این زبانه انجام می‌شود.', en: 'The import steps run in this tab.' } },
          { label: { fa: 'سابقه', en: 'History' }, text: { fa: 'ورودهای قبلی دستیار را با تاریخ، فایل‌ها، وضعیت، منبع نگاشت، کل رکوردها، ثبت‌شده، نامعتبر/تکراری و کاربر نشان می‌دهد. دکمه‌ی «ادامه» یک ورود نیمه‌کاره را باز می‌کند و «گزارش خطاها» فایل خطاها را دانلود می‌کند.', en: 'Lists earlier assistant imports with date, files, status, mapping source, total records, imported, invalid/duplicate and user. "Continue" reopens an unfinished import and "Error report" downloads its errors.' } },
        ],
      },
      {
        kind: 'steps',
        title: { fa: 'مراحل', en: 'Steps' },
        items: [
          { label: { fa: 'بارگذاری فایل‌ها', en: 'Upload files' }, text: { fa: 'تا ۱۰ فایل ‎.xlsx‎ بدون ماکرو، هر کدام تا ۵ مگابایت، را بکشید و رها کنید یا با «انتخاب فایل‌های اکسل» بیاورید. با «حذف فایل» فایل اشتباه را بردارید. کلید «استفاده از هوش مصنوعی ابری برای پیشنهاد نگاشت» (اگر برای سازمان فعال باشد) فقط عنوان ستون‌ها و حداکثر ۵ مقدار نمونه را بیرون می‌فرستد؛ خاموش یعنی تطبیق فقط محلی است.', en: 'Drag in or "Choose Excel files": up to 10 macro-free .xlsx files of 5 MB each. "Remove file" drops a wrong one. The "Use cloud AI for mapping suggestions" switch (if enabled for your organisation) sends only column headers and up to 5 sample values per column; off means matching stays local.' } },
          { label: { fa: 'بررسی فایل‌ها', en: 'Inspect files' }, text: { fa: 'ساختار هر برگه نمایش داده می‌شود. اگر «سطر عنوان ستون‌ها» درست تشخیص داده نشده، سطر درست را انتخاب کنید. فرمول‌ها و ماکروها اجرا نمی‌شوند.', en: 'Each worksheet\'s layout is shown. If the "Header row" was detected wrongly, choose the right row. Formulas and macros are never run.' } },
          { label: { fa: 'تشخیص نوع داده', en: 'Identify data types' }, text: { fa: 'برای هر برگه نوع اطلاعات پیشنهاد می‌شود. با کلید «ورود این برگه» برگه‌های ناخواسته را کنار بگذارید و نوع را در صورت نیاز تغییر دهید. پیشنهادهای کم‌اطمینان تا تیک «تأیید شد» را نزنید پذیرفته نمی‌شوند. انواعی که اجازه‌ی ثبتشان را ندارید غیرفعال‌اند.', en: 'A data type is suggested for each worksheet. Use "Import this worksheet" to leave sheets out, and change the type if needed. Low-confidence suggestions are not accepted until you tick "Confirmed". Types you cannot create are disabled.' } },
          { label: { fa: 'نگاشت ستون‌ها', en: 'Map columns' }, text: { fa: 'برای هر ستون، فیلد مقصد را بررسی کنید یا «— نادیده گرفته شود —» را بزنید. نگاشت‌های زرد یا قرمز کم‌اطمینان‌اند و باید تیک «تأیید نگاشت» بخورند. برای ستون‌های تاریخ می‌توانید قالب روز/ماه/سال را تعیین کنید. «پذیرش همه‌ی پیشنهادها» همه را یک‌جا تأیید می‌کند.', en: 'Check the target field for each column, or choose "— Ignore —". Yellow or red mappings are low-confidence and need the "Confirm mapping" tick. For date columns you can set the day/month/year order. "Accept all suggestions" confirms them all at once.' } },
          { label: { fa: 'روابط بین فایل‌ها', en: 'Relationships' }, text: { fa: 'رکوردهای وابسته (مثلاً تخصیص خودرو) با شناسه‌هایی مثل پلاک به رکوردهای موجود یا ردیف‌های همین ورود وصل می‌شوند. اگر رکورد مرتبط به‌طور یکتا پیدا نشود، رابطه‌ی حدسی ساخته نمی‌شود و ردیف «نیاز به بررسی» می‌شود.', en: 'Dependent records (for example vehicle assignments) are linked by identifiers such as plates to existing records or rows in this import. If no single match is found, nothing is guessed and the row is marked "Needs review".' } },
          { label: { fa: 'بررسی اطلاعات', en: 'Check data' }, text: { fa: 'خلاصه‌ی ردیف‌های معتبر، نامعتبر، تکراری و نیازمند بررسی نمایش داده می‌شود. «دریافت گزارش خطاها (با شماره‌ی برگه و ردیف)» فایل خطاها را دانلود می‌کند.', en: 'Shows counts of valid, invalid, duplicate and needs-review rows. "Download error report (with worksheet and row numbers)" downloads the errors.' } },
          { label: { fa: 'پیش‌نمایش ردیف‌ها', en: 'Preview records' }, text: { fa: 'ردیف‌های هر برگه را با فیلتر «وضعیت» ببینید. روی هر خانه (مثلاً خانه‌ی قرمز خطادار) بزنید تا در پنجره‌ی «اصلاح مقدار» آن را درست کنید؛ مقدار جدید دوباره روی سرور بررسی می‌شود. با «کنار گذاشتن این ردیف (وارد نمی‌شود)» ردیف تکراری را حذف و با «بازگرداندن ردیف» برگردانید.', en: 'Browse each worksheet\'s rows with the "Status" filter. Click any cell (for example a red one with an error) to fix it in the "Correct value" window; the new value is checked again on the server. "Skip this row (it will not be imported)" leaves a row out and "Restore row" brings it back.' } },
          { label: { fa: 'تأیید ورود', en: 'Confirm import' }, text: { fa: 'خلاصه‌ی رکوردهایی که ذخیره می‌شوند نمایش داده می‌شود. همه‌ی ردیف‌های معتبر یک‌جا و به ترتیب وابستگی ذخیره می‌شوند؛ اگر وسط کار خطایی رخ دهد هیچ رکوردی ذخیره نمی‌شود.', en: 'Shows a summary of what will be saved. All valid rows are saved together in dependency order; if anything fails midway, no record is saved.' } },
          { label: { fa: 'نتیجه', en: 'Result' }, text: { fa: 'تعداد رکوردهای ثبت‌شده برای هر برگه، یا پیام ناموفق بودن ورود، نمایش داده می‌شود.', en: 'Shows how many records were saved per worksheet, or that the import failed.' } },
        ],
      },
      {
        kind: 'buttons',
        title: { fa: 'دکمه‌ها', en: 'Buttons' },
        items: [
          { label: { fa: 'بررسی فایل‌ها / پیشنهاد نگاشت / نگاشت ستون‌ها / بررسی روابط / بررسی اطلاعات / پیش‌نمایش ردیف‌ها / ادامه به تأیید', en: 'Inspect files / Suggest mappings / Map columns / Check relationships / Check data / Preview records / Continue to confirmation' }, text: { fa: 'دکمه‌ی اصلی پایین صفحه که نامش در هر مرحله عوض می‌شود و شما را به مرحله‌ی بعد می‌برد. تا کارهای الزامی همان مرحله تمام نشود (مثلاً تأیید نوع برگه یا نگاشت فیلدهای الزامی) فعال نمی‌شود.', en: 'The main button at the bottom; its name changes per step and it moves you to the next step. It stays disabled until the step\'s required work is done, such as confirming sheet types or mapping required fields.' } },
          { label: { fa: 'قبلی', en: 'Previous' }, text: { fa: 'به مرحله‌ی قبل برمی‌گردد بدون این‌که چیزی پاک شود.', en: 'Goes back one step without losing anything.' } },
          { label: { fa: 'لغو ورود', en: 'Cancel import' }, text: { fa: 'پس از تأیید، جلسه را می‌بندد و فایل‌های بارگذاری‌شده را حذف می‌کند. هیچ اطلاعاتی ذخیره نمی‌شود.', en: 'After you confirm, closes the session and deletes the uploaded files. No data is saved.' } },
          { label: { fa: 'ذخیره به‌عنوان قالب', en: 'Save as template' }, text: { fa: 'در مرحله‌ی نگاشت، پس از وارد کردن «نام قالب نگاشت»، نگاشت این برگه را ذخیره می‌کند تا فایل بعدی با همین ستون‌ها خودکار نگاشت شود. تا همه‌ی نگاشت‌ها تأیید نشوند فعال نمی‌شود.', en: 'In the mapping step, after you enter a "Mapping template name", saves this sheet\'s mapping so the next file with the same columns is mapped automatically. Disabled until all mappings are confirmed.' } },
          { label: { fa: 'تأیید و ذخیره', en: 'Confirm & save' }, text: { fa: 'در مرحله‌ی تأیید، پس از یک پرسش نهایی همه‌ی رکوردها را ذخیره می‌کند. این کار خودکار قابل بازگشت نیست. تکرار تصادفی درخواست (مثلاً به‌خاطر قطعی شبکه) ورود دوباره انجام نمی‌دهد.', en: 'In the confirm step, saves all records after a final prompt. This cannot be undone automatically. Repeating the request by accident (for example after a network drop) does not import twice.' } },
          { label: { fa: 'ورود جدید', en: 'New import' }, text: { fa: 'پس از پایان، دستیار را برای یک ورود تازه از ابتدا آماده می‌کند.', en: 'After finishing, resets the assistant for a fresh import.' } },
        ],
      },
    ],
    keywords: { fa: ['اکسل', 'هوش مصنوعی', 'نگاشت', 'چند فایل'], en: ['excel', 'ai', 'mapping', 'multiple files', 'bulk import'] },
  },
  {
    id: 'document-assistant',
    group: 'import',
    paths: [],
    title: { fa: 'دستیار هوش مصنوعی اسناد', en: 'AI document assistant' },
    summary: {
      fa: 'دکمه‌ی «دستیار هوش مصنوعی» پایین صفحه پنجره‌ای باز می‌کند که تصویر یا PDF یک سند (گواهینامه، کارت یا سند خودرو، بیمه‌نامه، برگ معاینه فنی یا فاکتور) را می‌خواند، نوع سند و مقادیرش را پیشنهاد می‌دهد و پس از بازبینی شما آن را به رکورد درست پیوست می‌کند.',
      en: 'The "AI assistant" button at the bottom of the screen opens a window that reads an image or PDF of a document (licence, vehicle card or deed, insurance policy, inspection sheet or invoice), suggests its type and values, and after your review attaches it to the right record.',
    },
    sections: [
      {
        kind: 'steps',
        title: { fa: 'مراحل', en: 'Steps' },
        items: [
          { label: { fa: 'انتخاب فایل', en: 'Select file' }, text: { fa: 'یک تصویر JPG، PNG یا WebP یا یک PDF انتخاب کنید. خواندن سند ممکن است تا یک دقیقه طول بکشد.', en: 'Choose a JPG, PNG or WebP image or a PDF. Reading can take up to a minute.' } },
          { label: { fa: 'نوع سند', en: 'Document type' }, text: { fa: 'نوعی که دستیار تشخیص داده نمایش داده می‌شود. اگر اشتباه است یا تشخیص داده نشده، نوع درست را انتخاب کنید تا فیلدها عوض شوند.', en: 'Shows the type the assistant detected. If it is wrong or missing, pick the right one and the fields change to match.' } },
          { label: { fa: 'فیلدهای سند', en: 'Document fields' }, text: { fa: 'مقادیر خوانده‌شده کنار تصویر سند نمایش داده می‌شوند تا مقایسه کنید. فیلدی که دستیار درباره‌اش مطمئن نیست یا فیلد الزامیِ خالی با کادر نارنجی و یک سؤال مشخص می‌شود. اگر خوانش دیگری هم ممکن باشد، چیپ «یا: …» را بزنید تا جایگزین شود.', en: 'Read values are shown next to the document image so you can compare. Fields the assistant is unsure of, and empty required fields, get an orange frame and a question. If another reading is possible, click the "or: …" chip to use it.' } },
          { label: { fa: 'ثبت در برنامه', en: 'File in the app' }, text: { fa: 'در «بخش» محل ثبت سند (مثلاً خودروها یا سوخت‌گیری‌ها) و در «رکورد» رکورد مقصد را انتخاب کنید. دستیار رکورد مطابق را از روی پلاک، کد ملی یا شماره فاکتور پیشنهاد می‌دهد. اگر سند تغییری در مشخصات خودرو یا راننده نشان دهد، با تیک‌ها انتخاب کنید کدام به‌روز شوند.', en: 'Under "Section" choose where the document belongs (for example vehicles or fuel records) and under "Record" the target record. The assistant suggests a match by plate, national ID or invoice number. If the document shows changed vehicle or driver details, tick the ones to update.' } },
        ],
      },
      {
        kind: 'buttons',
        title: { fa: 'دکمه‌ها', en: 'Buttons' },
        items: [
          { label: { fa: 'خواندن با هوش مصنوعی بیرونی', en: 'Read with external AI' }, text: { fa: 'فقط وقتی دیده می‌شود که خوانش داخلی کامل نبوده و سازمان شما خواندن ابری را مجاز کرده است. سند را برای خواندن دقیق‌تر بیرون می‌فرستد؛ فیلدهای خوانده‌شده این‌گونه برچسب «خوانش ابری» می‌گیرند.', en: 'Shown only when the built-in reading was incomplete and your organisation allows cloud reading. Sends the document out for a more accurate read; fields read this way get a "Cloud reading" tag.' } },
          { label: { fa: 'ثبت سوخت‌گیری جدید', en: 'Register new fuel record' }, text: { fa: 'وقتی سند در برنامه ثبت نشده، دکمه‌ای مثل «ایجاد خودروی جدید» یا «ثبت سوخت‌گیری جدید» دیده می‌شود. فرم افزودن همان بخش با مقادیر سند باز می‌شود و پس از ذخیره، سند خودکار پیوست می‌شود.', en: 'When the document is not yet in the app, a button such as "Create new vehicle" or "Register new fuel record" appears. It opens that section\'s add form filled from the document, and the document is attached automatically after you save.' } },
          { label: { fa: 'تأیید و ثبت سند', en: 'Confirm and file document' }, text: { fa: 'سند را به رکورد انتخاب‌شده پیوست می‌کند و تغییرات تیک‌خورده را ذخیره می‌کند. تا نوع سند، بخش و رکورد انتخاب نشوند فعال نمی‌شود.', en: 'Attaches the document to the chosen record and saves the ticked changes. Disabled until a document type, section and record are chosen.' } },
          { label: { fa: 'سند دیگر', en: 'Another document' }, text: { fa: 'پنجره را برای خواندن سند بعدی از ابتدا آماده می‌کند.', en: 'Resets the window to read the next document.' } },
          { label: { fa: 'مشاهده رکورد', en: 'Open record' }, text: { fa: 'پس از ثبت، صفحه‌ی ویرایش رکوردی را که سند به آن پیوست شد باز می‌کند.', en: 'After filing, opens the edit page of the record the document was attached to.' } },
          { label: { fa: 'بستن', en: 'Close' }, text: { fa: 'پنجره را می‌بندد.', en: 'Closes the window.' } },
        ],
      },
      {
        kind: 'tips',
        title: { fa: 'نکته‌ها', en: 'Tips' },
        items: [
          { label: { fa: 'چه کسی دکمه را می‌بیند', en: 'Who sees the button' }, text: { fa: 'دکمه فقط برای کاربرانی نمایش داده می‌شود که اجازه‌ی ثبت یا ویرایش دست‌کم یکی از بخش‌های دارای سند را دارند. اگر اجازه‌ی ثبت در بخش مربوط به سند را نداشته باشید، پیام هشدار می‌بینید.', en: 'The button is shown only to users who can create or edit at least one section that holds documents. If you lack permission for the document\'s section, a warning is shown.' } },
        ],
      },
    ],
    keywords: { fa: ['اسکن', 'رسید', 'گواهینامه', 'بیمه‌نامه', 'OCR'], en: ['scan', 'receipt', 'ocr', 'licence', 'insurance', 'document'] },
  },
];
