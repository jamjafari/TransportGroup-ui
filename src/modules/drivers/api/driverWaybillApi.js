import { apiClient } from '@/services';

// ✅ بارنامه در برنامه‌ی راننده (فقط سازمان‌هایی که افزونه‌ی بارنامه دارند)
export const getWaybillContext = (missionId) =>
  apiClient.get('/driver/waybills/context', { params: missionId ? { missionId } : undefined });

export const createDriverWaybill = (payload) => apiClient.post('/driver/waybills', payload);

export const markWaybillDelivered = (id) => apiClient.post(`/driver/waybills/${id}/delivered`);

export const attachWaybillDocument = (id, file) => {
  const form = new FormData();
  form.append('file', file, file.name || 'waybill.jpg');
  return apiClient.post(`/driver/waybills/${id}/document`, form);
};

// خواندن عکس بارنامه با هوش مصنوعی (پیش از ثبت؛ فقط پیشنهاد)
export const readWaybillPhoto = (file) => {
  const form = new FormData();
  form.append('file', file, file.name || 'waybill.jpg');
  form.append('useCloud', 'true');
  return apiClient.post('/driver/waybills/read', form, { config: { timeout: 120000 } });
};
