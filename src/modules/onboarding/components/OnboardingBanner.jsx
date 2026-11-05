import { memo, useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { Alert, AlertTitle, Button } from '@mui/material';
import RocketLaunchOutlinedIcon from '@mui/icons-material/RocketLaunchOutlined';

import { useAuth } from '@/hooks';
import { IMPORT_PERMISSION } from '@/modules/dataImport';

import { getOnboardingStatus } from '../api/onboardingApi';

// ✅ یادآوری راه‌اندازی اولیه در داشبورد، فقط برای مدیر سازمانی که راه‌اندازی را تمام نکرده
const OnboardingBanner = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { can } = useAuth();
  const allowed = can(IMPORT_PERMISSION);
  const [status, setStatus] = useState(null);

  useEffect(() => {
    if (!allowed) return;
    let active = true;
    getOnboardingStatus()
      .then((result) => active && setStatus(result))
      .catch(() => {}); // سوپرادمین بدون سازمان و ... ⇐ بنر نمایش داده نمی‌شود
    return () => {
      active = false;
    };
  }, [allowed]);

  if (!allowed || !status || status.isCompleted) return null;

  return (
    <Alert
      severity="info"
      icon={<RocketLaunchOutlinedIcon />}
      sx={{ mb: 2 }}
      action={
        <Button color="inherit" variant="outlined" size="small" onClick={() => navigate('/onboarding')}>
          {status.currentStep > 0 ? t('ادامه راه‌اندازی') : t('شروع راه‌اندازی')}
        </Button>
      }
    >
      <AlertTitle>{t('راه‌اندازی اولیه‌ی سازمان')}</AlertTitle>
      {t('شعب، خودروها، رانندگان و سایر اطلاعات پایه را یک‌جا از فایل اکسل وارد کنید تا سامانه آماده‌ی استفاده شود.')}
    </Alert>
  );
};

export default memo(OnboardingBanner);
