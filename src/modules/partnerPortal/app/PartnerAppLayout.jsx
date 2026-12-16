import { memo, useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Outlet, useLocation, useNavigate } from 'react-router-dom';

import { Badge, BottomNavigation, BottomNavigationAction, Box, IconButton, Paper, Stack, Tooltip, Typography } from '@mui/material';
import ChatIcon from '@mui/icons-material/Chat';
import DashboardIcon from '@mui/icons-material/Dashboard';
import LogoutIcon from '@mui/icons-material/Logout';

import { useAuth } from '@/context/auth';
import { partnerMessaging } from '@/modules/messaging/api/messagingApi';
import useAppManifest from '@/modules/messaging/hooks/useAppManifest';
import { refreshPushIfGranted } from '@/modules/messaging/push/pushClient';

// ✅ اپ بازاریاب (PWA): داشبورد خود بازاریاب + پیام با پشتیبانی پلتفرم و مشتریان خودش
const PartnerAppLayout = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { logout } = useAuth();
  const [unread, setUnread] = useState({ platform: 0, customers: 0 });

  useAppManifest('/partner.webmanifest');

  const refreshUnread = useCallback(async () => {
    const response = await partnerMessaging.context();
    if (response.success) {
      setUnread({ platform: response.data?.platformUnread ?? 0, customers: response.data?.customersUnread ?? 0 });
    }
  }, []);

  useEffect(() => {
    let active = true;
    const tick = () => {
      if (active && document.visibilityState === 'visible') refreshUnread();
    };
    tick();
    refreshPushIfGranted('partner').catch(() => {});
    const timer = setInterval(tick, 20 * 1000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [refreshUnread]);

  const tab = location.pathname.startsWith('/partner/app/messages') ? 'messages' : 'dashboard';

  return (
    <Box sx={{ height: '100dvh', display: 'flex', flexDirection: 'column', bgcolor: 'background.default' }}>
      <Stack
        direction="row"
        alignItems="center"
        sx={{ px: 2, height: 52, borderBottom: '1px solid', borderColor: 'divider', bgcolor: 'background.paper', flexShrink: 0 }}
      >
        <Typography variant="subtitle1" fontWeight={700} sx={{ flexGrow: 1 }}>{t('اپ بازاریاب')}</Typography>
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
          onChange={(_, value) => navigate(value === 'messages' ? '/partner/app/messages' : '/partner/app')}
          sx={{ height: 56 }}
        >
          <BottomNavigationAction value="dashboard" label={t('داشبورد')} icon={<DashboardIcon />} />
          <BottomNavigationAction
            value="messages"
            label={t('پیام‌ها')}
            icon={<Badge color="error" badgeContent={unread.platform + unread.customers} max={99}><ChatIcon /></Badge>}
          />
        </BottomNavigation>
      </Paper>
    </Box>
  );
};

export default memo(PartnerAppLayout);
