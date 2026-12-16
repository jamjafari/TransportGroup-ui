import { useTranslation } from 'react-i18next';

import {
  Alert,
  Autocomplete,
  Box,
  Button,
  Chip,
  CircularProgress,
  Grid,
  MenuItem,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import KeyIcon from '@mui/icons-material/Key';
import RefreshIcon from '@mui/icons-material/Refresh';

import { formatNumber } from '@/utils';

import { RUNTIMES, formatSize } from './engineRuntimes';

const modelDetails = (m) => [m?.parameterSize, m?.quantization, formatSize(m?.sizeBytes)].filter(Boolean).join(' · ');

// ✅ کلید دسترسی: فقط نوشتنی. مقدار فعلی هرگز نمایش داده نمی‌شود؛ خالی ⇐ بدون تغییر
export const ApiKeyField = ({ value, clear, has, unreadable, secretsConfigured, onChange, label, helperText }) => {
  const { t } = useTranslation();
  let status = null;
  if (clear) status = <Chip size="small" color="warning" label={t('پس از ذخیره حذف می‌شود')} />;
  else if (unreadable) status = <Chip size="small" color="error" label={t('کلید نامعتبر؛ دوباره وارد کنید')} />;
  else if (has) status = <Chip size="small" color="success" icon={<KeyIcon />} label={t('کلید تنظیم شده است')} />;

  return (
    <Stack spacing={1}>
      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} alignItems={{ sm: 'flex-start' }}>
        <TextField fullWidth type="password" autoComplete="new-password" label={label || t('کلید دسترسی (اختیاری)')}
          value={value} disabled={!secretsConfigured || clear}
          onChange={(e) => onChange({ key: e.target.value })}
          placeholder={has ? t('بدون تغییر') : ''}
          helperText={secretsConfigured
            ? helperText || t('برای Ollama پشت reverse proxy با کلید؛ به صورت «Authorization: Bearer» فرستاده می‌شود. رمزشده ذخیره می‌شود و دیگر نمایش داده نمی‌شود.')
            : t('کلید رمزنگاری سرور (SecretEncryption:Key) تنظیم نشده است؛ تا تنظیم نشود کلید دسترسی ذخیره نمی‌شود.')}
          slotProps={{ htmlInput: { dir: 'ltr', maxLength: 500 } }} />
        {(has || clear) && (
          <Button size="small" color={clear ? 'inherit' : 'error'} sx={{ flexShrink: 0, mt: { sm: 1 } }}
            onClick={() => onChange({ clearKey: !clear, key: '' })}>
            {clear ? t('انصراف از حذف') : t('حذف کلید')}
          </Button>
        )}
      </Stack>
      {status && <Box>{status}</Box>}
    </Stack>
  );
};

// ✅ تنظیمات یک سرور اجراکننده (اصلی یا پشتیبان): نوع، آدرس، مدل (از فهرست مدل‌های دانلودشده)، کلید دسترسی
const AIRuntimeFields = ({
  backup = false,
  values,
  onChange,
  fallbackType,
  modelPlaceholder,
  models,
  onReload,
  keyInfo,
  secretsConfigured,
}) => {
  const { t } = useTranslation();
  const runtime = RUNTIMES.find((r) => r.id === (values.type || fallbackType));
  const selected = models.list.find((m) => m.name === values.model.trim());
  const notInList = values.model.trim() && models.status === 'ok' && !selected;

  return (
    <Grid container spacing={2}>
      <Grid size={{ xs: 12, md: 4 }}>
        <TextField select fullWidth label={backup ? t('اجراکننده‌ی سرور پشتیبان') : t('اجراکننده‌ی مدل محلی')} value={values.type}
          onChange={(e) => onChange({ type: e.target.value })}
          helperText={!values.type
            ? (backup ? t('خالی ⇐ همان نوع سرور اصلی ({{value}})', { value: fallbackType || '—' }) : t('خالی ⇐ تنظیمات سرویس ({{value}})', { value: fallbackType || '—' }))
            : ' '}>
          <MenuItem value="">{backup ? t('همان نوع سرور اصلی') : t('تنظیمات سرویس')}</MenuItem>
          {RUNTIMES.map((r) => (
            <MenuItem key={r.id} value={r.id}>{r.label}</MenuItem>
          ))}
        </TextField>
      </Grid>
      <Grid size={{ xs: 12, md: 8 }}>
        <TextField fullWidth label={backup ? t('آدرس سرور پشتیبان') : t('آدرس اجراکننده')} value={values.url}
          onChange={(e) => onChange({ url: e.target.value })}
          placeholder={backup ? 'http://10.0.0.21:11434' : runtime?.defaultUrl}
          helperText={backup
            ? t('وقتی سرور اصلی در دسترس نیست، پاسخ از این سرور گرفته می‌شود. خالی ⇐ بدون سرور پشتیبان.')
            : t('خالی ⇐ تنظیمات سرویس. می‌تواند همین سرور یا هر سرور دیگری در شبکه باشد، مثل http://10.0.0.20:11434')}
          slotProps={{ htmlInput: { dir: 'ltr', maxLength: 200 } }} />
      </Grid>
      <Grid size={12}>
        <Stack direction="row" spacing={1} alignItems="flex-start">
          <Autocomplete
            freeSolo
            fullWidth
            options={models.list.map((m) => m.name)}
            inputValue={values.model}
            onInputChange={(_, value) => onChange({ model: value ?? '' })}
            renderOption={(props, name) => {
              const { key, ...rest } = props;
              return (
                <Box component="li" key={key} {...rest} sx={{ display: 'flex', justifyContent: 'space-between', gap: 2 }}>
                  <span dir="ltr">{name}</span>
                  <Typography variant="meta" color="text.secondary" dir="ltr">
                    {modelDetails(models.list.find((x) => x.name === name))}
                  </Typography>
                </Box>
              );
            }}
            renderInput={(params) => (
              <TextField {...params} label={backup ? t('مدل سرور پشتیبان') : t('مدل محلی')}
                placeholder={modelPlaceholder || 'qwen2.5:7b'}
                helperText={selected
                  ? modelDetails(selected)
                  : backup
                    ? t('می‌تواند مدلی کوچک‌تر از سرور اصلی باشد. سرور پشتیبان بدون آدرس و مدل استفاده نمی‌شود.')
                    : t('از فهرست مدل‌های دانلودشده انتخاب کنید یا نام را بنویسید. خالی ⇐ تنظیمات سرویس.')}
                inputProps={{ ...params.inputProps, dir: 'ltr', maxLength: 200 }} />
            )}
          />
          <Button sx={{ flexShrink: 0, mt: 1 }} startIcon={models.loading ? <CircularProgress size={16} /> : <RefreshIcon />}
            disabled={models.loading} onClick={onReload}>
            {t('بارگذاری دوباره')}
          </Button>
        </Stack>
      </Grid>
      <Grid size={12}>
        <ApiKeyField value={values.key} clear={values.clearKey} has={keyInfo.has} unreadable={keyInfo.unreadable}
          secretsConfigured={secretsConfigured} onChange={onChange} />
      </Grid>
      <Grid size={12}>
        {models.status === 'ok' && (
          <Alert severity={models.list.length ? 'info' : 'warning'}>
            {models.list.length
              ? t('{{count}} مدل روی {{url}} پیدا شد.', { count: formatNumber(models.list.length), url: models.baseUrl })
              : runtime?.id === 'ollama'
                ? t('روی {{url}} هیچ مدلی دانلود نشده است. از بخش «دانلود مدل جدید» پایین همین کارت یک مدل دانلود کنید.', { url: models.baseUrl })
                : t('اجراکننده‌ی {{url}} هیچ مدلی ارائه نمی‌کند؛ مدل را در تنظیمات اجرای همان سرور مشخص کنید و دوباره بارگذاری کنید.', { url: models.baseUrl })}
          </Alert>
        )}
        {models.status === 'auth-failed' && (
          <Alert severity="error">
            {t('سرور {{url}} کلید دسترسی را نپذیرفت (۴۰۱/۴۰۳). کلید را بررسی کنید؛ کلید جدید پس از ذخیره به کار می‌رود.', { url: models.baseUrl || values.url || '—' })}
          </Alert>
        )}
        {models.status && models.status !== 'ok' && models.status !== 'auth-failed' && !(backup && models.status === 'not-configured') && (
          <Alert severity="warning">
            {models.status === 'not-configured'
              ? t('اجراکننده‌ی مدل محلی تنظیم نشده است؛ نوع و آدرس آن را وارد کنید.')
              : t('اجراکننده‌ی مدل در {{url}} پاسخ نداد ({{reason}}). مطمئن شوید Ollama یا vLLM روی آن سرور اجرا شده است.', {
                url: models.baseUrl || values.url || '—',
                reason: models.reason || models.status,
              })}
          </Alert>
        )}
        {notInList && (
          <Alert severity="warning" sx={{ mt: 1 }}>
            {t('مدل «{{model}}» در فهرست مدل‌های دانلودشده نیست؛ تا دانلود نشود، دستیار بدون هوش مصنوعی پاسخ می‌دهد.', { model: values.model.trim() })}
          </Alert>
        )}
      </Grid>
    </Grid>
  );
};

export default AIRuntimeFields;
