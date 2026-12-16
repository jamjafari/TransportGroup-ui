import { useCallback, useState } from 'react';

import toApiError from '@/services/apiError';

import * as api from '../api/waybillApi';

const unwrap = (response) => {
  if (!response.success) throw toApiError(response, 'خطا در ارتباط با سرور');
  return response.data;
};

// ✅ عملیات بارنامه‌ها (افزونه‌ی سازمان)
const useWaybills = () => {
  const [waybills, setWaybills] = useState([]);
  const [loading, setLoading] = useState(false);

  const run = useCallback(async (call) => {
    setLoading(true);
    try {
      return unwrap(await call());
    } finally {
      setLoading(false);
    }
  }, []);

  const getAll = useCallback(async () => {
    const data = await run(api.getWaybills);
    setWaybills(data ?? []);
    return data;
  }, [run]);

  const getById = useCallback((id) => run(() => api.getWaybillById(id)), [run]);
  const create = useCallback((waybill) => run(() => api.createWaybill(waybill)), [run]);
  const update = useCallback((waybill) => run(() => api.updateWaybill(waybill)), [run]);
  const remove = useCallback((id) => run(() => api.deleteWaybill(id)), [run]);

  return { waybills, loading, getAll, getById, create, update, remove };
};

export default useWaybills;
