import { useEffect, useState } from 'react';

// ✅ آیا عنصر در دید است؟ (هر بار ورود/خروج؛ برای پخش دوباره‌ی حرکت ورود هر بار که کاربر به آن صفحه برمی‌گردد)
// بدون IntersectionObserver (محیط قدیمی/تست) همیشه true.
const useInView = (ref, { threshold = 0.35, rootMargin = '0px' } = {}) => {
  const [inView, setInView] = useState(() => typeof IntersectionObserver === 'undefined');

  useEffect(() => {
    const node = ref.current;
    if (!node || typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver(([entry]) => setInView(entry.isIntersecting), { threshold, rootMargin });
    observer.observe(node);
    return () => observer.disconnect();
  }, [ref, threshold, rootMargin]);

  return inView;
};

export default useInView;
