import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Alert, Button, Card, CardContent, Chip, CircularProgress, FormControlLabel, Paper, Stack, Switch, TextField, Typography,
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import SaveIcon from '@mui/icons-material/Save';

import { formatDateTime } from '@/utils';
import { COMMERCIAL_ENABLED } from '@/config/features';
import { getRoutingStatus, updateRoutingSettings } from '@/modules/missions/api/routingApi';

// ✅ تنظیمات موتور مسیریابی (سوپرادمین): وضعیت، تاریخ داده‌ی نقشه، روشن/خاموش برای کل سامانه و آدرس موتور
const RoutingSettingsPage = () => {
  const { t } = useTranslation();
  const [status, setStatus] = useState(null);
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const data = await getRoutingStatus();
      setStatus(data);
      setForm((f) => f ?? { serviceEnabled: data.serviceEnabled, serviceBaseUrl: data.serviceBaseUrl ?? '' });
    } catch (error) {
      setMessage({ severity: 'error', text: error.message });
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const first = setTimeout(load, 0);
    return () => clearTimeout(first);
  }, [load]);

  const save = async (next = form) => {
    setSaving(true);
    setMessage(null);
    try {
      const saved = await updateRoutingSettings({ serviceEnabled: next.serviceEnabled, serviceBaseUrl: next.serviceBaseUrl?.trim() || null });
      setForm({ serviceEnabled: saved.serviceEnabled, serviceBaseUrl: saved.serviceBaseUrl ?? '' });
      setMessage({ severity: 'success', text: saved.serviceEnabled ? t('مسیریابی روشن شد.') : t('مسیریابی برای کل سامانه خاموش شد.') });
      await load();
    } catch (error) {
      setMessage({ severity: 'error', text: error.message });
    } finally {
      setSaving(false);
    }
  };

  // ترافیک زنده (فقط نسخه‌ی اینترنت): کلید در تنظیمات سرور، روشن/خاموش اینجا
  const toggleTraffic = async (on) => {
    setSaving(true);
    setMessage(null);
    try {
      await updateRoutingSettings({ serviceEnabled: form.serviceEnabled, serviceBaseUrl: form.serviceBaseUrl?.trim() || null, trafficEnabled: on });
      setMessage({ severity: 'success', text: on ? t('ترافیک زنده روشن شد.') : t('ترافیک زنده خاموش شد؛ زمان‌ها از موتور داخلی است.') });
      await load();
    } catch (error) {
      setMessage({ severity: 'error', text: error.message });
    } finally {
      setSaving(false);
    }
  };

  const trafficChip = !status ? null : !status.trafficConfigured
    ? { color: 'default', label: t('کلید ثبت نشده') }
    : !status.trafficEnabled ? { color: 'default', label: t('خاموش') }
      : status.trafficLastFailureAt && (!status.trafficLastSuccessAt || status.trafficLastFailureAt > status.trafficLastSuccessAt)
        ? { color: 'warning', label: t('روشن، آخرین درخواست ناموفق') }
        : { color: 'success', label: t('روشن') };

  const chip = !status ? null : !status.serviceEnabled
    ? { color: 'default', label: status.reachable ? t('خاموش (موتور در دسترس است)') : t('خاموش') }
    : status.reachable ? { color: 'success', label: t('روشن و در دسترس') } : { color: 'error', label: t('روشن ولی در دسترس نیست') };

  return (
    <Paper elevation={0} sx={{ p: { xs: 2, md: 3 }, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
      <Stack spacing={2.5}>
        <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'center' }} spacing={1}>
          <Stack spacing={0.5}>
            <Typography variant="pageTitle">{t('تنظیمات مسیریابی')}</Typography>
            <Typography variant="pageSubtitle" color="text.secondary">
              {t('موتور مسیریابی داخلی (GraphHopper با نقشه‌ی OpenStreetMap ایران): مسیر، مسافت، زمان و مسیرهای جایگزین، بدون ترافیک زنده')}
            </Typography>
          </Stack>
          <Button startIcon={<RefreshIcon />} onClick={load} disabled={loading}>{t('بررسی دوباره')}</Button>
        </Stack>

        {loading && !status && <CircularProgress size={28} />}
        {message && <Alert severity={message.severity} onClose={() => setMessage(null)}>{message.text}</Alert>}

        {status && form && (
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
            <CardContent>
              <Stack spacing={2}>
                <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                  <Typography variant="cardTitle" sx={{ flexGrow: 1 }}>{t('موتور مسیریابی')}</Typography>
                  {chip && <Chip size="small" color={chip.color} label={chip.label} />}
                </Stack>
                <FormControlLabel
                  control={(
                    <Switch
                      checked={!!form.serviceEnabled}
                      disabled={saving}
                      onChange={(e) => {
                        const next = { ...form, serviceEnabled: e.target.checked };
                        setForm(next);
                        save(next);
                      }}
                    />
                  )}
                  label={form.serviceEnabled ? t('روشن برای کل سامانه') : t('خاموش برای کل سامانه')}
                />
                <Typography variant="body2" color="text.secondary">
                  {t('خاموش ⇐ فرم مأموریت مسیر پیشنهادی نشان نمی‌دهد و مسافت برنامه‌ریزی‌شده محاسبه نمی‌شود؛ دکمه‌ی «مسیریابی» (برنامه‌ی مسیریاب گوشی) همچنان کار می‌کند.')}
                </Typography>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'flex-start' }}>
                  <TextField
                    fullWidth
                    label={t('آدرس موتور مسیریابی')}
                    value={form.serviceBaseUrl}
                    onChange={(e) => setForm({ ...form, serviceBaseUrl: e.target.value })}
                    placeholder={status.serverDefaultBaseUrl}
                    helperText={t('خالی ⇐ آدرس تنظیمات سرور ({{url}}). اگر پورت موتور روی سرور اشغال است، آن را روی پورت دیگری اجرا کنید و آدرسش را اینجا بنویسید.', { url: status.serverDefaultBaseUrl || '—' })}
                    slotProps={{ htmlInput: { dir: 'ltr', maxLength: 200 } }}
                  />
                  <Button variant="contained" startIcon={saving ? <CircularProgress size={16} /> : <SaveIcon />}
                    disabled={saving} onClick={() => save()} sx={{ flexShrink: 0, mt: { sm: 1 } }}>
                    {t('ذخیره و بررسی')}
                  </Button>
                </Stack>
                <Typography variant="meta" color="text.secondary">
                  {t('آدرس فعلی: {{url}}', { url: status.effectiveBaseUrl || '—' })}
                  {status.dataDate ? ` · ${t('تاریخ داده‌ی نقشه: {{date}}', { date: formatDateTime(status.dataDate) })}` : ''}
                  {status.engineVersion ? ` · GraphHopper ${status.engineVersion}` : ''}
                </Typography>
                {status.serviceEnabled && !status.reachable && (
                  <Alert severity="error">
                    {t('موتور مسیریابی در این آدرس پاسخ نمی‌دهد. مطمئن شوید روی سرور اجرا شده و آدرس و پورت درست است.')}
                  </Alert>
                )}
                <Typography variant="caption" color="text.secondary">
                  {t('داده‌ی نقشه از OpenStreetMap (© OpenStreetMap contributors) است؛ برای به‌روز کردن آن، راهنمای نصب را ببینید (پیشنهاد: ماهی یک بار).')}
                </Typography>
              </Stack>
            </CardContent>
          </Card>
        )}

        {status && form && COMMERCIAL_ENABLED && (
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
            <CardContent>
              <Stack spacing={2}>
                <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                  <Typography variant="cardTitle" sx={{ flexGrow: 1 }}>{t('ترافیک زنده (نشان)')}</Typography>
                  {trafficChip && <Chip size="small" color={trafficChip.color} label={trafficChip.label} />}
                </Stack>
                <Typography variant="body2" color="text.secondary">
                  {t('روشن ⇐ زمان با ترافیک فعلی و تأخیر ترافیک در فرم مأموریت، اپ راننده (زمان باقی‌مانده) و زمان رسیدن در نقشه‌ی اعزام نمایش داده می‌شود. فقط مختصات مبدأ و مقصد به سرویس نشان فرستاده می‌شود. اگر سرویس پاسخ ندهد، موتور داخلی جایگزین می‌شود.')}
                </Typography>
                <FormControlLabel
                  control={(
                    <Switch
                      checked={!!status.trafficEnabled}
                      disabled={saving || (!status.trafficConfigured && !status.trafficEnabled)}
                      onChange={(e) => toggleTraffic(e.target.checked)}
                    />
                  )}
                  label={status.trafficEnabled ? t('روشن برای کل سامانه') : t('خاموش برای کل سامانه')}
                />
                {!status.trafficConfigured && (
                  <Alert severity="info">
                    {t('کلید سرویس نشان در تنظیمات سرور ثبت نشده است. مدیر سرور باید آن را در appsettings.Local.json (Routing:Traffic:ApiKey) یا متغیر محیطی Routing__Traffic__ApiKey بگذارد؛ کلید هرگز در این صفحه وارد یا نمایش داده نمی‌شود.')}
                  </Alert>
                )}
                <Typography variant="meta" color="text.secondary">
                  {t('درخواست‌های امروز: {{count}} از {{limit}}', { count: status.trafficRequestsToday ?? 0, limit: status.trafficDailyLimit ?? 0 })}
                  {status.trafficLastSuccessAt ? ` · ${t('آخرین پاسخ موفق: {{date}}', { date: formatDateTime(status.trafficLastSuccessAt) })}` : ''}
                </Typography>
                {status.trafficLastFailureAt && (
                  <Typography variant="caption" color="warning.main">
                    {t('آخرین خطا: {{error}} ({{date}})', { error: status.trafficLastError || '—', date: formatDateTime(status.trafficLastFailureAt) })}
                  </Typography>
                )}
              </Stack>
            </CardContent>
          </Card>
        )}
      </Stack>
    </Paper>
  );
};

export default RoutingSettingsPage;
