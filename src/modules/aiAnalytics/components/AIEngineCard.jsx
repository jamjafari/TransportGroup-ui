import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';

import {
  Accordion,
  AccordionDetails,
  AccordionSummary,
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Chip,
  CircularProgress,
  Divider,
  Grid,
  Stack,
  TextField,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import SaveIcon from '@mui/icons-material/Save';

import { getEngineModels, updateEngineSettings } from '../api/aiAnalyticsApi';
import AICloudFields from './AICloudFields';
import AIModelDownloads from './AIModelDownloads';
import AIRuntimeFields from './AIRuntimeFields';
import { RUNTIMES } from './engineRuntimes';

// راهنمای انتخاب مدل بر اساس توان سرور (اندازه‌ها برای مدل‌های فشرده‌ی q4 است)
const GUIDE = [
  { hw: 'بدون GPU، رم ۱۶ گیگابایت', model: 'مدل‌های ۳ تا ۸ میلیارد پارامتری (q4، حدود ۲ تا ۵ گیگابایت)', speed: 'کند: ده‌ها ثانیه برای هر پاسخ' },
  { hw: 'بدون GPU، رم ۳۲ گیگابایت یا بیشتر', model: 'تا ۱۴ میلیارد پارامتر (q4، حدود ۹ گیگابایت)', speed: 'بسیار کند؛ فقط برای آزمایش' },
  { hw: 'GPU با ۸ تا ۱۲ گیگابایت حافظه', model: 'مدل‌های ۷ تا ۸ میلیارد پارامتری', speed: 'سریع: چند ثانیه' },
  { hw: 'GPU با ۲۴ گیگابایت حافظه', model: 'مدل‌های ۱۴ تا ۳۲ میلیارد پارامتری (q4)', speed: 'سریع؛ کیفیت فارسی بهتر' },
  { hw: 'چند GPU یا ۴۸ گیگابایت حافظه و بیشتر', model: 'مدل‌های ۷۰ میلیارد پارامتری (پیشنهاد: vLLM)', speed: 'نزدیک به مدل‌های ابری' },
];

const fromEngine = (engine) => ({
  primary: {
    type: engine?.localProviderType ?? '',
    url: engine?.localBaseUrl ?? '',
    model: engine?.localModel ?? '',
    key: '',
    clearKey: false,
  },
  backup: {
    type: engine?.backupProviderType ?? '',
    url: engine?.backupBaseUrl ?? '',
    model: engine?.backupModel ?? '',
    key: '',
    clearKey: false,
  },
  cloud: {
    type: engine?.cloudProviderType ?? '',
    url: engine?.cloudBaseUrl ?? '',
    model: engine?.cloudModel ?? '',
    key: '',
    clearKey: false,
  },
  maxTokens: engine?.localMaxInputTokens ?? '',
});

const NO_MODELS = { loading: false, status: null, reason: null, list: [], baseUrl: null };

// ✅ موتور گفتگو (سوپرادمین): سرور اصلی (همین سرور یا هر سرور دیگر در شبکه)، سرور پشتیبان، کلیدهای دسترسی رمزشده،
// مدل ابری؛ بدون ویرایش .env و بدون راه‌اندازی دوباره‌ی سرویس. هر فیلد خالی ⇐ تنظیمات خود سرویس TransportGroup-ai.
const AIEngineCard = ({ engine, providers, onSaved, onMessage }) => {
  const { t } = useTranslation();
  const [form, setForm] = useState(() => fromEngine(engine));
  const [saving, setSaving] = useState(false);
  const [models, setModels] = useState({ primary: { ...NO_MODELS, loading: true }, backup: NO_MODELS });
  const [downloadTarget, setDownloadTarget] = useState('primary');

  const local = providers.find((p) => p.name === 'local');
  const backupProvider = providers.find((p) => p.name === 'local-backup');
  const cloud = providers.find((p) => p.kind === 'cloud');
  const secretsConfigured = !!engine?.secretEncryptionConfigured;

  const primaryType = form.primary.type || local?.type || '';
  const backupType = form.backup.type || primaryType;

  const fetchModels = (target, values) =>
    getEngineModels({ target, providerType: values.type.trim(), baseUrl: values.url.trim() }).then(
      (result) => setModels((m) => ({ ...m, [target]: { loading: false, status: result.status, reason: result.reason, list: result.models ?? [], baseUrl: result.baseUrl } })),
      (error) => setModels((m) => ({ ...m, [target]: { loading: false, status: 'error', reason: error.message, list: [], baseUrl: null } })),
    );

  const reload = (target) => {
    setModels((m) => ({ ...m, [target]: { ...m[target], loading: true } }));
    return fetchModels(target, form[target]);
  };

  // فقط یک بار هنگام باز شدن صفحه (با مقدار ذخیره‌شده)؛ پس از تغییر نوع یا آدرس با دکمه‌ی «بارگذاری دوباره»
  useEffect(() => {
    const initial = fromEngine(engine);
    fetchModels('primary', initial.primary);
    if (initial.backup.url) fetchModels('backup', initial.backup);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const patch = (target) => (change) => setForm((f) => ({ ...f, [target]: { ...f[target], ...change } }));

  const save = async () => {
    setSaving(true);
    onMessage(null);
    try {
      const tokens = String(form.maxTokens).trim();
      const saved = await updateEngineSettings({
        localProviderType: form.primary.type.trim() || null,
        localBaseUrl: form.primary.url.trim() || null,
        localModel: form.primary.model.trim() || null,
        localMaxInputTokens: tokens ? Number(tokens) : null,
        cloudModel: form.cloud.model.trim() || null,
        cloudProviderType: form.cloud.type || null,
        cloudBaseUrl: form.cloud.url.trim() || null,
        cloudApiKey: form.cloud.key.trim() || null,
        clearCloudApiKey: form.cloud.clearKey,
        backupProviderType: form.backup.type.trim() || null,
        backupBaseUrl: form.backup.url.trim() || null,
        backupModel: form.backup.model.trim() || null,
        localApiKey: form.primary.key.trim() || null,
        clearLocalApiKey: form.primary.clearKey,
        backupApiKey: form.backup.key.trim() || null,
        clearBackupApiKey: form.backup.clearKey,
      });
      setForm(fromEngine(saved));
      onMessage({ severity: 'success', text: t('موتور گفتگو ذخیره شد و از درخواست بعدی استفاده می‌شود.') });
      await onSaved();
    } catch (error) {
      onMessage({ severity: 'error', text: error.message });
    } finally {
      setSaving(false);
    }
  };

  // دانلود و حذف مدل: سرور اصلی یا پشتیبان (هر کدام که Ollama باشد و پاسخ دهد)
  const backupReady = !!form.backup.url.trim() && models.backup.status === 'ok' && backupType === 'ollama';
  const primaryReady = models.primary.status === 'ok' && primaryType === 'ollama';
  const target = downloadTarget === 'backup' && backupReady ? 'backup' : 'primary';
  const showDownloads = target === 'backup' ? backupReady : primaryReady;
  const targetValues = form[target];
  const inUse = target === 'backup'
    ? (engine?.backupModel || backupProvider?.model || '')
    : (engine?.localModel || local?.model || '');
  const nonOllama = RUNTIMES.find((r) => r.id === primaryType && r.id !== 'ollama');

  return (
    <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
      <CardHeader
        title={<Typography variant="cardTitle">{t('موتور گفتگو')}</Typography>}
        subheader={t('مدلی که دستیار تحلیلی با آن پاسخ می‌دهد؛ بر اساس توان سرور هر مدل دانلودشده‌ای را می‌توان انتخاب کرد.')}
        action={local && (
          <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
            <Chip size="small" variant="outlined" sx={{ direction: 'ltr' }}
              label={`${t('در حال استفاده')}: ${local.type} · ${local.model || '—'}`} />
            {backupProvider && (
              <Chip size="small" variant="outlined" sx={{ direction: 'ltr' }}
                label={`${t('پشتیبان')}: ${backupProvider.model || '—'}`} />
            )}
          </Stack>
        )}
      />
      <Divider />
      <CardContent>
        <Stack spacing={3}>
          {!secretsConfigured && (
            <Alert severity="info">
              {t('برای ذخیره‌ی کلید دسترسی سرورهای محافظت‌شده، ابتدا کلید رمزنگاری سرور (SecretEncryption:Key) را تنظیم کنید. بقیه‌ی تنظیمات بدون آن کار می‌کنند.')}{' '}
              <RouterLink to="/help?topic=ai-remote-ollama">{t('راهنمای Ollama روی سرور دیگر')}</RouterLink>
            </Alert>
          )}

          <Box>
            <Typography variant="body2" fontWeight={600} mb={1.5}>{t('سرور اصلی')}</Typography>
            <AIRuntimeFields
              values={form.primary}
              onChange={patch('primary')}
              fallbackType={local?.type}
              modelPlaceholder={local?.model}
              models={models.primary}
              onReload={() => reload('primary')}
              keyInfo={{ has: engine?.hasLocalApiKey, unreadable: engine?.localApiKeyUnreadable }}
              secretsConfigured={secretsConfigured}
            />
          </Box>

          <Box>
            <Typography variant="body2" fontWeight={600}>{t('سرور پشتیبان (اختیاری)')}</Typography>
            <Typography variant="body2" color="text.secondary" mb={1.5}>
              {t('اگر سرور اصلی پاسخ ندهد (خاموش، کند یا بدون مدل)، پاسخ از سرور پشتیبان گرفته می‌شود و فقط پس از آن، اگر مجاز باشد، ابر. داده از شبکه‌ی شرکت بیرون نمی‌رود.')}
            </Typography>
            <AIRuntimeFields
              backup
              values={form.backup}
              onChange={patch('backup')}
              fallbackType={primaryType}
              modelPlaceholder={backupProvider?.model || 'qwen2.5:3b'}
              models={models.backup}
              onReload={() => reload('backup')}
              keyInfo={{ has: engine?.hasBackupApiKey, unreadable: engine?.backupApiKeyUnreadable }}
              secretsConfigured={secretsConfigured}
            />
          </Box>

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField fullWidth type="number" label={t('حداکثر توکن ورودی')} value={form.maxTokens}
                onChange={(e) => setForm({ ...form, maxTokens: e.target.value })}
                helperText={t('خالی ⇐ تنظیمات سرویس. مدل‌های کوچک‌تر پنجره‌ی کوچک‌تری دارند.')}
                slotProps={{ htmlInput: { dir: 'ltr', min: 500, max: 1000000, step: 500 } }} />
            </Grid>
          </Grid>

          <Box>
            <Typography variant="body2" fontWeight={600}>{t('سرویس ابری (اختیاری)')}</Typography>
            <Typography variant="body2" color="text.secondary" mb={1.5}>
              {t('مدل ابری برای وقتی که مدل محلی نیست یا کند است (مثل Claude). همه‌چیز همین‌جا تنظیم می‌شود؛ نیازی به ویرایش تنظیمات سرور نیست.')}
            </Typography>
            <AICloudFields
              values={form.cloud}
              onChange={patch('cloud')}
              envProvider={cloud?.type}
              keyInfo={{ has: engine?.hasCloudApiKey, unreadable: engine?.cloudApiKeyUnreadable }}
              secretsConfigured={secretsConfigured}
            />
          </Box>

          {(primaryReady || backupReady) && (
            <Box>
              {backupReady && (
                <Stack direction="row" spacing={1} alignItems="center" mb={1.5}>
                  <Typography variant="body2">{t('مدیریت مدل‌های')}:</Typography>
                  <ToggleButtonGroup size="small" exclusive value={target} onChange={(_, v) => v && setDownloadTarget(v)}>
                    <ToggleButton value="primary" disabled={!primaryReady}>{t('سرور اصلی')}</ToggleButton>
                    <ToggleButton value="backup">{t('سرور پشتیبان')}</ToggleButton>
                  </ToggleButtonGroup>
                </Stack>
              )}
              {showDownloads && (
                <AIModelDownloads
                  key={target}
                  target={target}
                  providerType={targetValues.type.trim()}
                  baseUrl={targetValues.url.trim()}
                  models={models[target].list}
                  inUseModel={inUse}
                  onModelsChanged={() => reload(target)}
                  onUse={(model) => {
                    patch(target)({ model });
                    onMessage({ severity: 'info', text: t('«{{model}}» انتخاب شد؛ برای استفاده «ذخیره‌ی موتور گفتگو» را بزنید.', { model }) });
                  }}
                  onMessage={onMessage}
                />
              )}
            </Box>
          )}
          {models.primary.status === 'ok' && nonOllama && (
            <Alert severity="info">
              {t('دانلود و حذف مدل از داخل برنامه فقط برای Ollama ممکن است؛ در {{runtime}} مدل هنگام اجرای خود سرور انتخاب می‌شود.', { runtime: nonOllama.label })}
            </Alert>
          )}

          <Accordion disableGutters elevation={0} sx={{ border: '1px solid', borderColor: 'divider', '&:before': { display: 'none' } }}>
            <AccordionSummary expandIcon={<ExpandMoreIcon />}>
              <Typography variant="body2" fontWeight={600}>{t('کدام مدل برای این سرور مناسب است؟')}</Typography>
            </AccordionSummary>
            <AccordionDetails>
              <Stack spacing={1}>
                {GUIDE.map((g) => (
                  <Box key={g.hw} sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: '1fr 1.4fr 1fr' }, gap: 1, py: 0.5, borderBottom: '1px solid', borderColor: 'divider' }}>
                    <Typography variant="body2" fontWeight={600}>{t(g.hw)}</Typography>
                    <Typography variant="body2">{t(g.model)}</Typography>
                    <Typography variant="body2" color="text.secondary">{t(g.speed)}</Typography>
                  </Box>
                ))}
                <Typography variant="body2" color="text.secondary">
                  {t('برای فارسی، مدل‌های چندزبانه (مثل خانواده‌ی Qwen یا Llama) را انتخاب کنید و پس از ذخیره با یک سؤال فارسی در دستیار آزمایش کنید. برای Ollama مدل را از بخش «دانلود مدل جدید» همین کارت دانلود کنید؛ برای vLLM و بقیه، مدل روی خود سرور اجراکننده تنظیم می‌شود.')}
                </Typography>
              </Stack>
            </AccordionDetails>
          </Accordion>

          <Stack direction="row" justifyContent="flex-end">
            <Button variant="contained" startIcon={saving ? <CircularProgress size={16} /> : <SaveIcon />} disabled={saving} onClick={save}>
              {t('ذخیره‌ی موتور گفتگو')}
            </Button>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
};

export default AIEngineCard;
