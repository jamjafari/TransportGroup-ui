import { apiClient } from '@/services';
import { getCurrentLocale } from '@/i18n';

const BASE_URL = '/traffic-fines';

export const getTrafficFines = async () => await apiClient.get(BASE_URL);
export const getTrafficFineById = async (id) => await apiClient.get(`${BASE_URL}/${id}`);
export const createTrafficFine = async (fine) => await apiClient.post(BASE_URL, fine);
export const updateTrafficFine = async (fine) => await apiClient.put(BASE_URL, fine);
export const deleteTrafficFine = async (id) => await apiClient.delete(`${BASE_URL}/${id}`);

// گزارش: تقویم فعال ارسال می‌شود تا نمودار ماهانه شمسی یا میلادی گروه‌بندی شود
export const getTrafficFineReport = async (filter = {}) =>
  await apiClient.post('/reports/traffic-fines', { ...filter, calendar: getCurrentLocale().calendar });
