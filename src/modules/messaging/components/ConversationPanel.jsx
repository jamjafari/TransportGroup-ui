import { memo } from 'react';
import { useTranslation } from 'react-i18next';

import { Alert, Box, Paper, Typography } from '@mui/material';

import useConversation from '../hooks/useConversation';
import MessageComposer from './MessageComposer';
import MessageThread from './MessageThread';

// پایدار در سطح ماژول: تابع تازه در هر رندر، بارگذاری دوره‌ای را دائم از نو شروع می‌کرد
const NO_READ = () => Promise.resolve();
const NO_SEND = () => Promise.resolve({ success: false });

// ✅ یک گفت‌وگوی کامل: فهرست پیام + نوشتن (یا فقط خواندنی). load/send/markRead باید پایدار (useCallback) باشند.
const ConversationPanel = ({
  load,
  send,
  markRead,
  incoming,
  mine,
  namedFrom,
  emptyText,
  readOnly = false,
  readOnlyText,
  notice,
  templates,
  maxLength = 500,
  pollMs = 15000,
  sx,
}) => {
  const { t } = useTranslation();
  const { messages, loaded, error, sendMessage, clearError } = useConversation({
    load,
    send: send ?? NO_SEND,
    markRead: markRead ?? NO_READ,
    incoming,
    pollMs,
  });

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: 0, ...sx }}>
      {notice && (
        <Typography variant="caption" color="text.secondary" sx={{ mb: 1 }}>{notice}</Typography>
      )}
      {error && <Alert severity="error" onClose={clearError} sx={{ mb: 1 }}>{error}</Alert>}

      <Paper variant="outlined" sx={{ flexGrow: 1, minHeight: 220, display: 'flex', flexDirection: 'column', p: 1, mb: 1 }}>
        {loaded ? (
          <MessageThread
            messages={messages}
            mine={mine}
            showSender
            namedFrom={namedFrom}
            emptyText={emptyText}
            sx={{ flexGrow: 1, minHeight: 0 }}
          />
        ) : (
          <Typography variant="body2" color="text.secondary" sx={{ p: 2 }}>{t('در حال بارگذاری…')}</Typography>
        )}
      </Paper>

      {readOnly ? (
        readOnlyText && <Alert severity="info">{readOnlyText}</Alert>
      ) : (
        <MessageComposer
          templates={templates}
          maxLength={maxLength}
          onSend={({ body }) => sendMessage({ body })}
        />
      )}
    </Box>
  );
};

export default memo(ConversationPanel);
