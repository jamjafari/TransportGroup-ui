import { memo, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Alert, Card, CardContent, Chip, CircularProgress, FormControlLabel, Stack, Switch, Typography } from '@mui/material';

import { useAuth } from '@/hooks';

import { getOrganizationAiSwitch, setOrganizationAiSwitch } from '../api/aiAnalyticsApi';

// ✅ کلید روشن/خاموش هوش مصنوعی سازمان (مدیر سازمان). خاموش ⇐ خواندن اسناد، گفتار به متن،
// دستیار تحلیل و نگاشت هوشمند اکسل برای این سازمان کار نمی‌کنند؛ ثبت دستی همه‌چیز همچنان ممکن است.
const AIOrganizationSwitchCard = () => {
  const { t } = useTranslation();
  const { can } = useAuth();
  const visible = can('AIUsage.View') || can('AIUsage.Manage');
  const canManage = can('AIUsage.Manage');
  const [state, setState] = useState(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!visible) return undefined;
    let active = true;
    getOrganizationAiSwitch().then((data) => active && setState(data)).catch((err) => active && setError(err.message));
    return () => {
      active = false;
    };
  }, [visible]);

  if (!visible || (!state && !error)) return null;

  const toggle = async (event) => {
    const enabled = event.target.checked;
    setSaving(true);
    setError(null);
    try {
      setState(await setOrganizationAiSwitch(enabled));
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const working = state?.enabled && state?.systemEnabled && state?.serviceConfigured;

  return (
    <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
      <CardContent>
        <Stack spacing={1.25}>
          <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
            <Typography variant="cardTitle" sx={{ flexGrow: 1 }}>{t('هوش مصنوعی سازمان')}</Typography>
            {state && (
              <Chip
                size="small"
                color={working ? 'success' : 'default'}
                label={working ? t('روشن') : state.enabled ? t('در دسترس نیست') : t('خاموش')}
              />
            )}
          </Stack>
          <Typography variant="body2" color="text.secondary">
            {t('خواندن اسناد و تصاویر، تبدیل گفتار به متن، دستیار هوشمند و نگاشت هوشمند اکسل. با خاموش کردن، هیچ داده‌ای از سازمان شما به سرویس هوش مصنوعی فرستاده نمی‌شود و همه‌ی فرم‌ها به‌صورت دستی کار می‌کنند.')}
          </Typography>
          {state && (
            <FormControlLabel
              control={<Switch checked={!!state.enabled} onChange={toggle} disabled={!canManage || saving} />}
              label={
                <Stack direction="row" spacing={1} alignItems="center">
                  <span>{state.enabled ? t('روشن برای سازمان ما') : t('خاموش برای سازمان ما')}</span>
                  {saving && <CircularProgress size={14} />}
                </Stack>
              }
            />
          )}
          {state && !canManage && (
            <Typography variant="meta" color="text.secondary">{t('فقط مدیر سازمان می‌تواند این کلید را تغییر دهد.')}</Typography>
          )}
          {state?.enabled && !state.systemEnabled && (
            <Alert severity="info">{t('هوش مصنوعی در حال حاضر توسط مدیر سامانه برای همه خاموش است.')}</Alert>
          )}
          {state?.enabled && state.systemEnabled && !state.serviceConfigured && (
            <Alert severity="info">{t('سرویس هوش مصنوعی روی سرور هنوز تنظیم نشده است.')}</Alert>
          )}
          {error && <Alert severity="error">{error}</Alert>}
        </Stack>
      </CardContent>
    </Card>
  );
};

export default memo(AIOrganizationSwitchCard);
