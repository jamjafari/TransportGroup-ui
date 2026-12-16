import React, { memo, useState } from 'react';

// پیام «به‌دلیل عدم فعالیت خارج شدید» فقط یک‌بار بعد از خروج خودکار
const readIdleNotice = () => {
  try {
    const idle = sessionStorage.getItem('tg_logout_reason') === 'idle';
    sessionStorage.removeItem('tg_logout_reason');
    return idle;
  } catch {
    return false;
  }
};

import { useTranslation } from 'react-i18next';

// ✅ New
import { AppForm } from '@/components/common/forms';

import { AppStack } from '@/components/common/layout/AppStack';

import { AppTextField } from '@/components/common/forms/inputs';

import { AppButton } from '@/components/common/buttons';

import { AppAlert } from '@/components/common/alerts';

import useLogin from '../hooks/useLogin';
import CaptchaField from './CaptchaField';
import ForgotPasswordDialog from './ForgotPasswordDialog';
import { Button } from '@mui/material';

const LoginForm = () => {
  const { t } = useTranslation();

  const {
    username,
    password,
    loading,
    error,
    captcha,

    setUsername,
    setPassword,

    handleSubmit,
  } = useLogin();
  const [idleNotice] = useState(readIdleNotice);
  // ✅ پس از ورود ناموفق، دکمه‌ی «فراموشی نام کاربری یا رمز» نمایش داده می‌شود
  const [forgotOpen, setForgotOpen] = useState(false);

  return (
    <AppForm onSubmit={handleSubmit}>
      <AppStack spacing={3}>
        {idleNotice && !error && (
          <AppAlert open severity="info" title={t('خروج خودکار')}>
            {t('به‌دلیل ۳۰ دقیقه عدم فعالیت از سامانه خارج شدید. لطفاً دوباره وارد شوید.')}
          </AppAlert>
        )}

        {!!error && (
          <AppAlert open severity="error" title={t('خطا')}>
            {error}
          </AppAlert>
        )}

        {!!error && (
          <Button variant="text" size="small" onClick={() => setForgotOpen(true)} sx={{ alignSelf: 'flex-start', mt: -1.5 }}>
            {t('نام کاربری یا رمز را فراموش کرده‌اید؟')}
          </Button>
        )}

        <AppTextField
          fullWidth
          required
          name="username"
          autoComplete="username"
          label={t('نام کاربری')}
          placeholder={t('نام کاربری را وارد کنید')}
          value={username}
          onChange={(e) => setUsername(e.target.value)}
        />

        <AppTextField
          fullWidth
          required
          name="password"
          type="password"
          autoComplete="current-password"
          label={t('رمز عبور')}
          placeholder={t('رمز عبور را وارد کنید')}
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />

        {captcha.required && (
          <CaptchaField
            image={captcha.image}
            loading={captcha.loading}
            value={captcha.answer}
            onChange={captcha.setAnswer}
            onRefresh={captcha.refresh}
          />
        )}

        <AppButton fullWidth size="large" type="submit" loading={loading}>
          {t('ورود به سامانه')}
        </AppButton>
      </AppStack>

      <ForgotPasswordDialog open={forgotOpen} initialUserName={username} onClose={() => setForgotOpen(false)} />
    </AppForm>
  );
};

export default memo(LoginForm);
