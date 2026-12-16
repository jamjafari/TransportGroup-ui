import './polyfill'; // ✅ باید دقیقاً اولین import باشد

// ✅ باید پیش از هر ماژول دیگری اجرا شود: بعضی فایل‌ها (اسکیمای اعتبارسنجی،
// عنوان پیش‌فرض نمودارها) در زمان import متن ترجمه‌شده را می‌سازند.
import i18n, { applyDocumentLocale } from './i18n';

import ReactDOM from 'react-dom/client';
import { captureOwnerStack } from 'react';

// ✅ فقط در توسعه: هشدار «کلید تکراری» React نام کامپوننت را ندارد؛ زنجیره‌ی کامپوننت‌ها را به آن اضافه می‌کنیم
// تا در لاگ Vite معلوم شود کدام فهرست کلید تکراری دارد.
if (import.meta.env.DEV && typeof captureOwnerStack === 'function') {
  const originalError = console.error;
  console.error = (...args) => {
    if (typeof args[0] === 'string' && args[0].includes('same key')) {
      const stack = captureOwnerStack();
      if (stack) return originalError(...args, `
[owner stack]${stack}`);
    }
    return originalError(...args);
  };
}

import App from './App';
import { LocaleProvider } from './context/locale';
import CurrencyProvider from './context/currency/CurrencyProvider';
import { setDateLocale } from './utils/data/dateLocale';
import './App.css';

// lang و dir را قبل از اولین رندر روی <html> می‌گذاریم تا صفحه بدون پرش بالا بیاید.
// (index.html پیش‌فرض fa/rtl دارد؛ این خط اگر زبان ذخیره‌شده انگلیسی باشد اصلاحش می‌کند.)
const locale = applyDocumentLocale(i18n.language);

// تقویم و قالب اعداد در سطح ماژول نگه‌داری می‌شوند، چون formatJalaliDate
// یک تابع ساده است و از ~۴۴ جای مختلف داخل renderCell صدا زده می‌شود — نه از یک hook.
setDateLocale(locale);

ReactDOM.createRoot(document.getElementById('root')).render(
  <LocaleProvider>
    <CurrencyProvider>
      <App />
    </CurrencyProvider>
  </LocaleProvider>,
);

// ✅ PWA فقط در بیلد نهایی ثبت می‌شود؛ در حالت dev کش سرویس‌ورکر با HMR تداخل می‌کند.
if (import.meta.env.PROD && 'serviceWorker' in navigator) {
  window.addEventListener('load', () => {
    navigator.serviceWorker.register('/sw.js').catch(() => {
      /* آفلاین‌شدن اپ اختیاری است؛ خطای ثبت نباید برنامه را متوقف کند */
    });
  });
}
