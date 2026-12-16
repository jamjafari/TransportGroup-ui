import axiosClient from '@/core/http/axiosClient';
import i18n from '@/i18n';

import { activeCalendar } from '../monthLabel';

// ✅ پنل بازاریاب: بازاریاب از توکن تعیین می‌شود؛ هیچ شناسه‌ای از فرانت فرستاده نمی‌شود
export const getMyPartnerProfile = async () => {
  try {
    return (await axiosClient.get('/partners/me')).data;
  } catch (error) {
    throw new Error(error.response?.data?.message || i18n.t('ارتباط با سرور انجام نشد.'), { cause: error });
  }
};

const call = async (request) => {
  try {
    return (await request()).data;
  } catch (error) {
    throw new Error(error.response?.data?.message || i18n.t('ارتباط با سرور انجام نشد.'), { cause: error });
  }
};

export const getPartnerDashboard = () => call(() => axiosClient.get('/partners/me/dashboard', { params: { calendar: activeCalendar() } }));
export const getPartnerLeads = () => call(() => axiosClient.get('/partners/me/leads'));
export const getPartnerCompanies = () => call(() => axiosClient.get('/partners/me/companies'));
export const getMyCommissions = () => call(() => axiosClient.get('/partners/me/commissions'));
export const getMyCommissionBalance = () => call(() => axiosClient.get('/partners/me/balance'));
export const requestMyPayout = (amount) => call(() => axiosClient.post('/partners/me/payout-requests', { amount }));

// ---------- فاز ۱۱: جایگاه، نشان و رقابت ----------
export const getPartnerStanding = () => call(() => axiosClient.get('/partners/me/standing', { params: { calendar: activeCalendar() } }));
export const getPartnerLeaderboard = (month) =>
  call(() => axiosClient.get('/partners/me/leaderboard', { params: { calendar: activeCalendar(), ...(month ? { month } : {}) } }));

// ---------- فاز ۱۲: ثبت سرنخ از پنل بازاریاب ----------
export const createPartnerLead = (data) => call(() => axiosClient.post('/partners/me/leads', data));

// ---------- دوره‌ی آزمایشی: ساخت سازمان آزمایشی برای آشنایی مشتری با برنامه ----------
export const startTrialTenant = (data) => call(() => axiosClient.post('/partners/me/trials', data));

// ---------- فاز ۱۳: عملکرد، پورتفوی شرکت‌ها و مقایسه با شبکه ----------
export const getPartnerPerformance = () => call(() => axiosClient.get('/partners/me/performance', { params: { calendar: activeCalendar() } }));
