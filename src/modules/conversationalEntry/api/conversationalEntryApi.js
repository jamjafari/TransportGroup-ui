import axiosClient from '@/core/http/axiosClient';
import { apiClient } from '@/services';
import { speechForm, SPEECH_TIMEOUT_MS } from '@/modules/messaging/api/messagingApi';

// ✅ ورود با گفتگو در فرم‌ها (سرور: api/conversational-entry)
const call = async (request) => {
  try {
    return (await request()).data;
  } catch (error) {
    const wrapped = new Error(error.response?.data?.message || error.message, { cause: error });
    wrapped.status = error.response?.status;
    throw wrapped;
  }
};

export const getConversationalConfig = () => call(() => axiosClient.get('/conversational-entry/config'));
export const getConversationalAdmin = () => call(() => axiosClient.get('/conversational-entry/admin'));
export const updateConversationalAdmin = (body) => call(() => axiosClient.put('/conversational-entry/admin', body));
export const getConversationalOrganization = () => call(() => axiosClient.get('/conversational-entry/organization'));
export const updateConversationalOrganization = (body) => call(() => axiosClient.put('/conversational-entry/organization', body));

// گفتار به متن روی سرور (سهم صدای اشتراک)؛ خطا ⇒ useSpeechToText به گفتار مرورگر برمی‌گردد
// (قالب پاسخ apiClient: { success, data: { text } } همان‌که useSpeechToText انتظار دارد)
export const transcribeConversationalSpeech = (blob, language = 'fa') =>
  apiClient.post('/conversational-entry/speech/transcribe', speechForm(blob, language), { config: { timeout: SPEECH_TIMEOUT_MS } });

// استخراج فیلدها با هوش مصنوعی (فقط وقتی موتور مؤثر Ai است)؛ خطا ⇒ تجزیه‌گر داخل مرورگر
export const extractConversationalFields = (body) =>
  call(() => axiosClient.post('/conversational-entry/extract', body, { timeout: 90000 }));
