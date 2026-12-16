import { memo, useEffect } from 'react';
import { Outlet } from 'react-router-dom';

import { refreshPushIfGranted } from '@/modules/messaging/push/pushClient';

import CarDisplayProvider from './CarDisplayProvider';

// ✅ چیدمان مشترک صفحه‌های اپ راننده: حالت مانیتور خودرو بین صفحه‌ها پایدار می‌ماند.
// با باز شدن اپ، اشتراک اعلان (اگر اجازه داده شده) بی‌صدا تازه می‌شود تا زبان فعلی اپ روی سرور ثبت شود.
const DriverAppLayout = () => {
  useEffect(() => {
    refreshPushIfGranted('driver').catch(() => {});
  }, []);

  return (
    <CarDisplayProvider>
      <Outlet />
    </CarDisplayProvider>
  );
};

export default memo(DriverAppLayout);
