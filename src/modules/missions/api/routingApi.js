import axiosClient from '@/core/http/axiosClient';
import i18n from '@/i18n';

const call = async (request) => {
  try {
    return (await request()).data;
  } catch (error) {
    throw new Error(error.response?.data?.message || i18n.t('ارتباط با سرور انجام نشد.'), { cause: error });
  }
};

// ✅ مسیریابی با موتور داخلی؛ ترافیک زنده (نشان) اختیاری و فقط نسخه‌ی اینترنت
export const getRoute = (fromLocationId, toLocationId) =>
  call(() => axiosClient.get('/routing/route', { params: { fromLocationId, toLocationId } }));

export const getRemainingRoute = (missionId, latitude, longitude, target) =>
  call(() => axiosClient.get(`/routing/missions/${missionId}/remaining`, { params: { lat: latitude, lng: longitude, target } }));

// اپ اعزام / نقشه‌ی داشبورد: زمان رسیدن تقریبی از آخرین موقعیت (با ترافیک زنده اگر روشن باشد)
export const getMissionEta = (missionId) => call(() => axiosClient.get(`/routing/missions/${missionId}/eta`));

export const getRoutingStatus = () => call(() => axiosClient.get('/routing/admin/status'));
export const updateRoutingSettings = (data) => call(() => axiosClient.put('/routing/admin/settings', data));

// پیام قابل‌فهم برای دلیل نبود مسیر
export const ROUTE_REASON_TEXT = {
  'no-coordinates': 'برای مسیریابی، مختصات مبدأ و مقصد را در «مکان‌ها» ثبت کنید.',
  'engine-off': 'مسیریابی توسط مدیر سامانه خاموش شده است.',
  'engine-unavailable': 'موتور مسیریابی در دسترس نیست؛ مأموریت بدون مسیر پیشنهادی ذخیره می‌شود.',
  'no-route': 'مسیری بین این دو نقطه پیدا نشد (ممکن است یکی از نقطه‌ها دور از جاده باشد).',
  'no-position': 'هنوز موقعیتی از این خودرو ثبت نشده است.',
};
