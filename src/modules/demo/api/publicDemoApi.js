import axios from 'axios';

import i18n from '@/i18n';

// ✅ کلاینت جداگانه برای دموی عمومی: بدون توکن و بدون رهگیرهای ورود/رفرش،
// تا خطای ۴۰۱ هرگز بازدیدکننده را به صفحه‌ی ورود نفرستد.

const SESSION_KEY = 'tg-public-demo-session';
export const SESSION_HEADER = 'X-Demo-Session';

// شناسه‌ی نشست شبیه‌سازی هر بازدیدکننده (فقط در همین تب مرورگر)
export const demoSessionStorage = {
  get() {
    try {
      return sessionStorage.getItem(SESSION_KEY);
    } catch {
      return null;
    }
  },
  set(id) {
    try {
      if (id) sessionStorage.setItem(SESSION_KEY, id);
      else sessionStorage.removeItem(SESSION_KEY);
    } catch {
      // ذخیره‌سازی در دسترس نیست (حالت خصوصی و ...) ⇒ ساعت مشترک
    }
  },
};

const client = axios.create({
  baseURL: `${import.meta.env.VITE_API_BASE_URL}/public-demo`,
  timeout: 15000,
});

client.interceptors.request.use((config) => {
  config.headers['Accept-Language'] = i18n.language;
  const session = demoSessionStorage.get();
  if (session) config.headers[SESSION_HEADER] = session;
  return config;
});

const data = (request) => request.then((res) => res.data);

export const publicDemoApi = {
  overview: () => data(client.get('/overview')),
  vehicles: () => data(client.get('/vehicles')),
  drivers: () => data(client.get('/drivers')),
  missions: () => data(client.get('/missions')),
  map: () => data(client.get('/map')),
  alerts: () => data(client.get('/alerts')),
  waybills: () => data(client.get('/waybills')),
  fuelRecords: () => data(client.get('/fuel-records')),
  driverApp: (personnelCode) => data(client.get(`/drivers/${encodeURIComponent(personnelCode)}/app`)),
  vehicle: (fleetCode) => data(client.get(`/vehicles/${encodeURIComponent(fleetCode)}`)),
  history: (fleetCode) => data(client.get(`/vehicles/${encodeURIComponent(fleetCode)}/history`)),
  restart: () => data(client.post('/simulation/restart')),
  pause: () => data(client.post('/simulation/pause')),
  resume: () => data(client.post('/simulation/resume')),
};
