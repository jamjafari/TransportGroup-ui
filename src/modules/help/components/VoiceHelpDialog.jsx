import { memo, useCallback, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import {
  Alert,
  Box,
  Dialog,
  DialogContent,
  DialogTitle,
  IconButton,
  InputAdornment,
  List,
  ListItemButton,
  ListItemText,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import { keyframes } from '@mui/system';
import MicIcon from '@mui/icons-material/Mic';
import StopIcon from '@mui/icons-material/Stop';
import SearchIcon from '@mui/icons-material/Search';
import CloseIcon from '@mui/icons-material/Close';

import useLocale from '@/context/locale/useLocale';

import useHelpTopics from '../hooks/useHelpTopics';
import useSpeechInput from '../speech/useSpeechInput';
import { searchByVoice } from '../speech/voiceQuery';

const tr = (value, lang) => (value && typeof value === 'object' ? value[lang] || value.fa || value.en : value);

const pulse = keyframes`
  0% { box-shadow: 0 0 0 0 rgba(211, 47, 47, .5); }
  70% { box-shadow: 0 0 0 18px rgba(211, 47, 47, 0); }
  100% { box-shadow: 0 0 0 0 rgba(211, 47, 47, 0); }
`;

const ERROR_TEXT = {
  'not-supported': 'این مرورگر تشخیص گفتار ندارد. از Chrome یا Edge استفاده کنید یا پرسش را تایپ کنید.',
  'not-allowed': 'اجازه‌ی استفاده از میکروفون داده نشده است. از نوار آدرس مرورگر اجازه را فعال کنید.',
  'service-not-allowed': 'اجازه‌ی استفاده از میکروفون داده نشده است. از نوار آدرس مرورگر اجازه را فعال کنید.',
  'no-speech': 'صدایی شنیده نشد. دوباره روی میکروفون بزنید و صحبت کنید.',
  'audio-capture': 'میکروفونی پیدا نشد.',
  network: 'سرویس تشخیص گفتار در دسترس نیست (نیاز به اینترنت). پرسش را تایپ کنید.',
};

// ✅ دستیار صوتی راهنما: کاربر پرسش را می‌گوید (یا تایپ می‌کند) و موضوعات مرتبط راهنما نمایش داده می‌شوند
const VoiceHelpDialog = ({ open, onClose }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { locale } = useLocale();
  const lang = locale.code === 'en' ? 'en' : 'fa';
  const topics = useHelpTopics();

  const [text, setText] = useState('');
  const [result, setResult] = useState(null);

  const runSearch = useCallback(
    (spoken) => {
      setText(spoken);
      setResult(searchByVoice(topics, spoken, lang));
    },
    [topics, lang],
  );

  const speech = useSpeechInput({ lang, onFinal: runSearch });
  const listening = speech.status === 'listening';

  const openTopic = (topic) => {
    speech.stop();
    onClose();
    navigate(`/help?topic=${encodeURIComponent(topic.id)}&q=${encodeURIComponent(result?.query ?? '')}`);
  };

  const handleClose = () => {
    speech.stop();
    onClose();
  };

  return (
    <Dialog open={open} onClose={handleClose} fullWidth maxWidth="sm">
      <DialogTitle sx={{ display: 'flex', alignItems: 'center', gap: 1, pe: 6 }}>
        {t('راهنمای صوتی')}
        <IconButton aria-label={t('بستن')} onClick={handleClose} sx={{ position: 'absolute', insetInlineEnd: 8, top: 8 }}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent>
        <Stack spacing={2} alignItems="center" sx={{ pt: 1 }}>
          <IconButton
            onClick={listening ? speech.stop : speech.start}
            aria-label={listening ? t('توقف ضبط') : t('شروع صحبت')}
            disabled={!speech.supported}
            sx={(theme) => ({
              width: 88,
              height: 88,
              color: '#fff',
              bgcolor: listening ? (theme.vars || theme).palette.error.main : (theme.vars || theme).palette.primary.main,
              animation: listening ? `${pulse} 1.4s infinite` : 'none',
              '&:hover': {
                bgcolor: listening ? (theme.vars || theme).palette.error.dark : (theme.vars || theme).palette.primary.dark,
              },
              '&.Mui-disabled': { bgcolor: (theme.vars || theme).palette.action.disabledBackground },
            })}
          >
            {listening ? <StopIcon sx={{ fontSize: 40 }} /> : <MicIcon sx={{ fontSize: 40 }} />}
          </IconButton>

          <Typography variant="body2" color="text.secondary" textAlign="center">
            {listening
              ? speech.partial || t('در حال گوش دادن... پرسش خود را بگویید.')
              : t('روی میکروفون بزنید و بپرسید، مثلاً «چطور راننده جدید ثبت کنم؟»')}
          </Typography>

          {speech.error && speech.error !== 'aborted' && (
            <Alert severity="warning" sx={{ width: '100%' }}>
              {t(ERROR_TEXT[speech.error] ?? 'تشخیص گفتار انجام نشد. دوباره تلاش کنید یا پرسش را تایپ کنید.')}
            </Alert>
          )}

          <TextField
            fullWidth
            size="small"
            value={text}
            onChange={(event) => setText(event.target.value)}
            onKeyDown={(event) => event.key === 'Enter' && runSearch(text)}
            placeholder={t('یا پرسش خود را بنویسید')}
            slotProps={{
              input: {
                endAdornment: (
                  <InputAdornment position="end">
                    <IconButton size="small" aria-label={t('جستجو')} onClick={() => runSearch(text)}>
                      <SearchIcon />
                    </IconButton>
                  </InputAdornment>
                ),
              },
            }}
          />
        </Stack>

        {result && (
          <Box sx={{ mt: 2 }}>
            {result.results.length === 0 ? (
              <Typography variant="body2" color="text.secondary" textAlign="center">
                {t('موضوعی پیدا نشد. کلمه‌ی دیگری را امتحان کنید.')}
              </Typography>
            ) : (
              <>
                <Typography variant="caption" color="text.secondary">
                  {result.partial ? t('نزدیک‌ترین موضوعات:') : t('موضوعات مرتبط:')}
                </Typography>
                <List dense>
                  {result.results.map((topic) => (
                    <ListItemButton key={topic.id} onClick={() => openTopic(topic)}>
                      <ListItemText primary={tr(topic.title, lang)} secondary={tr(topic.summary, lang)} slotProps={{ secondary: { noWrap: true } }} />
                    </ListItemButton>
                  ))}
                </List>
              </>
            )}
          </Box>
        )}

        {speech.supported && speech.sendsAudioToCloud && (
          <Typography variant="caption" color="text.secondary" sx={{ display: 'block', mt: 2 }}>
            {t('تشخیص گفتار را مرورگر انجام می‌دهد؛ در Chrome و Edge صدا برای تبدیل به متن به سرویس ابری مرورگر فرستاده می‌شود.')}
          </Typography>
        )}
      </DialogContent>
    </Dialog>
  );
};

export default memo(VoiceHelpDialog);
