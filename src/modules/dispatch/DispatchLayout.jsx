import { memo, useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';

import { Badge, BottomNavigation, BottomNavigationAction, Box, IconButton, Paper, Stack, Tooltip, Typography } from '@mui/material';
import ChatIcon from '@mui/icons-material/Chat';
import LogoutIcon from '@mui/icons-material/Logout';
import MapIcon from '@mui/icons-material/Map';

import { useAuth } from '@/context/auth';
import { dispatchMessaging } from '@/modules/messaging/api/messagingApi';
import { refreshPushIfGranted } from '@/modules/messaging/push/pushClient';
import useAppManifest from '@/modules/messaging/hooks/useAppManifest';

const NAV_HEIGHT = 56;

// ✅ اپ دیسپچ (مدیر نقلیه / اپراتور): فقط نقشه و پیام. مانیفست جدا تا جدا از اپ راننده نصب شود.
const DispatchLayout = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAuth();
  const [unread, setUnread] = useState(0);

  // مانیفست اپ دیسپچ به‌جای مانیفست راننده (نصب روی صفحه‌ی اصلی با شروع از /dispatch)
  useAppManifest('/dispatch.webmanifest');

  const refreshUnread = useCallback(async () => {
    const response = await dispatchMessaging.context();
    if (response.success) setUnread(response.data?.unread ?? 0);
  }, []);

  useEffect(() => {
    let active = true;
    const tick = () => {
      if (active && document.visibilityState === 'visible') refreshUnread();
    };
    tick();
    refreshPushIfGranted('dispatch').catch(() => {});
    const timer = setInterval(tick, 20 * 1000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [refreshUnread]);

  const tab = location.pathname.startsWith('/dispatch/messages') ? 'messages' : 'map';

  return (
    <Box sx={{ height: '100dvh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
      <Stack
        direction="row"
        alignItems="center"
        sx={{ px: 2, height: 52, borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'background.paper', flexShrink: 0 }}
      >
        <Typography variant="subtitle1" fontWeight={700} sx={{ flexGrow: 1 }}>{t('اپ دیسپچ')}</Typography>
        <Tooltip title={t('خروج')}>
          <IconButton
            onClick={async () => {
              await logout();
              navigate('/login');
            }}
            aria-label={t('خروج')}
          >
            <LogoutIcon />
          </IconButton>
        </Tooltip>
      </Stack>

      <Box sx={{ flexGrow: 1, minHeight: 0, overflow: 'auto' }}>
        <Outlet context={{ unread, refreshUnread }} />
      </Box>

      <Paper square elevation={3} sx={{ flexShrink: 0 }}>
        <BottomNavigation
          showLabels
          value={tab}
          onChange={(_, value) => navigate(value === 'messages' ? '/dispatch/messages' : '/dispatch')}
          sx={{ height: NAV_HEIGHT }}
        >
          <BottomNavigationAction value="map" label={t('نقشه')} icon={<MapIcon />} />
          <BottomNavigationAction
            value="messages"
            label={t('پیام‌ها')}
            icon={<Badge color="error" badgeContent={unread} max={99}><ChatIcon /></Badge>}
          />
        </BottomNavigation>
      </Paper>
    </Box>
  );
};

export default memo(DispatchLayout);
