import { useCallback, useMemo, useState } from 'react';

import { useAuth } from '@/context/auth';
import toApiError from '@/services/apiError';

import { createFuelRecord, getFuelContext } from '../api/driverFuelApi';
import { enqueueFuel, listFuel, removeFuel } from '../offline/fuelQueue';

const NAME_ID = 'http://schemas.xmlsoap.org/ws/2005/05/identity/claims/nameidentifier';

export const newRequestId = () =>
  globalThis.crypto?.randomUUID?.() ?? `f-${Date.now()}-${Math.random().toString(16).slice(2)}`;

// ✅ سوخت‌گیری راننده: بارگذاری خودروهای مجاز، ثبت، و صف آفلاین با شناسه‌ی درخواست ثابت.
// موردِ ردشده با خطای ۴xx (مثلاً کیلومتر کمتر از کارکرد خودرو) پاک نمی‌شود؛ با پیام خطا می‌ماند تا راننده اصلاح یا حذفش کند.
const useDriverFuel = () => {
  const { user } = useAuth();
  // صف هر کاربر جدا: اگر کاربر دیگری روی همین گوشی وارد شود، موارد راننده‌ی قبلی با توکن او ارسال نمی‌شود
  const owner = useMemo(() => {
    const id = user?.[NAME_ID] ?? user?.nameid ?? user?.sub ?? user?.unique_name;
    return id ? `${user?.tenant_id ?? ''}:${id}` : null;
  }, [user]);

  const [context, setContext] = useState(null);
  const [queue, setQueue] = useState([]);
  const [loadError, setLoadError] = useState(null);

  const refreshQueue = useCallback(async () => {
    const items = await listFuel();
    setQueue(items.filter((item) => item.owner === owner));
  }, [owner]);

  const loadContext = useCallback(async (missionId) => {
    const response = await getFuelContext(missionId);
    if (!response.success) {
      setLoadError(toApiError(response, 'اطلاعات سوخت‌گیری بارگذاری نشد.').message);
      return null;
    }
    setLoadError(null);
    setContext(response.data);
    return response.data;
  }, []);

  // نتیجه: { status: 'saved' | 'duplicate' | 'queued' } یا خطا (throw)
  const submit = useCallback(async (payload) => {
    const response = await createFuelRecord(payload);
    if (response.success) return { status: response.data?.duplicate ? 'duplicate' : 'saved', id: response.data?.id };

    const error = toApiError(response, 'ثبت سوخت‌گیری انجام نشد.');
    if (!error.status || error.status >= 500) {
      await enqueueFuel({ ...payload, owner, queuedAt: new Date().toISOString(), lastError: null });
      await refreshQueue();
      return { status: 'queued' };
    }
    throw error;
  }, [owner, refreshQueue]);

  const flushQueue = useCallback(async () => {
    if (!owner) return 0;
    const items = (await listFuel()).filter((item) => item.owner === owner && !item.lastError);
    let sent = 0;
    for (const item of items) {
      const payload = { ...item };
      delete payload.owner;
      delete payload.queuedAt;
      delete payload.lastError;
      const response = await createFuelRecord(payload);
      if (response.success) {
        await removeFuel(item.clientRequestId);
        sent += 1;
        continue;
      }
      const error = toApiError(response, 'ثبت سوخت‌گیری انجام نشد.');
      if (!error.status || error.status >= 500) break; // هنوز آفلاین
      await enqueueFuel({ ...item, lastError: error.message });
    }
    await refreshQueue();
    return sent;
  }, [owner, refreshQueue]);

  const discardQueued = useCallback(async (clientRequestId) => {
    await removeFuel(clientRequestId);
    await refreshQueue();
  }, [refreshQueue]);

  return { context, queue, loadError, loadContext, submit, flushQueue, refreshQueue, discardQueued };
};

export default useDriverFuel;
