import { apiClient } from '@/services';

// تبدیل گفتار با مدل ممکن است چند ثانیه طول بکشد
export const SPEECH_TIMEOUT_MS = 90 * 1000;

export const speechForm = (blob, language) => {
  const type = blob.type || 'audio/webm';
  const extension = type.includes('mp4') ? 'm4a' : type.includes('ogg') ? 'ogg' : 'webm';
  const form = new FormData();
  form.append('file', blob, `voice.${extension}`);
  form.append('language', language);
  return form;
};

// ✅ سمت راننده: گفت‌وگو با دیسپچ سازمان
export const driverMessaging = {
  context: () => apiClient.get('/driver/messages/context'),
  list: () => apiClient.get('/driver/messages'),
  send: (payload) => apiClient.post('/driver/messages', payload),
  markRead: () => apiClient.post('/driver/messages/read'),
  transcribe: (blob, language = 'fa') =>
    apiClient.post('/driver/speech/transcribe', speechForm(blob, language), { config: { timeout: SPEECH_TIMEOUT_MS } }),
};

// ✅ سمت دیسپچ (مدیر نقلیه / اپراتور): صندوق مشترک سازمان
export const dispatchMessaging = {
  context: () => apiClient.get('/dispatch/context'),
  conversations: () => apiClient.get('/dispatch/conversations'),
  list: (driverId) => apiClient.get(`/dispatch/conversations/${driverId}/messages`),
  send: (driverId, payload) => apiClient.post(`/dispatch/conversations/${driverId}/messages`, payload),
  markRead: (driverId) => apiClient.post(`/dispatch/conversations/${driverId}/read`),
  activeLocations: () => apiClient.get('/dispatch/active-locations'),
  transcribe: (blob, language = 'fa') =>
    apiClient.post('/dispatch/speech/transcribe', speechForm(blob, language), { config: { timeout: SPEECH_TIMEOUT_MS } }),
};

export const pushApi = {
  publicKey: () => apiClient.get('/push/public-key'),
  subscribe: (payload) => apiClient.post('/push/subscriptions', payload),
  unsubscribe: (endpoint) => apiClient.delete('/push/subscriptions', { params: { endpoint } }),
};

// ✅ بازاریاب (اپ بازاریاب): گفت‌وگو با پلتفرم و با مشتریان خودش
export const partnerMessaging = {
  context: () => apiClient.get('/partners/me/messages/context'),
  customers: () => apiClient.get('/partners/me/messages/customers'),
  listPlatform: () => apiClient.get('/partners/me/messages/platform'),
  sendPlatform: (payload) => apiClient.post('/partners/me/messages/platform', payload),
  readPlatform: () => apiClient.post('/partners/me/messages/platform/read'),
  listCustomer: (tenantId) => apiClient.get(`/partners/me/messages/customers/${tenantId}`),
  sendCustomer: (tenantId, payload) => apiClient.post(`/partners/me/messages/customers/${tenantId}`, payload),
  readCustomer: (tenantId) => apiClient.post(`/partners/me/messages/customers/${tenantId}/read`),
};

// ✅ پلتفرم (سوپرادمین / مدیر فروش): صندوق مشترک پیام بازاریابان
export const platformPartnerMessaging = {
  threads: () => apiClient.get('/admin/partner-messages'),
  unread: () => apiClient.get('/admin/partner-messages/unread'),
  list: (partnerId) => apiClient.get(`/admin/partner-messages/${partnerId}`),
  send: (partnerId, payload) => apiClient.post(`/admin/partner-messages/${partnerId}`, payload),
  markRead: (partnerId) => apiClient.post(`/admin/partner-messages/${partnerId}/read`),
  customerThreads: (partnerId) => apiClient.get(`/admin/partner-messages/${partnerId}/customers`),
  customerThread: (partnerId, tenantId) => apiClient.get(`/admin/partner-messages/${partnerId}/customers/${tenantId}`),
};

// ✅ مدیر سازمانِ مشتری: گفت‌وگو با بازاریاب سازمان
export const customerPartnerMessaging = {
  context: () => apiClient.get('/partner-messages/context'),
  list: () => apiClient.get('/partner-messages'),
  send: (payload) => apiClient.post('/partner-messages', payload),
  markRead: () => apiClient.post('/partner-messages/read'),
};
