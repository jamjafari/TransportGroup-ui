import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { demoSessionStorage, publicDemoApi } from '../api/publicDemoApi';
import { DemoSessionContext } from './useDemoSession';

// ✅ نشست شبیه‌سازی بازدیدکننده: شروع دوباره، توقف و ادامه فقط ساعت همین بازدیدکننده را در سرور تغییر می‌دهد.
// restartToken با هر شروع دوباره زیاد می‌شود تا داده‌ها و نقشه از نو بارگذاری شوند.

export const DemoSessionProvider = ({ children }) => {
  const [paused, setPaused] = useState(false);
  const [busy, setBusy] = useState(false);
  const [restartToken, setRestartToken] = useState(0);
  const [error, setError] = useState(null);
  const restarting = useRef(null);

  const applySession = useCallback((session) => {
    demoSessionStorage.set(session?.sessionId || null);
    setPaused(Boolean(session?.simulation?.paused));
  }, []);

  const restart = useCallback(() => {
    // درخواست‌های هم‌زمان (مثلاً منقضی شدن نشست حین کلیک) فقط یک بار اجرا می‌شوند
    if (restarting.current) return restarting.current;

    setBusy(true);
    restarting.current = publicDemoApi
      .restart()
      .then((session) => {
        applySession(session);
        setError(null);
        setRestartToken((t) => t + 1);
      })
      .catch(() => setError('restart'))
      .finally(() => {
        restarting.current = null;
        setBusy(false);
      });
    return restarting.current;
  }, [applySession]);

  const togglePause = useCallback(async () => {
    if (!demoSessionStorage.get()) {
      await restart();
      return;
    }
    setBusy(true);
    try {
      const session = paused ? await publicDemoApi.resume() : await publicDemoApi.pause();
      applySession(session);
      setError(null);
    } catch (err) {
      // نشست منقضی شده ⇒ نشست تازه
      if (err?.response?.status === 404 || err?.response?.status === 400) await restart();
      else setError('control');
    } finally {
      setBusy(false);
    }
  }, [paused, restart, applySession]);

  // وضعیت گزارش‌شده توسط سرور در هر پاسخ نقشه
  const syncFromServer = useCallback(
    (simulation, requestedSession) => {
      if (!simulation) return;
      const current = demoSessionStorage.get();
      // پاسخی که با نشست فعلی فرستاده شده ولی سرور آن را نمی‌شناسد ⇒ نشست منقضی شده است
      if (!simulation.sessionActive && current && requestedSession === current) {
        restart();
        return;
      }
      // پاسخ‌های قدیمی‌تر از نشست فعلی وضعیت توقف را تغییر نمی‌دهند
      if (requestedSession === current) setPaused(Boolean(simulation.paused));
    },
    [restart],
  );

  // اولین بازدید: نشست تازه بساز تا مأموریت‌ها از نقطه‌ی شروع حرکت کنند
  useEffect(() => {
    if (!demoSessionStorage.get()) restart();
  }, [restart]);

  const value = useMemo(
    () => ({ paused, busy, error, restartToken, restart, togglePause, syncFromServer }),
    [paused, busy, error, restartToken, restart, togglePause, syncFromServer],
  );

  return <DemoSessionContext.Provider value={value}>{children}</DemoSessionContext.Provider>;
};
