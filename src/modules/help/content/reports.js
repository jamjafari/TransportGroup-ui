export default [
  {
    id: 'reports-overview',
    group: 'reports',
    paths: [],
    permission: 'Report.View',
    title: { fa: 'کار با گزارش‌ها', en: 'Working with reports' },
    summary: {
      fa: 'همه‌ی گزارش‌ها از منوی «گزارش‌های ناوگان» و «گزارش‌های مالی» باز می‌شوند و ساختار مشابهی دارند: بخش جستجو، کارت‌های خلاصه، نمودارها و جدول.',
      en: 'All reports open from the Fleet reports and Financial reports menus and share the same layout: a search section, summary cards, charts and a table.',
    },
    sections: [
      {
        kind: 'fields',
        title: { fa: 'فیلترهای جستجو', en: 'Search filters' },
        items: [
          { label: { fa: 'خودرو', en: 'Vehicle' }, text: { fa: 'گزارش را به یک خودرو محدود می‌کند. می‌توانید بخشی از پلاک یا نام را تایپ کنید تا فهرست کوتاه شود.', en: 'Limits the report to one vehicle. Type part of the plate or name to narrow the list.' } },
          { label: { fa: 'راننده', en: 'Driver' }, text: { fa: 'گزارش را به یک راننده محدود می‌کند. همه‌ی گزارش‌ها از این فیلتر استفاده نمی‌کنند؛ توضیح هر گزارش می‌گوید کدام فیلترها اثر دارند.', en: 'Limits the report to one driver. Not every report uses this filter; each report\'s help says which filters apply.' } },
          { label: { fa: 'بازه زمانی', en: 'Date range' }, text: { fa: 'با «از تاریخ» و «تا تاریخ» فقط رکوردهای این بازه نمایش داده می‌شوند. می‌توانید فقط یکی از دو تاریخ را پر کنید.', en: 'With From date and To date, only records in that period are shown. You can fill in just one of the two dates.' } },
          { label: { fa: 'پاک کردن فیلترها', en: 'Clear filters' }, text: { fa: 'همه‌ی فیلترها را خالی می‌کند و گزارش دوباره برای کل داده‌ها بارگذاری می‌شود.', en: 'Empties every filter and reloads the report for all data.' } },
        ],
      },
      {
        kind: 'tips',
        title: { fa: 'نکته‌ها', en: 'Tips' },
        items: [
          { label: { fa: 'اعمال فوری فیلترها', en: 'Filters apply at once' }, text: { fa: 'دکمه‌ی جستجو لازم نیست؛ با تغییر هر فیلتر، کارت‌ها، نمودارها و جدول خودبه‌خود تازه می‌شوند.', en: 'There is no search button: changing any filter refreshes the cards, charts and table right away.' } },
          { label: { fa: 'کارت‌های خلاصه', en: 'Summary cards' }, text: { fa: 'هر کارت یک عدد کلی را نشان می‌دهد. در برخی کارت‌ها درصد، سهم آن مقدار از کل را نشان می‌دهد.', en: 'Each card shows one total. On some cards a percentage shows that value\'s share of the total.' } },
          { label: { fa: 'نمودارها', en: 'Charts' }, text: { fa: 'با بردن نشانگر روی نمودار، مقدار دقیق هر بخش را می‌بینید. با کلیک روی راهنمای نمودار می‌توانید یک سری را پنهان یا آشکار کنید.', en: 'Hover over a chart to see the exact value of each part. Click a legend entry to hide or show that series.' } },
        ],
      },
      {
        kind: 'buttons',
        title: { fa: 'ابزارهای جدول', en: 'Table tools' },
        items: [
          { label: { fa: 'جستجو...', en: 'Search...' }, text: { fa: 'در ردیف‌های همین جدول جستجو می‌کند و فقط ردیف‌های شامل متن واردشده را نگه می‌دارد.', en: 'Searches the rows of this table and keeps only rows that contain the text you type.' } },
          { label: { fa: 'Excel', en: 'Excel' }, text: { fa: 'ردیف‌های صفحه‌ی فعلی جدول را در فایل اکسل ذخیره می‌کند. سرستون‌ها به زبان فعلی برنامه هستند. برای خروجی ردیف‌های بیشتر، تعداد ردیف در هر صفحه را بیشتر کنید.', en: 'Saves the rows on the current table page to an Excel file, with headers in the current app language. To export more rows, increase the rows per page first.' } },
          { label: { fa: 'PDF', en: 'PDF' }, text: { fa: 'ردیف‌های صفحه‌ی فعلی جدول را به PDF می‌برد. لوگو و نام سازمان بالای صفحه چاپ می‌شود و متن PDF فارسی است.', en: 'Exports the rows on the current table page to PDF. Your organization\'s logo and name are printed at the top, and the PDF text is in Persian.' } },
          { label: { fa: 'لغو انتخاب', en: 'Clear selection' }, text: { fa: 'در جدول‌هایی که ردیف‌ها تیک می‌خورند، تعداد ردیف‌های انتخاب‌شده نمایش داده می‌شود و این دکمه همه‌ی تیک‌ها را برمی‌دارد.', en: 'In tables with row checkboxes, the number of selected rows is shown and this button clears all of them.' } },
          { label: { fa: 'مدارک', en: 'Documents' }, text: { fa: 'در ستون «مدارک»، فایل‌هایی را که به همان رکورد پیوست شده‌اند باز می‌کند.', en: 'In the Documents column, opens the files attached to that record.' } },
        ],
      },
    ],
    keywords: { fa: ['خروجی', 'اکسل', 'چاپ', 'فیلتر', 'تاریخ'], en: ['export', 'download', 'print', 'filter', 'xlsx'] },
  },
  {
    id: 'reports-missions',
    group: 'reports',
    paths: ['/reports/missions'],
    permission: 'Report.View',
    title: { fa: 'گزارش مأموریت‌ها', en: 'Mission Report' },
    summary: {
      fa: 'تعداد و وضعیت مأموریت‌ها را نشان می‌دهد و فهرست کامل آن‌ها را با خودرو، راننده و مسیر در اختیار شما می‌گذارد.',
      en: 'Shows how many missions there are and their status, with a full list including vehicle, driver and route.',
    },
    sections: [
      {
        kind: 'fields',
        title: { fa: 'جستجو بر اساس بازه زمانی', en: 'Search by date range' },
        items: [
          { label: { fa: 'خودرو', en: 'Vehicle' }, text: { fa: 'فقط مأموریت‌های این خودرو را نشان می‌دهد.', en: 'Shows only missions of this vehicle.' } },
          { label: { fa: 'راننده', en: 'Driver' }, text: { fa: 'فقط مأموریت‌های این راننده را نشان می‌دهد.', en: 'Shows only missions of this driver.' } },
          { label: { fa: 'بازه زمانی', en: 'Date range' }, text: { fa: 'مأموریت‌ها را بر اساس تاریخ مأموریت محدود می‌کند. کارت‌های خلاصه هم با همین فیلترها حساب می‌شوند.', en: 'Limits missions by mission date. The summary cards are calculated with the same filters.' } },
        ],
      },
      {
        kind: 'tips',
        title: { fa: 'کارت‌های خلاصه', en: 'Summary cards' },
        items: [
          { label: { fa: 'کل مأموریت‌ها', en: 'Total missions' }, text: { fa: 'تعداد همه‌ی مأموریت‌ها در بازه‌ی انتخاب‌شده.', en: 'Number of all missions in the selected range.' } },
          { label: { fa: 'انجام شده', en: 'Done' }, text: { fa: 'مأموریت‌های به پایان رسیده و درصد آن‌ها از کل.', en: 'Finished missions and their share of the total.' } },
          { label: { fa: 'در حال انجام', en: 'In Progress' }, text: { fa: 'مأموریت‌هایی که هنوز در جریان هستند.', en: 'Missions still under way.' } },
          { label: { fa: 'لغو شده', en: 'Cancelled' }, text: { fa: 'مأموریت‌هایی که لغو شده‌اند.', en: 'Missions that were cancelled.' } },
        ],
      },
      {
        kind: 'columns',
        title: { fa: 'ستون‌ها', en: 'Columns' },
        items: [
          { label: { fa: 'شماره ماموریت', en: 'Mission number' }, text: { fa: 'شماره‌ی ثبت مأموریت.', en: 'The mission\'s registration number.' } },
          { label: { fa: 'خودرو', en: 'Vehicle' }, text: { fa: 'پلاک خودروی مأموریت.', en: 'Plate of the mission vehicle.' } },
          { label: { fa: 'راننده', en: 'Driver' }, text: { fa: 'راننده‌ی مأموریت.', en: 'The mission driver.' } },
          { label: { fa: 'مبدا', en: 'Origin' }, text: { fa: 'محل شروع مأموریت.', en: 'Where the mission starts.' } },
          { label: { fa: 'مقصد', en: 'Destination' }, text: { fa: 'محل پایان مأموریت.', en: 'Where the mission ends.' } },
          { label: { fa: 'تاریخ', en: 'Date' }, text: { fa: 'تاریخ مأموریت.', en: 'Mission date.' } },
          { label: { fa: 'وضعیت', en: 'Status' }, text: { fa: 'وضعیت فعلی مأموریت، مثلاً انجام شده یا لغو شده.', en: 'Current mission status, such as Done or Cancelled.' } },
        ],
      },
    ],
    keywords: { fa: ['سفر', 'مسیر'], en: ['trip', 'route'] },
  },
  {
    id: 'reports-drivers',
    group: 'reports',
    paths: ['/reports/drivers'],
    permission: 'Report.View',
    title: { fa: 'گزارش راننده ها', en: 'Driver Report' },
    summary: {
      fa: 'فهرست همه‌ی رانندگان را با تعداد مأموریت و وضعیت هر کدام نشان می‌دهد. این گزارش بخش جستجو ندارد.',
      en: 'Lists all drivers with each driver\'s mission count and status. This report has no search section.',
    },
    sections: [
      {
        kind: 'tips',
        title: { fa: 'کارت‌های خلاصه', en: 'Summary cards' },
        items: [
          { label: { fa: 'کل رانندگان', en: 'Total drivers' }, text: { fa: 'تعداد همه‌ی رانندگان ثبت‌شده.', en: 'Number of all registered drivers.' } },
          { label: { fa: 'فعال', en: 'Active' }, text: { fa: 'رانندگانی که اکنون فعال هستند.', en: 'Drivers who are currently active.' } },
          { label: { fa: 'غیرفعال', en: 'Inactive' }, text: { fa: 'رانندگانی که غیرفعال شده‌اند.', en: 'Drivers who have been deactivated.' } },
        ],
      },
      {
        kind: 'columns',
        title: { fa: 'ستون‌ها', en: 'Columns' },
        items: [
          { label: { fa: 'نام راننده', en: 'Driver name' }, text: { fa: 'نام و نام خانوادگی راننده.', en: 'The driver\'s full name.' } },
          { label: { fa: 'کد ملی', en: 'National ID' }, text: { fa: 'کد ملی راننده.', en: 'The driver\'s national ID.' } },
          { label: { fa: 'موبایل', en: 'Mobile' }, text: { fa: 'شماره‌ی موبایل راننده.', en: 'The driver\'s mobile number.' } },
          { label: { fa: 'گواهینامه', en: 'Licence' }, text: { fa: 'شماره‌ی گواهینامه‌ی رانندگی.', en: 'Driving licence number.' } },
          { label: { fa: 'ماموریت', en: 'Mission' }, text: { fa: 'تعداد مأموریت‌هایی که این راننده انجام داده است.', en: 'How many missions this driver has done.' } },
          { label: { fa: 'وضعیت', en: 'Status' }, text: { fa: 'فعال یا غیرفعال بودن راننده.', en: 'Whether the driver is active or inactive.' } },
          { label: { fa: 'مدارک', en: 'Documents' }, text: { fa: 'مدارک پیوست‌شده‌ی راننده، مثل تصویر گواهینامه، را باز می‌کند.', en: 'Opens the driver\'s attached documents, such as a licence scan.' } },
        ],
      },
    ],
  },
  {
    id: 'reports-vehicles',
    group: 'reports',
    paths: ['/reports/vehicles'],
    permission: 'Report.View',
    title: { fa: 'گزارش خودروها', en: 'Vehicle Report' },
    summary: {
      fa: 'وضعیت همه‌ی خودروهای ناوگان را با راننده‌ی فعلی و آخرین کیلومتر نشان می‌دهد. این گزارش بخش جستجو ندارد.',
      en: 'Shows the status of every fleet vehicle with its current driver and last odometer. This report has no search section.',
    },
    sections: [
      {
        kind: 'tips',
        title: { fa: 'کارت‌های خلاصه', en: 'Summary cards' },
        items: [
          { label: { fa: 'کل خودروها', en: 'Total vehicles' }, text: { fa: 'تعداد همه‌ی خودروهای ثبت‌شده.', en: 'Number of all registered vehicles.' } },
          { label: { fa: 'فعال', en: 'Active' }, text: { fa: 'خودروهای آماده‌ی کار و درصد آن‌ها از کل.', en: 'Vehicles in service and their share of the total.' } },
          { label: { fa: 'در حال تعمیر', en: 'Under Repair' }, text: { fa: 'خودروهایی که در تعمیرگاه هستند.', en: 'Vehicles currently being repaired.' } },
          { label: { fa: 'غیرفعال', en: 'Inactive' }, text: { fa: 'خودروهایی که از کار خارج شده‌اند.', en: 'Vehicles taken out of service.' } },
          { label: { fa: 'فروخته‌شده', en: 'Sold' }, text: { fa: 'خودروهایی که فروخته شده‌اند.', en: 'Vehicles that have been sold.' } },
        ],
      },
      {
        kind: 'columns',
        title: { fa: 'ستون‌ها', en: 'Columns' },
        items: [
          { label: { fa: 'خودرو', en: 'Vehicle' }, text: { fa: 'نام خودرو.', en: 'Vehicle name.' } },
          { label: { fa: 'شماره پلاک', en: 'Plate number' }, text: { fa: 'پلاک خودرو.', en: 'Vehicle plate.' } },
          { label: { fa: 'راننده فعلی', en: 'Current driver' }, text: { fa: 'راننده‌ای که اکنون به خودرو تخصیص داده شده است؛ اگر خالی باشد «—» نمایش داده می‌شود.', en: 'The driver currently assigned to the vehicle; shows "—" if there is none.' } },
          { label: { fa: 'آخرین کیلومتر', en: 'Last odometer' }, text: { fa: 'آخرین کیلومتر ثبت‌شده برای خودرو.', en: 'The latest odometer reading recorded for the vehicle.' } },
          { label: { fa: 'وضعیت', en: 'Status' }, text: { fa: 'فعال، در حال تعمیر، غیرفعال یا فروخته‌شده.', en: 'Active, Under Repair, Inactive or Sold.' } },
          { label: { fa: 'مدارک', en: 'Documents' }, text: { fa: 'مدارک پیوست‌شده‌ی خودرو را باز می‌کند.', en: 'Opens the vehicle\'s attached documents.' } },
        ],
      },
    ],
  },
  {
    id: 'reports-tires',
    group: 'reports',
    paths: ['/reports/tires'],
    permission: 'Report.View',
    title: { fa: 'گزارش تایرها', en: 'Tire Report' },
    summary: {
      fa: 'مشخصات همه‌ی تایرها، خودرویی که هر تایر روی آن نصب است و تاریخچه‌ی جابه‌جایی آن را نشان می‌دهد.',
      en: 'Shows every tire\'s details, the vehicle it is mounted on, and its assignment history.',
    },
    sections: [
      {
        kind: 'fields',
        title: { fa: 'جستجو', en: 'Search' },
        items: [
          { label: { fa: 'خودرو', en: 'Vehicle' }, text: { fa: 'فقط تایرهای مربوط به این خودرو را نشان می‌دهد. کارت‌های خلاصه هم با همین خودرو حساب می‌شوند.', en: 'Shows only tires related to this vehicle. The summary cards use the same vehicle.' } },
          { label: { fa: 'راننده و بازه زمانی', en: 'Driver and date range' }, text: { fa: 'این دو فیلتر در فرم دیده می‌شوند، ولی روی گزارش تایر اثری ندارند.', en: 'These two filters appear on the form but have no effect on the tire report.' } },
        ],
      },
      {
        kind: 'tips',
        title: { fa: 'کارت‌های خلاصه', en: 'Summary cards' },
        items: [
          { label: { fa: 'کل تایرها', en: 'Total tires' }, text: { fa: 'تعداد همه‌ی تایرهای ثبت‌شده.', en: 'Number of all registered tires.' } },
          { label: { fa: 'نصب‌شده روی خودرو', en: 'Mounted on a vehicle' }, text: { fa: 'تایرهایی که اکنون روی خودرو هستند.', en: 'Tires currently on a vehicle.' } },
          { label: { fa: 'در انبار', en: 'In stock' }, text: { fa: 'تایرهای سالمی که روی هیچ خودرویی نصب نیستند.', en: 'Usable tires not mounted on any vehicle.' } },
          { label: { fa: 'غیرفعال', en: 'Inactive' }, text: { fa: 'تایرهایی که از رده خارج شده‌اند.', en: 'Tires that have been retired.' } },
        ],
      },
      {
        kind: 'columns',
        title: { fa: 'ستون‌ها', en: 'Columns' },
        items: [
          { label: { fa: 'برند', en: 'Make' }, text: { fa: 'سازنده‌ی تایر.', en: 'Tire manufacturer.' } },
          { label: { fa: 'مدل', en: 'Model' }, text: { fa: 'مدل تایر.', en: 'Tire model.' } },
          { label: { fa: 'شماره سریال', en: 'Serial number' }, text: { fa: 'شماره‌ی سریال حک‌شده روی تایر.', en: 'The serial number printed on the tire.' } },
          { label: { fa: 'سایز', en: 'Size' }, text: { fa: 'اندازه‌ی تایر.', en: 'Tire size.' } },
          { label: { fa: 'تاریخ خرید', en: 'Purchase date' }, text: { fa: 'تاریخ خرید تایر.', en: 'When the tire was bought.' } },
          { label: { fa: 'خودرو', en: 'Vehicle' }, text: { fa: 'پلاک خودرویی که تایر اکنون روی آن است؛ برای تایر انبار «—» است.', en: 'Plate of the vehicle the tire is on now; "—" for tires in stock.' } },
          { label: { fa: 'موقعیت نصب', en: 'Mounting position' }, text: { fa: 'جای تایر روی خودرو، مثلاً جلو چپ.', en: 'Where the tire sits on the vehicle, for example front left.' } },
          { label: { fa: 'تاریخ نصب', en: 'Installation date' }, text: { fa: 'تاریخ نصب روی خودروی فعلی.', en: 'When it was mounted on the current vehicle.' } },
          { label: { fa: 'کارکرد روی خودرو (KM)', en: 'Distance on vehicle (km)' }, text: { fa: 'کیلومتری که تایر روی خودروی فعلی طی کرده است.', en: 'Kilometres the tire has run on its current vehicle.' } },
          { label: { fa: 'وضعیت', en: 'Status' }, text: { fa: 'نصب‌شده، در انبار یا غیرفعال.', en: 'Mounted, in stock or inactive.' } },
          { label: { fa: 'تاریخچه', en: 'History' }, text: { fa: 'پنجره‌ای باز می‌کند با همه‌ی خودروهایی که این تایر روی آن‌ها بوده است: موقعیت، تاریخ و کیلومتر نصب و خارج کردن. در خروجی اکسل، تعداد تخصیص‌ها چاپ می‌شود.', en: 'Opens a window listing every vehicle the tire has been on, with position, install and removal dates and odometer. In exports it shows the number of assignments.' } },
          { label: { fa: 'مدارک', en: 'Documents' }, text: { fa: 'مدارک پیوست‌شده‌ی تایر، مثل فاکتور خرید، را باز می‌کند.', en: 'Opens the tire\'s attached documents, such as the purchase invoice.' } },
        ],
      },
    ],
    keywords: { fa: ['لاستیک'], en: ['tyre', 'wheel'] },
  },
  {
    id: 'reports-fleet',
    group: 'reports',
    paths: ['/reports/fleet'],
    permission: 'Report.View',
    title: { fa: 'گزارش ناوگان', en: 'Fleet Report' },
    summary: {
      fa: 'نمای کلی ناوگان در یک صفحه: تعداد خودروها بر اساس وضعیت، شاخص‌های بهره‌وری، هزینه‌ها، هشدارها و سه نمودار.',
      en: 'A one-page overview of the fleet: vehicles by status, efficiency indicators, costs, alerts and three charts.',
    },
    sections: [
      {
        kind: 'fields',
        title: { fa: 'جستجو', en: 'Search' },
        items: [
          { label: { fa: 'بازه زمانی', en: 'Date range' }, text: { fa: 'همه‌ی ارقام صفحه برای این بازه حساب می‌شوند. فیلترهای خودرو و راننده در این گزارش اثری ندارند.', en: 'Every figure on the page is calculated for this period. The vehicle and driver filters have no effect on this report.' } },
        ],
      },
      {
        kind: 'tips',
        title: { fa: 'کارت‌ها', en: 'Cards' },
        items: [
          { label: { fa: 'خلاصه', en: 'Summary' }, text: { fa: 'کل خودروها و تعداد خودروهای فعال، در تعمیر و غیرفعال با درصد هر کدام.', en: 'Total vehicles and how many are active, under repair and inactive, each with its percentage.' } },
          { label: { fa: 'ضریب بهره‌وری', en: 'Efficiency ratio' }, text: { fa: 'درصد استفاده‌ی واقعی از خودروها در بازه.', en: 'Percentage of how much the vehicles were actually used in the period.' } },
          { label: { fa: 'آماده به کار', en: 'Available' }, text: { fa: 'درصد خودروهایی که آماده‌ی کار بوده‌اند.', en: 'Percentage of vehicles that were ready for work.' } },
          { label: { fa: 'میانگین مصرف', en: 'Average consumption' }, text: { fa: 'میانگین سوخت مصرفی به لیتر.', en: 'Average fuel used, in litres.' } },
          { label: { fa: 'میانگین کارکرد', en: 'Average odometer' }, text: { fa: 'میانگین کیلومتر طی‌شده‌ی خودروها.', en: 'Average kilometres driven per vehicle.' } },
          { label: { fa: 'هزینه در هر 1000 کیلومتر', en: 'Cost per 1,000 km' }, text: { fa: 'هزینه‌ی ناوگان به ازای هر هزار کیلومتر.', en: 'Fleet cost for every thousand kilometres.' } },
          { label: { fa: 'وضعیت مالی', en: 'Financial status' }, text: { fa: 'سه کارت «هزینه سوخت»، «هزینه‌های جاری» و «هزینه هر خودرو» برای بازه‌ی انتخاب‌شده.', en: 'Three cards, Fuel Cost, Current expenses and Cost per vehicle, for the selected period.' } },
          { label: { fa: 'هشدارها', en: 'Warning' }, text: { fa: 'فقط وقتی موردی وجود داشته باشد نمایش داده می‌شود: «بیمه منقضی»، «سرویس ضروری» و «سرویس بحرانی» با تعداد موارد.', en: 'Shown only when there is something to report: Expired insurance, Service required and Critical service, with the number of items.' } },
        ],
      },
      {
        kind: 'tips',
        title: { fa: 'نمودارها', en: 'Charts' },
        items: [
          { label: { fa: 'وضعیت ناوگان', en: 'Fleet Status' }, text: { fa: 'نمودار دایره‌ای سهم هر وضعیت از کل خودروها.', en: 'Pie chart of each status\'s share of all vehicles.' } },
          { label: { fa: 'روند مصرف سوخت', en: 'Fuel Consumption Trend' }, text: { fa: 'نمودار خطی مصرف سوخت در طول زمان.', en: 'Line chart of fuel use over time.' } },
          { label: { fa: 'توزیع هزینه‌ها', en: 'Expense Distribution' }, text: { fa: 'نمودار ستونی هزینه‌ها به تفکیک دسته.', en: 'Bar chart of costs by category.' } },
        ],
      },
    ],
  },
  {
    id: 'reports-inspection',
    group: 'reports',
    paths: ['/reports/inspection'],
    permission: 'Report.View',
    title: { fa: 'گزارش معاینه فنی', en: 'Technical Inspection Report' },
    summary: {
      fa: 'وضعیت برگه‌های معاینه فنی خودروها را نشان می‌دهد تا معاینه‌های منقضی یا نزدیک به انقضا را زود ببینید. عنوان بالای این صفحه فعلاً «گزارش بیمه» نوشته شده است.',
      en: 'Shows the status of vehicles\' technical inspection certificates so you can spot expired or expiring ones early. The heading on this page currently reads "Insurance Report".',
    },
    sections: [
      {
        kind: 'fields',
        title: { fa: 'جستجو', en: 'Search' },
        items: [
          { label: { fa: 'خودرو', en: 'Vehicle' }, text: { fa: 'فقط معاینه‌های این خودرو را نشان می‌دهد. فیلترهای راننده و بازه زمانی در این گزارش اثری ندارند.', en: 'Shows only this vehicle\'s inspections. The driver and date range filters have no effect here.' } },
        ],
      },
      {
        kind: 'tips',
        title: { fa: 'کارت‌های خلاصه', en: 'Summary cards' },
        items: [
          { label: { fa: 'کل معاینه فنیها', en: 'Total inspections' }, text: { fa: 'تعداد همه‌ی معاینه‌های ثبت‌شده.', en: 'Number of all recorded inspections.' } },
          { label: { fa: 'معتبر', en: 'Valid' }, text: { fa: 'معاینه‌هایی که هنوز اعتبار دارند.', en: 'Inspections that are still valid.' } },
          { label: { fa: 'نزدیک به انقضا (۱۵ روز)', en: 'Expiring soon (15 days)' }, text: { fa: 'معاینه‌هایی که تا ۱۵ روز دیگر منقضی می‌شوند.', en: 'Inspections that expire within 15 days.' } },
          { label: { fa: 'منقضی‌شده', en: 'Expired' }, text: { fa: 'معاینه‌هایی که تاریخشان گذشته است.', en: 'Inspections whose date has passed.' } },
        ],
      },
      {
        kind: 'columns',
        title: { fa: 'ستون‌ها', en: 'Columns' },
        items: [
          { label: { fa: 'خودرو', en: 'Vehicle' }, text: { fa: 'پلاک خودرو.', en: 'Vehicle plate.' } },
          { label: { fa: 'شرکت بیمه', en: 'Insurance company' }, text: { fa: 'در این گزارش، نام مرکز معاینه فنی در این ستون آمده است.', en: 'In this report, this column holds the name of the inspection centre.' } },
          { label: { fa: 'شماره بیمه‌نامه', en: 'Policy number' }, text: { fa: 'در این گزارش، شماره‌ی برگه‌ی معاینه فنی در این ستون آمده است.', en: 'In this report, this column holds the inspection certificate number.' } },
          { label: { fa: 'تاریخ انقضا', en: 'Expiry date' }, text: { fa: 'تاریخ پایان اعتبار معاینه.', en: 'When the inspection stops being valid.' } },
          { label: { fa: 'روز باقی‌مانده', en: 'Days remaining' }, text: { fa: 'روزهای مانده تا انقضا؛ برای موارد گذشته «… روز پیش» نوشته می‌شود. جدول به‌طور پیش‌فرض از کمترین روز مانده مرتب است.', en: 'Days left until expiry; past items show "… days ago". The table is sorted by fewest days left by default.' } },
          { label: { fa: 'تاییدیه', en: 'Certificate' }, text: { fa: 'نتیجه‌ی معاینه: قبول، رد یا مشروط.', en: 'The inspection result: passed, rejected or conditional.' } },
          { label: { fa: 'وضعیت', en: 'Status' }, text: { fa: 'برای معاینه‌ی قبول‌شده، معتبر یا منقضی بودن را نشان می‌دهد؛ معاینه‌ی رد یا مشروط «در انتظار» نمایش داده می‌شود.', en: 'For a passed inspection, shows whether it is valid or expired; rejected or conditional inspections show as pending.' } },
          { label: { fa: 'مدارک', en: 'Documents' }, text: { fa: 'تصویر برگه‌ی معاینه و مدارک پیوست دیگر را باز می‌کند.', en: 'Opens the inspection certificate scan and other attachments.' } },
        ],
      },
    ],
    keywords: { fa: ['معاینه'], en: ['inspection', 'MOT'] },
  },
  {
    id: 'reports-latest-activities',
    group: 'reports',
    paths: [],
    permission: 'Report.View',
    title: { fa: 'گزارش آخرین فعالیت ها', en: 'Latest Activities Report' },
    summary: {
      fa: 'تازه‌ترین رویدادهای ثبت‌شده در سامانه، مثل مأموریت، سوخت‌گیری، هزینه، بیمه و سرویس، را در یک فهرست نشان می‌دهد.',
      en: 'Shows the most recent events recorded in the system, such as missions, refuelling, expenses, insurance and services, in one list.',
    },
    sections: [
      {
        kind: 'fields',
        title: { fa: 'جستجو بر اساس بازه زمانی', en: 'Search by date range' },
        items: [
          { label: { fa: 'بازه زمانی', en: 'Date range' }, text: { fa: 'جدول را به فعالیت‌های این بازه محدود می‌کند. فیلترهای خودرو و راننده روی این جدول اثری ندارند.', en: 'Limits the table to activities in this period. The vehicle and driver filters do not affect this table.' } },
          { label: { fa: 'پاک کردن فیلترها', en: 'Clear filters' }, text: { fa: 'بازه‌ی تاریخ را خالی می‌کند. توجه کنید که کارت‌های خلاصه با تغییر تاریخ تازه نمی‌شوند و همه‌ی فعالیت‌ها را می‌شمارند.', en: 'Empties the date range. Note that the summary cards do not follow date changes and count all activities.' } },
        ],
      },
      {
        kind: 'tips',
        title: { fa: 'کارت‌های خلاصه', en: 'Summary cards' },
        items: [
          { label: { fa: 'کل فعالیت‌ها', en: 'Total activities' }, text: { fa: 'تعداد همه‌ی فعالیت‌ها.', en: 'Number of all activities.' } },
          { label: { fa: 'فعالیت‌های مأموریت', en: 'Mission activities' }, text: { fa: 'فعالیت‌های مربوط به مأموریت‌ها.', en: 'Activities about missions.' } },
          { label: { fa: 'فعالیت‌های سوخت', en: 'Fuel Activities' }, text: { fa: 'سوخت‌گیری‌های ثبت‌شده.', en: 'Recorded refuellings.' } },
          { label: { fa: 'فعالیت‌های هزینه', en: 'Expense activities' }, text: { fa: 'هزینه‌های ثبت‌شده.', en: 'Recorded expenses.' } },
          { label: { fa: 'فعالیت‌های بیمه', en: 'Insurance activities' }, text: { fa: 'رویدادهای مربوط به بیمه‌نامه‌ها.', en: 'Events about insurance policies.' } },
          { label: { fa: 'فعالیت‌های سرویس', en: 'Service activities' }, text: { fa: 'سرویس‌ها و تعمیرات ثبت‌شده.', en: 'Recorded services and repairs.' } },
        ],
      },
      {
        kind: 'columns',
        title: { fa: 'ستون‌ها', en: 'Columns' },
        items: [
          { label: { fa: 'عنوان', en: 'Title' }, text: { fa: 'شرح کوتاه فعالیت.', en: 'A short description of the activity.' } },
          { label: { fa: 'نوع', en: 'Type' }, text: { fa: 'بخشی که فعالیت به آن مربوط است، مثل مأموریت یا سوخت.', en: 'The area the activity belongs to, such as mission or fuel.' } },
          { label: { fa: 'کاربر', en: 'User' }, text: { fa: 'کاربری که فعالیت را ثبت کرده است.', en: 'The user who recorded it.' } },
          { label: { fa: 'راننده', en: 'Driver' }, text: { fa: 'راننده‌ی مربوط، اگر باشد.', en: 'The related driver, if any.' } },
          { label: { fa: 'خودرو', en: 'Vehicle' }, text: { fa: 'پلاک خودروی مربوط.', en: 'Plate of the related vehicle.' } },
          { label: { fa: 'ماموریت', en: 'Mission' }, text: { fa: 'شماره‌ی مأموریت مربوط، اگر باشد.', en: 'The related mission number, if any.' } },
          { label: { fa: 'وضعیت', en: 'Status' }, text: { fa: 'وضعیت رکورد مربوط.', en: 'Status of the related record.' } },
          { label: { fa: 'تاریخ', en: 'Date' }, text: { fa: 'تاریخ فعالیت.', en: 'Activity date.' } },
          { label: { fa: 'زمان', en: 'Time' }, text: { fa: 'ساعت فعالیت.', en: 'Activity time.' } },
        ],
      },
    ],
  },
  {
    id: 'reports-financial',
    group: 'reports',
    paths: ['/reports/financial'],
    permission: 'Report.View',
    title: { fa: 'گزارش مالی', en: 'Financial Report' },
    summary: {
      fa: 'جمع هزینه‌های ناوگان، سهم سوخت، روند ماهانه و فهرست همه‌ی هزینه‌های ثبت‌شده را نشان می‌دهد.',
      en: 'Shows total fleet costs, the fuel share, the monthly trend and a list of every recorded expense.',
    },
    sections: [
      {
        kind: 'fields',
        title: { fa: 'جستجو', en: 'Search' },
        items: [
          { label: { fa: 'خودرو', en: 'Vehicle' }, text: { fa: 'فقط هزینه‌های این خودرو را حساب می‌کند.', en: 'Counts only this vehicle\'s costs.' } },
          { label: { fa: 'بازه زمانی', en: 'Date range' }, text: { fa: 'هزینه‌ها را بر اساس تاریخ هزینه محدود می‌کند. فیلتر راننده در این گزارش اثری ندارد.', en: 'Limits costs by expense date. The driver filter has no effect on this report.' } },
        ],
      },
      {
        kind: 'tips',
        title: { fa: 'کارت‌ها', en: 'Cards' },
        items: [
          { label: { fa: 'کل هزینه‌ها', en: 'Total expenses' }, text: { fa: 'جمع سوخت و سایر هزینه‌ها.', en: 'Fuel plus all other costs.' } },
          { label: { fa: 'هزینه‌های سوخت', en: 'Fuel costs' }, text: { fa: 'جمع مبالغ سوخت‌گیری.', en: 'Total paid for refuelling.' } },
          { label: { fa: 'سایر هزینه‌ها', en: 'Other expenses' }, text: { fa: 'جمع هزینه‌های غیر از سوخت.', en: 'Total of non-fuel costs.' } },
          { label: { fa: 'میانگین هزینه برای هر خودرو', en: 'Average cost per vehicle' }, text: { fa: 'کل هزینه تقسیم بر تعداد خودروها.', en: 'Total cost divided by the number of vehicles.' } },
          { label: { fa: 'میانگین هزینه ماهانه', en: 'Average monthly cost' }, text: { fa: 'میانگین هزینه در هر ماه از بازه.', en: 'Average cost per month in the period.' } },
          { label: { fa: 'درصد هزینه سوخت به کل هزینه', en: 'Fuel cost as a share of total cost' }, text: { fa: 'چند درصد کل هزینه صرف سوخت شده است.', en: 'What percentage of the total went on fuel.' } },
        ],
      },
      {
        kind: 'tips',
        title: { fa: 'نمودارها', en: 'Charts' },
        items: [
          { label: { fa: 'هزینه های ماهانه', en: 'Monthly Expenses' }, text: { fa: 'روند هزینه در ماه‌های مختلف.', en: 'How costs change month by month.' } },
          { label: { fa: 'هزینه های هر خودرو', en: 'Cost per Vehicle' }, text: { fa: 'نمودار ستونی هزینه‌ی هر خودرو برای مقایسه.', en: 'Bar chart comparing the cost of each vehicle.' } },
          { label: { fa: 'وضعیت هزینه ها', en: 'Expense Breakdown' }, text: { fa: 'نمودار دایره‌ای سهم هر نوع هزینه.', en: 'Pie chart of each expense type\'s share.' } },
        ],
      },
      {
        kind: 'columns',
        title: { fa: 'ستون‌ها', en: 'Columns' },
        items: [
          { label: { fa: 'تاریخ', en: 'Date' }, text: { fa: 'تاریخ هزینه؛ جدول از جدیدترین مرتب است.', en: 'Expense date; the table is sorted newest first.' } },
          { label: { fa: 'نوع هزینه', en: 'Expense Types' }, text: { fa: 'دسته‌ی هزینه، مثل عوارض یا تعمیر.', en: 'The expense category, such as tolls or repairs.' } },
          { label: { fa: 'خودرو', en: 'Vehicle' }, text: { fa: 'پلاک خودروی مربوط.', en: 'Plate of the related vehicle.' } },
          { label: { fa: 'مبلغ', en: 'Amount' }, text: { fa: 'مبلغ پرداختی.', en: 'Amount paid.' } },
          { label: { fa: 'توضیحات', en: 'Notes' }, text: { fa: 'توضیحی که هنگام ثبت نوشته شده است.', en: 'The note entered when the expense was recorded.' } },
          { label: { fa: 'مدارک', en: 'Documents' }, text: { fa: 'فاکتور یا رسید پیوست‌شده را باز می‌کند.', en: 'Opens the attached invoice or receipt.' } },
        ],
      },
    ],
    keywords: { fa: ['هزینه'], en: ['cost', 'expense'] },
  },
  {
    id: 'reports-financial-by-vehicle',
    group: 'reports',
    paths: ['/reports/fbv'],
    permission: 'Report.View',
    title: { fa: 'گزارش مالی بر اساس خودرو', en: 'Financial Report by Vehicle' },
    summary: {
      fa: 'هزینه‌ی سوخت و سرویس هر خودرو را کنار هم می‌گذارد تا پرهزینه‌ترین خودروها را پیدا کنید. این گزارش بخش جستجو ندارد و همه‌ی داده‌ها را نشان می‌دهد.',
      en: 'Puts each vehicle\'s fuel and service costs side by side so you can find the most expensive vehicles. This report has no search section and shows all data.',
    },
    sections: [
      {
        kind: 'tips',
        title: { fa: 'کارت‌ها', en: 'Cards' },
        items: [
          { label: { fa: 'کل هزینه ها', en: 'Total expenses' }, text: { fa: 'جمع همه‌ی هزینه‌های ناوگان.', en: 'Total of all fleet costs.' } },
          { label: { fa: 'هزینه های سوخت', en: 'Fuel costs' }, text: { fa: 'جمع هزینه‌های سوخت.', en: 'Total fuel cost.' } },
          { label: { fa: 'هزینه های کل سرویس ها', en: 'Total service costs' }, text: { fa: 'جمع هزینه‌های غیر سوخت، مثل سرویس و تعمیر.', en: 'Total of non-fuel costs such as services and repairs.' } },
          { label: { fa: 'تعداد تراکنش ها', en: 'Transaction count' }, text: { fa: 'تعداد هزینه‌های ثبت‌شده.', en: 'Number of recorded expenses.' } },
          { label: { fa: 'میانگین هزینه در هر مأموریت', en: 'Average cost per mission' }, text: { fa: 'کل هزینه تقسیم بر تعداد مأموریت‌ها. کارت «میانگین هزینه برای هر خودرو» هم کنار آن است.', en: 'Total cost divided by the number of missions. The Average cost per vehicle card sits next to it.' } },
          { label: { fa: 'پرهزینه‌ترین خودرو', en: 'Most expensive vehicle' }, text: { fa: 'خودرویی که بیشترین هزینه را داشته و در کارت بعدی، مبلغ هزینه‌ی آن.', en: 'The vehicle with the highest cost; the next card shows that amount.' } },
        ],
      },
      {
        kind: 'tips',
        title: { fa: 'نمودارها', en: 'Charts' },
        items: [
          { label: { fa: 'وضعیت هزینه به سوخت', en: 'Expenses vs. Fuel' }, text: { fa: 'نمودار دایره‌ای سهم سوخت در برابر سایر هزینه‌ها.', en: 'Pie chart of fuel against other costs.' } },
          { label: { fa: 'هزینه های هر خودرو', en: 'Cost per Vehicle' }, text: { fa: 'نمودار ستونی هزینه‌ی هر خودرو.', en: 'Bar chart of each vehicle\'s cost.' } },
          { label: { fa: 'درصد انواع هزینه', en: 'Expense Type Share' }, text: { fa: 'نمودار دایره‌ای سهم هر نوع هزینه.', en: 'Pie chart of each expense type\'s share.' } },
        ],
      },
      {
        kind: 'columns',
        title: { fa: 'جدول هزینه‌های سرویس و سوخت', en: 'Service and fuel costs table' },
        items: [
          { label: { fa: 'نام خودرو', en: 'Vehicle name' }, text: { fa: 'هر ردیف یک خودرو است. این جدول دکمه‌ی خروجی ندارد.', en: 'Each row is one vehicle. This table has no export buttons.' } },
          { label: { fa: 'هزینه سوخت', en: 'Fuel Cost' }, text: { fa: 'جمع سوخت این خودرو.', en: 'This vehicle\'s total fuel cost.' } },
          { label: { fa: 'هزینه های سرویس', en: 'Service costs' }, text: { fa: 'جمع هزینه‌های غیر سوخت این خودرو.', en: 'This vehicle\'s total non-fuel cost.' } },
          { label: { fa: 'کل هزینه ها', en: 'Total expenses' }, text: { fa: 'جمع دو ستون قبل.', en: 'The sum of the two previous columns.' } },
          { label: { fa: 'تعداد ماموریت', en: 'Number of missions' }, text: { fa: 'تعداد مأموریت‌های این خودرو.', en: 'How many missions this vehicle did.' } },
        ],
      },
      {
        kind: 'columns',
        title: { fa: 'جدول تراکنش ها', en: 'Transactions table' },
        items: [
          { label: { fa: 'تاریخ', en: 'Date' }, text: { fa: 'تاریخ هزینه؛ از جدیدترین مرتب است.', en: 'Expense date, newest first.' } },
          { label: { fa: 'نوع هزینه', en: 'Expense Types' }, text: { fa: 'دسته‌ی هزینه.', en: 'Expense category.' } },
          { label: { fa: 'خودرو', en: 'Vehicle' }, text: { fa: 'پلاک خودرو.', en: 'Vehicle plate.' } },
          { label: { fa: 'مبلغ', en: 'Amount' }, text: { fa: 'مبلغ هزینه.', en: 'Expense amount.' } },
          { label: { fa: 'توضیحات', en: 'Notes' }, text: { fa: 'توضیح ثبت‌شده.', en: 'The recorded note.' } },
          { label: { fa: 'وضعیت', en: 'Status' }, text: { fa: 'وضعیت تأیید هزینه.', en: 'The expense\'s approval status.' } },
        ],
      },
    ],
  },
  {
    id: 'reports-fuel-cost',
    group: 'reports',
    paths: ['/reports/fuelcost'],
    permission: 'Report.View',
    title: { fa: 'گزارش مالی سوخت', en: 'Fuel Financial Report' },
    summary: {
      fa: 'میزان سوخت مصرفی، مبالغ پرداختی، سهم هر خودرو از هزینه‌ی سوخت و بهره‌وری سوخت خودروها را نشان می‌دهد.',
      en: 'Shows fuel used, amounts paid, each vehicle\'s share of fuel cost and vehicle fuel efficiency.',
    },
    sections: [
      {
        kind: 'fields',
        title: { fa: 'جستجو', en: 'Search' },
        items: [
          { label: { fa: 'خودرو', en: 'Vehicle' }, text: { fa: 'فقط سوخت‌گیری‌های این خودرو را حساب می‌کند.', en: 'Counts only this vehicle\'s refuellings.' } },
          { label: { fa: 'بازه زمانی', en: 'Date range' }, text: { fa: 'سوخت‌گیری‌ها را بر اساس تاریخ محدود می‌کند. فیلتر راننده در این گزارش اثری ندارد.', en: 'Limits refuellings by date. The driver filter has no effect on this report.' } },
        ],
      },
      {
        kind: 'tips',
        title: { fa: 'کارت‌های خلاصه', en: 'Summary cards' },
        items: [
          { label: { fa: 'کل سوخت مصرف شده', en: 'Total fuel consumed' }, text: { fa: 'جمع لیتر سوخت‌گیری‌ها.', en: 'Total litres refuelled.' } },
          { label: { fa: 'کل پرداختی‌های سوخت', en: 'Total fuel payments' }, text: { fa: 'جمع مبالغ پرداخت‌شده برای سوخت.', en: 'Total amount paid for fuel.' } },
          { label: { fa: 'میانگین مصرف سوخت در هر ماه', en: 'Average monthly fuel consumption' }, text: { fa: 'میانگین لیتر سوخت در هر ماه.', en: 'Average litres per month.' } },
          { label: { fa: 'میانگین هزینه سوخت در هر ماه', en: 'Average monthly fuel cost' }, text: { fa: 'میانگین مبلغ سوخت در هر ماه.', en: 'Average fuel spend per month.' } },
          { label: { fa: 'تعداد تراکنش‌های سوخت', en: 'Fuel transaction count' }, text: { fa: 'تعداد دفعات سوخت‌گیری.', en: 'Number of refuellings.' } },
        ],
      },
      {
        kind: 'tips',
        title: { fa: 'نمودارها', en: 'Charts' },
        items: [
          { label: { fa: 'سهم هزینه سوخت خودروها', en: 'Vehicle share of fuel cost' }, text: { fa: 'نمودار دایره‌ای؛ هر بخش درصد یک خودرو از کل هزینه‌ی سوخت ناوگان است.', en: 'Pie chart; each slice is one vehicle\'s percentage of the fleet\'s total fuel cost.' } },
          { label: { fa: 'بهره‌وری سوخت خودروها', en: 'Vehicle fuel efficiency' }, text: { fa: 'نمودار ستونی کیلومتر به ازای هر لیتر برای هر خودرو؛ ستون بلندتر یعنی مصرف بهتر.', en: 'Bar chart of kilometres per litre for each vehicle; a taller bar means better economy.' } },
        ],
      },
      {
        kind: 'columns',
        title: { fa: 'ستون‌های جدول هزینه‌های سوخت', en: 'Fuel costs table columns' },
        items: [
          { label: { fa: 'خودرو', en: 'Vehicle' }, text: { fa: 'پلاک خودرو.', en: 'Vehicle plate.' } },
          { label: { fa: 'تاریخ سوخت‌گیری', en: 'Refuelling date' }, text: { fa: 'تاریخ سوخت‌گیری؛ از جدیدترین مرتب است.', en: 'Refuelling date, newest first.' } },
          { label: { fa: 'قیمت واحد', en: 'Unit price' }, text: { fa: 'قیمت هر لیتر.', en: 'Price per litre.' } },
          { label: { fa: 'مقدار سوخت‌گیری (لیتر)', en: 'Quantity (litres)' }, text: { fa: 'لیتر سوخت‌گیری‌شده.', en: 'Litres filled.' } },
          { label: { fa: 'هزینه پرداختی', en: 'Amount paid' }, text: { fa: 'مبلغ کل این سوخت‌گیری.', en: 'Total amount for this refuelling.' } },
          { label: { fa: 'کیلومتر در سوخت‌گیری', en: 'Odometer at refuelling' }, text: { fa: 'کیلومترشمار خودرو هنگام سوخت‌گیری.', en: 'The odometer reading when refuelling.' } },
          { label: { fa: 'جایگاه', en: 'Station' }, text: { fa: 'جایگاه سوخت.', en: 'Fuel station.' } },
          { label: { fa: 'مدارک', en: 'Documents' }, text: { fa: 'رسید یا فاکتور سوخت‌گیری را باز می‌کند.', en: 'Opens the refuelling receipt or invoice.' } },
        ],
      },
    ],
    keywords: { fa: ['بنزین', 'گازوئیل'], en: ['petrol', 'diesel', 'gas'] },
  },
  {
    id: 'reports-fuel-cost-date',
    group: 'reports',
    paths: ['/reports/fuelcost-date'],
    permission: 'Report.View',
    title: { fa: 'گزارش سوخت (بازه زمانی)', en: 'Fuel Report (date range)' },
    summary: {
      fa: 'فهرست سوخت‌گیری‌ها را برای بازه‌ای که انتخاب می‌کنید، همراه با راننده و جایگاه، نشان می‌دهد. این صفحه کارت خلاصه و نمودار ندارد.',
      en: 'Lists refuellings for the period you choose, with driver and station. This page has no summary cards or charts.',
    },
    sections: [
      {
        kind: 'fields',
        title: { fa: 'جستجو بر اساس بازه زمانی', en: 'Search by date range' },
        items: [
          { label: { fa: 'خودرو', en: 'Vehicle' }, text: { fa: 'فقط سوخت‌گیری‌های این خودرو.', en: 'Only this vehicle\'s refuellings.' } },
          { label: { fa: 'راننده', en: 'Driver' }, text: { fa: 'فقط سوخت‌گیری‌های این راننده.', en: 'Only this driver\'s refuellings.' } },
          { label: { fa: 'بازه زمانی', en: 'Date range' }, text: { fa: 'سوخت‌گیری‌ها را بر اساس تاریخ سوخت‌گیری محدود می‌کند.', en: 'Limits refuellings by refuelling date.' } },
        ],
      },
      {
        kind: 'columns',
        title: { fa: 'ستون‌ها', en: 'Columns' },
        items: [
          { label: { fa: 'تاریخ', en: 'Date' }, text: { fa: 'تاریخ سوخت‌گیری.', en: 'Refuelling date.' } },
          { label: { fa: 'خودرو', en: 'Vehicle' }, text: { fa: 'خودروی سوخت‌گیری‌شده.', en: 'The vehicle that was refuelled.' } },
          { label: { fa: 'نام راننده', en: 'Driver name' }, text: { fa: 'راننده‌ای که سوخت‌گیری کرده است.', en: 'The driver who refuelled.' } },
          { label: { fa: 'هزینه واحد', en: 'Unit cost' }, text: { fa: 'قیمت هر لیتر.', en: 'Price per litre.' } },
          { label: { fa: 'مبلغ', en: 'Amount' }, text: { fa: 'مبلغ کل سوخت‌گیری.', en: 'Total amount of the refuelling.' } },
          { label: { fa: 'مقدار سوخت (لیتر)', en: 'Fuel quantity (litres)' }, text: { fa: 'لیتر سوخت‌گیری‌شده.', en: 'Litres filled.' } },
          { label: { fa: 'نام جایگاه', en: 'Station name' }, text: { fa: 'جایگاه سوخت.', en: 'Fuel station.' } },
        ],
      },
    ],
  },
  {
    id: 'reports-financial-date',
    group: 'reports',
    paths: ['/reports/financial-date'],
    permission: 'Report.View',
    title: { fa: 'گزارش مالی (بازه زمانی)', en: 'Financial Report (date range)' },
    summary: {
      fa: 'هزینه‌های ثبت‌شده در بازه‌ی انتخابی را همراه با وضعیت تأییدشان نشان می‌دهد.',
      en: 'Shows expenses recorded in the chosen period together with their approval status.',
    },
    sections: [
      {
        kind: 'fields',
        title: { fa: 'جستجو بر اساس بازه زمانی', en: 'Search by date range' },
        items: [
          { label: { fa: 'خودرو', en: 'Vehicle' }, text: { fa: 'فقط هزینه‌های این خودرو.', en: 'Only this vehicle\'s expenses.' } },
          { label: { fa: 'بازه زمانی', en: 'Date range' }, text: { fa: 'هزینه‌ها را بر اساس تاریخ هزینه محدود می‌کند. فیلتر راننده در این گزارش اثری ندارد.', en: 'Limits expenses by expense date. The driver filter has no effect on this report.' } },
        ],
      },
      {
        kind: 'tips',
        title: { fa: 'کارت‌های خلاصه', en: 'Summary cards' },
        items: [
          { label: { fa: 'تعداد هزینه ها', en: 'Expense count' }, text: { fa: 'تعداد همه‌ی هزینه‌های بازه.', en: 'Number of all expenses in the period.' } },
          { label: { fa: 'تعداد هزینه های تایید شده', en: 'Approved expenses' }, text: { fa: 'هزینه‌هایی که تأیید شده‌اند.', en: 'Expenses that were approved.' } },
          { label: { fa: 'تعداد هزینه های رد شده', en: 'Rejected expenses' }, text: { fa: 'هزینه‌هایی که رد شده‌اند.', en: 'Expenses that were rejected.' } },
          { label: { fa: 'تعداد هزینه های در حال رسیدگی', en: 'Expenses under review' }, text: { fa: 'هزینه‌هایی که هنوز منتظر تأیید هستند.', en: 'Expenses still waiting for approval.' } },
        ],
      },
      {
        kind: 'columns',
        title: { fa: 'ستون‌ها', en: 'Columns' },
        items: [
          { label: { fa: 'تاریخ', en: 'Date' }, text: { fa: 'تاریخ هزینه.', en: 'Expense date.' } },
          { label: { fa: 'نوع هزینه', en: 'Expense Types' }, text: { fa: 'دسته‌ی هزینه.', en: 'Expense category.' } },
          { label: { fa: 'خودرو', en: 'Vehicle' }, text: { fa: 'خودروی مربوط.', en: 'The related vehicle.' } },
          { label: { fa: 'مبلغ', en: 'Amount' }, text: { fa: 'مبلغ هزینه.', en: 'Expense amount.' } },
          { label: { fa: 'توضیحات', en: 'Notes' }, text: { fa: 'توضیح ثبت‌شده.', en: 'The recorded note.' } },
          { label: { fa: 'وضعیت', en: 'Status' }, text: { fa: 'تأیید شده، رد شده یا در انتظار تأیید.', en: 'Approved, Rejected or Pending Approval.' } },
        ],
      },
    ],
  },
  {
    id: 'reports-insurance',
    group: 'reports',
    paths: ['/reports/insurance'],
    permission: 'Report.View',
    title: { fa: 'گزارش بیمه', en: 'Insurance Report' },
    summary: {
      fa: 'وضعیت بیمه‌نامه‌های ناوگان را نشان می‌دهد تا بیمه‌های منقضی یا نزدیک به انقضا را به‌موقع تمدید کنید.',
      en: 'Shows the status of fleet insurance policies so you can renew expired or expiring ones on time.',
    },
    sections: [
      {
        kind: 'fields',
        title: { fa: 'جستجو', en: 'Search' },
        items: [
          { label: { fa: 'خودرو', en: 'Vehicle' }, text: { fa: 'فقط بیمه‌نامه‌های این خودرو را نشان می‌دهد. فیلترهای راننده و بازه زمانی در این گزارش اثری ندارند.', en: 'Shows only this vehicle\'s policies. The driver and date range filters have no effect here.' } },
        ],
      },
      {
        kind: 'tips',
        title: { fa: 'کارت‌های خلاصه', en: 'Summary cards' },
        items: [
          { label: { fa: 'کل بیمه‌نامه‌ها', en: 'Total policies' }, text: { fa: 'تعداد همه‌ی بیمه‌نامه‌ها.', en: 'Number of all policies.' } },
          { label: { fa: 'معتبر', en: 'Valid' }, text: { fa: 'بیمه‌نامه‌هایی که اعتبار دارند.', en: 'Policies that are in force.' } },
          { label: { fa: 'نزدیک به انقضا (۱۵ روز)', en: 'Expiring soon (15 days)' }, text: { fa: 'بیمه‌نامه‌هایی که تا ۱۵ روز دیگر تمام می‌شوند.', en: 'Policies that end within 15 days.' } },
          { label: { fa: 'منقضی‌شده', en: 'Expired' }, text: { fa: 'بیمه‌نامه‌هایی که تاریخشان گذشته است.', en: 'Policies whose end date has passed.' } },
        ],
      },
      {
        kind: 'columns',
        title: { fa: 'ستون‌ها', en: 'Columns' },
        items: [
          { label: { fa: 'خودرو', en: 'Vehicle' }, text: { fa: 'پلاک خودروی بیمه‌شده.', en: 'Plate of the insured vehicle.' } },
          { label: { fa: 'شرکت بیمه', en: 'Insurance company' }, text: { fa: 'شرکت صادرکننده‌ی بیمه‌نامه.', en: 'The company that issued the policy.' } },
          { label: { fa: 'نوع بیمه', en: 'Insurance type' }, text: { fa: 'مثلاً شخص ثالث یا بدنه.', en: 'For example third-party or comprehensive.' } },
          { label: { fa: 'شماره بیمه‌نامه', en: 'Policy number' }, text: { fa: 'شماره‌ی بیمه‌نامه.', en: 'The policy number.' } },
          { label: { fa: 'تاریخ انقضا', en: 'Expiry date' }, text: { fa: 'تاریخ پایان بیمه.', en: 'When the policy ends.' } },
          { label: { fa: 'روز باقی‌مانده', en: 'Days remaining' }, text: { fa: 'روزهای مانده تا انقضا؛ برای موارد گذشته «… روز پیش» نوشته می‌شود. جدول از کمترین روز مانده مرتب است.', en: 'Days left until expiry; past items show "… days ago". The table is sorted by fewest days left.' } },
          { label: { fa: 'وضعیت', en: 'Status' }, text: { fa: 'معتبر، نزدیک به انقضا یا منقضی.', en: 'Valid, expiring soon or expired.' } },
          { label: { fa: 'مدارک', en: 'Documents' }, text: { fa: 'تصویر بیمه‌نامه و مدارک پیوست دیگر را باز می‌کند.', en: 'Opens the policy scan and other attachments.' } },
        ],
      },
    ],
    keywords: { fa: ['بیمه‌نامه', 'تمدید'], en: ['policy', 'renewal'] },
  },
  {
    id: 'reports-service',
    group: 'reports',
    paths: ['/reports/service'],
    permission: 'Report.View',
    title: { fa: 'گزارش سرویس', en: 'Service Report' },
    summary: {
      fa: 'تعداد و هزینه‌ی سرویس‌های ناوگان، سرویس‌های معوق و فهرست کامل سرویس‌ها با کیلومتر سرویس بعدی را نشان می‌دهد.',
      en: 'Shows the number and cost of fleet services, overdue services and a full service list with the next service odometer.',
    },
    sections: [
      {
        kind: 'fields',
        title: { fa: 'جستجو', en: 'Search' },
        items: [
          { label: { fa: 'خودرو', en: 'Vehicle' }, text: { fa: 'فقط سرویس‌های این خودرو.', en: 'Only this vehicle\'s services.' } },
          { label: { fa: 'بازه زمانی', en: 'Date range' }, text: { fa: 'سرویس‌ها را بر اساس تاریخ محدود می‌کند. فیلتر راننده در این گزارش اثری ندارد.', en: 'Limits services by date. The driver filter has no effect on this report.' } },
        ],
      },
      {
        kind: 'tips',
        title: { fa: 'کارت‌ها', en: 'Cards' },
        items: [
          { label: { fa: 'کل سرویس‌ها', en: 'Total services' }, text: { fa: 'تعداد سرویس‌های ثبت‌شده.', en: 'Number of recorded services.' } },
          { label: { fa: 'کل هزینه سرویس‌ها', en: 'Total service costs' }, text: { fa: 'جمع هزینه‌ی سرویس‌ها.', en: 'Total cost of services.' } },
          { label: { fa: 'سرویس‌های فعال', en: 'Active services' }, text: { fa: 'سرویس‌هایی که هنوز موعد بعدی‌شان نرسیده است.', en: 'Services whose next due point has not been reached.' } },
          { label: { fa: 'سرویس‌های معوق', en: 'Overdue services' }, text: { fa: 'سرویس‌هایی که موعدشان گذشته و انجام نشده‌اند.', en: 'Services past their due point that have not been done.' } },
          { label: { fa: 'پرهزینه‌ترین خودرو', en: 'Most expensive vehicle' }, text: { fa: 'خودرو با بیشترین هزینه‌ی سرویس و در کارت بعدی، مبلغ آن.', en: 'The vehicle with the highest service cost; the next card shows the amount.' } },
          { label: { fa: 'میانگین هزینه هر خودرو', en: 'Average cost per vehicle' }, text: { fa: 'میانگین هزینه‌ی سرویس هر خودرو. کارت «میانگین هزینه هر سرویس» هم کنار آن است.', en: 'Average service cost per vehicle. The Average cost per service card sits next to it.' } },
        ],
      },
      {
        kind: 'tips',
        title: { fa: 'نمودارها', en: 'Charts' },
        items: [
          { label: { fa: 'وضعیت سرویس‌ها', en: 'Service status' }, text: { fa: 'نمودار دایره‌ای وضعیت فعلی سرویس خودروها.', en: 'Pie chart of the current service status of vehicles.' } },
          { label: { fa: 'هزینه بر اساس نوع سرویس', en: 'Cost by service type' }, text: { fa: 'نمودار ستونی برای مقایسه‌ی هزینه‌ی انواع سرویس.', en: 'Bar chart comparing the cost of each service type.' } },
          { label: { fa: 'هزینه سرویس ماهانه', en: 'Monthly service cost' }, text: { fa: 'نمودار خطی روند هزینه‌ی سرویس در طول سال.', en: 'Line chart of service cost over the year.' } },
        ],
      },
      {
        kind: 'columns',
        title: { fa: 'ستون‌های فهرست سرویس‌ها', en: 'Service list columns' },
        items: [
          { label: { fa: 'پلاک', en: 'Plate number' }, text: { fa: 'پلاک خودرو.', en: 'Vehicle plate.' } },
          { label: { fa: 'نام خودرو', en: 'Vehicle name' }, text: { fa: 'نام خودرو.', en: 'Vehicle name.' } },
          { label: { fa: 'نوع سرویس', en: 'Service Types' }, text: { fa: 'نوع سرویس، مثل تعویض روغن.', en: 'The service type, such as an oil change.' } },
          { label: { fa: 'تاریخ سرویس', en: 'Service date' }, text: { fa: 'تاریخ انجام سرویس.', en: 'When the service was done.' } },
          { label: { fa: 'کیلومتر سرویس', en: 'Service odometer' }, text: { fa: 'کیلومتر خودرو هنگام سرویس.', en: 'Odometer reading at the service.' } },
          { label: { fa: 'کیلومتر بعدی', en: 'Next odometer' }, text: { fa: 'کیلومتری که سرویس بعدی باید انجام شود.', en: 'The odometer at which the next service is due.' } },
          { label: { fa: 'باقی‌مانده', en: 'Remaining' }, text: { fa: 'کیلومتر مانده تا سرویس بعدی.', en: 'Kilometres left until the next service.' } },
          { label: { fa: 'هزینه', en: 'Cost' }, text: { fa: 'مبلغ سرویس.', en: 'Service cost.' } },
          { label: { fa: 'وضعیت', en: 'Status' }, text: { fa: 'وضعیت سرویس، مثلاً فعال یا معوق.', en: 'Service status, for example active or overdue.' } },
          { label: { fa: 'مدارک', en: 'Documents' }, text: { fa: 'فاکتور یا مدارک سرویس را باز می‌کند.', en: 'Opens the service invoice or documents.' } },
        ],
      },
    ],
    keywords: { fa: ['تعمیر', 'روغن'], en: ['maintenance', 'repair'] },
  },
  {
    id: 'reports-activities',
    group: 'reports',
    paths: ['/reports/latest-activities'],
    permission: 'Report.View',
    title: { fa: 'گزارش فعالیت‌ها', en: 'Activity Report' },
    summary: {
      fa: 'تاریخچه‌ی ایجاد، ویرایش و حذف رکوردها را نشان می‌دهد تا ببینید چه کسی، چه زمانی، چه تغییری داده است. این صفحه از منوی «آخرین فعالیت‌ها» باز می‌شود.',
      en: 'Shows the history of records being created, edited and deleted, so you can see who changed what and when. This page opens from the Latest Activities menu item.',
    },
    sections: [
      {
        kind: 'fields',
        title: { fa: 'جستجو', en: 'Search' },
        items: [
          { label: { fa: 'بازه زمانی', en: 'Date range' }, text: { fa: 'فقط فعالیت‌های این بازه را نشان می‌دهد. فیلترهای خودرو و راننده در این گزارش اثری ندارند.', en: 'Shows only activities in this period. The vehicle and driver filters have no effect on this report.' } },
        ],
      },
      {
        kind: 'tips',
        title: { fa: 'کارت‌های خلاصه', en: 'Summary cards' },
        items: [
          { label: { fa: 'کل فعالیت‌ها', en: 'Total activities' }, text: { fa: 'تعداد همه‌ی تغییرات ثبت‌شده در بازه.', en: 'Number of all changes recorded in the period.' } },
          { label: { fa: 'ایجاد', en: 'Create' }, text: { fa: 'تعداد رکوردهای تازه ثبت‌شده.', en: 'Number of new records created.' } },
          { label: { fa: 'ویرایش', en: 'Edit' }, text: { fa: 'تعداد رکوردهای ویرایش‌شده.', en: 'Number of records edited.' } },
          { label: { fa: 'حذف', en: 'Delete' }, text: { fa: 'تعداد رکوردهای حذف‌شده.', en: 'Number of records deleted.' } },
        ],
      },
      {
        kind: 'columns',
        title: { fa: 'ستون‌ها', en: 'Columns' },
        items: [
          { label: { fa: 'نوع عملیات', en: 'Operation Type' }, text: { fa: 'ایجاد، ویرایش یا حذف.', en: 'Create, Edit or Delete.' } },
          { label: { fa: 'دسته', en: 'Category' }, text: { fa: 'بخشی که تغییر کرده است: مأموریت، سوخت‌گیری، هزینه یا سرویس.', en: 'The area that changed: mission, refuelling, expense or service.' } },
          { label: { fa: 'شرح فعالیت', en: 'Activity description' }, text: { fa: 'توضیح کوتاه تغییر.', en: 'A short description of the change.' } },
          { label: { fa: 'کاربر', en: 'User' }, text: { fa: 'کاربری که تغییر را انجام داده است.', en: 'The user who made the change.' } },
          { label: { fa: 'تاریخ', en: 'Date' }, text: { fa: 'تاریخ تغییر؛ جدول از جدیدترین مرتب است.', en: 'Date of the change; the table is sorted newest first.' } },
          { label: { fa: 'ساعت', en: 'Time' }, text: { fa: 'ساعت و دقیقه‌ی تغییر.', en: 'Hour and minute of the change.' } },
        ],
      },
    ],
    keywords: { fa: ['تاریخچه', 'لاگ', 'تغییرات'], en: ['audit', 'log', 'history'] },
  },
  {
    id: 'reports-vehicle-requests',
    group: 'reports',
    paths: ['/reports/vehicle-requests'],
    permission: 'VehicleRequest.Manage',
    feature: 'vehicleRequests',
    title: { fa: 'گزارش درخواست‌های خودرو', en: 'Vehicle Request Report' },
    summary: {
      fa: 'درخواست‌های خودروی همه‌ی کاربران و پاسخ مدیر نقلیه به هر کدام را نشان می‌دهد. فقط مدیر نقلیه به این گزارش دسترسی دارد.',
      en: 'Shows every user\'s vehicle requests and the fleet manager\'s reply to each. Only fleet managers can open this report.',
    },
    sections: [
      {
        kind: 'fields',
        title: { fa: 'جستجو بر اساس بازه زمانی', en: 'Search by date range' },
        items: [
          { label: { fa: 'خودرو', en: 'Vehicle' }, text: { fa: 'فقط درخواست‌های مربوط به این خودرو.', en: 'Only requests for this vehicle.' } },
          { label: { fa: 'راننده', en: 'Driver' }, text: { fa: 'فقط درخواست‌های مربوط به این راننده.', en: 'Only requests involving this driver.' } },
          { label: { fa: 'بازه زمانی', en: 'Date range' }, text: { fa: 'درخواست‌ها را بر اساس تاریخ رفت محدود می‌کند.', en: 'Limits requests by departure date.' } },
        ],
      },
      {
        kind: 'tips',
        title: { fa: 'کارت‌های خلاصه', en: 'Summary cards' },
        items: [
          { label: { fa: 'کل درخواست‌ها', en: 'Total requests' }, text: { fa: 'تعداد همه‌ی درخواست‌ها در بازه.', en: 'Number of all requests in the period.' } },
          { label: { fa: 'در انتظار تایید', en: 'Pending Approval' }, text: { fa: 'درخواست‌هایی که هنوز پاسخ نگرفته‌اند.', en: 'Requests not yet answered.' } },
          { label: { fa: 'تایید شده', en: 'Approved' }, text: { fa: 'درخواست‌هایی که مدیر نقلیه پذیرفته است.', en: 'Requests the fleet manager accepted.' } },
          { label: { fa: 'رد شده', en: 'Rejected' }, text: { fa: 'درخواست‌هایی که رد شده‌اند.', en: 'Requests that were turned down.' } },
          { label: { fa: 'لغو شده', en: 'Cancelled' }, text: { fa: 'درخواست‌هایی که درخواست‌دهنده لغو کرده است.', en: 'Requests the requester cancelled.' } },
        ],
      },
      {
        kind: 'columns',
        title: { fa: 'ستون‌ها', en: 'Columns' },
        items: [
          { label: { fa: 'درخواست‌دهنده', en: 'Requester' }, text: { fa: 'کاربری که خودرو خواسته است.', en: 'The user who asked for a vehicle.' } },
          { label: { fa: 'موضوع', en: 'Subject' }, text: { fa: 'دلیل یا موضوع سفر.', en: 'The reason or subject of the trip.' } },
          { label: { fa: 'مبدا', en: 'Origin' }, text: { fa: 'محل شروع سفر.', en: 'Where the trip starts.' } },
          { label: { fa: 'مقصد', en: 'Destination' }, text: { fa: 'محل مقصد.', en: 'Where the trip goes.' } },
          { label: { fa: 'تاریخ رفت', en: 'Departure date' }, text: { fa: 'تاریخ و در ستون «ساعت رفت»، ساعت حرکت.', en: 'Date of departure; the Departure time column shows the hour.' } },
          { label: { fa: 'تاریخ برگشت', en: 'Return date' }, text: { fa: 'تاریخ و در ستون «ساعت برگشت»، ساعت بازگشت؛ اگر ثبت نشده باشد «—» است.', en: 'Date of return; the Return time column shows the hour. Shows "—" if not given.' } },
          { label: { fa: 'وضعیت', en: 'Status' }, text: { fa: 'در انتظار، تأیید شده، رد شده یا لغو شده.', en: 'Pending, approved, rejected or cancelled.' } },
          { label: { fa: 'پاسخ مدیر نقلیه', en: 'Fleet manager\'s reply' }, text: { fa: 'یادداشتی که مدیر نقلیه هنگام پاسخ نوشته است.', en: 'The note the fleet manager wrote when replying.' } },
        ],
      },
    ],
  },
];
