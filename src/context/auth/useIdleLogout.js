import { useCallback, useEffect, useRef, useState } from 'react';

// ✅ خروج خودکار بعد از بی‌فعالیتی.
// - فعالیت = حرکت ماوس، کلیک، صفحه‌کلید، اسکرول، لمس.
// - زمان آخرین فعالیت در localStorage مشترک است تا چند تب با هم هماهنگ باشند
//   (فعالیت در یک تب، تب‌های دیگر را هم فعال نگه می‌دارد؛ خروج در یک تب، همه را خارج می‌کند).
// - یک دقیقه قبل از خروج هشدار نمایش داده می‌شود.
// - سرور هم مستقل از این، Refresh Token را بعد از همین مدت بی‌فعالیتی منقضی می‌کند.

const ACTIVITY_KEY = 'tg_last_activity';
const LOGOUT_KEY = 'tg_idle_logout';
const ACTIVITY_EVENTS = ['mousemove', 'mousedown', 'keydown', 'scroll', 'touchstart', 'wheel'];
const WRITE_THROTTLE_MS = 5_000;
const CHECK_INTERVAL_MS = 1_000;
export const IDLE_WARNING_MS = 60_000;

const readLastActivity = () => {
  try {
    return Number(localStorage.getItem(ACTIVITY_KEY)) || 0;
  } catch {
    return 0;
  }
};

const writeLastActivity = (value) => {
  try {
    localStorage.setItem(ACTIVITY_KEY, String(value));
  } catch {
    // localStorage در دسترس نیست (حالت خصوصی): فقط همین تب
  }
};

const useIdleLogout = ({ enabled, timeoutMinutes, onIdle, onActive }) => {
  const [remainingMs, setRemainingMs] = useState(null); // فقط در دقیقه‌ی آخر مقدار دارد
  const lastActivity = useRef(0); // در effect مقدار می‌گیرد
  const lastWrite = useRef(0);
  const lastKeepAlive = useRef(0);
  const fired = useRef(false);
  const timeoutMs = Math.max(1, timeoutMinutes) * 60_000;

  const markActive = useCallback(() => {
    const now = Date.now();
    lastActivity.current = now;
    if (now - lastWrite.current > WRITE_THROTTLE_MS) {
      lastWrite.current = now;
      writeLastActivity(now);
    }
  }, []);

  // «ادامه می‌دهم» در هشدار
  const stayActive = useCallback(() => {
    lastWrite.current = 0;
    markActive();
    setRemainingMs(null);
  }, [markActive]);

  useEffect(() => {
    if (!enabled) return undefined;

    fired.current = false;
    lastWrite.current = 0;
    markActive();
    lastKeepAlive.current = Date.now();

    ACTIVITY_EVENTS.forEach((e) => window.addEventListener(e, markActive, { passive: true }));

    const onStorage = (event) => {
      if (event.key === ACTIVITY_KEY && event.newValue) {
        lastActivity.current = Math.max(lastActivity.current, Number(event.newValue) || 0);
      } else if (event.key === LOGOUT_KEY && event.newValue && !fired.current) {
        fired.current = true;
        onIdle();
      }
    };
    window.addEventListener('storage', onStorage);

    const timer = setInterval(() => {
      const last = Math.max(lastActivity.current, readLastActivity());
      const idle = Date.now() - last;
      const left = timeoutMs - idle;

      if (left <= 0) {
        if (!fired.current) {
          fired.current = true;
          try {
            localStorage.setItem(LOGOUT_KEY, String(Date.now()));
          } catch {
            /* ignore */
          }
          onIdle();
        }
        return;
      }

      setRemainingMs(left <= IDLE_WARNING_MS ? left : null);

      // ✅ کاربر فعال است: نشست سمت سرور تمدید شود (Refresh) پیش از آنکه انقضای لغزان برسد
      const keepAliveEvery = Math.max(60_000, timeoutMs / 3);
      if (idle < keepAliveEvery && Date.now() - lastKeepAlive.current > keepAliveEvery) {
        lastKeepAlive.current = Date.now();
        onActive?.();
      }
    }, CHECK_INTERVAL_MS);

    return () => {
      ACTIVITY_EVENTS.forEach((e) => window.removeEventListener(e, markActive));
      window.removeEventListener('storage', onStorage);
      clearInterval(timer);
      setRemainingMs(null); // با خروج یا تغییر تنظیم، هشدار باز نماند
    };
  }, [enabled, timeoutMs, markActive, onIdle, onActive]);

  return { remainingMs, stayActive };
};

export default useIdleLogout;
