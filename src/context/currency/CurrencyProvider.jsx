import { useEffect, useSyncExternalStore } from 'react';

import { getCurrencyVersion, setCurrency, subscribeCurrency } from '@/utils/data/currency';

// ✅ تنظیم واحد پول را یک‌بار از سرور می‌خواند (بدون ورود؛ سایت و دمو هم). مقدار ذخیره‌شده‌ی قبلی از اول در دسترس است؛
// اگر سرور مقدار دیگری داد (سوپرادمین تغییر داده)، برنامه با کلید تازه دوباره رندر می‌شود تا همه‌ی مبالغ با قالب تازه بیایند.
const CurrencyProvider = ({ children }) => {
  const version = useSyncExternalStore(subscribeCurrency, getCurrencyVersion, getCurrencyVersion);

  useEffect(() => {
    let alive = true;
    fetch(`${import.meta.env.VITE_API_BASE_URL ?? '/api'}/currency-settings`, { credentials: 'include' })
      .then((response) => (response.ok ? response.json() : null))
      .then((data) => {
        if (alive && data) setCurrency(data);
      })
      .catch(() => {
        /* سرور در دسترس نیست ⇒ همان مقدار ذخیره‌شده/پیش‌فرض (تومان، میلیون) */
      });
    return () => {
      alive = false;
    };
  }, []);

  return <div key={version} style={{ display: 'contents' }}>{children}</div>;
};

export default CurrencyProvider;
