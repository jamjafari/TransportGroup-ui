import { memo, useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import {
  Badge, Box, Button, CircularProgress, Divider, IconButton, List, ListItemButton, Popover, Stack, Tooltip, Typography,
} from '@mui/material';
import SmsIcon from '@mui/icons-material/Sms';

import { useAuth } from '@/hooks';
import { formatDateTime, formatNumber } from '@/utils';
import { dispatchMessaging } from '@/modules/messaging/api/messagingApi';

// ✅ دسترسی سریع به پیام‌های رانندگان از نوار بالای وب (مدیر نقلیه/اپراتور):
// عدد خوانده‌نشده هر ۳۰ ثانیه تازه می‌شود؛ کلیک ⇐ آخرین گفت‌وگوها و ورود به گفت‌وگو.
const DriverMessagesHeaderButton = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { can } = useAuth();
  const visible = can('DriverMessages.Send') && !can('Tenant.ManageAll');

  const [unread, setUnread] = useState(0);
  const [anchor, setAnchor] = useState(null);
  const [items, setItems] = useState(null);

  const refresh = useCallback(async () => {
    const response = await dispatchMessaging.context();
    if (response.success) setUnread(response.data?.unread ?? 0);
  }, []);

  useEffect(() => {
    if (!visible) return undefined;
    let active = true;
    const tick = () => {
      if (active && document.visibilityState === 'visible') refresh().catch(() => {});
    };
    tick();
    const timer = setInterval(tick, 30 * 1000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [visible, refresh]);

  if (!visible) return null;

  const open = async (event) => {
    setAnchor(event.currentTarget);
    setItems(null);
    const response = await dispatchMessaging.conversations();
    setItems(response.success ? (response.data ?? []).slice(0, 6) : []);
  };

  const go = (path) => {
    setAnchor(null);
    navigate(path);
  };

  const hint = unread ? t('پیام رانندگان: {{count}} خوانده‌نشده', { count: formatNumber(unread) }) : t('پیام رانندگان');

  return (
    <>
      <Tooltip title={hint}>
        <IconButton color="inherit" onClick={open} aria-label={hint}>
          <Badge color="error" badgeContent={unread} max={99} invisible={!unread}>
            <SmsIcon />
          </Badge>
        </IconButton>
      </Tooltip>
      <Popover
        open={!!anchor}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        transformOrigin={{ vertical: 'top', horizontal: 'center' }}
        slotProps={{ paper: { sx: { width: { xs: 'calc(100vw - 32px)', sm: 360 }, p: 1.5, borderRadius: 3 } } }}
      >
        <Typography variant="subtitle1" fontWeight={700} sx={{ px: 0.5 }}>{t('پیام رانندگان')}</Typography>
        <Divider sx={{ my: 1 }} />
        {items === null ? (
          <Box sx={{ textAlign: 'center', py: 2 }}><CircularProgress size={22} /></Box>
        ) : items.length === 0 ? (
          <Typography variant="body2" color="text.secondary" sx={{ px: 0.5, py: 1 }}>{t('هنوز گفت‌وگویی با رانندگان نیست.')}</Typography>
        ) : (
          <List dense disablePadding>
            {items.map((c) => (
              <ListItemButton key={c.driverId} onClick={() => go(`/dispatch/messages/${c.driverId}`)} sx={{ borderRadius: 1.5 }}>
                <Stack sx={{ minWidth: 0, flexGrow: 1 }}>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Typography variant="body2" fontWeight={c.unread ? 700 : 500} noWrap sx={{ flexGrow: 1 }}>{c.driverName}</Typography>
                    {c.unread > 0 && <Badge color="error" badgeContent={c.unread} max={99} sx={{ mx: 1 }} />}
                  </Stack>
                  <Typography variant="caption" color="text.secondary" noWrap>{c.lastMessage ?? ''}</Typography>
                  {c.lastAt && <Typography variant="caption" color="text.disabled">{formatDateTime(c.lastAt)}</Typography>}
                </Stack>
              </ListItemButton>
            ))}
          </List>
        )}
        <Button fullWidth variant="outlined" size="small" sx={{ mt: 1 }} onClick={() => go('/dispatch/messages')}>
          {t('همه‌ی پیام‌ها')}
        </Button>
      </Popover>
    </>
  );
};

export default memo(DriverMessagesHeaderButton);
