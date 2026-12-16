// ✅ نمونه‌ی ثبت بارنامه با گفتگوی راننده در دمو (بارنامه‌ی 4700003، حسین احمدی / VH-003، تهران ← ساوه).
// پرسش‌ها همان پرسش‌های اپ راننده (WAYBILL_QUESTIONS) هستند و برداشت هر پاسخ با همان تابع واقعی (parseAnswer)
// در مرورگر انجام می‌شود. مقدارهای برداشت‌شده باید با بارنامه‌ی ساخته‌شده در DemoSeeder یکی باشند
// (DemoCatalog.VoiceWaybill*) — تست demoWaybillConversation.test.js این را کنترل می‌کند.
export const DEMO_VOICE_WAYBILL = {
  number: '4700003',
  driver: 'حسین احمدی',
  missionCode: 'MSN-DEMO-03',
  recordedAt: '08:12',
};

// key ⇐ پرسش اپ؛ said ⇐ آنچه راننده گفته (فارسی، همان‌طور که شنیده شد)؛ en ⇐ ترجمه برای حالت انگلیسی
export const DEMO_WAYBILL_ANSWERS = [
  { key: 'waybillNumber', said: 'چهار هفت صفر صفر صفر صفر سه', en: 'four seven zero zero zero zero three' },
  { key: 'senderName', said: 'صنایع غذایی نمونه مهرگان', en: 'Mehregan Sample Food Industries' },
  { key: 'receiverName', said: 'انبار پخش نمونه ساوه', en: 'Saveh Sample Distribution Warehouse' },
  { key: 'origin', said: 'تهران', en: 'Tehran' },
  { key: 'destination', said: 'ساوه', en: 'Saveh' },
  { key: 'cargoType', said: 'مواد غذایی', en: 'Food products' },
  { key: 'weightKg', said: 'بیست و یک تن', en: 'twenty-one tonnes' },
  { key: 'packageCount', said: 'هزار و هفتصد و پنجاه کارتن', en: 'one thousand seven hundred fifty cartons' },
  { key: 'freightAmount', said: 'بیست و پنج میلیون و دویست هزار تومان', en: 'twenty-five million two hundred thousand toman' },
];
