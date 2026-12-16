import axiosClient from '@/core/http/axiosClient';
import i18n, { getCurrentLocale } from '@/i18n';

// ✅ تحلیل هوشمند ناوگان: مستقیم با axiosClient (مثل excelAssistant) تا بدنه‌ی خطا ({ message, reason }) حفظ شود.
// سازمان هرگز از فرانت فرستاده نمی‌شود؛ سرور آن را از توکن می‌خواند.
const BASE_URL = '/ai-analytics';

// مدل محلی روی CPU کند است؛ پاسخ دستیار تا چند دقیقه طول می‌کشد
const ASK_TIMEOUT = { timeout: 330000 };

const toError = (error, fallback) => {
  const data = error.response?.data;
  const result = new Error(data?.message || i18n.t(fallback), { cause: error });
  result.status = error.response?.status;
  result.reason = data?.reason ?? null;
  return result;
};

const call = async (request, fallback = 'ارتباط با سرور انجام نشد.') => {
  try {
    return (await request()).data;
  } catch (error) {
    throw toError(error, fallback);
  }
};

const withCalendar = (params = {}) => ({ ...params, calendar: getCurrentLocale().calendar });

export const getOverview = (params) => call(() => axiosClient.get(`${BASE_URL}/overview`, { params: withCalendar(params) }));
export const getFleetPerformance = (params) => call(() => axiosClient.get(`${BASE_URL}/fleet-performance`, { params: withCalendar(params) }));
export const getFuelAnalytics = (params) => call(() => axiosClient.get(`${BASE_URL}/fuel`, { params: withCalendar(params) }));
export const getMaintenanceAnalytics = (params) => call(() => axiosClient.get(`${BASE_URL}/maintenance`, { params: withCalendar(params) }));
export const getMissionAnalytics = (params) => call(() => axiosClient.get(`${BASE_URL}/missions`, { params: withCalendar(params) }));
export const getCostAnalytics = (params) => call(() => axiosClient.get(`${BASE_URL}/costs`, { params: withCalendar(params) }));
export const getAlerts = (params) => call(() => axiosClient.get(`${BASE_URL}/alerts`, { params }));

export const ask = ({ question, conversationId, idempotencyKey }) =>
  call(
    () =>
      axiosClient.post(
        `${BASE_URL}/ask`,
        { question, conversationId, language: getCurrentLocale().code, calendar: getCurrentLocale().calendar },
        { ...ASK_TIMEOUT, headers: { 'Idempotency-Key': idempotencyKey } },
      ),
    'پاسخ دستیار دریافت نشد.',
  );

export const getConversations = () => call(() => axiosClient.get(`${BASE_URL}/conversations`));
export const getConversation = (id) => call(() => axiosClient.get(`${BASE_URL}/conversations/${id}`));
export const deleteConversation = (id) => call(() => axiosClient.delete(`${BASE_URL}/conversations/${id}`));

export const getUsage = () => call(() => axiosClient.get(`${BASE_URL}/usage`));
export const getQuota = () => call(() => axiosClient.get(`${BASE_URL}/quota`));

export const getProviderAdmin = (check = false) =>
  call(() => axiosClient.get(`${BASE_URL}/admin/providers`, { params: { check }, timeout: 60000 }));
export const updateProviderSettings = (settings) => call(() => axiosClient.put(`${BASE_URL}/admin/providers`, settings));
// ✅ روشن/خاموش و آدرس سرویس TransportGroup-ai (سوپرادمین)
export const updateServiceSettings = (data) => call(() => axiosClient.put(`${BASE_URL}/admin/service`, data));
// ✅ موتور گفتگو (سوپرادمین): نوع اجراکننده، آدرس و مدل محلی، مدل ابری
export const updateEngineSettings = (engine) => call(() => axiosClient.put(`${BASE_URL}/admin/engine`, engine));
// مدل‌های دانلودشده روی اجراکننده؛ providerType/baseUrl از فرم (خالی ⇐ مقدار ذخیره‌شده)
export const getEngineModels = ({ providerType, baseUrl, target } = {}) =>
  call(() => axiosClient.get(`${BASE_URL}/admin/engine/models`, {
    params: { providerType: providerType || undefined, baseUrl: baseUrl || undefined, target: target || undefined },
    timeout: 30000,
  }));
// ✅ دانلود و حذف مدل روی Ollama (سوپرادمین)؛ نوع و آدرس از فرم (خالی ⇐ مقدار ذخیره‌شده)
export const startModelPull = ({ model, providerType, baseUrl, target }) =>
  call(() => axiosClient.post(`${BASE_URL}/admin/engine/models/pull`, {
    model, providerType: providerType || null, baseUrl: baseUrl || null, target: target || 'primary',
  }));
export const getModelPulls = () => call(() => axiosClient.get(`${BASE_URL}/admin/engine/models/pulls`));
export const cancelModelPull = (id) =>
  call(() => axiosClient.post(`${BASE_URL}/admin/engine/models/pulls/${encodeURIComponent(id)}/cancel`));
export const deleteEngineModel = ({ model, providerType, baseUrl, target }) =>
  call(() => axiosClient.delete(`${BASE_URL}/admin/engine/models`, {
    params: { model, providerType: providerType || undefined, baseUrl: baseUrl || undefined, target: target || undefined },
    timeout: 60000,
  }));
// ✅ کلید هوش مصنوعی سازمان (مدیر سازمان)
export const getOrganizationAiSwitch = () => call(() => axiosClient.get(`${BASE_URL}/organization-switch`));
export const setOrganizationAiSwitch = (enabled) => call(() => axiosClient.put(`${BASE_URL}/organization-switch`, { enabled }));
export const testProvider = (name) =>
  call(() => axiosClient.post(`${BASE_URL}/admin/providers/${encodeURIComponent(name)}/test`, null, { timeout: 60000 }));
