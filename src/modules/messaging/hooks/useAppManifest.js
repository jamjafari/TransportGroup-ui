import { useEffect } from 'react';

// ✅ هر اپ (دیسپچ، بازاریاب) مانیفست خودش را دارد تا جدا از اپ راننده روی صفحه‌ی اصلی نصب شود.
// تا وقتی صفحه‌های همان اپ باز است مانیفست جایگزین می‌شود و هنگام خروج برمی‌گردد.
const useAppManifest = (href) => {
  useEffect(() => {
    const link = document.querySelector('link[rel="manifest"]');
    if (!link) return undefined;
    const previous = link.getAttribute('href');
    link.setAttribute('href', href);
    return () => link.setAttribute('href', previous);
  }, [href]);
};

export default useAppManifest;
