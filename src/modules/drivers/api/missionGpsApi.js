import { apiClient } from '@/services';

const BASE_URL = '/missions';

export const getMyMissions = async () => {
  const response = await apiClient.get(`${BASE_URL}/my`);
  return response;
};

export const recordGpsPoint = async (missionId, { latitude, longitude, clientPointId }) => {
  const response = await apiClient.post(`${BASE_URL}/${missionId}/gps-points`, {
    latitude,
    longitude,
    clientPointId: clientPointId ?? null,
  });
  return response;
};

export const getGpsPoints = async (missionId) => {
  const response = await apiClient.get(
    `${BASE_URL}/my/${missionId}/gps-points`,
  );
  return response;
};
