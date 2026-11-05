import { apiClient } from '@/services';
import toApiError from '@/services/apiError';

const BASE_URL = '/onboarding';

const unwrap = (response, fallback) => {
  if (!response.success) throw toApiError(response, fallback);
  return response.data;
};

export const getOnboardingStatus = async () =>
  unwrap(await apiClient.get(`${BASE_URL}/status`), 'دریافت وضعیت راه‌اندازی انجام نشد.');

export const updateOnboardingProfile = async (profile) =>
  unwrap(await apiClient.put(`${BASE_URL}/profile`, profile), 'ذخیره‌ی مشخصات سازمان انجام نشد.');

export const saveOnboardingStep = async (step) =>
  unwrap(await apiClient.put(`${BASE_URL}/step`, { step }), 'ذخیره‌ی مرحله انجام نشد.');

export const completeOnboarding = async () =>
  unwrap(await apiClient.post(`${BASE_URL}/complete`), 'پایان راه‌اندازی انجام نشد.');
