import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Alert,
  Button,
  Card,
  CardContent,
  CardHeader,
  Chip,
  CircularProgress,
  Divider,
  FormControlLabel,
  Grid,
  MenuItem,
  Stack,
  Switch,
  TextField,
  Typography,
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import SaveIcon from '@mui/icons-material/Save';

import { formatDateTime, formatNumber } from '@/utils';

import { getProviderAdmin, testProvider, updateProviderSettings, updateServiceSettings } from '../api/aiAnalyticsApi';
import AIEngineCard from '../components/AIEngineCard';
import AnalyticsPageShell from '../components/AnalyticsPageShell';
import AnalyticsSummaryCards from '../components/AnalyticsSummaryCards';
import AnalyticsTable from '../components/AnalyticsTable';

const MODES = [
  { id: 'LocalOnly', label: 'فقط مدل محلی (پیش‌فرض)', help: 'هیچ داده‌ای به بیرون از شبکه‌ی شرکت فرستاده نمی‌شود. اگر مدل محلی در دسترس نباشد، پاسخ بدون هوش مصنوعی داده می‌شود.' },
  { id: 'LocalFirstWithCloudFallback', label: 'اول محلی، در صورت نیاز ابری', help: 'فقط وقتی مدل محلی در دسترس نیست و ارسال بیرونی هم برای کل سامانه و هم برای همان سازمان مجاز است، به ابر می‌رود.' },
  { id: 'CloudOnly', label: 'فقط ابری', help: 'فقط برای سازمان‌هایی که ارسال بیرونی را مجاز کرده‌اند؛ بقیه پاسخ بدون هوش مصنوعی می‌گیرند.' },
  { id: 'ManualSelection', label: 'انتخاب دستی', help: 'همیشه از سرویس‌دهنده‌ی انتخاب‌شده استفاده می‌شود (ابری همچنان به اجازه‌ی ارسال بیرونی نیاز دارد).' },
];

const HEALTH_COLOR = { ok: 'success', unknown: 'default', 'not-configured': 'default' };

// ✅ تنظیمات سرویس‌دهنده‌ی هوش مصنوعی برای کل سامانه (فقط سوپرادمین). کلیدها هرگز نمایش داده نمی‌شوند.
const AIProviderSettingsPage = () => {
  const { t } = useTranslation();
  const [state, setState] = useState({ data: null, loading: true, error: null });
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState(null);
  const [testing, setTesting] = useState(null);
  // ✅ کارت «سرویس TransportGroup-ai»: روشن/خاموش برای کل سامانه و آدرس سرویس (خالی ⇐ تنظیمات سرور)
  const [service, setService] = useState(null);
  const [savingService, setSavingService] = useState(false);

  const apply = (promise) =>
    promise.then(
      (data) => {
        setState({ data, loading: false, error: null });
        setForm((f) => f ?? data.settings);
        setService((s) => s ?? { serviceEnabled: data.serviceEnabled, serviceBaseUrl: data.serviceBaseUrl ?? '' });
      },
      (error) => setState({ data: null, loading: false, error }),
    );

  const load = (check = false) => {
    setState((s) => ({ ...s, loading: !s.data, error: null }));
    return apply(getProviderAdmin(check));
  };

  useEffect(() => {
    apply(getProviderAdmin(false));
  }, []);

  const save = async () => {
    setSaving(true);
    setMessage(null);
    try {
      const saved = await updateProviderSettings(form);
      setForm(saved);
      setMessage({ severity: 'success', text: t('تنظیمات ذخیره شد.') });
    } catch (error) {
      setMessage({ severity: 'error', text: error.message });
    } finally {
      setSaving(false);
    }
  };

  const saveService = async (next = service) => {
    setSavingService(true);
    setMessage(null);
    try {
      const saved = await updateServiceSettings({ serviceEnabled: next.serviceEnabled, serviceBaseUrl: next.serviceBaseUrl?.trim() || null });
      setService({ serviceEnabled: saved.serviceEnabled, serviceBaseUrl: saved.serviceBaseUrl ?? '' });
      setMessage({ severity: 'success', text: saved.serviceEnabled ? t('سرویس هوش مصنوعی روشن شد.') : t('سرویس هوش مصنوعی برای کل سامانه خاموش شد.') });
      await load(true);
    } catch (error) {
      setMessage({ severity: 'error', text: error.message });
    } finally {
      setSavingService(false);
    }
  };

  const runTest = async (name) => {
    setTesting(name);
    setMessage(null);
    try {
      const result = await testProvider(name);
      setMessage({
        severity: result.health === 'ok' ? 'success' : 'warning',
        text: `${name}: ${result.health}${result.detail ? ` — ${result.detail}` : ''}`,
      });
      await load(false);
    } catch (error) {
      setMessage({ severity: 'error', text: error.message });
    } finally {
      setTesting(null);
    }
  };

  const data = state.data;
  const providers = data?.providers?.providers ?? [];
  const mode = MODES.find((m) => m.id === form?.mode);
  // ✅ هشدار همان‌جا: حالتی که ابر می‌خواهد ولی اجازه‌ی ارسال یا سرویس ابری ندارد هرگز پاسخ ابری نمی‌دهد
  const wantsCloud = form && (form.mode === 'CloudOnly' || (form.mode === 'ManualSelection' && form.manualProvider === 'cloud')
    || (form.mode === 'LocalFirstWithCloudFallback' && form.enableCloudFallback));
  const cloudProvider = providers.find((p) => p.kind === 'cloud');
  const cloudReady = !!cloudProvider?.configured && !!cloudProvider?.enabled;

  return (
    <AnalyticsPageShell
      title="تنظیمات سرویس‌دهنده‌ی هوش مصنوعی"
      subtitle="موتور گفتگو، مدل محلی و ابری و سیاست ارسال داده برای کل سامانه"
      hidePeriod
      loading={state.loading}
      error={state.error}
      actions={
        <Button startIcon={<RefreshIcon />} onClick={() => load(true)}>
          {t('بررسی سلامت')}
        </Button>
      }
    >
      {data && form && (
        <Stack spacing={3}>
          {message && <Alert severity={message.severity}>{message.text}</Alert>}
          {service && (
            <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
              <CardHeader
                title={<Typography variant="cardTitle">{t('سرویس TransportGroup-ai')}</Typography>}
                action={
                  <Chip
                    size="small"
                    color={!data.serviceEnabled ? 'default' : data.serviceReachable ? 'success' : 'error'}
                    label={!data.serviceEnabled
                      ? (data.serviceReachable ? t('خاموش (سرویس در دسترس است)') : t('خاموش'))
                      : data.serviceReachable ? t('روشن و در دسترس') : t('روشن ولی در دسترس نیست')}
                  />
                }
              />
              <Divider />
              <CardContent>
                <Stack spacing={2}>
                  <FormControlLabel
                    control={
                      <Switch
                        checked={!!service.serviceEnabled}
                        disabled={savingService}
                        onChange={(e) => {
                          const next = { ...service, serviceEnabled: e.target.checked };
                          setService(next);
                          saveService(next);
                        }}
                      />
                    }
                    label={service.serviceEnabled ? t('روشن برای کل سامانه') : t('خاموش برای کل سامانه')}
                  />
                  <Typography variant="body2" color="text.secondary">
                    {t('خاموش ⇐ هیچ درخواستی به سرویس هوش مصنوعی فرستاده نمی‌شود: خواندن اسناد، گفتار به متن، دستیار و نگاشت اکسل همه بدون هوش مصنوعی کار می‌کنند. مدیر هر سازمان هم می‌تواند فقط برای سازمان خود خاموشش کند.')}
                  </Typography>
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'flex-start' }}>
                    <TextField
                      fullWidth
                      label={t('آدرس سرویس')}
                      value={service.serviceBaseUrl}
                      onChange={(e) => setService({ ...service, serviceBaseUrl: e.target.value })}
                      placeholder={data.serverDefaultBaseUrl}
                      helperText={t('خالی ⇐ آدرس تنظیمات سرور ({{url}}). اگر پورت سرویس روی سرور اشغال است، آن را روی پورت دیگری اجرا کنید و آدرسش را اینجا بنویسید.', { url: data.serverDefaultBaseUrl || '—' })}
                      slotProps={{ htmlInput: { dir: 'ltr', maxLength: 200 } }}
                    />
                    <Button variant="contained" startIcon={savingService ? <CircularProgress size={16} /> : <SaveIcon />}
                      disabled={savingService} onClick={() => saveService()} sx={{ flexShrink: 0, mt: { sm: 1 } }}>
                      {t('ذخیره و بررسی')}
                    </Button>
                  </Stack>
                  <Typography variant="meta" color="text.secondary">
                    {t('آدرس فعلی: {{url}}', { url: data.effectiveBaseUrl || '—' })}
                    {data.organizationsPaused > 0 && ` · ${t('{{count}} سازمان هوش مصنوعی را برای خود خاموش کرده‌اند.', { count: formatNumber(data.organizationsPaused) })}`}
                  </Typography>
                  {!data.serviceConfigured && (
                    <Alert severity="warning">{t('کلید داخلی سرویس روی سرور تنظیم نشده است (DocumentAssistant:InternalKey)؛ تا تنظیم نشود هوش مصنوعی کار نمی‌کند.')}</Alert>
                  )}
                  {data.serviceConfigured && data.serviceEnabled && !data.serviceReachable && (
                    <Alert severity="error">
                      {t('سرویس TransportGroup-ai در این آدرس پاسخ نمی‌دهد. مطمئن شوید سرویس روی سرور اجرا شده و آدرس و پورت درست است (پورت ممکن است در اختیار برنامه‌ی دیگری باشد).')}
                    </Alert>
                  )}
                </Stack>
              </CardContent>
            </Card>
          )}

          {data.serviceEnabled && data.serviceReachable && (
            <AIEngineCard engine={data.engine} providers={providers} onSaved={() => load(true)} onMessage={setMessage} />
          )}

          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
            <CardHeader title={<Typography variant="cardTitle">{t('سیاست انتخاب سرویس‌دهنده')}</Typography>} />
            <Divider />
            <CardContent>
              <Grid container spacing={2}>
                <Grid size={{ xs: 12, md: 6 }}>
                  <TextField select fullWidth label={t('حالت')} value={form.mode}
                    onChange={(e) => setForm({ ...form, mode: e.target.value })} helperText={mode ? t(mode.help) : ''}>
                    {MODES.map((m) => (
                      <MenuItem key={m.id} value={m.id}>
                        {t(m.label)}
                      </MenuItem>
                    ))}
                  </TextField>
                </Grid>
                {form.mode === 'ManualSelection' && (
                  <Grid size={{ xs: 12, md: 6 }}>
                    <TextField select fullWidth label={t('سرویس‌دهنده')} value={form.manualProvider ?? ''}
                      onChange={(e) => setForm({ ...form, manualProvider: e.target.value })}>
                      <MenuItem value="local">{t('محلی')}</MenuItem>
                      <MenuItem value="cloud">{t('ابری')}</MenuItem>
                    </TextField>
                  </Grid>
                )}
                <Grid size={{ xs: 12, md: 6 }}>
                  <FormControlLabel
                    control={<Switch checked={!!form.enableCloudFallback} onChange={(e) => setForm({ ...form, enableCloudFallback: e.target.checked })} />}
                    label={t('رفتن به ابر وقتی مدل محلی در دسترس نیست')}
                  />
                </Grid>
                <Grid size={{ xs: 12, md: 6 }}>
                  <FormControlLabel
                    control={<Switch checked={!!form.allowExternalDataTransfer} onChange={(e) => setForm({ ...form, allowExternalDataTransfer: e.target.checked })} />}
                    label={t('ارسال خلاصه‌ی تحلیلی به بیرون از شبکه‌ی شرکت مجاز است')}
                  />
                  <Typography variant="meta" color="text.secondary" display="block">
                    {t('علاوه بر این، هر سازمان هم باید جداگانه اجازه داده باشد. اطلاعات شخصی هرگز فرستاده نمی‌شود.')}
                  </Typography>
                </Grid>
              </Grid>
              {wantsCloud && !form.allowExternalDataTransfer && (
                <Alert severity="warning" sx={{ mt: 2 }}>
                  {t('این حالت به ابر نیاز دارد؛ کلید «ارسال خلاصه‌ی تحلیلی به بیرون از شبکه‌ی شرکت مجاز است» را هم روشن کنید، وگرنه ذخیره نمی‌شود.')}
                </Alert>
              )}
              {wantsCloud && !cloudReady && (
                <Alert severity="warning" sx={{ mt: 2 }}>
                  {t('سرویس ابری هنوز آماده نیست: در کارت «موتور گفتگو» بخش «سرویس ابری» را کامل کنید (سرویس‌دهنده، مدل و کلید API) و ذخیره کنید، سپس «آزمایش اتصال» کارت cloud را بزنید.')}
                </Alert>
              )}
              {wantsCloud && (
                <Typography variant="meta" color="text.secondary" display="block" mt={1}>
                  {t('هر سازمان هم باید جداگانه اجازه داده باشد: در ویرایش سازمان، کلید «ارسال خلاصه‌ی تحلیلی به هوش مصنوعی ابری مجاز است».')}
                </Typography>
              )}
              <Stack direction="row" justifyContent="flex-end" mt={2}>
                <Button variant="contained" startIcon={saving ? <CircularProgress size={16} /> : <SaveIcon />} disabled={saving} onClick={save}>
                  {t('ذخیره')}
                </Button>
              </Stack>
            </CardContent>
          </Card>

          <Grid container spacing={2}>
            {providers.map((p) => (
              <Grid key={p.name} size={{ xs: 12, md: 6 }}>
                <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', height: '100%' }}>
                  <CardHeader
                    title={<Typography variant="cardTitle">{p.name === 'local-backup' ? t('سرور پشتیبان') : p.kind === 'local' ? t('مدل محلی') : t('مدل ابری')}</Typography>}
                    subheader={`${p.type} · ${p.model || '—'}`}
                    action={<Chip size="small" color={HEALTH_COLOR[p.health] ?? 'error'} label={p.health} />}
                  />
                  <Divider />
                  <CardContent>
                    <Stack spacing={1}>
                      <Typography variant="body2">
                        {t('تنظیم‌شده')}: {p.configured ? t('بله') : t('خیر')} — {t('فعال')}: {p.enabled ? t('بله') : t('خیر')}
                      </Typography>
                      {p.circuit === 'open' && <Chip size="small" color="warning" label={t('موقتاً کنار گذاشته شده (خطاهای پیاپی)')} />}
                      {p.detail && <Typography variant="body2" color="text.secondary">{p.detail}</Typography>}
                      {p.checkedAt && (
                        <Typography variant="meta" color="text.secondary">
                          {t('آخرین بررسی')}: {formatDateTime(p.checkedAt)}
                        </Typography>
                      )}
                      <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                        {p.capabilities.map((c) => (
                          <Chip key={c} size="small" variant="outlined" label={c} />
                        ))}
                      </Stack>
                      <Stack direction="row" justifyContent="flex-end">
                        <Button size="small" disabled={testing === p.name || !p.configured} onClick={() => runTest(p.name)}>
                          {testing === p.name ? <CircularProgress size={16} /> : t('آزمایش اتصال')}
                        </Button>
                      </Stack>
                    </Stack>
                  </CardContent>
                </Card>
              </Grid>
            ))}
          </Grid>

          <AnalyticsSummaryCards
            items={[
              { title: 'درخواست‌های محلی این ماه', value: data.usage.localRequests, unit: 'count', icon: 'check', color: 'success' },
              { title: 'درخواست‌های ابری این ماه', value: data.usage.cloudRequests, unit: 'count', icon: 'report', color: 'info' },
              { title: 'پاسخ بدون هوش مصنوعی', value: data.usage.withoutAiRequests, unit: 'count', icon: 'report', color: 'secondary' },
              { title: 'توکن‌های ابری', value: data.usage.cloudTokens, unit: 'count', icon: 'money' },
            ]}
          />

          <AnalyticsTable
            title="درخواست‌ها به تفکیک سازمان (ماه جاری)"
            columns={[
              { key: 'name', label: 'سازمان' },
              { key: 'requests', label: 'درخواست', numeric: true },
              { key: 'tokens', label: 'توکن', render: (r) => formatNumber(r.inputTokens + r.outputTokens) },
            ]}
            rows={data.usage.byTenant}
          />
        </Stack>
      )}
    </AnalyticsPageShell>
  );
};

export default AIProviderSettingsPage;
