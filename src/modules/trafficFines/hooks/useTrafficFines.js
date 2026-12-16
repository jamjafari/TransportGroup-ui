import { useCallback, useState } from 'react';

import toApiError from '@/services/apiError';

import * as api from '../api/trafficFineApi';

const unwrap = (response) => {
  if (!response.success) throw toApiError(response, 'خطا در ارتباط با سرور');
  return response.data;
};

// ✅ عملیات جرایم رانندگی؛ فهرست فقط در صفحه‌ی فهرست لازم است، پس Context جدا نیاز نیست
const useTrafficFines = () => {
  const [fines, setFines] = useState([]);
  const [loading, setLoading] = useState(false);

  const run = useCallback(async (call) => {
    setLoading(true);
    try {
      return unwrap(await call());
    } finally {
      setLoading(false);
    }
  }, []);

  const getFines = useCallback(async () => {
    const data = await run(api.getTrafficFines);
    setFines(data ?? []);
    return data;
  }, [run]);

  const getFineById = useCallback((id) => run(() => api.getTrafficFineById(id)), [run]);
  const createFine = useCallback((fine) => run(() => api.createTrafficFine(fine)), [run]);
  const updateFine = useCallback((fine) => run(() => api.updateTrafficFine(fine)), [run]);
  const deleteFine = useCallback((id) => run(() => api.deleteTrafficFine(id)), [run]);

  return { fines, loading, getFines, getFineById, createFine, updateFine, deleteFine };
};

export default useTrafficFines;
