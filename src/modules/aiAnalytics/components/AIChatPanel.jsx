import { memo, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Collapse,
  Grid,
  IconButton,
  Paper,
  Stack,
  TextField,
  Tooltip,
  Typography,
} from '@mui/material';
import SendIcon from '@mui/icons-material/Send';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import CalculateOutlinedIcon from '@mui/icons-material/CalculateOutlined';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';

import useLocale from '@/context/locale/useLocale';
import { formatDate } from '@/utils';

import AnalyticsChart from './AnalyticsChart';
import { formatMetric } from '../utils/format';
import { BASIS_LABEL, SAMPLE_QUESTIONS, providerReasonText } from '../utils/analytics';

const CONFIDENCE = {
  high: { label: 'اطمینان بالا', color: 'success' },
  medium: { label: 'اطمینان متوسط', color: 'warning' },
  low: { label: 'اطمینان پایین', color: 'error' },
};

const Section = ({ title, items, color }) => {
  const { t } = useTranslation();
  if (!items?.length) return null;
  return (
    <Box>
      <Typography variant="subtitle2" color={color} gutterBottom>
        {t(title)}
      </Typography>
      <Box component="ul" sx={{ m: 0, ps: 3 }}>
        {items.map((text, i) => (
          <Typography component="li" variant="body2" key={i} sx={{ mb: 0.5 }}>
            {text}
          </Typography>
        ))}
      </Box>
    </Box>
  );
};

// ✅ یک پرسش و پاسخ: متن پاسخ، ارقام پشتیبان (از سرور)، نمودارها، بازه‌ی داده، محدودیت‌ها و منبع پاسخ
export const AssistantExchange = memo(({ exchange }) => {
  const { t } = useTranslation();
  const [showDetails, setShowDetails] = useState(true);
  const { answer = {}, provider = {}, period, comparisonPeriod } = exchange;
  const confidence = CONFIDENCE[answer.confidence] ?? CONFIDENCE.medium;

  return (
    <Stack spacing={1.5}>
      <Stack direction="row" justifyContent="flex-end">
        <Paper elevation={0} sx={{ px: 2, py: 1, bgcolor: 'primary.main', color: 'primary.contrastText', borderRadius: 2, maxWidth: '85%' }}>
          <Typography variant="body2">{exchange.question}</Typography>
        </Paper>
      </Stack>

      <Paper elevation={0} sx={{ p: 2, border: '1px solid', borderColor: 'divider', borderRadius: 2 }}>
        <Stack spacing={1.5}>
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
            {provider.aiUsed ? (
              <Chip size="small" icon={<AutoAwesomeIcon />} color="primary" variant="outlined"
                label={provider.kind === 'cloud' ? t('هوش مصنوعی ابری') : t('هوش مصنوعی محلی')} />
            ) : (
              <Tooltip title={exchange.status === 'unsupported' ? '' : t(providerReasonText(provider.reason))}>
                <Chip size="small" icon={<CalculateOutlinedIcon />} variant="outlined" label={t('بدون هوش مصنوعی (محاسبات سامانه)')} />
              </Tooltip>
            )}
            {exchange.status !== 'unsupported' && (
              <Chip size="small" color={confidence.color} variant="outlined" label={t(confidence.label)} />
            )}
            {period && exchange.status !== 'unsupported' && (
              <Chip size="small" variant="outlined"
                label={t('بازه: {{from}} تا {{to}}', { from: formatDate(period.from), to: formatDate(period.to) })} />
            )}
            {comparisonPeriod && (
              <Chip size="small" variant="outlined"
                label={t('مقایسه با: {{from}} تا {{to}}', { from: formatDate(comparisonPeriod.from), to: formatDate(comparisonPeriod.to) })} />
            )}
          </Stack>

          <Typography variant="body1" sx={{ whiteSpace: 'pre-line' }}>
            {answer.summary}
          </Typography>

          {(answer.warnings?.length > 0) && (
            <Alert severity="warning" icon={<WarningAmberIcon />}>
              <Box component="ul" sx={{ m: 0, ps: 2 }}>
                {answer.warnings.map((w, i) => (
                  <li key={i}>{w}</li>
                ))}
              </Box>
            </Alert>
          )}

          <Section title="یافته‌های کلیدی" items={answer.keyFindings} color="primary.main" />
          <Section title="اقدامات پیشنهادی" items={answer.recommendations} color="success.main" />

          {(exchange.supportingMetrics?.length > 0 || exchange.charts?.length > 0 || answer.limitations?.length > 0) && (
            <Box>
              <Button size="small" onClick={() => setShowDetails((v) => !v)} endIcon={showDetails ? <ExpandLessIcon /> : <ExpandMoreIcon />}>
                {t('ارقام پشتیبان، نمودارها و محدودیت‌ها')}
              </Button>
              <Collapse in={showDetails}>
                <Stack spacing={2} mt={1}>
                  {exchange.supportingMetrics?.length > 0 && (
                    <Grid container spacing={1}>
                      {exchange.supportingMetrics.map((m) => (
                        <Grid key={m.key} size={{ xs: 12, sm: 6, md: 4 }}>
                          <Paper elevation={0} sx={{ p: 1.5, bgcolor: 'action.hover', borderRadius: 1.5, height: '100%' }}>
                            <Typography variant="meta" color="text.secondary" display="block">
                              {m.label}
                            </Typography>
                            <Typography variant="subtitle1" fontWeight={600}>
                              {formatMetric(t, m.value, m.unit)}
                            </Typography>
                            {m.basis !== 'Actual' && (
                              <Typography variant="meta" color="text.secondary">
                                {t(BASIS_LABEL[m.basis] ?? m.basis)}
                              </Typography>
                            )}
                          </Paper>
                        </Grid>
                      ))}
                    </Grid>
                  )}
                  {exchange.charts?.length > 0 && (
                    <Grid container spacing={2}>
                      {exchange.charts.slice(0, 4).map((chart) => (
                        <Grid key={chart.key} size={{ xs: 12, lg: 6 }}>
                          <AnalyticsChart chart={chart} height={380} />
                        </Grid>
                      ))}
                    </Grid>
                  )}
                  <Section title="محدودیت‌ها و داده‌های ناموجود" items={answer.limitations} color="text.secondary" />
                </Stack>
              </Collapse>
            </Box>
          )}
        </Stack>
      </Paper>
    </Stack>
  );
});

// ✅ پنل گفت‌وگو: فهرست پرسش و پاسخ‌ها + ورودی سؤال
const AIChatPanel = ({ exchanges = [], pending, pendingQuestion, onAsk, disabled, error }) => {
  const { t } = useTranslation();
  const { isRtl } = useLocale();
  const [question, setQuestion] = useState('');
  const endRef = useRef(null);

  useEffect(() => {
    endRef.current?.scrollIntoView?.({ behavior: 'smooth', block: 'end' });
  }, [exchanges.length, pending]);

  const submit = (text) => {
    const value = (text ?? question).trim();
    if (!value || pending || disabled) return;
    onAsk(value);
    setQuestion('');
  };

  return (
    <Stack spacing={2} sx={{ minHeight: 400 }}>
      {exchanges.length === 0 && !pending && (
        <Box>
          <Typography variant="body2" color="text.secondary" gutterBottom>
            {t('نمونه‌ی سؤال‌ها:')}
          </Typography>
          <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
            {SAMPLE_QUESTIONS.map((q) => (
              <Chip key={q} label={t(q)} onClick={() => submit(t(q))} disabled={disabled} variant="outlined" />
            ))}
          </Stack>
        </Box>
      )}

      {exchanges.map((exchange) => (
        <AssistantExchange key={exchange.messageId || exchange.createdAt} exchange={exchange} />
      ))}

      {pending && (
        <Stack spacing={1}>
          <Stack direction="row" justifyContent="flex-end">
            <Paper elevation={0} sx={{ px: 2, py: 1, bgcolor: 'primary.main', color: 'primary.contrastText', borderRadius: 2 }}>
              <Typography variant="body2">{pendingQuestion}</Typography>
            </Paper>
          </Stack>
          <Stack direction="row" spacing={1.5} alignItems="center">
            <CircularProgress size={20} />
            <Typography variant="body2" color="text.secondary">
              {t('در حال محاسبه و تحلیل... (مدل محلی ممکن است تا چند دقیقه طول بکشد)')}
            </Typography>
          </Stack>
        </Stack>
      )}

      {error && <Alert severity={error.status === 429 ? 'warning' : 'error'}>{error.message}</Alert>}

      <div ref={endRef} />

      <Paper elevation={0} sx={{ p: 1.5, border: '1px solid', borderColor: 'divider', borderRadius: 2, position: 'sticky', bottom: 0, bgcolor: 'background.paper' }}>
        <Stack direction="row" spacing={1} alignItems="flex-end">
          <TextField
            fullWidth
            multiline
            maxRows={4}
            size="small"
            placeholder={t('سؤال خود را درباره‌ی ناوگان بنویسید...')}
            value={question}
            onChange={(e) => setQuestion(e.target.value.slice(0, 1000))}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                submit();
              }
            }}
            disabled={disabled}
          />
          <IconButton color="primary" onClick={() => submit()} disabled={!question.trim() || pending || disabled} aria-label={t('ارسال')}>
            <SendIcon sx={{ transform: isRtl ? 'scaleX(-1)' : 'none' }} />
          </IconButton>
        </Stack>
        <Typography variant="meta" color="text.secondary" display="block" mt={0.5}>
          {t('دستیار فقط از ارقام محاسبه‌شده‌ی سامانه برای سازمان شما استفاده می‌کند و به پایگاه داده دسترسی ندارد.')}
        </Typography>
      </Paper>
    </Stack>
  );
};

export default memo(AIChatPanel);
