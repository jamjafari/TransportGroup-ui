import { useCallback, useMemo, useState } from 'react';

import { useAuth } from '@/context/auth';
import toApiError from '@/services/apiError';

import {
  attachWaybillDocument,
  createDriverWaybill,
  getWaybillContext,
  markWaybillDelivered,
} from '../api/driverWaybillApi';
import { enqueueWaybill, listWaybills, removeWaybill } from '../offline/waybillQueue';

const NAME_ID = 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier';

export const newWaybillRequestId = () =>
  globalThis.crypto?.randomUUID?.() ?? `w-${Date.now()}-${Math.random().toString(16).slice(2)}`;

// ✅ بارنامه‌ی راننده: خودروهای مجاز، ثبت، تحویل و صف آفلاین با شناسه‌ی درخواست ثابت (همان الگوی سوخت‌گیری).
// عکس بارنامه پس از ثبت پیوست می‌شود؛ بدون اینترنت عکس هم در صف می‌ماند.
const useDriverWaybill = () => {
  const { user } = useAuth();
  const owner = useMemo(() => {
    const id = user?.[NAME_ID] ?? user?.nameid ?? user?.sub ?? user?.unique_name;
    return id ? `${user?.tenant_id ?? ''}:${id}` : null;
  }, [user]);

  const [context, setContext] = useState(null);
  const [queue, setQueue] = useState([]);
  const [loadError, setLoadError] = useState(null);

  const refreshQueue = useCallback(async () => {
    const items = await listWaybills();
    setQueue(items.filter((item) => item.owner === owner));
  }, [owner]);

  const loadContext = useCallback(async (missionId) => {
    const response = await getWaybillContext(missionId);
    if (!response.success) {
      setLoadError(toApiError(response, 'اطلاعات بارنامه بارگذاری نشد.').message);
      return null;
    }
    setLoadError(null);
    setContext(response.data);
    return response.data;
  }, []);

  const attach = async (id, file) => {
    if (!file || !id) return true;
    const response = await attachWaybillDocument(id, file);
    return response.success;
  };

  // نتیجه: { status: 'saved' | 'duplicate' | 'queued', id, attached } یا خطا (throw)
  const submit = useCallback(async (payload, file) => {
    const response = await createDriverWaybill(payload);
    if (response.success) {
      const attached = await attach(response.data?.id, file);
      return { status: response.data?.duplicate ? 'duplicate' : 'saved', id: response.data?.id, attached };
    }
    const error = toApiError(response, 'ثبت بارنامه انجام نشد.');
    if (!error.status || error.status >= 500) {
      await enqueueWaybill({ ...payload, file: file ?? null, owner, queuedAt: new Date().toISOString(), lastError: null });
      await refreshQueue();
      return { status: 'queued' };
    }
    throw error;
  }, [owner, refreshQueue]);

  const flushQueue = useCallback(async () => {
    if (!owner) return 0;
    const items = (await listWaybills()).filter((item) => item.owner === owner && !item.lastError);
    let sent = 0;
    for (const item of items) {
      const { file } = item;
      const payload = { ...item };
      delete payload.file;
      delete payload.owner;
      delete payload.queuedAt;
      delete payload.lastError;
      const response = await createDriverWaybill(payload);
      if (response.success) {
        await attach(response.data?.id, file);
        await removeWaybill(item.clientRequestId);
        sent += 1;
        continue;
      }
      const error = toApiError(response, 'ثبت بارنامه انجام نشد.');
      if (!error.status || error.status >= 500) break; // هنوز آفلاین
      await enqueueWaybill({ ...item, lastError: error.message });
    }
    await refreshQueue();
    return sent;
  }, [owner, refreshQueue]);

  const discardQueued = useCallback(async (clientRequestId) => {
    await removeWaybill(clientRequestId);
    await refreshQueue();
  }, [refreshQueue]);

  const delivered = useCallback(async (id) => {
    const response = await markWaybillDelivered(id);
    if (!response.success) throw toApiError(response, 'ثبت تحویل انجام نشد.');
    return response.data;
  }, []);

  return { context, queue, loadError, loadContext, submit, flushQueue, discardQueued, delivered, refreshQueue };
};

export default useDriverWaybill;
