import { useTranslation } from 'react-i18next';

import { Grid, MenuItem, TextField, Typography } from '@mui/material';

import { ApiKeyField } from './AIRuntimeFields';
import { CLOUD_RUNTIMES } from './engineRuntimes';

// ✅ سرویس‌دهنده‌ی ابری (سوپرادمین): نوع، آدرس، مدل و کلید رمزشده — بدون ویرایش .env سرویس.
// نوع خالی ⇐ همان تنظیمات .env سرویس. ارسال به ابر همچنان به اجازه‌ی کلی و اجازه‌ی هر سازمان نیاز دارد.

const AICloudFields = ({ values, onChange, envProvider, keyInfo, secretsConfigured }) => {
  const { t } = useTranslation();
  const runtime = CLOUD_RUNTIMES.find((r) => r.id === values.type);
  const needsUrl = values.type === 'openai-compatible';

  return (
    <Grid container spacing={2}>
      <Grid size={{ xs: 12, md: 4 }}>
        <TextField select fullWidth label={t('سرویس‌دهنده‌ی ابری')} value={values.type}
          onChange={(e) => onChange({ type: e.target.value })}
          helperText={values.type ? '' : t('خالی ⇐ تنظیمات سرور ({{provider}})', { provider: envProvider || t('ابر خاموش') })}>
          <MenuItem value="">{t('تنظیمات سرور')}</MenuItem>
          {CLOUD_RUNTIMES.map((r) => <MenuItem key={r.id} value={r.id}>{t(r.label)}</MenuItem>)}
        </TextField>
      </Grid>
      <Grid size={{ xs: 12, md: 8 }}>
        <TextField fullWidth label={t('مدل ابری')} value={values.model} required={!!values.type}
          onChange={(e) => onChange({ model: e.target.value })}
          placeholder={runtime?.modelHint || 'claude-sonnet-5-5'}
          helperText={t('نام دقیق مدل در همان سرویس، مثلاً {{model}}.', { model: runtime?.modelHint || 'claude-sonnet-5-5' })}
          slotProps={{ htmlInput: { dir: 'ltr', maxLength: 100 } }} />
      </Grid>
      {values.type && (
        <>
          <Grid size={12}>
            <TextField fullWidth label={needsUrl ? t('آدرس سرویس ابری') : t('آدرس سرویس ابری (اختیاری)')} value={values.url}
              required={needsUrl}
              onChange={(e) => onChange({ url: e.target.value })}
              placeholder={runtime?.urlHint}
              helperText={needsUrl
                ? t('آدرس API سازگار با OpenAI، مثل https://api.openai.com/v1 یا آدرس OpenRouter / Azure / درگاه شرکت.')
                : t('خالی ⇐ آدرس اصلی Anthropic. فقط برای درگاه یا پراکسی شرکت پر کنید.')}
              slotProps={{ htmlInput: { dir: 'ltr', maxLength: 200 } }} />
          </Grid>
          <Grid size={12}>
            <ApiKeyField value={values.key} clear={values.clearKey} has={keyInfo.has} unreadable={keyInfo.unreadable}
              secretsConfigured={secretsConfigured} onChange={onChange}
              label={t('کلید API سرویس ابری')}
              helperText={values.type === 'anthropic'
                ? t('کلید حساب Anthropic (sk-ant-…). رمزشده ذخیره می‌شود و دیگر نمایش داده نمی‌شود. خالی ⇐ ANTHROPIC_API_KEY سرور.')
                : t('کلید همان سرویس. رمزشده ذخیره می‌شود و دیگر نمایش داده نمی‌شود.')} />
          </Grid>
        </>
      )}
      <Grid size={12}>
        <Typography variant="meta" color="text.secondary">
          {t('ابر فقط وقتی استفاده می‌شود که «سیاست انتخاب سرویس‌دهنده» آن را بخواهد، ارسال به بیرون برای کل سامانه روشن باشد و همان سازمان هم اجازه داده باشد. پس از ذخیره، «آزمایش اتصال» کارت «cloud» را بزنید.')}
        </Typography>
      </Grid>
    </Grid>
  );
};

export default AICloudFields;
