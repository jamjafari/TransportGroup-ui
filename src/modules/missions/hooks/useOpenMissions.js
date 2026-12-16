import { useCallback, useEffect, useState } from 'react';

import * as missionApi from '../api/missionApi';

const DEFAULT_REFRESH_MS = 60 * 1000;

// ✅ مأموریت‌های باز برای نوار بالا و داشبورد اپراتور.
// هر دقیقه و بعد از هر به‌روزرسانی سریع (رویداد missions:changed) دوباره خوانده می‌شود.
// به MissionProvider وابسته نیست تا بیرون از صفحات مأموریت هم کار کند.
const useOpenMissions = ({ enabled = true, refreshMs = DEFAULT_REFRESH_MS } = {}) => {
  const [missions, setMissions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [loaded, setLoaded] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    const response = await missionApi.getOpenMissions();
    setLoading(false);
    setLoaded(true);
    if (response.success) setMissions(response.data ?? []);
  }, []);

  useEffect(() => {
    if (!enabled) return undefined;

    // بار اول هم از داخل یک callback زمان‌دار (نه همزمان داخل effect)
    const first = setTimeout(refresh, 0);
    const timer = refreshMs ? setInterval(refresh, refreshMs) : null;
    window.addEventListener(missionApi.MISSIONS_CHANGED_EVENT, refresh);

    return () => {
      clearTimeout(first);
      if (timer) clearInterval(timer);
      window.removeEventListener(missionApi.MISSIONS_CHANGED_EVENT, refresh);
    };
  }, [enabled, refreshMs, refresh]);

  return { missions, loading, loaded, refresh };
};

export default useOpenMissions;
