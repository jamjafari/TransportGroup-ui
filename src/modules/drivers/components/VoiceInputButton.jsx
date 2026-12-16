import { memo } from 'react';
import { useTranslation } from 'react-i18next';

import { Box, CircularProgress, IconButton, Tooltip, Typography } from '@mui/material';
import MicIcon from '@mui/icons-material/Mic';
import StopIcon from '@mui/icons-material/Stop';

// ✅ دکمه‌ی میکروفون: شروع/توقف ضبط و نمایش زمان؛ متن تشخیص‌داده‌شده از طریق onText هوک به فرم می‌رسد
const VoiceInputButton = ({ speech, disabled = false }) => {
  const { t } = useTranslation();
  const { mode, status, elapsed, maxSeconds, start, stop } = speech;

  if (!mode) return null;

  const listening = status === 'listening';
  const processing = status === 'processing';

  return (
    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
      <Tooltip title={listening ? t('توقف و تبدیل به متن') : t('گفتن به‌جای تایپ')}>
        <span>
          <IconButton
            color={listening ? 'error' : 'primary'}
            onClick={listening ? stop : start}
            disabled={disabled || processing}
            aria-label={listening ? t('توقف و تبدیل به متن') : t('گفتن به‌جای تایپ')}
            sx={{ border: '1px solid', borderColor: listening ? 'error.main' : 'primary.main', width: 48, height: 48 }}
          >
            {processing ? <CircularProgress size={22} /> : listening ? <StopIcon /> : <MicIcon />}
          </IconButton>
        </span>
      </Tooltip>
      {listening && mode === 'server' && (
        <Typography variant="caption" color="error.main" aria-live="polite">
          {t('در حال ضبط… {{seconds}} از {{max}} ثانیه', { seconds: elapsed, max: maxSeconds })}
        </Typography>
      )}
      {listening && mode === 'browser' && (
        <Typography variant="caption" color="error.main" aria-live="polite">{t('در حال شنیدن…')}</Typography>
      )}
      {processing && (
        <Typography variant="caption" color="text.secondary" aria-live="polite">{t('در حال تبدیل گفتار به متن…')}</Typography>
      )}
    </Box>
  );
};

export default memo(VoiceInputButton);
