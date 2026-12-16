import { memo, useEffect, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { Box, Chip, Stack, Typography } from '@mui/material';
import DoneIcon from '@mui/icons-material/Done';
import DoneAllIcon from '@mui/icons-material/DoneAll';

import { formatDateTime } from '@/utils';

import { templateLabel } from '../templates';

const SMS_LABELS = { Sent: 'پیامک هم ارسال شد', Failed: 'پیامک ارسال نشد' };

// ✅ فهرست پیام‌ها به شکل گفت‌وگو. mine: پیام‌هایی که از سمت بیننده رفته‌اند ('driver' | 'dispatch' | 'partner' | 'platform' | 'customer')
// namedFrom: طرف‌هایی که صندوق مشترک دارند و نام فرستنده‌ی هر پیامشان نمایش داده می‌شود
const MessageThread = ({ messages, mine, emptyText, showSender = false, namedFrom = ['dispatch'], sx }) => {
  const { t } = useTranslation();
  const endRef = useRef(null);
  const lastId = messages[messages.length - 1]?.id;

  useEffect(() => {
    endRef.current?.scrollIntoView?.({ block: 'end' });
  }, [lastId]);

  if (messages.length === 0) {
    return (
      <Typography variant="body2" color="text.secondary" sx={{ textAlign: 'center', py: 4, ...sx }}>
        {emptyText}
      </Typography>
    );
  }

  return (
    <Stack spacing={1} sx={{ overflowY: 'auto', py: 1, ...sx }} aria-live="polite">
      {messages.map((message) => {
        const own = message.from === mine;
        return (
          <Box key={message.id} sx={{ display: 'flex', justifyContent: own ? 'flex-start' : 'flex-end' }}>
            <Box
              sx={{
                maxWidth: '82%',
                px: 1.5,
                py: 1,
                borderRadius: 2,
                bgcolor: own ? 'primary.main' : 'action.hover',
                color: own ? 'primary.contrastText' : 'text.primary',
              }}
            >
              {showSender && namedFrom.includes(message.from) && message.senderName && (
                <Typography variant="caption" sx={{ display: 'block', opacity: 0.85, fontWeight: 700 }}>
                  {message.senderName}
                </Typography>
              )}
              <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap', wordBreak: 'break-word' }}>
                {message.body}
              </Typography>
              <Stack direction="row" spacing={0.5} alignItems="center" sx={{ mt: 0.5, opacity: 0.8 }}>
                <Typography variant="caption">{formatDateTime(message.createdAt)}</Typography>
                {message.templateKey && templateLabel(message.templateKey) && (
                  <Typography variant="caption">· {t(templateLabel(message.templateKey))}</Typography>
                )}
                {own && (message.read
                  ? <DoneAllIcon sx={{ fontSize: 14 }} titleAccess={t('خوانده شد')} />
                  : <DoneIcon sx={{ fontSize: 14 }} titleAccess={t('ارسال شد')} />)}
              </Stack>
              {message.sms && SMS_LABELS[message.sms] && (
                <Chip
                  size="small"
                  label={t(SMS_LABELS[message.sms])}
                  color={message.sms === 'Sent' ? 'default' : 'warning'}
                  sx={{ mt: 0.5, height: 20, bgcolor: own ? 'rgba(255,255,255,0.85)' : undefined }}
                />
              )}
            </Box>
          </Box>
        );
      })}
      <div ref={endRef} />
    </Stack>
  );
};

export default memo(MessageThread);
