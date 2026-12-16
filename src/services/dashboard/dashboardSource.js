import axios from 'axios';

import i18n from '@/i18n';
import ResponseModel from '@/models/ResponseModel';
import apiClient from '@/services/apiClient';

// ✅ منبع داده‌ی کامپوننت‌های داشبورد اصلی.
// در دموی عمومی (/demo) همان کامپوننت‌ها از /public-demo/dashboard/* (بدون ورود، پایگاه داده‌ی دمو) خوانده می‌شوند.
// کلاینت دمو هیچ توکن و رهگیر ورود/رفرشی ندارد، پس خطای ۴۰۱ هرگز بازدیدکننده را به صفحه‌ی ورود نمی‌فرستد.

const demoAxios = axios.create({
  baseURL: `${import.meta.env.VITE_API_BASE_URL}/public-demo`,
  timeout: 15000,
});

demoAxios.interceptors.request.use((config) => {
  config.headers['Accept-Language'] = i18n.language;
  return config;
});

// همان شکل پاسخ apiClient (ResponseModel) تا سرویس داشبورد بدون تغییر کار کند
const demoClient = {
  get: async (url, config = {}) => {
    try {
      const response = await demoAxios.get(url, config);
      return new ResponseModel({ success: true, data: response.data });
    } catch (error) {
      return new ResponseModel({
        success: false,
        data: null,
        errors: error.response?.data?.message ? [error.response.data.message] : [],
        extra: { status: error.response?.status ?? 0 },
      });
    }
  },
};

let demoMode = false;

export const setDashboardDemoMode = (on) => {
  demoMode = Boolean(on);
};

export const isDashboardDemoMode = () => demoMode;

export const dashboardClient = () => (demoMode ? demoClient : apiClient);
