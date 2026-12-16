import { useEffect, useRef, useState } from 'react';

import { PACE_REFRESH_MS, computePace } from '../utils/missionPace';

// ✅ آهنگ حرکت مأموریت جاری: با باز شدن اپ یک بار، سپس هر ۵ دقیقه محاسبه می‌شود
// (بین دو محاسبه عددها ثابت می‌مانند تا راننده با پرش مداوم عدد حواسش پرت نشود).
// با رسیدن نقاط مسیر یا مسافت جاده‌ای برای اولین بار هم یک بار دوباره محاسبه می‌شود.
const useMissionPace = ({ mission, points, live, remaining, target = 'destination', enabled = true }) => {
  const [pace, setPace] = useState(null);
  const inputs = useRef({ mission, points, live, remaining, target });

  useEffect(() => {
    inputs.current = { mission, points, live, remaining, target };
  }, [mission, points, live, remaining, target]);

  const missionId = mission?.id ?? null;
  const hasPoints = (points?.length ?? 0) > 0;
  const hasRoad = !!remaining?.available;

  useEffect(() => {
    if (!enabled || !missionId) return undefined;
    const run = () => setPace(computePace({ ...inputs.current, now: Date.now() }));
    const first = setTimeout(run, 0);
    const timer = setInterval(run, PACE_REFRESH_MS);
    return () => {
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [enabled, missionId, hasPoints, hasRoad, target]);

  return enabled && missionId ? pace : null;
};

export default useMissionPace;
