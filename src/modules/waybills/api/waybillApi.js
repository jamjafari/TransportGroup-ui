import { apiClient } from '@/services';

const BASE_URL = '/waybills';

export const getWaybills = async () => await apiClient.get(BASE_URL);
export const getWaybillById = async (id) => await apiClient.get(`${BASE_URL}/${id}`);
export const createWaybill = async (waybill) => await apiClient.post(BASE_URL, waybill);
export const updateWaybill = async (waybill) => await apiClient.put(BASE_URL, waybill);
export const deleteWaybill = async (id) => await apiClient.delete(`${BASE_URL}/${id}`);
