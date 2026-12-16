import { useEffect, useRef, useState } from 'react';

import { demoSessionStorage, publicDemoApi } from '../api/publicDemoApi';
import { DEFAULT_POLL_INTERVAL_SECONDS } from '../config/demoMapConfig';
import { createPoller } from '../utils/demoUtils';

// ✅ دریافت موقعیت‌های شبیه‌سازی‌شده از سرور هر ۱۰ ثانیه.
// فقط یک تایمر؛ هنگام پنهان بودن تب درخواست نمی‌فرستد؛ هنگام unmount پاک می‌شود؛
// خطای شبکه آخرین داده را نگه می‌دارد و فقط هشدار کوچک نشان داده می‌شود.
const useDemoMapPolling = ({ restartToken, paused, onSimulation }) => {
  const [map, setMap] = useState(null);
  const [failed, setFailed] = useState(false);
  const [intervalMs, setIntervalMs] = useState(DEFAULT_POLL_INTERVAL_SECONDS * 1000);
  const onSimulationRef = useRef(onSimulation);
  const pollerRef = useRef(null);

  useEffect(() => {
    onSimulationRef.current = onSimulation;
  }, [onSimulation]);

  useEffect(() => {
    const poller = createPoller({
      // نشستی که درخواست با آن فرستاده شد همراه پاسخ برمی‌گردد تا پاسخ‌های قدیمی (قبل از ساخت نشست) اشتباه تفسیر نشوند
      fetch: async () => {
        const requestedSession = demoSessionStorage.get();
        return { data: await publicDemoApi.map(), requestedSession };
      },
      intervalMs: DEFAULT_POLL_INTERVAL_SECONDS * 1000,
      isHidden: () => document.hidden,
      onData: ({ data, requestedSession }) => {
        setMap(data);
        setFailed(false);
        onSimulationRef.current?.(data.simulation, requestedSession);
        const seconds = data.simulation?.pollIntervalSeconds;
        if (seconds > 0) {
          setIntervalMs(seconds * 1000);
          return seconds * 1000;
        }
        return undefined;
      },
      onError: () => setFailed(true),
    });
    pollerRef.current = poller;
    poller.start();

    const onVisibility = () => {
      if (!document.hidden) poller.refresh();
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      document.removeEventListener('visibilitychange', onVisibility);
      poller.stop();
      pollerRef.current = null;
    };
  }, []);

  // بعد از شروع دوباره یا توقف/ادامه، فوراً موقعیت‌ها را بگیر
  useEffect(() => {
    pollerRef.current?.refresh();
  }, [restartToken, paused]);

  return { map, failed, intervalMs };
};

export default useDemoMapPolling;
