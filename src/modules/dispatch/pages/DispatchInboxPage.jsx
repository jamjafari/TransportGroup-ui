import { memo, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useOutletContext } from 'react-router-dom';

import {
  Alert, Avatar, Badge, Box, Divider, InputAdornment, List, ListItemAvatar, ListItemButton, ListItemText,
  Stack, TextField, Typography,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';

import { dispatchMessaging } from '@/modules/messaging/api/messagingApi';
import PushToggle from '@/modules/messaging/components/PushToggle';
import toApiError from '@/services/apiError';
import { formatDateTime } from '@/utils';
import { IranPlate } from '@/components/common/plate';

// ✅ صندوق مشترک سازمان: همه‌ی رانندگان؛ خوانده‌نشده‌ها و گفت‌وگوهای اخیر بالاتر
const DispatchInboxPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { unread } = useOutletContext() ?? {};
  const [items, setItems] = useState(null);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState('');

  useEffect(() => {
    let active = true;
    const load = () => {
      if (document.visibilityState !== 'visible') return;
      dispatchMessaging.conversations().then((response) => {
        if (!active) return;
        if (response.success) {
          setItems(response.data ?? []);
          setError(null);
        } else {
          setError(toApiError(response, 'فهرست گفت‌وگوها بارگذاری نشد.').message);
        }
      });
    };
    load();
    const timer = setInterval(load, 20 * 1000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [unread]);

  const filtered = useMemo(() => {
    const q = query.trim();
    if (!items || !q) return items ?? [];
    return items.filter((c) => [c.driverName, c.missionCode, c.plateNumber].some((v) => v?.includes(q)));
  }, [items, query]);

  return (
    <Box sx={{ maxWidth: 640, mx: 'auto', p: 2 }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1} mb={1.5} flexWrap="wrap" gap={1}>
        <Typography variant="h6" fontWeight={700}>{t('پیام رانندگان')}</Typography>
        <PushToggle app="dispatch" />
      </Stack>
      <TextField
        size="small"
        fullWidth
        placeholder={t('جستجوی راننده، کد مأموریت یا پلاک')}
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> }}
        sx={{ mb: 1 }}
      />
      {error && <Alert severity="error" sx={{ mb: 1 }}>{error}</Alert>}
      {items && filtered.length === 0 && (
        <Typography variant="body2" color="text.secondary" sx={{ py: 3, textAlign: 'center' }}>
          {t('راننده‌ای پیدا نشد.')}
        </Typography>
      )}
      <List disablePadding>
        {filtered.map((c, index) => (
          <Box key={c.driverId}>
            {index > 0 && <Divider component="li" />}
            <ListItemButton onClick={() => navigate(`/dispatch/messages/${c.driverId}`)} sx={{ px: 1 }}>
              <ListItemAvatar>
                <Badge color="error" badgeContent={c.unread} max={99}>
                  <Avatar>{c.driverName?.charAt(0) ?? '?'}</Avatar>
                </Badge>
              </ListItemAvatar>
              <ListItemText
                primary={
                  <Stack direction="row" justifyContent="space-between" spacing={1}>
                    <Typography variant="body2" fontWeight={c.unread ? 700 : 600} noWrap>{c.driverName}</Typography>
                    {c.lastAt && (
                      <Typography variant="caption" color="text.secondary" noWrap>{formatDateTime(c.lastAt)}</Typography>
                    )}
                  </Stack>
                }
                secondary={
                  <>
                    {c.missionCode && (
                      <Typography component="span" variant="caption" display="flex" sx={{ alignItems: 'center', gap: 0.75 }} noWrap>
                        {c.missionCode}{c.plateNumber ? <IranPlate value={c.plateNumber} /> : null}
                      </Typography>
                    )}
                    <Typography component="span" variant="caption" color="text.secondary" display="block" noWrap>
                      {c.lastMessage
                        ? `${c.lastFrom === 'dispatch' ? `${t('شما')}: ` : ''}${c.lastMessage}`
                        : t('بدون پیام')}
                    </Typography>
                  </>
                }
              />
            </ListItemButton>
          </Box>
        ))}
      </List>
    </Box>
  );
};

export default memo(DispatchInboxPage);
