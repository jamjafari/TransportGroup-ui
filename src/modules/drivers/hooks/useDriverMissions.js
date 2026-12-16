import { useCallback, useState } from 'react';

import * as missionGpsApi from '../api/missionGpsApi';
import { countGps, enqueueGps, listGps, removeGps } from '../offline/gpsQueue';
import toApiError from '@/services/apiError';

const unwrap = (response) => {
  if (!response.success) {
    throw toApiError(response, 'خطا در ارتباط با سرور');
  }
  return response.data;
};

const newPointId = () =>
  globalThis.crypto?.randomUUID?.() ?? `p-${Date.now()}-${Math.random().toString(16).slice(2)}`;

const useDriverMissions = () => {
  const [missions, setMissions] = useState([]);
  const [points, setPoints] = useState([]);
  const [pendingGps, setPendingGps] = useState(0);
  const [loading, setLoading] = useState(false);

  const refreshPending = useCallback(async () => {
    setPendingGps(await countGps());
  }, []);

  const getMyMissions = useCallback(async () => {
    try {
      setLoading(true);
      const response = await missionGpsApi.getMyMissions();
      const data = unwrap(response);
      setMissions(data);
      return data;
    } finally {
      setLoading(false);
    }
  }, []);

  // ✅ در نبود شبکه، نقطه در صف آفلاین ذخیره می‌شود؛ همین شناسه جلوی ثبت تکراری را می‌گیرد
  const recordGpsPoint = useCallback(async (missionId, coords) => {
    const clientPointId = coords.clientPointId ?? newPointId();
    try {
      const response = await missionGpsApi.recordGpsPoint(missionId, { ...coords, clientPointId });
      return { id: unwrap(response), clientPointId, queued: false };
    } catch (err) {
      const status = err?.status ?? err?.response?.status;
      if (!status || status >= 500) {
        await enqueueGps({
          missionId,
          latitude: coords.latitude,
          longitude: coords.longitude,
          clientPointId,
          recordedAt: new Date().toISOString(),
        });
        await refreshPending();
        return { clientPointId, queued: true };
      }
      throw err;
    }
  }, [refreshPending]);

  const flushQueue = useCallback(async () => {
    const items = await listGps();
    for (const item of items) {
      try {
        await missionGpsApi.recordGpsPoint(item.missionId, {
          latitude: item.latitude,
          longitude: item.longitude,
          clientPointId: item.clientPointId,
        });
        await removeGps(item.clientPointId);
      } catch (err) {
        const status = err?.status ?? err?.response?.status;
        // خطای ۴xx یعنی این نقطه هرگز پذیرفته نمی‌شود؛ نگه‌داشتنش صف را قفل می‌کند
        if (status && status < 500) {
          await removeGps(item.clientPointId);
          continue;
        }
        break;
      }
    }
    await refreshPending();
  }, [refreshPending]);

  const getGpsPoints = useCallback(async (missionId) => {
    try {
      setLoading(true);
      const response = await missionGpsApi.getGpsPoints(missionId);
      const data = unwrap(response);
      setPoints(data);
      return data;
    } catch (err) {
      // تاریخچه حیاتی نیست — خطای آن نباید باعث unhandled rejection در صفحه شود
      console.error(err);
      return [];
    } finally {
      setLoading(false);
    }
  }, []);

  return {
    missions,
    points,
    pendingGps,
    loading,
    getMyMissions,
    recordGpsPoint,
    getGpsPoints,
    flushQueue,
    refreshPending,
  };
};

export default useDriverMissions;
