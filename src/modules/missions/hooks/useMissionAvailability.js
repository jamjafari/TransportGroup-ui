import { useEffect, useMemo, useState } from 'react';

import * as missionApi from '../api/missionApi';
import { toIsoDay } from '../utils/missionChecks';

const EMPTY = { vehicles: new Map(), drivers: new Map() };

// ✅ خودروها و راننده‌های درگیر مأموریت دیگر در بازه‌ی تاریخ فرم (Map: id ⇐ مأموریت اشغال‌کننده).
// با هر تغییر تاریخ شروع/بازگشت دوباره خوانده می‌شود. مأموریتِ در حال ویرایش حساب نمی‌شود.
const useMissionAvailability = ({ startDate, endDate, missionId }) => {
  const from = toIsoDay(startDate);
  const rawTo = toIsoDay(endDate);
  const to = rawTo && from && rawTo >= from ? rawTo : null; // تاریخ جابه‌جا ⇐ فقط روز رفت
  const [state, setState] = useState({ key: null, data: EMPTY, loading: false });
  const key = from ? `${from}|${to}|${missionId ?? ''}` : null;

  useEffect(() => {
    if (!key) return undefined;
    let active = true;
    const id = setTimeout(async () => {
      setState((prev) => ({ ...prev, loading: true }));
      const response = await missionApi.getMissionAvailability({ from, to, excludeMissionId: missionId });
      if (!active) return;
      const toMap = (list) => new Map((list ?? []).map((item) => [item.id, item]));
      setState({
        key,
        loading: false,
        data: response.success
          ? { vehicles: toMap(response.data?.busyVehicles), drivers: toMap(response.data?.busyDrivers) }
          : EMPTY,
      });
    }, 250);
    return () => {
      active = false;
      clearTimeout(id);
    };
  }, [key, from, to, missionId]);

  return useMemo(
    () => ({
      busyVehicles: key && state.key === key ? state.data.vehicles : EMPTY.vehicles,
      busyDrivers: key && state.key === key ? state.data.drivers : EMPTY.drivers,
      loading: state.loading,
      ready: Boolean(key) && state.key === key,
    }),
    [key, state],
  );
};

export default useMissionAvailability;
