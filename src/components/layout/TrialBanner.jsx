import { Link as RouterLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { Alert, Button } from '@mui/material';

import useTenantContext from '@/context/tenant/useTenantContext';

// ✅ پیام همیشگی دوره‌ی آزمایشی (تا زمانی که سازمان آزمایشی است، حتی پس از پایان):
// دعوت به خرید اشتراک برای گسترش فعالیت. برای سازمان‌های غیرآزمایشی هیچ چیز نشان نمی‌دهد.
const TrialBanner = () => {
  const { t } = useTranslation();
  const { trial } = useTenantContext();

  if (!trial) return null;

  const message = trial.expired
    ? t('دوره‌ی آزمایشی شما به پایان رسیده است. اطلاعات شما محفوظ است؛ برای ثبت اطلاعات بیشتر اشتراک تهیه کنید.')
    : t(
        'دوره‌ی آزمایشی: {{days}} روز باقی مانده و فعالیت‌ها محدود است. برای گسترش فعالیت و ثبت اطلاعات بیشتر اشتراک تهیه کنید.',
        { days: trial.daysLeft },
      );

  return (
    <Alert
      severity={trial.expired ? 'error' : 'warning'}
      sx={{ mb: 2, alignItems: 'center' }}
      action={
        <Button
          component={RouterLink}
          to="/billing"
          color="inherit"
          size="small"
          variant="outlined"
          sx={{ whiteSpace: 'nowrap' }}
        >
          {t('خرید اشتراک')}
        </Button>
      }
    >
      {message}
    </Alert>
  );
};

export default TrialBanner;
