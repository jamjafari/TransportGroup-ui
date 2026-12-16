import { useEffect, useState } from 'react';

import { publicDemoApi } from '../api/publicDemoApi';

// ✅ داده‌های ثابت داشبورد دمو (خلاصه، خودروها، رانندگان، هشدارها) — با هر شروع دوباره تازه می‌شوند.
// خطای یک بخش بقیه‌ی صفحه را از کار نمی‌اندازد.
const useDemoDashboardData = (restartToken) => {
  const [state, setState] = useState({
    loading: true,
    overview: null,
    vehicles: [],
    drivers: [],
    alerts: [],
    errors: {},
  });

  useEffect(() => {
    let cancelled = false;

    const load = async () => {
      const [overview, vehicles, drivers, alerts] = await Promise.allSettled([
        publicDemoApi.overview(),
        publicDemoApi.vehicles(),
        publicDemoApi.drivers(),
        publicDemoApi.alerts(),
      ]);
      if (cancelled) return;

      setState({
        loading: false,
        overview: overview.status === 'fulfilled' ? overview.value : null,
        vehicles: vehicles.status === 'fulfilled' ? vehicles.value : [],
        drivers: drivers.status === 'fulfilled' ? drivers.value : [],
        alerts: alerts.status === 'fulfilled' ? alerts.value : [],
        errors: {
          overview: overview.status === 'rejected',
          vehicles: vehicles.status === 'rejected',
          drivers: drivers.status === 'rejected',
          alerts: alerts.status === 'rejected',
        },
      });
    };

    load();
    return () => {
      cancelled = true;
    };
  }, [restartToken]);

  return state;
};

export default useDemoDashboardData;
