import i18next from 'i18next';

import { pushApi } from '../api/messagingApi';

// ✅ اعلان Web Push برای اپ راننده و اپ دیسپچ.
// نیازها: HTTPS (یا localhost)، سرویس‌ورکر ثبت‌شده (فقط نسخه‌ی build)، اجازه‌ی کاربر،
// و در آیفون: نصب اپ روی صفحه‌ی اصلی (iOS 16.4 به بعد).

const urlBase64ToUint8Array = (base64) => {
  const padding = '='.repeat((4 - (base64.length % 4)) % 4);
  const raw = atob((base64 + padding).replace(/-/g, '+').replace(/_/g, '/'));
  return Uint8Array.from(raw, (ch) => ch.charCodeAt(0));
};

const toBase64Url = (buffer) => btoa(String.fromCharCode(...new Uint8Array(buffer)))
  .replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');

const browserSupports = () =>
  typeof window !== 'undefined'
  && window.isSecureContext !== false
  && 'serviceWorker' in navigator
  && 'PushManager' in window
  && 'Notification' in window;

const getRegistration = async () => {
  if (!browserSupports()) return null;
  try {
    return (await navigator.serviceWorker.getRegistration()) ?? null;
  } catch {
    return null;
  }
};

// unsupported | no-worker | unavailable (سرور کلید ندارد) | denied | on | off
export const getPushState = async () => {
  if (!browserSupports()) return 'unsupported';
  const registration = await getRegistration();
  if (!registration) return 'no-worker';
  const key = await pushApi.publicKey();
  if (!key.success || !key.data?.available) return 'unavailable';
  if (Notification.permission === 'denied') return 'denied';
  const subscription = await registration.pushManager.getSubscription();
  return subscription && Notification.permission === 'granted' ? 'on' : 'off';
};

let lastApp = null;

// با تغییر زبان اپ، زبان اشتراک همین گوشی هم بی‌صدا به‌روز می‌شود
i18next.on('languageChanged', () => {
  if (lastApp) refreshPushIfGranted(lastApp).catch(() => {});
});

// اشتراک را (دوباره) روی سرور ثبت می‌کند؛ بعد از ورود کاربر دیگر روی همین گوشی، اشتراک به او منتقل می‌شود
export const enablePush = async (app) => {
  const registration = await getRegistration();
  if (!registration) return 'no-worker';
  const key = await pushApi.publicKey();
  if (!key.success || !key.data?.available) return 'unavailable';

  const permission = await Notification.requestPermission();
  if (permission !== 'granted') return permission === 'denied' ? 'denied' : 'off';

  let subscription = await registration.pushManager.getSubscription();
  if (!subscription) {
    subscription = await registration.pushManager.subscribe({
      userVisibleOnly: true,
      applicationServerKey: urlBase64ToUint8Array(key.data.publicKey),
    });
  }

  const response = await pushApi.subscribe({
    endpoint: subscription.endpoint,
    p256dh: toBase64Url(subscription.getKey('p256dh')),
    auth: toBase64Url(subscription.getKey('auth')),
    app,
    // ✅ زبان اپ روی این گوشی: اعلان‌های دوزبانه (مثل هشدار سوخت‌گیری جاافتاده) به همین زبان می‌رسند
    language: i18next.language?.startsWith('en') ? 'en' : 'fa',
  });
  if (response.success) lastApp = app;
  return response.success ? 'on' : 'off';
};

export const disablePush = async () => {
  const registration = await getRegistration();
  const subscription = await registration?.pushManager.getSubscription();
  if (!subscription) return 'off';
  await pushApi.unsubscribe(subscription.endpoint);
  await subscription.unsubscribe();
  return 'off';
};

// اگر اجازه از قبل داده شده، اشتراک بی‌صدا برای کاربر فعلی تازه می‌شود (بدون پرسیدن دوباره)
export const refreshPushIfGranted = async (app) => {
  if (!browserSupports() || Notification.permission !== 'granted') return;
  const registration = await getRegistration();
  if (registration && (await registration.pushManager.getSubscription())) await enablePush(app);
};
