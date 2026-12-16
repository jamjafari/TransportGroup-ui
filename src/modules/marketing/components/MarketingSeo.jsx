import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';

// ✅ عنوان صفحه و متاتگ‌های SEO/Open Graph برای هر صفحه‌ی عمومی (بدون کتابخانه‌ی اضافه).
// مقدار قبلی هنگام خروج از صفحه برگردانده می‌شود تا صفحات برنامه عنوان خودشان را داشته باشند.
const setMeta = (attr, key, content) => {
  let el = document.head.querySelector(`meta[${attr}="${key}"]`);
  const created = !el;
  if (!el) {
    el = document.createElement('meta');
    el.setAttribute(attr, key);
    document.head.appendChild(el);
  }
  const previous = el.getAttribute('content');
  el.setAttribute('content', content);
  return () => {
    if (created) el.remove();
    else if (previous !== null) el.setAttribute('content', previous);
  };
};

const MarketingSeo = ({ title, description }) => {
  const { t, i18n } = useTranslation();
  const brand = t('باتورو');
  const fullTitle = title ? `${t(title)} | ${brand}` : `${brand} | ${t('سامانه‌ی هوشمند مدیریت ناوگان')}`;
  const text = t(description);

  useEffect(() => {
    const previousTitle = document.title;
    document.title = fullTitle;
    const restore = [
      setMeta('name', 'description', text),
      setMeta('property', 'og:title', fullTitle),
      setMeta('property', 'og:description', text),
      setMeta('property', 'og:type', 'website'),
      setMeta('property', 'og:site_name', brand),
      setMeta('property', 'og:locale', i18n.language === 'en' ? 'en_US' : 'fa_IR'),
      setMeta('property', 'og:image', `${window.location.origin}${import.meta.env.BASE_URL}marketing/dashboard.png`),
      setMeta('name', 'twitter:card', 'summary_large_image'),
    ];
    return () => {
      document.title = previousTitle;
      restore.forEach((fn) => fn());
    };
  }, [fullTitle, text, brand, i18n.language]);

  return null;
};

export default MarketingSeo;
