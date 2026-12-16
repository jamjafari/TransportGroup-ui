import { useEffect } from 'react';

export const isWakeLockSupported = () =>
  typeof navigator !== 'undefined' && 'wakeLock' in navigator && typeof window !== 'undefined' && window.isSecureContext;

// ✅ صفحه تا وقتی enabled است خاموش نشود (Screen Wake Lock API؛ فقط HTTPS).
// مرورگر با پنهان شدن برگه قفل را آزاد می‌کند، پس با برگشتن برگه دوباره گرفته می‌شود.
const useWakeLock = (enabled) => {
  useEffect(() => {
    if (!enabled || !isWakeLockSupported()) return undefined;
    let sentinel = null;
    let cancelled = false;

    const acquire = async () => {
      if (cancelled || sentinel || document.visibilityState !== 'visible') return;
      try {
        const lock = await navigator.wakeLock.request('screen');
        if (cancelled) {
          lock.release().catch(() => {});
          return;
        }
        sentinel = lock;
        lock.addEventListener('release', () => {
          if (sentinel === lock) sentinel = null;
        });
      } catch {
        /* مرورگر اجازه نداد (مثلاً باتری کم)؛ بدون قفل ادامه می‌دهیم */
      }
    };

    const onVisibility = () => {
      if (document.visibilityState === 'visible') acquire();
    };

    acquire();
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      cancelled = true;
      document.removeEventListener('visibilitychange', onVisibility);
      sentinel?.release().catch(() => {});
      sentinel = null;
    };
  }, [enabled]);
};

export default useWakeLock;
