import { memo, useEffect, useMemo, useRef, useState } from 'react';

import {
  Alert,
  Avatar,
  Box,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  IconButton,
  Stack,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import MicIcon from '@mui/icons-material/Mic';
import ReplayIcon from '@mui/icons-material/Replay';
import SmartphoneIcon from '@mui/icons-material/Smartphone';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

import i18n from '@/i18n';
import { formatMoneyExact, formatNumber } from '@/utils';
import { WAYBILL_QUESTIONS, parseAnswer } from '@/modules/drivers/utils/waybillSpeech';

import { DEMO_VOICE_WAYBILL, DEMO_WAYBILL_ANSWERS } from '../data/demoWaybillConversation';

const STEP_MS = 1100;

const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

// نمایش مقدار برداشت‌شده، مثل پیش‌نمایش اپ راننده
const shownValue = (kind, value) => {
  if (!value) return i18n.t('خالی');
  if (kind === 'weight') return i18n.t('{{kg}} کیلوگرم', { kg: formatNumber(Number(value)) });
  // مبلغ واردشده ⇐ دقیق و بدون ضریب
  if (kind === 'amount') return formatMoneyExact(Number(value));
  if (kind === 'count') return formatNumber(Number(value));
  return value;
};

const Bubble = ({ side, icon, children }) => (
  <Stack direction="row" spacing={1} alignItems="flex-end" justifyContent={side === 'app' ? 'flex-start' : 'flex-end'}>
    {side === 'app' && <Avatar sx={{ width: 28, height: 28, bgcolor: 'primary.main' }}>{icon}</Avatar>}
    <Box
      sx={(theme) => {
        const palette = (theme.vars || theme).palette;
        return {
          maxWidth: '80%',
          px: 1.5,
          py: 1,
          borderRadius: 2,
          bgcolor: side === 'app' ? palette.action.hover : palette.primary.main,
          color: side === 'app' ? palette.text.primary : palette.primary.contrastText,
        };
      }}
    >
      {children}
    </Box>
    {side === 'driver' && <Avatar sx={{ width: 28, height: 28, bgcolor: 'secondary.main' }}>{icon}</Avatar>}
  </Stack>
);

// ✅ گفتگوی نمونه‌ی راننده برای ثبت بارنامه در جاده: پرسش‌های اپ، پاسخ گفتاری راننده و برداشت برنامه.
// پیام‌ها یکی‌یکی نمایش داده می‌شوند (با «کاهش حرکت» همه یک‌جا).
const DemoWaybillConversation = ({ open, onClose }) => {
  const english = i18n.language?.startsWith('en');
  const steps = useMemo(
    () =>
      DEMO_WAYBILL_ANSWERS.map((a) => {
        const q = WAYBILL_QUESTIONS.find((x) => x.key === a.key);
        return { ...a, question: q.question, kind: q.kind, value: parseAnswer(q.kind, a.said) };
      }),
    [],
  );
  const total = steps.length + 1; // + تأیید پایانی
  const [shown, setShown] = useState(0);
  const timer = useRef(null);
  const endRef = useRef(null);

  const play = () => {
    clearInterval(timer.current);
    if (reducedMotion()) {
      setShown(total);
      return;
    }
    setShown(1);
    timer.current = setInterval(() => {
      setShown((n) => {
        if (n + 1 >= total) clearInterval(timer.current);
        return Math.min(n + 1, total);
      });
    }, STEP_MS);
  };

  // پخش با باز شدن پنجره شروع می‌شود (رویداد انتقال، نه اثر) و با بسته شدن/خروج متوقف
  useEffect(() => () => clearInterval(timer.current), []);

  useEffect(() => {
    endRef.current?.scrollIntoView?.({ behavior: reducedMotion() ? 'auto' : 'smooth', block: 'end' });
  }, [shown]);

  const done = shown >= total;

  return (
    <Dialog
      open={open}
      onClose={onClose}
      fullWidth
      maxWidth="sm"
      scroll="paper"
      slotProps={{ transition: { onEnter: play, onExited: () => clearInterval(timer.current) } }}
    >
      <DialogTitle sx={{ pe: 6 }}>
        {i18n.t('ثبت بارنامه با گفتگوی راننده')}
        <Typography variant="body2" color="text.secondary">
          {i18n.t('بارنامه‌ی {{number}} · {{driver}} · ساعت {{time}} در جاده‌ی تهران ← ساوه', {
            number: DEMO_VOICE_WAYBILL.number,
            driver: i18n.t(DEMO_VOICE_WAYBILL.driver),
            time: DEMO_VOICE_WAYBILL.recordedAt,
          })}
        </Typography>
        <IconButton aria-label={i18n.t('بستن')} onClick={onClose} sx={{ position: 'absolute', top: 8, insetInlineEnd: 8 }}>
          <CloseIcon />
        </IconButton>
      </DialogTitle>
      <DialogContent dividers>
        <Alert severity="info" variant="outlined" sx={{ mb: 2 }}>
          {i18n.t(
            'راننده بدون تایپ و بدون توقف، به پرسش‌های اپ جواب می‌دهد. هر پاسخ همان لحظه در گوشی به عدد و متن تبدیل می‌شود («تن» به کیلوگرم، عدد با حروف به رقم) و راننده پیش از ثبت آن را می‌بیند. اگر اینترنت نباشد، بارنامه در گوشی می‌ماند و بعداً فرستاده می‌شود.',
          )}
        </Alert>

        <Stack spacing={1.25} aria-live="polite">
          {steps.slice(0, Math.min(shown, steps.length)).map((s) => (
            <Stack key={s.key} spacing={0.75}>
              <Bubble side="app" icon={<SmartphoneIcon fontSize="small" />}>
                <Typography variant="body2">{i18n.t(s.question)}</Typography>
              </Bubble>
              <Bubble side="driver" icon={<MicIcon fontSize="small" />}>
                <Typography variant="body2" fontWeight={600} dir="rtl" lang="fa">
                  «{s.said}»
                </Typography>
                {english && (
                  <Typography variant="caption" component="div" sx={{ opacity: 0.85 }}>
                    {s.en}
                  </Typography>
                )}
              </Bubble>
              <Box sx={{ display: 'flex', justifyContent: 'flex-end' }}>
                <Chip
                  size="small"
                  variant="outlined"
                  color="success"
                  label={i18n.t('برداشت برنامه: {{value}}', { value: shownValue(s.kind, s.value) })}
                  sx={{ maxWidth: '100%', direction: s.kind === 'identifier' ? 'ltr' : undefined }}
                />
              </Box>
            </Stack>
          ))}

          {done && (
            <Alert icon={<CheckCircleIcon />} severity="success">
              {i18n.t(
                'راننده گفت «ثبت کن». بارنامه ثبت شد، به مأموریت {{mission}} وصل شد و وضعیتش «در راه» است. دفتر همان لحظه آن را در فهرست بارنامه‌ها می‌بیند.',
                { mission: DEMO_VOICE_WAYBILL.missionCode },
              )}
            </Alert>
          )}
          <div ref={endRef} />
        </Stack>
      </DialogContent>
      <DialogActions>
        <Button startIcon={<ReplayIcon />} onClick={play}>
          {i18n.t('پخش دوباره')}
        </Button>
        {!done && (
          <Button
            onClick={() => {
              clearInterval(timer.current);
              setShown(total);
            }}
          >
            {i18n.t('نمایش کامل')}
          </Button>
        )}
        <Button variant="contained" onClick={onClose}>
          {i18n.t('بستن')}
        </Button>
      </DialogActions>
    </Dialog>
  );
};

export default memo(DemoWaybillConversation);
