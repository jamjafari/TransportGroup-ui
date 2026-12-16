import { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';

import {
  Alert, Avatar, Badge, Box, Chip, Divider, Grid, InputAdornment, List, ListItemAvatar, ListItemButton, ListItemText,
  MenuItem, Paper, Stack, Tab, Tabs, TextField, Typography,
} from '@mui/material';
import SearchIcon from '@mui/icons-material/Search';

import { platformPartnerMessaging } from '@/modules/messaging/api/messagingApi';
import ConversationPanel from '@/modules/messaging/components/ConversationPanel';
import PushToggle from '@/modules/messaging/components/PushToggle';
import toApiError from '@/services/apiError';
import { formatDateTime } from '@/utils';

// گفت‌وگوی بازاریاب با یک مشتری — فقط خواندنی (برای پشتیبانی و رسیدگی به اختلاف؛ وضعیت خوانده‌شده را تغییر نمی‌دهد)
const CustomerThreads = ({ partnerId }) => {
  const { t } = useTranslation();
  const [threads, setThreads] = useState(null);
  const [tenantId, setTenantId] = useState('');

  useEffect(() => {
    let active = true;
    platformPartnerMessaging.customerThreads(partnerId).then((response) => {
      if (!active || !response.success) return;
      const list = response.data ?? [];
      setThreads(list);
      setTenantId(list[0] ? String(list[0].tenantId) : '');
    });
    return () => {
      active = false;
    };
  }, [partnerId]);

  const load = useCallback(() => platformPartnerMessaging.customerThread(partnerId, tenantId), [partnerId, tenantId]);

  if (!threads) return null;
  if (threads.length === 0) {
    return <Typography variant="body2" color="text.secondary" sx={{ p: 2 }}>{t('این بازاریاب هنوز مشتری یا گفت‌وگویی با مشتری ندارد.')}</Typography>;
  }

  return (
    <Stack spacing={1.5} sx={{ height: '100%' }}>
      <TextField select size="small" label={t('سازمان مشتری')} value={tenantId} onChange={(e) => setTenantId(e.target.value)}>
        {threads.map((c) => (
          <MenuItem key={c.tenantId} value={String(c.tenantId)}>
            {c.tenantName}{c.canSend ? '' : ` (${t('پایان همکاری')})`}
          </MenuItem>
        ))}
      </TextField>
      {tenantId && (
        <ConversationPanel
          key={tenantId}
          load={load}
          incoming="none"
          mine="partner"
          namedFrom={['customer']}
          readOnly
          readOnlyText={t('فقط خواندنی: پلتفرم در گفت‌وگوی بازاریاب و مشتری پیام نمی‌فرستد.')}
          emptyText={t('پیامی رد و بدل نشده است.')}
          sx={{ flexGrow: 1 }}
        />
      )}
    </Stack>
  );
};

// ✅ صندوق مشترک پلتفرم برای پیام بازاریابان (سوپرادمین و مدیران فروش)
const PartnerMessagesAdminPage = () => {
  const { t } = useTranslation();
  const [params, setParams] = useSearchParams();
  const [threads, setThreads] = useState(null);
  const [error, setError] = useState(null);
  const [query, setQuery] = useState('');
  const [tab, setTab] = useState('platform');
  const partnerId = params.get('partnerId') ?? '';

  const loadThreads = useCallback(async () => {
    const response = await platformPartnerMessaging.threads();
    if (response.success) {
      setThreads(response.data ?? []);
      setError(null);
    } else {
      setError(toApiError(response, 'فهرست گفت‌وگوها بارگذاری نشد.').message);
    }
  }, []);

  useEffect(() => {
    let active = true;
    const tick = () => {
      if (active && document.visibilityState === 'visible') loadThreads();
    };
    const first = setTimeout(tick, 0);
    const timer = setInterval(tick, 20 * 1000);
    return () => {
      active = false;
      clearTimeout(first);
      clearInterval(timer);
    };
  }, [loadThreads]);

  const filtered = useMemo(() => {
    const q = query.trim();
    if (!threads || !q) return threads ?? [];
    return threads.filter((p) => [p.partnerName, p.referralCode].some((v) => v?.includes(q)));
  }, [threads, query]);

  const selected = threads?.find((p) => String(p.partnerId) === partnerId);

  const load = useCallback(() => platformPartnerMessaging.list(partnerId), [partnerId]);
  const send = useCallback((payload) => platformPartnerMessaging.send(partnerId, payload), [partnerId]);
  const markRead = useCallback(async () => {
    await platformPartnerMessaging.markRead(partnerId);
    loadThreads();
  }, [partnerId, loadThreads]);

  return (
    <Box sx={{ p: { xs: 1, md: 2 } }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={1} mb={2}>
        <Typography variant="h6" fontWeight={700}>{t('پیام بازاریابان')}</Typography>
        <PushToggle app="admin" />
      </Stack>
      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 4 }}>
          <Paper variant="outlined" sx={{ p: 1 }}>
            <TextField
              size="small"
              fullWidth
              placeholder={t('جستجوی نام یا کد معرف')}
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              InputProps={{ startAdornment: <InputAdornment position="start"><SearchIcon fontSize="small" /></InputAdornment> }}
              sx={{ mb: 1 }}
            />
            <List disablePadding sx={{ maxHeight: { md: '65vh' }, overflowY: 'auto' }}>
              {filtered.map((p, index) => (
                <Box key={p.partnerId}>
                  {index > 0 && <Divider component="li" />}
                  <ListItemButton
                    selected={String(p.partnerId) === partnerId}
                    onClick={() => {
                      setParams({ partnerId: String(p.partnerId) });
                      setTab('platform');
                    }}
                  >
                    <ListItemAvatar>
                      <Badge color="error" badgeContent={p.unread} max={99}>
                        <Avatar>{p.partnerName?.charAt(0) ?? '?'}</Avatar>
                      </Badge>
                    </ListItemAvatar>
                    <ListItemText
                      primary={
                        <Stack direction="row" spacing={1} alignItems="center">
                          <Typography variant="body2" fontWeight={p.unread ? 700 : 600} noWrap>{p.partnerName}</Typography>
                          {p.referralCode && <Chip size="small" label={p.referralCode} />}
                        </Stack>
                      }
                      secondary={
                        <Typography component="span" variant="caption" color="text.secondary" noWrap display="block">
                          {p.lastMessage
                            ? `${p.lastFrom === 'platform' ? `${t('پلتفرم')}: ` : ''}${p.lastMessage} · ${formatDateTime(p.lastAt)}`
                            : t('بدون پیام')}
                        </Typography>
                      }
                    />
                  </ListItemButton>
                </Box>
              ))}
            </List>
          </Paper>
        </Grid>

        <Grid size={{ xs: 12, md: 8 }}>
          {!selected ? (
            <Paper variant="outlined" sx={{ p: 4, textAlign: 'center' }}>
              <Typography variant="body2" color="text.secondary">{t('یک بازاریاب را از فهرست انتخاب کنید.')}</Typography>
            </Paper>
          ) : (
            <Paper variant="outlined" sx={{ p: 2, height: { md: '72vh' }, display: 'flex', flexDirection: 'column' }}>
              <Typography variant="subtitle1" fontWeight={700}>{selected.partnerName}</Typography>
              <Tabs value={tab} onChange={(_, value) => setTab(value)} sx={{ mb: 1.5 }}>
                <Tab value="platform" label={t('گفت‌وگو با بازاریاب')} />
                <Tab value="customers" label={t('گفت‌وگو با مشتریان ({{count}}) — فقط خواندنی', { count: selected.customerThreads })} />
              </Tabs>
              {tab === 'platform' ? (
                <ConversationPanel
                  key={partnerId}
                  load={load}
                  send={send}
                  markRead={markRead}
                  incoming="partner"
                  mine="platform"
                  namedFrom={['platform']}
                  notice={t('پاسخ شما با نامتان برای بازاریاب نمایش داده می‌شود و همه‌ی مدیران فروش و سوپرادمین‌ها همین گفت‌وگو را می‌بینند.')}
                  emptyText={t('هنوز پیامی با این بازاریاب رد و بدل نشده است.')}
                  sx={{ flexGrow: 1 }}
                />
              ) : (
                <CustomerThreads partnerId={partnerId} />
              )}
            </Paper>
          )}
        </Grid>
      </Grid>
    </Box>
  );
};

export default memo(PartnerMessagesAdminPage);
