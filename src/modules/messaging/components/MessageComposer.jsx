import { memo, useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Alert, Box, Chip, IconButton, Stack, TextField, Typography } from '@mui/material';
import SendIcon from '@mui/icons-material/Send';

import VoiceInputButton from '@/modules/drivers/components/VoiceInputButton';
import useSpeechToText from '@/modules/drivers/hooks/useSpeechToText';
import { formatNumber } from '@/utils';

// ✅ نوشتن پیام: قالب‌های آماده، تایپ یا گفتن (هوش مصنوعی سرور یا تشخیص گفتار مرورگر)؛ ارسال فقط از برنامه
const MessageComposer = ({
  templates = [],
  templateVars = {},
  maxLength = 500,
  speechAvailable = false,
  speechMaxSeconds = 60,
  transcribe,
  onSend,
  disabled = false,
}) => {
  const { t, i18n } = useTranslation();
  const [body, setBody] = useState('');
  const [templateKey, setTemplateKey] = useState(null);
  const [sending, setSending] = useState(false);

  const appendText = useCallback((text) => {
    setBody((current) => (current.trim() ? `${current.trim()} ${text}` : text));
  }, []);

  const speech = useSpeechToText({
    serverAvailable: speechAvailable,
    maxSeconds: speechMaxSeconds,
    language: i18n.language?.startsWith('en') ? 'en' : 'fa',
    onText: appendText,
    transcribe,
  });

  const trimmed = body.trim();
  const tooLong = trimmed.length > maxLength;

  const submit = async () => {
    if (!trimmed || tooLong || sending) return;
    setSending(true);
    const ok = await onSend({ body: trimmed, templateKey });
    setSending(false);
    if (ok) {
      setBody('');
      setTemplateKey(null);
    }
  };

  return (
    <Box>
      {templates.length > 0 && (
        <Stack direction="row" gap={0.75} sx={{ mb: 1, overflowX: 'auto', pb: 0.5 }}>
          {templates.map((template) => (
            <Chip
              key={template.key}
              size="small"
              label={t(template.label)}
              variant={templateKey === template.key ? 'filled' : 'outlined'}
              color={templateKey === template.key ? 'primary' : 'default'}
              onClick={() => {
                setTemplateKey(template.key);
                setBody(t(template.text, templateVars).replace(/\s+/g, ' ').trim());
              }}
            />
          ))}
        </Stack>
      )}

      <Stack direction="row" spacing={1} alignItems="flex-end">
        <VoiceInputButton speech={speech} disabled={disabled || sending} />
        <TextField
          value={body}
          onChange={(e) => {
            setBody(e.target.value);
            setTemplateKey(null);
          }}
          onKeyDown={(e) => {
            if (e.key === 'Enter' && !e.shiftKey && !e.nativeEvent.isComposing) {
              e.preventDefault();
              submit();
            }
          }}
          placeholder={t('پیام خود را بنویسید یا بگویید…')}
          multiline
          maxRows={4}
          fullWidth
          size="small"
          disabled={disabled}
          error={tooLong}
        />
        <IconButton
          color="primary"
          onClick={submit}
          disabled={disabled || sending || !trimmed || tooLong}
          aria-label={t('ارسال')}
          sx={{ width: 44, height: 44 }}
        >
          <SendIcon sx={{ transform: (theme) => (theme.direction === 'rtl' ? 'scaleX(-1)' : 'none') }} />
        </IconButton>
      </Stack>
      <Typography variant="caption" color={tooLong ? 'error' : 'text.secondary'}>
        {formatNumber(trimmed.length)} / {formatNumber(maxLength)}
      </Typography>
      {speech.error && <Alert severity="warning" sx={{ mt: 1 }} onClose={speech.clearError}>{speech.error}</Alert>}
    </Box>
  );
};

export default memo(MessageComposer);
