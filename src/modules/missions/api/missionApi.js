import { apiClient } from '@/services';

/*
|--------------------------------------------------------------------------
| Mission API Endpoints
|--------------------------------------------------------------------------
|
| GET    /Missions
| GET    /Missions/{id}
| POST   /Missions
| PUT    /Missions/{id}
| DELETE /Missions/{id}
|
*/

const BASE_URL = '/mission';

export const getMissions = async (params = {}) => {
  const response = await apiClient.get(BASE_URL, {
    params,
  });

  return response;
};

export const getMissionById = async (id) => {
  const response = await apiClient.get(`${BASE_URL}/${id}`);

  return response;
};

export const createMission = async (mission) => {
  console.log('api mission:', mission);
  const response = await apiClient.post(BASE_URL, mission);

  return response;
};

export const updateMission = async (mission) => {
  console.log('API UPDATE mission:', mission);

  const response = await apiClient.put(BASE_URL, mission);

  return response;
};

// خودروها و راننده‌های درگیر مأموریت دیگر در بازه‌ی [from, to] (yyyy-mm-dd) — فیلتر انتخاب فرم مأموریت
export const getMissionAvailability = async ({ from, to, excludeMissionId }) =>
  apiClient.get(`${BASE_URL}/availability`, {
    params: { from, ...(to ? { to } : null), ...(excludeMissionId ? { excludeMissionId } : null) },
  });

// مأموریت‌های باز (برنامه‌ریزی‌شده، در حال انجام، در انتظار) — نوار بالا و داشبورد
export const getOpenMissions = async () => apiClient.get(`${BASE_URL}/open`);

// به‌روزرسانی سریع: وضعیت و اطلاعات بازگشت/پایان
export const updateMissionProgress = async (id, progress) =>
  apiClient.patch(`${BASE_URL}/${id}/progress`, progress);

// بعد از هر تغییر سریع، نوار بالا و کارت داشبورد هم‌زمان به‌روز شوند
export const MISSIONS_CHANGED_EVENT = 'missions:changed';
export const notifyMissionsChanged = () => window.dispatchEvent(new Event(MISSIONS_CHANGED_EVENT));

export const deleteMission = async (id) => {
  const response = await apiClient.delete(`${BASE_URL}/${id}`);

  return response;
};
