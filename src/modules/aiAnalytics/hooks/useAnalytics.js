import { useCallback, useEffect, useState } from 'react';

import { presetRange, rangeToParams } from '../utils/analytics';

// ✅ بازه‌ی گزارش صفحه (پیش‌فرض ۳۰ روز اخیر) + پارامترهای پرس‌وجو
export const usePeriod = (initialPreset = '30d') => {
  const [preset, setPreset] = useState(initialPreset);
  const [range, setRange] = useState(() => presetRange(initialPreset));

  const choosePreset = useCallback((id) => {
    setPreset(id);
    setRange(presetRange(id));
  }, []);

  const setFrom = useCallback((from) => {
    setPreset(null);
    setRange((r) => ({ ...r, from }));
  }, []);

  const setTo = useCallback((to) => {
    setPreset(null);
    setRange((r) => ({ ...r, to }));
  }, []);

  return { preset, range, params: rangeToParams(range), choosePreset, setFrom, setTo };
};

// ✅ بارگذاری یک تحلیل. «در حال بارگذاری» یعنی نتیجه‌ی همین پارامترها هنوز نرسیده؛
// پاسخ درخواست قبلی (اگر دیرتر برسد) نادیده گرفته می‌شود.
export const useAnalyticsData = (fetcher, params, enabled = true) => {
  const key = JSON.stringify(params ?? {});
  const [nonce, setNonce] = useState(0);
  const [state, setState] = useState({ key: null, data: null, error: null });
  const requestKey = `${key}#${nonce}`;

  useEffect(() => {
    if (!enabled) return undefined;
    let cancelled = false;
    fetcher(JSON.parse(key)).then(
      (data) => !cancelled && setState({ key: requestKey, data, error: null }),
      (error) => !cancelled && setState({ key: requestKey, data: null, error }),
    );
    return () => {
      cancelled = true;
    };
  }, [fetcher, key, requestKey, enabled]);

  const loading = enabled && state.key !== requestKey;
  const reload = useCallback(() => setNonce((n) => n + 1), []);

  return { data: loading ? null : state.data, error: loading ? null : state.error, loading, reload };
};
