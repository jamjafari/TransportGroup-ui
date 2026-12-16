import { useEffect, useState } from 'react';

import axiosClient from '@/core/http/axiosClient';

// ✅ تعرفه‌ی زنده‌ی صفحه‌ی تجاری از کاتالوگ قیمت مالک (GET /api/public/catalog).
// یک‌بار در هر بارگذاری صفحه گرفته و بین بخش‌ها به اشتراک گذاشته می‌شود.
// اگر در دسترس نبود (یا پلنی تعریف نشده بود) null می‌ماند و صفحه طرح‌های ثابت «تماس برای قیمت» را نشان می‌دهد.
let pending = null;

const fetchCatalog = () => {
  if (!pending) {
    pending = axiosClient
      .get('/public/catalog')
      .then(({ data }) => (Array.isArray(data?.plans) && data.plans.length > 0 ? data : null))
      .catch(() => {
        pending = null; // بار بعد دوباره تلاش شود
        return null;
      });
  }
  return pending;
};

const usePublicCatalog = () => {
  const [state, setState] = useState({ loading: true, catalog: null });

  useEffect(() => {
    let active = true;
    fetchCatalog().then((catalog) => active && setState({ loading: false, catalog }));
    return () => {
      active = false;
    };
  }, []);

  return state;
};

export default usePublicCatalog;

// قیمت شروع: ارزان‌ترین پله (هر خودرو در ماه)
export const startingPrice = (plan) =>
  plan?.tiers?.length ? Math.min(...plan.tiers.map((tier) => Number(tier.unitPrice) || 0)) : null;

export const planName = (item, language) => (language === 'en' && item?.nameEn ? item.nameEn : item?.name);
