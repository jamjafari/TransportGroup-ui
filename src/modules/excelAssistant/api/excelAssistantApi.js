import axiosClient from '@/core/http/axiosClient';
import i18n from '@/i18n';

// ✅ دستیار هوشمند ورود اطلاعات: مستقیم با axiosClient (مثل dataImport) تا بدنه‌ی خطاها
// ({ message, validation }) حفظ شود. خطا به‌صورت Error با message، status و validation پرتاب می‌شود.
const BASE_URL = '/excel-import';
const LONG = { timeout: 180000 };

const toError = (error, fallback) => {
  const data = error.response?.data;
  const result = new Error(data?.message || i18n.t(fallback), { cause: error });
  result.status = error.response?.status;
  result.validation = data?.validation ?? null;
  return result;
};

const call = async (request, fallback = 'ارتباط با سرور انجام نشد.') => {
  try {
    return (await request()).data;
  } catch (error) {
    throw toError(error, fallback);
  }
};

const readBlobMessage = async (blob) => {
  try {
    return JSON.parse(await blob?.text?.())?.message ?? null;
  } catch {
    return null;
  }
};

export const createSession = (useCloudAi) => call(() => axiosClient.post(`${BASE_URL}/sessions`, { useCloudAi }));

export const getSession = (id) => call(() => axiosClient.get(`${BASE_URL}/sessions/${id}`));

export const uploadFiles = (id, files) => {
  const form = new FormData();
  files.forEach((file) => form.append('files', file));
  return call(() => axiosClient.post(`${BASE_URL}/sessions/${id}/files`, form, LONG), 'بارگذاری فایل‌ها انجام نشد.');
};

export const removeFile = (id, fileId) => call(() => axiosClient.delete(`${BASE_URL}/sessions/${id}/files/${fileId}`));

export const inspect = (id, headerRows = []) =>
  call(() => axiosClient.post(`${BASE_URL}/sessions/${id}/inspect`, { headerRows }, LONG), 'بررسی فایل‌ها انجام نشد.');

export const getFieldCatalog = () => call(() => axiosClient.get(`${BASE_URL}/fields`));

export const suggestMappings = (id) =>
  call(() => axiosClient.post(`${BASE_URL}/sessions/${id}/suggest-mappings`, null, LONG), 'پیشنهاد نگاشت انجام نشد.');

export const saveMappings = (id, sheets) => call(() => axiosClient.put(`${BASE_URL}/sessions/${id}/mappings`, { sheets }));

export const mapRelationships = (id) =>
  call(() => axiosClient.post(`${BASE_URL}/sessions/${id}/map-relationships`, null, LONG), 'تشخیص روابط انجام نشد.');

export const updateRows = (id, payload) => call(() => axiosClient.put(`${BASE_URL}/sessions/${id}/rows`, payload));

export const validateSession = (id) =>
  call(() => axiosClient.post(`${BASE_URL}/sessions/${id}/validate`, null, LONG), 'بررسی اطلاعات انجام نشد.');

export const getPreview = (id, params) =>
  call(() => axiosClient.get(`${BASE_URL}/sessions/${id}/preview`, { params, ...LONG }));

// کلید یکتای هر تأیید: تکرار همان درخواست (مثلاً قطع شبکه) نتیجه‌ی قبلی را برمی‌گرداند، نه ورود دوباره
export const confirmImport = (id, idempotencyKey) =>
  call(
    () => axiosClient.post(`${BASE_URL}/sessions/${id}/confirm`, null, { headers: { 'Idempotency-Key': idempotencyKey }, ...LONG }),
    'ذخیره‌ی اطلاعات انجام نشد.',
  );

export const getResult = (id) => call(() => axiosClient.get(`${BASE_URL}/sessions/${id}/result`));

export const cancelSession = (id) => call(() => axiosClient.post(`${BASE_URL}/sessions/${id}/cancel`));

export const getHistory = () => call(() => axiosClient.get(`${BASE_URL}/history`));

export const getTemplates = () => call(() => axiosClient.get(`${BASE_URL}/templates`));

export const saveTemplate = (id, payload) => call(() => axiosClient.post(`${BASE_URL}/sessions/${id}/templates`, payload));

export const deleteTemplate = (templateId) => call(() => axiosClient.delete(`${BASE_URL}/templates/${templateId}`));

export const downloadErrorReport = async (id) => {
  try {
    const response = await axiosClient.get(`${BASE_URL}/sessions/${id}/errors`, { responseType: 'blob' });
    const href = URL.createObjectURL(response.data);
    const link = document.createElement('a');
    link.href = href;
    link.download = `excel-import-${id}-errors.xlsx`;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(href);
  } catch (error) {
    const message = await readBlobMessage(error.response?.data);
    throw new Error(message || i18n.t('دریافت فایل انجام نشد.'), { cause: error });
  }
};
