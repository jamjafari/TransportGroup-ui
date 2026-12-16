import { memo, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Alert, Box, Card, CardContent, CircularProgress, FormControlLabel, Stack, Switch, Typography } from '@mui/material';

import { useAuth } from '@/hooks';

import { getConversationalOrganization, updateConversationalOrganization } from '../api/conversationalEntryApi';
import { invalidateConversationalConfig } from '../hooks/useConversationalEntry';

// ✅ ورود با گفتگو برای سازمان (مدیر سازمان): خاموش کردن همه یا تک‌تک فرم‌هایی که مدیر سامانه روشن گذاشته است
const ConversationalEntryOrganizationCard = () => {
  const { t, i18n } = useTranslation();
  const fa = !String(i18n.language || 'fa').startsWith('en');
  const { can } = useAuth();
  const canManage = can('ConversationalEntry.Manage');
  const [state, setState] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!canManage) return undefined;
    let active = true;
    getConversationalOrganization().then((data) => active && setState(data)).catch((err) => active && setError(err.message));
    return () => {
      active = false;
    };
  }, [canManage]);

  if (!canManage || (!state && !error)) return null;

  const save = async (body) => {
    setSaving(true);
    setError(null);
    try {
      setState(await updateConversationalOrganization(body));
      invalidateConversationalConfig();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const toggleAll = (event) => save({ enabled: event.target.checked, disabledForms: state.disabledForms });
  const toggleForm = (key) => {
    const disabled = new Set(state.disabledForms);
    if (disabled.has(key)) disabled.delete(key);
    else disabled.add(key);
    save({ enabled: true, disabledForms: [...disabled] });
  };

  return (
    <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
      <CardContent>
        <Stack spacing={1.25}>
          <Stack direction="row" spacing={1} alignItems="center">
            <Typography variant="cardTitle" sx={{ flexGrow: 1 }}>{t('ورود با گفتگو')}</Typography>
            {saving && <CircularProgress size={16} />}
          </Stack>
          <Typography variant="body2" color="text.secondary">
            {t('کاربران سازمان می‌توانند فرم‌ها را با گفتن یا نوشتن یک جمله پر کنند و پیش از ذخیره ببینند. فرم‌هایی را که نمی‌خواهید خاموش کنید.')}
          </Typography>
          {state && !state.systemEnabled && (
            <Alert severity="info">{t('ورود با گفتگو در حال حاضر توسط مدیر سامانه برای همه خاموش است.')}</Alert>
          )}
          {state && state.systemEnabled && (
            <>
              <FormControlLabel
                control={<Switch checked={state.enabled} onChange={toggleAll} disabled={saving} />}
                label={state.enabled ? t('روشن برای سازمان ما') : t('خاموش برای سازمان ما')}
              />
              <Box sx={{ display: 'grid', gridTemplateColumns: { xs: '1fr', sm: 'repeat(2, minmax(0, 1fr))', lg: 'repeat(3, minmax(0, 1fr))' }, gap: 0.5 }}>
                {state.forms.map((item) => (
                  <FormControlLabel
                    key={item.key}
                    disabled={!state.enabled || saving}
                    control={<Switch size="small" checked={item.enabled} onChange={() => toggleForm(item.key)} />}
                    label={fa ? item.nameFa : item.nameEn}
                  />
                ))}
              </Box>
            </>
          )}
          {error && <Alert severity="error">{error}</Alert>}
        </Stack>
      </CardContent>
    </Card>
  );
};

export default memo(ConversationalEntryOrganizationCard);
