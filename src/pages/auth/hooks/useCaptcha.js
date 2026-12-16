import { useCallback, useEffect, useState } from 'react';

import { AuthRepository } from '@/repositories';

// ✅ وضعیت کد امنیتی ورود.
// required: آیا تلاش بعدی کپچا لازم دارد (از سرور: بعد از اولین ورود ناموفق برای این IP یا نام کاربری).
// هر کد یک‌بار مصرف است؛ بعد از هر تلاش (موفق یا ناموفق) باید کد جدید گرفته شود.
const useCaptcha = () => {
  const [required, setRequired] = useState(false);
  const [captchaId, setCaptchaId] = useState(null);
  const [image, setImage] = useState(null);
  const [answer, setAnswer] = useState('');
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    setAnswer('');
    try {
      const result = await AuthRepository.captcha();
      setCaptchaId(result.captchaId);
      setImage(result.image);
    } catch {
      setCaptchaId(null);
      setImage(null);
    } finally {
      setLoading(false);
    }
  }, []);

  const require = useCallback(async () => {
    setRequired(true);
    await refresh();
  }, [refresh]);

  // اگر همین IP قبلاً ورود ناموفق داشته، کپچا از ابتدا نمایش داده شود
  useEffect(() => {
    let active = true;
    AuthRepository.captchaRequired()
      .then((needed) => {
        if (active && needed) require();
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, [require]);

  // داده‌هایی که همراه درخواست ورود فرستاده می‌شوند
  const payload = required ? { captchaId, captchaAnswer: answer } : {};

  return { required, image, answer, loading, setAnswer, refresh, require, payload };
};

export default useCaptcha;
