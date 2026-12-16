import axiosClient from '@/core/http/axiosClient';
import i18n from '@/i18n';

const call = async (request) => {
  try {
    return (await request()).data;
  } catch (error) {
    throw new Error(error.response?.data?.message || i18n.t('ارتباط با سرور انجام نشد.'), { cause: error });
  }
};

// ✅ نوبت‌دهی مأموریت: رتبه‌بندی بر اساس مسافت بازه (۱ یا ۳ ماه) و استثناهای مدیر نقلیه
export const getRotation = (months = 3) => call(() => axiosClient.get('/rotation', { params: { months } }));
export const excludeFromRotation = (data) => call(() => axiosClient.post('/rotation/exclusions', data));
export const endRotationExclusion = (id) => call(() => axiosClient.post(`/rotation/exclusions/${id}/end`));
