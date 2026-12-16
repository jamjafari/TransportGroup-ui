import { memo, useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useOutletContext, useParams } from 'react-router-dom';

import { Alert, Box, IconButton, Paper, Stack, Typography } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

import { dispatchMessaging } from '@/modules/messaging/api/messagingApi';
import MessageComposer from '@/modules/messaging/components/MessageComposer';
import MessageThread from '@/modules/messaging/components/MessageThread';
import useConversation from '@/modules/messaging/hooks/useConversation';
import { DISPATCH_TEMPLATES } from '@/modules/messaging/templates';
import { IranPlate } from '@/components/common/plate';

// ✅ گفت‌وگوی دیسپچ با یک راننده (صندوق مشترک: پاسخ هر مدیر/اپراتور با نامش دیده می‌شود)
const DispatchConversationPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { driverId } = useParams();
  const { refreshUnread } = useOutletContext() ?? {};
  const [context, setContext] = useState(null);
  const [driver, setDriver] = useState(null);

  useEffect(() => {
    let active = true;
    dispatchMessaging.context().then((response) => {
      if (active && response.success) setContext(response.data);
    });
    dispatchMessaging.conversations().then((response) => {
      if (active && response.success) setDriver((response.data ?? []).find((c) => String(c.driverId) === String(driverId)) ?? null);
    });
    return () => {
      active = false;
    };
  }, [driverId]);

  const load = useCallback(() => dispatchMessaging.list(driverId), [driverId]);
  const send = useCallback((payload) => dispatchMessaging.send(driverId, payload), [driverId]);
  const markRead = useCallback(async () => {
    await dispatchMessaging.markRead(driverId);
    refreshUnread?.();
  }, [driverId, refreshUnread]);

  const { messages, loaded, error, sendMessage, clearError } = useConversation({
    load, send, markRead, incoming: 'driver', pollMs: 10000,
  });

  return (
    <Box sx={{ maxWidth: 640, mx: 'auto', p: 2, height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Stack direction="row" alignItems="center" spacing={1} mb={1}>
        <IconButton onClick={() => navigate('/dispatch/messages')} aria-label={t('بازگشت')}>
          <ArrowBackIcon sx={{ transform: (theme) => (theme.direction === 'rtl' ? 'scaleX(-1)' : 'none') }} />
        </IconButton>
        <Box sx={{ minWidth: 0 }}>
          <Typography variant="subtitle1" fontWeight={700} noWrap>{driver?.driverName ?? t('راننده')}</Typography>
          {driver?.missionCode && (
            <Typography variant="caption" color="text.secondary" noWrap component="div" sx={{ display: 'flex', alignItems: 'center', gap: 0.75 }}>
              {driver.missionCode}{driver.plateNumber ? <IranPlate value={driver.plateNumber} /> : null}
            </Typography>
          )}
        </Box>
      </Stack>

      {context && (
        <Typography variant="caption" color="text.secondary" sx={{ mb: 1 }}>
          {context.smsCopyToDriver
            ? (driver?.hasMobile
              ? t('پیام در اپ راننده نمایش داده می‌شود و نسخه‌ی پیامکی هم از سامانه به موبایل او می‌رود.')
              : t('پیام در اپ راننده نمایش داده می‌شود؛ موبایل راننده ثبت نشده و پیامک نمی‌رود.'))
            : t('پیام در اپ راننده نمایش داده می‌شود (پیامک سامانه برای این سازمان خاموش است).')}
        </Typography>
      )}

      {error && <Alert severity="error" onClose={clearError} sx={{ mb: 1 }}>{error}</Alert>}

      <Paper variant="outlined" sx={{ flexGrow: 1, minHeight: 200, display: 'flex', flexDirection: 'column', p: 1, mb: 1 }}>
        {loaded ? (
          <MessageThread
            messages={messages}
            mine="dispatch"
            showSender
            emptyText={t('هنوز پیامی با این راننده رد و بدل نشده است.')}
            sx={{ flexGrow: 1, minHeight: 0 }}
          />
        ) : (
          <Typography variant="body2" color="text.secondary" sx={{ p: 2 }}>{t('در حال بارگذاری…')}</Typography>
        )}
      </Paper>

      <MessageComposer
        templates={DISPATCH_TEMPLATES}
        maxLength={context?.maxBodyLength ?? 500}
        speechAvailable={!!context?.serverSpeechAvailable}
        speechMaxSeconds={context?.speechMaxSeconds ?? 60}
        transcribe={dispatchMessaging.transcribe}
        onSend={({ body, templateKey }) => sendMessage({ body, templateKey, missionId: driver?.missionId ?? null })}
      />
    </Box>
  );
};

export default memo(DispatchConversationPage);
