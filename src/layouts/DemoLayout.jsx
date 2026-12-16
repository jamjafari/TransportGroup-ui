import { Outlet } from 'react-router-dom';

import { Box, Button, Chip, Stack, Typography } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';
import ArrowForwardIcon from '@mui/icons-material/ArrowForward';
import ScienceIcon from '@mui/icons-material/Science';

import { BatoroCar } from '@/components/layout/BatoroLogo';
import LanguageToggle from '@/components/layout/LanguageToggle';
import i18n from '@/i18n';

import { DemoSessionProvider } from '@/modules/demo/context/DemoSessionContext';
import DemoSimulationControls from '@/modules/demo/components/DemoSimulationControls';
import { MARKETING_SITE_URL } from '@/modules/demo/config/demoMapConfig';

// ✅ چیدمان جداگانه‌ی دموی عمومی — مستقل از MainLayout داشبورد (بدون منو، بدون ورود)
const DemoLayout = () => {
  const BackIcon = i18n.dir() === 'rtl' ? ArrowForwardIcon : ArrowBackIcon;

  return (
    <DemoSessionProvider>
      <Box sx={{ minHeight: '100vh', bgcolor: 'background.default' }}>
        <Box
          component="header"
          sx={{
            position: 'sticky',
            top: 0,
            zIndex: 1100,
            bgcolor: 'background.paper',
            borderBottom: '1px solid',
            borderColor: 'divider',
          }}
        >
          <Stack
            direction="row"
            alignItems="center"
            flexWrap="wrap"
            gap={1.5}
            sx={{ px: { xs: 2, md: 3 }, py: 1.25, maxWidth: 1600, mx: 'auto' }}
          >
            <BatoroCar height={34} />
            <Box sx={{ flexGrow: 1, minWidth: 180 }}>
              <Typography variant="subtitle1" fontWeight={800} lineHeight={1.2}>
                {i18n.t('شرکت حمل‌ونقل نمونه آریا')}
              </Typography>
              <Typography variant="caption" color="text.secondary">
                {i18n.t('دموی تعاملی سامانه‌ی مدیریت ناوگان باتورو')}
              </Typography>
            </Box>

            <Chip icon={<ScienceIcon />} color="warning" label={i18n.t('محیط نمایشی')} sx={{ fontWeight: 700 }} />

            <DemoSimulationControls />
            <LanguageToggle />

            <Button size="small" variant="text" href={MARKETING_SITE_URL} startIcon={<BackIcon />}>
              {i18n.t('بازگشت به وب‌سایت')}
            </Button>
          </Stack>
        </Box>

        <Box component="main" sx={{ px: { xs: 2, md: 3 }, py: 2.5, maxWidth: 1600, mx: 'auto' }}>
          <Outlet />
        </Box>
      </Box>
    </DemoSessionProvider>
  );
};

export default DemoLayout;
