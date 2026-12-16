import { apiClient } from '@/services';

export const getFuelContext = (missionId) =>
  apiClient.get('/driver/fuel/context', { params: missionId ? { missionId } : undefined });

export const createFuelRecord = (payload) => apiClient.post('/driver/fuel-records', payload);

// ✅ هشدار فراموشی ثبت سوخت‌گیری
export const getFuelGaps = () => apiClient.get('/driver/fuel-gaps');
export const extendFuelGap = (id) => apiClient.post(`/driver/fuel-gaps/${id}/extend`);
export const dismissFuelGap = (id, note) => apiClient.post(`/driver/fuel-gaps/${id}/dismiss`, { note: note || null });
