import axiosClient from '@/core/http/axiosClient';
import i18n from '@/i18n';

// ✅ مستقیم با axiosClient (مثل attachmentApi): پاسخ خطای ذخیره‌ی نهایی شامل پیش‌نمایش تازه است
// ({ message, preview }) که apiClient آن را دور می‌ریزد. خطاها به‌صورت Error با message و preview پرتاب می‌شوند.
const BASE_URL = '/imports';

const toError = (error, fallback) => {
  const data = error.response?.data;
  const result = new Error(data?.message || i18n.t(fallback), { cause: error });
  result.preview = data?.preview ?? null;
  result.status = error.response?.status;
  return result;
};

const call = async (request, fallback) => {
  try {
    const response = await request();
    return response.data;
  } catch (error) {
    throw toError(error, fallback);
  }
};

// فایل باینری (قالب یا گزارش خطا) ⇐ دانلود در مرورگر
const download = async (url, fileName) => {
  try {
    const response = await axiosClient.get(url, { responseType: 'blob' });
    const href = URL.createObjectURL(response.data);
    const link = document.createElement('a');
    link.href = href;
    link.download = fileName;
    document.body.appendChild(link);
    link.click();
    link.remove();
    URL.revokeObjectURL(href);
  } catch (error) {
    const message = await readBlobMessage(error.response?.data);
    throw new Error(message || i18n.t('دریافت فایل انجام نشد.'), { cause: error });
  }
};

// پاسخ خطای درخواست blob هم blob است؛ پیام سرور از داخل آن خوانده می‌شود
const readBlobMessage = async (blob) => {
  try {
    return JSON.parse(await blob?.text?.())?.message ?? null;
  } catch {
    return null;
  }
};

export const downloadTemplate = (entityType, fileName) =>
  download(`${BASE_URL}/templates/${entityType}`, fileName);

export const downloadErrorReport = (batchId) =>
  download(`${BASE_URL}/${batchId}/errors`, `import-${batchId}-errors.xlsx`);

export const previewImport = (entityType, file) => {
  const formData = new FormData();
  formData.append('entityType', entityType);
  formData.append('file', file);

  return call(
    () => axiosClient.post(`${BASE_URL}/preview`, formData, { timeout: 120000 }),
    'بررسی فایل انجام نشد.',
  );
};

export const remapImport = (batchId, mapping) =>
  call(
    () => axiosClient.post(`${BASE_URL}/${batchId}/remap`, { mapping }, { timeout: 120000 }),
    'بررسی دوباره‌ی فایل انجام نشد.',
  );

export const commitImport = (batchId) =>
  call(
    () => axiosClient.post(`${BASE_URL}/${batchId}/commit`, null, { timeout: 180000 }),
    'ذخیره‌ی اطلاعات انجام نشد.',
  );

export const cancelImport = (batchId) =>
  call(() => axiosClient.post(`${BASE_URL}/${batchId}/cancel`), 'لغو انجام نشد.');

export const getImportHistory = (entityType) =>
  call(
    () => axiosClient.get(`${BASE_URL}/history`, { params: entityType ? { entityType } : undefined }),
    'دریافت سابقه‌ی ورود اطلاعات انجام نشد.',
  );
