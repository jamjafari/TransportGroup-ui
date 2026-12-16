import { memo, useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate, useSearchParams } from 'react-router-dom';

import { Alert, Box, IconButton, MenuItem, Paper, Stack, TextField, Typography } from '@mui/material';
import ArrowBackIcon from '@mui/icons-material/ArrowBack';

import { driverMessaging } from '@/modules/messaging/api/messagingApi';
import MessageComposer from '@/modules/messaging/components/MessageComposer';
import MessageThread from '@/modules/messaging/components/MessageThread';
import PushToggle from '@/modules/messaging/components/PushToggle';
import useConversation from '@/modules/messaging/hooks/useConversation';
import { DRIVER_TEMPLATES } from '@/modules/messaging/templates';

import useDriverMissions from '../hooks/useDriverMissions';

const ENDED_STATUSES = [3, 4];

// ✅ پیام راننده ⇄ دیسپچ سازمان، فقط از داخل برنامه (صندوق مشترک مدیران نقلیه و اپراتورها).
// پاسخ دیسپچ اینجا می‌آید و اگر سازمان فعال کرده باشد، نسخه‌ی پیامکی هم به موبایل راننده می‌رسد.
const DriverMessagesPage = ({ embedded = false }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const { missions, getMyMissions } = useDriverMissions();
  const [missionId, setMissionId] = useState(params.get('missionId') ?? '');
  const [context, setContext] = useState(null);

  useEffect(() => {
    let active = true;
    driverMessaging.context().then((response) => {
      if (active && response.success) setContext(response.data);
    });
    getMyMissions().catch(() => {});
    return () => {
      active = false;
    };
  }, [getMyMissions]);

  const markRead = useCallback(() => driverMessaging.markRead(), []);
  const { messages, loaded, error, sendMessage, clearError } = useConversation({
    load: driverMessaging.list,
    send: driverMessaging.send,
    markRead,
    incoming: 'dispatch',
  });

  const mission = missions.find((m) => String(m.id) === String(missionId));
  const openMissions = missions.filter((m) => !ENDED_STATUSES.includes(m.status) || String(m.id) === String(missionId));
  const backTo = missionId ? `/driver/missions/${missionId}` : '/driver/missions';

  return (
    <Box
      sx={embedded
        ? { height: '100%', minHeight: 0, display: 'flex', flexDirection: 'column', px: 2, pt: 1.25, pb: 1 }
        : { maxWidth: 480, mx: 'auto', p: 2, display: 'flex', flexDirection: 'column', height: '100dvh' }}
    >
      {/* در پایین‌کش عنوان را خودِ برگه دارد؛ فقط انتخاب مأموریت و اعلان در یک ردیف */}
      {!embedded && (
        <Stack direction="row" alignItems="center" spacing={1} mb={1}>
          <IconButton onClick={() => navigate(backTo)} aria-label={t('بازگشت')}>
            <ArrowBackIcon sx={{ transform: (theme) => (theme.direction === 'rtl' ? 'scaleX(-1)' : 'none') }} />
          </IconButton>
          <Typography variant="h6" fontWeight={700} sx={{ flexGrow: 1 }}>{t('پیام با دیسپچ')}</Typography>
          <PushToggle app="driver" />
        </Stack>
      )}

      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1 }}>
      <TextField
        select
        size="small"
        label={t('مأموریت')}
        value={missionId}
        onChange={(e) => setMissionId(e.target.value)}
        sx={{ flexGrow: 1 }}
      >
        <MenuItem value="">{t('بدون مأموریت')}</MenuItem>
        {openMissions.map((m) => (
          <MenuItem key={m.id} value={String(m.id)}>
            {m.missionCode} — {m.originLocationName} ← {m.destinationLocationName}
          </MenuItem>
        ))}
      </TextField>
      {embedded && <PushToggle app="driver" />}
      </Stack>

      {error && <Alert severity="error" onClose={clearError} sx={{ mb: 1 }}>{error}</Alert>}

      <Paper
        variant="outlined"
        sx={{ flexGrow: 1, minHeight: 0, display: 'flex', flexDirection: 'column', p: 1, mb: 1, borderRadius: 2, bgcolor: 'background.default' }}
      >
        {loaded ? (
          <MessageThread
            messages={messages}
            mine="driver"
            showSender
            emptyText={t('هنوز پیامی نیست. پیام شما برای مدیران نقلیه و اپراتورهای سازمان فرستاده می‌شود.')}
            sx={{ flexGrow: 1, minHeight: 0 }}
          />
        ) : (
          <Typography variant="body2" color="text.secondary" sx={{ p: 2 }}>{t('در حال بارگذاری…')}</Typography>
        )}
      </Paper>

      <MessageComposer
        templates={DRIVER_TEMPLATES}
        templateVars={{ code: mission?.missionCode ?? '' }}
        maxLength={context?.maxBodyLength ?? 500}
        speechAvailable={!!context?.serverSpeechAvailable}
        speechMaxSeconds={context?.speechMaxSeconds ?? 60}
        transcribe={driverMessaging.transcribe}
        onSend={({ body, templateKey }) => sendMessage({ body, templateKey, missionId: missionId ? Number(missionId) : null })}
      />
    </Box>
  );
};

export default memo(DriverMessagesPage);
