import axiosClient from '@/core/http/axiosClient';
import i18n from '@/i18n';
import { formatNumber } from '@/utils';

const call = async (request) => {
  try {
    return (await request()).data;
  } catch (error) {
    throw new Error(error.response?.data?.message || i18n.t('ارتباط با سرور انجام نشد.'), { cause: error });
  }
};

// ✅ هشدار اعتبار درگاه پیامک (فقط مالک)
export const getSmsAlert = () => call(() => axiosClient.get('/admin/sms/alert'));
export const checkSmsAlertNow = () => call(() => axiosClient.post('/admin/sms/alert/check'));
export const getSmsAlertSettings = () => call(() => axiosClient.get('/admin/sms/alert-settings'));
export const updateSmsAlertSettings = (data) => call(() => axiosClient.put('/admin/sms/alert-settings', data));

export const SMS_GATEWAY_PATH = '/admin/sms';

// متن هشدار با اعداد قالب‌بندی‌شده‌ی زبان فعال (پیام سرور فقط پشتیبان است)
export const smsAlertText = (alert, t) => {
  if (!alert) return '';
  const amount = formatNumber(Math.floor(alert.remainCreditToman ?? 0));
  switch (alert.level) {
    case 'Exhausted':
      return alert.rejectedForCreditSinceCheck > 0
        ? t('اعتبار حساب کاوه‌نگار تمام شده و {{count}} پیامک ارسال نشد؛ حساب را شارژ کنید.', { count: formatNumber(alert.rejectedForCreditSinceCheck) })
        : t('اعتبار حساب کاوه‌نگار تمام شده است؛ پیامک‌های سامانه ارسال نمی‌شوند. حساب را شارژ کنید.');
    case 'Expired':
      return t('حساب کاوه‌نگار منقضی شده است؛ پیامک‌ها ارسال نمی‌شوند. حساب را تمدید کنید.');
    case 'Unreachable':
      return t('آخرین بررسی اعتبار کاوه‌نگار انجام نشد (اتصال یا کلید).');
    case 'Low':
      return t('اعتبار کاوه‌نگار رو به اتمام است: {{amount}} تومان (کمتر از {{threshold}}). حساب را شارژ کنید.', {
        amount, threshold: formatNumber(alert.lowCreditThresholdToman),
      });
    case 'ExpiringSoon':
      return t('حساب کاوه‌نگار تا {{days}} روز دیگر منقضی می‌شود؛ تمدید کنید.', { days: formatNumber(alert.daysLeft ?? 0) });
    default:
      return alert.message ?? '';
  }
};
