import { useCallback, useState } from 'react';

import { apiClient } from '@/services';
import toApiError from '@/services/apiError';

const unwrap = (response) => {
  if (!response.success) {
    throw toApiError(response, 'خطا در ارتباط با سرور');
  }
  return response.data;
};

const defaultLoader = () => apiClient.get('/missions/active-locations');

// loader: منبع داده (داشبورد: مجوز گزارش؛ اپ دیسپچ: /dispatch/active-locations با مجوز Dispatch.View)
const useActiveVehiclesLocations = (loader = defaultLoader) => {
  const [locations, setLocations] = useState([]);
  const [loading, setLoading] = useState(false);
  // زمان دریافت داده: مبنای محاسبه‌ی میانگین و سرعت لحظه‌ای (نه زمان رندر)
  const [loadedAt, setLoadedAt] = useState(null);

  const getLocations = useCallback(async () => {
    try {
      setLoading(true);
      const response = await loader();
      const data = unwrap(response);
      setLocations(data);
      setLoadedAt(Date.now());
      return data;
    } finally {
      setLoading(false);
    }
  }, [loader]);

  return { locations, loadedAt, loading, getLocations };
};

export default useActiveVehiclesLocations;
