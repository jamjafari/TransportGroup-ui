import { memo, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useOutletContext } from 'react-router-dom';

import {
  Alert, Avatar, Badge, Box, Card, CardActionArea, Chip, Divider, List, ListItemAvatar, ListItemButton,
  ListItemText, Stack, Typography,
} from '@mui/material';
import BusinessIcon from '@mui/icons-material/Business';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';

import { partnerMessaging } from '@/modules/messaging/api/messagingApi';
import PushToggle from '@/modules/messaging/components/PushToggle';
import toApiError from '@/services/apiError';
import { formatDateTime } from '@/utils';

// ✅ صندوق پیام بازاریاب: پشتیبانی پلتفرم + مشتریان (سازمان‌های منتسب به همین بازاریاب)
const PartnerInboxPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { unread } = useOutletContext() ?? { unread: { platform: 0, customers: 0 } };
  const [customers, setCustomers] = useState(null);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    partnerMessaging.customers().then((response) => {
      if (!active) return;
      if (response.success) setCustomers(response.data ?? []);
      else setError(toApiError(response, 'فهرست گفت‌وگوها بارگذاری نشد.').message);
    });
    return () => {
      active = false;
    };
  }, [unread.customers]);

  return (
    <Box sx={{ maxWidth: 640, mx: 'auto', p: 2 }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={1} mb={1.5}>
        <Typography variant="h6" fontWeight={700}>{t('پیام‌ها')}</Typography>
        <PushToggle app="partner" />
      </Stack>

      <Card variant="outlined" sx={{ mb: 2 }}>
        <CardActionArea onClick={() => navigate('/partner/app/messages/platform')} sx={{ p: 2 }}>
          <Stack direction="row" spacing={2} alignItems="center">
            <Badge color="error" badgeContent={unread.platform} max={99}>
              <Avatar sx={{ bgcolor: 'primary.main' }}><SupportAgentIcon /></Avatar>
            </Badge>
            <Box>
              <Typography variant="subtitle2" fontWeight={700}>{t('پشتیبانی پلتفرم')}</Typography>
              <Typography variant="caption" color="text.secondary">
                {t('سؤال درباره‌ی پورسانت، تسویه، سرنخ و همکاری')}
              </Typography>
            </Box>
          </Stack>
        </CardActionArea>
      </Card>

      <Typography variant="subtitle2" fontWeight={700} mb={0.5}>{t('مشتریان من')}</Typography>
      {error && <Alert severity="error" sx={{ mb: 1 }}>{error}</Alert>}
      {customers && customers.length === 0 && (
        <Typography variant="body2" color="text.secondary" sx={{ py: 2 }}>
          {t('هنوز سازمانی به شما منتسب نشده است؛ بعد از تبدیل سرنخ به مشتری، گفت‌وگو با مدیر آن سازمان اینجا باز می‌شود.')}
        </Typography>
      )}
      <List disablePadding>
        {(customers ?? []).map((c, index) => (
          <Box key={c.tenantId}>
            {index > 0 && <Divider component="li" />}
            <ListItemButton onClick={() => navigate(`/partner/app/messages/customer/${c.tenantId}`)} sx={{ px: 1 }}>
              <ListItemAvatar>
                <Badge color="error" badgeContent={c.unread} max={99}>
                  <Avatar><BusinessIcon /></Avatar>
                </Badge>
              </ListItemAvatar>
              <ListItemText
                primary={
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Typography variant="body2" fontWeight={c.unread ? 700 : 600} noWrap>{c.tenantName}</Typography>
                    {!c.canSend && <Chip size="small" label={t('پایان همکاری')} />}
                  </Stack>
                }
                secondary={
                  <Typography component="span" variant="caption" color="text.secondary" noWrap display="block">
                    {c.lastMessage
                      ? `${c.lastFrom === 'partner' ? `${t('شما')}: ` : ''}${c.lastMessage} · ${formatDateTime(c.lastAt)}`
                      : t('بدون پیام')}
                  </Typography>
                }
              />
            </ListItemButton>
          </Box>
        ))}
      </List>
    </Box>
  );
};

export default memo(PartnerInboxPage);
