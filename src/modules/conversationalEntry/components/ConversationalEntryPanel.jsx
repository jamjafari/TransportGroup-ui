import { memo, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Alert, Box, Button, Chip, CircularProgress, Collapse, IconButton, Paper, Stack, TextField, Tooltip, Typography,
} from '@mui/material';
import RecordVoiceOverRoundedIcon from '@mui/icons-material/RecordVoiceOverRounded';
import MicRoundedIcon from '@mui/icons-material/MicRounded';
import StopRoundedIcon from '@mui/icons-material/StopRounded';
import AutoFixHighRoundedIcon from '@mui/icons-material/AutoFixHighRounded';
import CloseRoundedIcon from '@mui/icons-material/CloseRounded';

import useSpeechToText from '@/modules/drivers/hooks/useSpeechToText';

import { extractConversationalFields, transcribeConversationalSpeech } from '../api/conversationalEntryApi';
import useConversationalEntry from '../hooks/useConversationalEntry';
import { parseFormText } from '../engine/parseFormText';
import { applyAiValues, mergeEngines } from '../engine/aiValues';
import { prepareForAi } from '../engine/aiText';
import { LIST_TITLES, listNames, loadOptionLists } from '../engine/optionLists';
import { FORM_SPECS } from '../specs';

// ✅ «ورود با گفتگو» بالای هر فرم عملیاتی: کاربر جمله‌ای می‌گوید یا می‌نویسد، خانه‌های فرم پر می‌شوند و
// فهرست خانه‌های پرشده و خوانده‌نشده نشان داده می‌شود. هیچ‌چیز خودکار ذخیره نمی‌شود؛ کاربر فرم را می‌بیند و
// با دکمه‌ی ذخیره‌ی خود فرم ثبت می‌کند. موتور: تنظیم سوپرادمین (داخل مرورگر یا هوش مصنوعی با بازگشت).
//   formKey: کلید فرم (missions، fuelrecords…)   setFieldValue(name, value)   options: فهرست‌های گزینه‌ی همان فرم
// همان سقف سرور (ConversationalExtractService.MaxTextLength)
const MAX_TEXT = 1000;

const ConversationalEntryPanel = ({ formKey, setFieldValue, options }) => {
  const { t, i18n } = useTranslation();
  const { enabled, engine } = useConversationalEntry(formKey);
  const spec = FORM_SPECS[formKey];
  const [open, setOpen] = useState(false);
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [result, setResult] = useState(null);
  const language = i18n.language?.startsWith('en') ? 'en' : 'fa';

  const speech = useSpeechToText({
    serverAvailable: true,
    language,
    transcribe: transcribeConversationalSpeech,
    onText: (heard) => setText((current) => (current ? `${current}، ${heard}` : heard)),
  });

  // فهرست‌های خودرو/راننده/… با نخستین باز شدن پنل خوانده می‌شوند؛ فهرست داده‌شده از فرم مقدم است
  const [loaded, setLoaded] = useState(null);
  useEffect(() => {
    if (!open || loaded || !spec) return undefined;
    let alive = true;
    loadOptionLists(listNames(spec).filter((name) => !options?.[name])).then((result) => {
      if (alive) setLoaded(result);
    });
    return () => { alive = false; };
  }, [open, loaded, spec, options]);
  const lists = useMemo(() => ({ ...(loaded?.lists ?? {}), ...(options ?? {}) }), [loaded, options]);
  const failedLists = loaded?.failed ?? [];

  if (!enabled || !spec) return null;

  const fill = async () => {
    if (!text.trim()) return;
    setBusy(true);
    const local = parseFormText(text, spec, lists, { translate: t, language });
    let parsed = null;
    let usedEngine = 'Local';
    let reason = null;
    // همه‌ی خانه‌ها را تجزیه‌گر خواند ⇒ نیازی به هوش مصنوعی (و مصرف سهمیه) نیست
    if (engine === 'Ai' && local.filled.length < spec.fields.length) {
      try {
        const fields = spec.fields.map((field) => {
          const list = Array.isArray(field.options) ? field.options : lists[field.options];
          return {
            name: field.name,
            label: t(field.label),
            // شماره پلاک خودروی تازه برای هوش مصنوعی متن است؛ قالب آن در مرورگر بررسی می‌شود
            type: field.type === 'platenumber' ? 'text' : field.type,
            options: list?.slice(0, 300).map((o) => ({ value: String(o.value), label: t(String(o.label)) })),
          };
        });
        const response = await extractConversationalFields({ formKey, text: prepareForAi(text), language, fields });
        if (response?.engine === 'Ai') {
          parsed = mergeEngines(local, applyAiValues(response.values ?? {}, spec, lists, t, language), spec);
          usedEngine = 'Ai';
        } else {
          reason = response?.reason ?? null;
        }
      } catch {
        parsed = null;
      }
    }
    if (!parsed) parsed = local;
    Object.entries(parsed.values).forEach(([name, value]) => setFieldValue?.(name, value));
    setResult({ ...parsed, engine: usedEngine, fellBack: engine === 'Ai' && usedEngine !== 'Ai', reason });
    setBusy(false);
  };

  const listening = speech.status === 'listening';
  const processing = speech.status === 'processing';

  return (
    <Paper elevation={0} sx={{ border: '1px dashed', borderColor: open ? 'primary.main' : 'divider', borderRadius: 2, p: open ? 2 : 1, mb: 2 }}>
      <Stack direction="row" alignItems="center" spacing={1}>
        <Button
          startIcon={<RecordVoiceOverRoundedIcon />}
          onClick={() => setOpen((value) => !value)}
          aria-expanded={open}
          sx={{ fontWeight: 700 }}
        >
          {t('ورود با گفتگو')}
        </Button>
        {!open && (
          <Typography variant="meta" color="text.secondary" sx={{ display: { xs: 'none', sm: 'block' } }}>
            {t('فرم را با گفتن یا نوشتن یک جمله پر کنید')}
          </Typography>
        )}
        <Box sx={{ flexGrow: 1 }} />
        {open && (
          <IconButton size="small" onClick={() => setOpen(false)} aria-label={t('بستن')}>
            <CloseRoundedIcon fontSize="small" />
          </IconButton>
        )}
      </Stack>

      <Collapse in={open} unmountOnExit>
        <Stack spacing={1.5} sx={{ mt: 1.5 }}>
          {spec.example && (
            <Typography variant="body2" color="text.secondary">
              {t('نمونه')}: «{t(spec.example)}»
            </Typography>
          )}
          <Stack direction="row" spacing={1} alignItems="flex-start">
            <TextField
              fullWidth
              multiline
              minRows={2}
              maxRows={6}
              label={t('بگویید یا بنویسید')}
              value={text}
              onChange={(event) => setText(event.target.value.slice(0, MAX_TEXT))}
              helperText={text.length > MAX_TEXT - 100 ? t('{{n}} از {{max}} نویسه', { n: text.length, max: MAX_TEXT }) : undefined}
              onKeyDown={(event) => {
                if (event.key === 'Enter' && (event.ctrlKey || event.metaKey)) fill();
              }}
            />
            {speech.mode && (
              <Tooltip title={listening ? t('پایان ضبط') : t('گفتن با میکروفون')}>
                <span>
                  <IconButton
                    color={listening ? 'error' : 'primary'}
                    onClick={listening ? speech.stop : speech.start}
                    disabled={processing}
                    aria-label={listening ? t('پایان ضبط') : t('گفتن با میکروفون')}
                    sx={{ border: '1px solid', borderColor: 'divider', mt: 0.5 }}
                  >
                    {processing ? <CircularProgress size={20} /> : listening ? <StopRoundedIcon /> : <MicRoundedIcon />}
                  </IconButton>
                </span>
              </Tooltip>
            )}
          </Stack>
          {listening && <Typography variant="meta" color="error.main">{t('در حال شنیدن… ({{s}} ثانیه)', { s: speech.elapsed })}</Typography>}
          {speech.error && <Alert severity="warning">{speech.error}</Alert>}
          {failedLists.length > 0 && (
            <Alert severity="warning">
              {t('فهرست {{lists}} خوانده نشد؛ این خانه‌ها را دستی انتخاب کنید.', { lists: failedLists.map((name) => t(LIST_TITLES[name])).join('، ') })}
            </Alert>
          )}
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
            <Button
              variant="contained"
              startIcon={busy ? <CircularProgress size={16} color="inherit" /> : <AutoFixHighRoundedIcon />}
              disabled={busy || !text.trim()}
              onClick={fill}
            >
              {t('پر کردن فرم')}
            </Button>
            {text && (
              <Button onClick={() => { setText(''); setResult(null); }} disabled={busy}>{t('پاک کردن')}</Button>
            )}
          </Stack>

          {result && (
            <Alert severity={result.filled.length ? 'success' : 'warning'} sx={{ '& .MuiAlert-message': { width: '100%' } }}>
              <Stack spacing={1}>
                <Typography variant="body2" fontWeight={600}>
                  {result.filled.length
                    ? t('{{n}} خانه پر شد. پیش از ذخیره فرم را بررسی کنید.', { n: result.filled.length })
                    : t('خانه‌ای از این جمله خوانده نشد. نام خانه‌ها را بگویید، مثل نمونه.')}
                </Typography>
                {result.filled.length > 0 && (
                  <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
                    {result.filled.map((item) => (
                      <Chip key={item.name} size="small" variant="outlined" color="success" label={`${t(item.label)}: ${item.display}`} />
                    ))}
                  </Stack>
                )}
                {result.unread.length > 0 && (
                  <Typography variant="meta">{t('خوانده نشد')}: {result.unread.map((label) => t(label)).join('، ')}</Typography>
                )}
                {result.fellBack && (
                  <Typography variant="meta" color="text.secondary">
                    {result.reason === 'quota-exceeded'
                      ? t('سهمیه‌ی صوتی هوش مصنوعی پلن در این ماه تمام شده؛ موتور داخل مرورگر به کار رفت.')
                      : t('هوش مصنوعی در دسترس نبود؛ موتور داخل مرورگر به کار رفت.')}
                  </Typography>
                )}
              </Stack>
            </Alert>
          )}
        </Stack>
      </Collapse>
    </Paper>
  );
};

export default memo(ConversationalEntryPanel);
