import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Alert, Box, Button, Card, CardContent, CircularProgress, FormControlLabel, Paper, Radio, RadioGroup, Stack, Switch, Typography,
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';

import { COMMERCIAL_ENABLED } from '@/config/features';
import { formatDateTime } from '@/utils';

import { getConversationalAdmin, updateConversationalAdmin } from '../api/conversationalEntryApi';
import { FORM_EXAMPLES } from '../specs';

// ✅ ورود با گفتگو (سوپرادمین): روشن/خاموش برای کل سامانه، موتور تشخیص و روشن/خاموش هر فرم.
// مدیر هر سازمان می‌تواند فرم‌های روشن را برای سازمان خود خاموش کند (کارت «ورود با گفتگو» در صورت‌حساب؛
// اینترانت: صفحه‌ی «هوش مصنوعی سازمان»).
const ConversationalEntrySettingsPage = () => {
  const { t, i18n } = useTranslation();
  const fa = !String(i18n.language || 'fa').startsWith('en');
  const [form, setForm] = useState(null);
  const [meta, setMeta] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  const apply = (data) => {
    setMeta(data);
    setForm({ enabled: data.enabled, engine: data.engine, disabled: new Set(data.disabledForms) });
  };

  const load = useCallback(async () => {
    try {
      apply(await getConversationalAdmin());
    } catch (error) {
      setMessage({ severity: 'error', text: error.message });
    }
  }, []);

  useEffect(() => {
    const first = setTimeout(load, 0);
    return () => clearTimeout(first);
  }, [load]);

  const toggleForm = (key) => setForm((current) => {
    const disabled = new Set(current.disabled);
    if (disabled.has(key)) disabled.delete(key);
    else disabled.add(key);
    return { ...current, disabled };
  });

  const save = async () => {
    setSaving(true);
    setMessage(null);
    try {
      apply(await updateConversationalAdmin({ enabled: form.enabled, engine: form.engine, disabledForms: [...form.disabled] }));
      setMessage({ severity: 'success', text: t('تنظیمات ورود با گفتگو ذخیره شد.') });
    } catch (error) {
      setMessage({ severity: 'error', text: error.message });
    } finally {
      setSaving(false);
    }
  };

  if (!form) {
    return message ? <Alert severity={message.severity}>{message.text}</Alert> : <CircularProgress />;
  }

  return (
    <Paper elevation={0} sx={{ p: { xs: 2, md: 3 }, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
      <Stack spacing={2.5}>
        <Box>
          <Typography variant="pageTitle" component="h1">{t('ورود با گفتگو')}</Typography>
          <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5, maxWidth: 760 }}>
            {t('کاربر در فرم‌ها می‌تواند به‌جای پر کردن خانه‌ها، جمله‌ای بگوید یا بنویسد؛ فرم پر می‌شود و کاربر پیش از ذخیره آن را می‌بیند. هیچ فرمی خودکار ثبت نمی‌شود.')}
          </Typography>
        </Box>

        <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
          <CardContent>
            <Stack spacing={1.5}>
              <FormControlLabel
                control={<Switch checked={form.enabled} onChange={(e) => setForm({ ...form, enabled: e.target.checked })} />}
                label={form.enabled ? t('روشن برای همه‌ی سازمان‌ها') : t('خاموش برای همه‌ی سازمان‌ها')}
              />
              <Typography variant="cardTitle" component="h2">{t('موتور تشخیص')}</Typography>
              <RadioGroup value={form.engine} onChange={(e) => setForm({ ...form, engine: e.target.value })}>
                <FormControlLabel
                  value="Local"
                  control={<Radio />}
                  label={(
                    <Box>
                      <Typography component="span" fontWeight={600}>{t('داخل مرورگر (رایگان)')}</Typography>
                      <Typography variant="body2" color="text.secondary">{t('بدون اینترنت و بدون هزینه؛ جمله باید نام خانه‌ها را داشته باشد، مثل «کیلومتر صد و بیست هزار».')}</Typography>
                    </Box>
                  )}
                />
                <FormControlLabel
                  value="Ai"
                  control={<Radio />}
                  label={(
                    <Box>
                      <Typography component="span" fontWeight={600}>{t('هوش مصنوعی')}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {COMMERCIAL_ENABLED
                          ? t('جمله‌های آزادتر را می‌فهمد؛ هر بار پر کردن فرم یک واحد از سهم صدای اشتراک سازمان مصرف می‌کند. اگر هوش مصنوعی خاموش یا در دسترس نباشد، موتور داخل مرورگر به کار می‌رود.')
                          : t('جمله‌های آزادتر را می‌فهمد؛ روی سرور بدون GPU هر بار پر کردن فرم ده‌ها ثانیه طول می‌کشد. اگر هوش مصنوعی خاموش یا در دسترس نباشد، موتور داخل مرورگر به کار می‌رود.')}
                      </Typography>
                    </Box>
                  )}
                />
              </RadioGroup>
            </Stack>
          </CardContent>
        </Card>

        <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
          <CardContent>
            <Typography variant="cardTitle" component="h2" sx={{ mb: 1 }}>{t('فرم‌ها')}</Typography>
            <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', md: 'repeat(2, minmax(0, 1fr))' }, gap: 1.5 }}>
              {meta.forms.map((item) => (
                <Box key={item.key} sx={{ border: '1px solid', borderColor: 'divider', borderRadius: 1.5, p: 1.25, minWidth: 0 }}>
                  <FormControlLabel
                    disabled={!form.enabled}
                    control={<Switch size="small" checked={!form.disabled.has(item.key)} onChange={() => toggleForm(item.key)} />}
                    label={fa ? item.nameFa : item.nameEn}
                  />
                  {FORM_EXAMPLES[item.key] && (
                    <Typography variant="meta" color="text.secondary" component="p" sx={{ mt: 0.25 }}>
                      {t('نمونه')}: «{t(FORM_EXAMPLES[item.key])}»
                    </Typography>
                  )}
                </Box>
              ))}
            </Box>
          </CardContent>
        </Card>

        {message && <Alert severity={message.severity}>{message.text}</Alert>}
        <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" useFlexGap>
          <Button variant="contained" startIcon={saving ? <CircularProgress size={16} color="inherit" /> : <SaveIcon />} disabled={saving} onClick={save}>
            {t('ذخیره')}
          </Button>
          {meta.updatedAt && (
            <Typography variant="meta" color="text.secondary">{t('آخرین تغییر')}: {formatDateTime(meta.updatedAt)}</Typography>
          )}
        </Stack>
      </Stack>
    </Paper>
  );
};

export default ConversationalEntrySettingsPage;
