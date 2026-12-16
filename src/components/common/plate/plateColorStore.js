import { useEffect, useSyncExternalStore } from 'react';

import { apiClient } from '@/services';
import { dashboardClient, isDashboardDemoMode } from '@/services/dashboard/dashboardSource';

// ✅ نقشه‌ی «شماره پلاک ← رنگ پلاک» یک‌بار از سرور گرفته و بین همه‌ی جدول‌ها مشترک می‌شود.
// جدول‌ها (تصادف، سوخت، بیمه، گزارش‌ها و ...) فقط plateNumber دارند؛ رنگ از همین‌جا می‌آید.
let colors = {};
let status = 'idle'; // idle | loading | ready
const listeners = new Set();

const emit = () => listeners.forEach((l) => l());

const subscribe = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};

const getSnapshot = () => colors;

export const loadPlateColors = async ({ force = false } = {}) => {
  if (status === 'loading' || (status === 'ready' && !force)) return;
  status = 'loading';
  // دموی عمومی (/demo): بازدیدکننده وارد نشده؛ درخواست به API اصلی ۴۰۱ می‌گیرد و او را به صفحه‌ی ورود می‌فرستد.
  // پس رنگ‌ها از فهرست خودروهای دمو (بدون ورود) ساخته می‌شوند.
  const response = isDashboardDemoMode() ? await loadDemoPlateColors() : await apiClient.get('/vehicles/plate-colors');
  // در خطا (مثلاً کاربر واردنشده) پلاک‌ها با رنگ پیش‌فرض سفید نمایش داده می‌شوند
  colors = response.success && response.data ? response.data : colors;
  status = response.success ? 'ready' : 'idle';
  emit();
};

const loadDemoPlateColors = async () => {
  const response = await dashboardClient().get('/vehicles');
  if (!response.success || !Array.isArray(response.data)) return response;
  return {
    success: true,
    data: Object.fromEntries(response.data.filter((v) => v.plateNumber).map((v) => [v.plateNumber, v.plateColor])),
  };
};

// بعد از ثبت/ویرایش خودرو صدا زده می‌شود تا رنگ تازه در جدول‌ها دیده شود
export const refreshPlateColors = () => loadPlateColors({ force: true });

// هنگام خروج (یا تعویض سازمان) نقشه‌ی سازمان قبلی پاک می‌شود
export const clearPlateColors = () => {
  colors = {};
  status = 'idle';
  emit();
};

/**
 * رنگ پلاک: اگر ردیف خودش plateColor دارد همان، وگرنه از نقشه‌ی مشترک.
 * درخواست فقط وقتی فرستاده می‌شود که رنگ صریح نداشته باشیم (صفحه‌ی دموی عمومی درخواست نمی‌زند).
 */
export const usePlateColor = (plateNumber, explicitColor) => {
  const map = useSyncExternalStore(subscribe, getSnapshot);
  const needsLookup = explicitColor == null && !!plateNumber;

  useEffect(() => {
    if (needsLookup) loadPlateColors();
  }, [needsLookup]);

  return explicitColor ?? map[plateNumber];
};
