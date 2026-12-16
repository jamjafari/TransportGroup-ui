import { useEffect } from 'react';

import { Box } from '@mui/material';
import { Outlet, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import MarketingFooter from '@/modules/marketing/components/MarketingFooter';
import MarketingHeader from '@/modules/marketing/components/MarketingHeader';
import { MK } from '@/modules/marketing/theme/marketingPalette';
import { captureReferral } from '@/modules/marketing/utils/referral';

// ✅ چیدمان صفحات عمومی تجاری (/، /features، /pricing، ...) — جدا از MainLayout داشبورد و DemoLayout.
// صفحه‌ی تجاری همیشه روشن است؛ رنگ‌ها مستقیم از پالت تجاری می‌آیند، نه از حالت تیره‌ی برنامه.
const MarketingLayout = () => {
  const { t } = useTranslation();
  const { pathname, hash, search } = useLocation();

  // ✅ لینک معرفی بازاریاب (?ref=CODE) در هر صفحه‌ی سایت ⇐ برای فرم درخواست نگه داشته می‌شود
  useEffect(() => {
    captureReferral(search);
  }, [search]);

  // با رفتن به صفحه‌ی دیگر، از بالای صفحه شروع شود (مگر پیوند به یک بخش #)
  useEffect(() => {
    if (hash) {
      document.getElementById(hash.slice(1))?.scrollIntoView();
      return;
    }
    window.scrollTo(0, 0);
  }, [pathname, hash]);

  return (
    <Box sx={{ minHeight: '100vh', display: 'flex', flexDirection: 'column', bgcolor: MK.white, color: MK.text, overflowX: 'clip' }}>
      {/* پرش به محتوا با صفحه‌کلید */}
      <Box
        component="a"
        href="#main-content"
        sx={{
          position: 'absolute',
          insetInlineStart: 16,
          top: -60,
          zIndex: 2000,
          bgcolor: MK.navy,
          color: MK.white,
          px: 2,
          py: 1,
          borderRadius: 1.5,
          fontWeight: 700,
          '&:focus': { top: 12 },
        }}
      >
        {t('پرش به محتوای اصلی')}
      </Box>

      <MarketingHeader />

      <Box component="main" id="main-content" tabIndex={-1} sx={{ flexGrow: 1, outline: 'none' }}>
        <Outlet />
      </Box>

      <MarketingFooter />
    </Box>
  );
};

export default MarketingLayout;
