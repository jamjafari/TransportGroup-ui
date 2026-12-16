import { useState } from 'react';

import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { useAuth } from '@/hooks';
import { getPostLoginRedirect } from '@/utils/authRedirect'; // ✅ اضافه شد

import useCaptcha from './useCaptcha';

// ✅ «مرا به خاطر بسپار» حذف شد: نشست بعد از ۳۰ دقیقه بی‌فعالیتی همیشه بسته می‌شود.
// ✅ بعد از اولین ورود ناموفق، تلاش بعدی با کد امنیتی (کپچا) انجام می‌شود.
const useLogin = () => {
  const navigate = useNavigate();
  const { login } = useAuth();
  const { t } = useTranslation();
  const captcha = useCaptcha();

  const [username, setUsername] = useState('');
  const [password, setPassword] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async () => {
    setError('');

    if (captcha.required && !captcha.answer.trim()) {
      setError(t('لطفاً کد امنیتی را وارد کنید.'));
      return;
    }

    setLoading(true);

    try {
      const result = await login({ username, password, ...captcha.payload });

      if (result.mustChangePassword) {
        navigate('/force-change-password', { state: { username } });
        return;
      }

      navigate(getPostLoginRedirect(result.user)); // ✅ اصلاح شد
    } catch (err) {
      const status = err.response?.status;
      const data = err.response?.data;

      if (status === 429) {
        // ✅ قفل موقت بعد از تلاش‌های ناموفق متعدد.
        // پیام از سرور می‌آید و به زبان صفحه است (هدر Accept-Language در requestInterceptor).
        setError(data?.message || t('تعداد تلاش‌ها زیاد است. لطفاً چند دقیقه‌ی دیگر دوباره تلاش کنید.'));
      } else if (status === 401) {
        setError(data?.message || t('نام کاربری یا رمز عبور صحیح نیست.'));
      } else if (status === 400 && data?.captchaRequired) {
        setError(data?.message || t('کد امنیتی اشتباه است.'));
      } else if (!err.response) {
        setError(t('خطا در برقراری ارتباط با سرور. اتصال اینترنت را بررسی کنید.'));
      } else {
        setError(data?.message || t('خطایی رخ داد. لطفاً دوباره تلاش کنید.'));
      }

      // ✅ بعد از هر تلاش ناموفق: کد قبلی باطل شده، کد جدید (و اگر لازم شد، نمایش کپچا)
      if (data?.captchaRequired || captcha.required) {
        captcha.require();
      }
      setPassword('');
    } finally {
      setLoading(false);
    }
  };

  return {
    username,
    password,
    loading,
    error,
    captcha,
    setUsername,
    setPassword,
    handleSubmit,
  };
};

export default useLogin;
