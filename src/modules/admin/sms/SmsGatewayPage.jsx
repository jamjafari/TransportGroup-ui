import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Alert, Box, Button, Card, CardContent, Chip, CircularProgress, FormControlLabel, Paper, Stack, Switch,
  Table, TableBody, TableCell, TableHead, TableRow, TextField, Typography,
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import SaveIcon from '@mui/icons-material/Save';
import SendIcon from '@mui/icons-material/Send';

import axiosClient from '@/core/http/axiosClient';
import i18n from '@/i18n';
import { formatDate, formatDateTime, formatNumber } from '@/utils';

import { checkSmsAlertNow, getSmsAlertSettings, smsAlertText, updateSmsAlertSettings } from './smsAlertApi';

const call = async (request) => {
  try {
    return (await request()).data;
  } catch (error) {
    throw new Error(error.response?.data?.message || i18n.t('ارتباط با سرور انجام نشد.'), { cause: error });
  }
};

const getStatus = () => call(() => axiosClient.get('/admin/sms/status'));
const getLogs = () => call(() => axiosClient.get('/admin/sms/logs', { params: { take: 100 } }));
const sendTest = (data) => call(() => axiosClient.post('/admin/sms/test', data));

const Stat = ({ label, value, color }) => (
  <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', minWidth: 170, flex: '1 1 170px' }}>
    <CardContent sx={{ py: 1.5 }}>
      <Typography variant="caption" color="text.secondary">{label}</Typography>
      <Typography variant="h6" color={color}>{value}</Typography>
    </CardContent>
  </Card>
);

const KIND = {
  text: 'پیامک متنی',
  test: 'آزمایشی (متنی)',
  'alert:credit': 'هشدار اعتبار به مالک',
  'test:template': 'آزمایشی (الگو)',
};
const kindLabel = (kind, t) => {
  if (KIND[kind]) return t(KIND[kind]);
  if (kind?.startsWith('template:')) return t('الگو: {{name}}', { name: kind.slice(9) });
  return kind;
};

// ✅ «درگاه پیامک» مالک: وضعیت پیکربندی (کلید فقط در تنظیمات سرور)، اعتبار حساب کاوه‌نگار،
// ارسال آزمایشی و گزارش ارسال‌ها (شماره‌ی ماسک‌شده، بدون متن پیام)
const SmsGatewayPage = () => {
  const { t } = useTranslation();
  const [status, setStatus] = useState(null);
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [mobile, setMobile] = useState('');
  const [useTemplate, setUseTemplate] = useState(false);
  const [sending, setSending] = useState(false);
  const [testResult, setTestResult] = useState(null);
  // ✅ هشدار اعتبار: وضعیت (با بررسی همین حالا) و تنظیمات قابل ویرایش مالک
  const [alert, setAlert] = useState(null);
  const [alertSettings, setAlertSettings] = useState(null);
  const [savingSettings, setSavingSettings] = useState(false);
  const [settingsResult, setSettingsResult] = useState(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const [s, l, a, st] = await Promise.all([getStatus(), getLogs(), checkSmsAlertNow(), getSmsAlertSettings()]);
      setStatus(s);
      setLogs(l);
      setAlert(a);
      setAlertSettings((current) => current ?? st);
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const first = setTimeout(load, 0);
    return () => clearTimeout(first);
  }, [load]);

  const test = async () => {
    setSending(true);
    setTestResult(null);
    try {
      const result = await sendTest({ mobile, useTemplate });
      setTestResult(result.success
        ? { severity: 'success', text: t('پیامک آزمایشی به {{phone}} ارسال شد.', { phone: result.maskedRecipient }) }
        : { severity: 'error', text: t('ارسال ناموفق بود: {{error}}', { error: result.error ?? '—' }) });
      load();
    } catch (err) {
      setTestResult({ severity: 'error', text: err.message });
    } finally {
      setSending(false);
    }
  };

  const saveSettings = async () => {
    setSavingSettings(true);
    setSettingsResult(null);
    try {
      const saved = await updateSmsAlertSettings({
        lowCreditThresholdToman: Number(alertSettings.lowCreditThresholdToman) || 0,
        expiryWarningDays: Number(alertSettings.expiryWarningDays) || 0,
        notifyBySms: alertSettings.notifyBySms,
      });
      setAlertSettings(saved);
      setSettingsResult({ severity: 'success', text: t('تنظیمات هشدار ذخیره شد.') });
      setAlert(await checkSmsAlertNow());
    } catch (err) {
      setSettingsResult({ severity: 'error', text: err.message });
    } finally {
      setSavingSettings(false);
    }
  };

  const setSetting = (field) => (e) => {
    const value = field === 'notifyBySms' ? e.target.checked : e.target.value.replace(/[^0-9]/g, '');
    setAlertSettings((s) => ({ ...s, [field]: value }));
  };

  return (
    <Paper elevation={0} sx={{ p: { xs: 2, md: 3 }, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
      <Stack spacing={2.5}>
        <Stack direction={{ xs: 'column', sm: 'row' }} justifyContent="space-between" alignItems={{ sm: 'center' }} spacing={1}>
          <Stack spacing={0.5}>
            <Typography variant="pageTitle">{t('درگاه پیامک')}</Typography>
            <Typography variant="pageSubtitle" color="text.secondary">
              {t('وضعیت کاوه‌نگار، اعتبار حساب، ارسال آزمایشی و گزارش پیامک‌های سامانه')}
            </Typography>
          </Stack>
          <Button startIcon={<RefreshIcon />} onClick={load} disabled={loading}>{t('بازخوانی')}</Button>
        </Stack>

        {loading && !status && <CircularProgress size={28} />}
        {error && <Alert severity="error">{error.message}</Alert>}

        {status && (
          <>
            <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap alignItems="center">
              <Chip
                color={status.configured ? 'success' : 'default'}
                label={status.configured ? t('فعال') : t('غیرفعال')}
              />
              <Chip variant="outlined" label={`${t('درگاه')}: ${status.provider}`} />
              {status.sender && <Chip variant="outlined" label={`${t('خط ارسال')}: ${status.sender}`} sx={{ direction: 'ltr' }} />}
              {status.apiKeyHint && <Chip variant="outlined" label={`${t('کلید')}: ${status.apiKeyHint}`} sx={{ direction: 'ltr' }} />}
              <Chip
                variant="outlined"
                color={status.passwordResetTemplate ? 'success' : 'warning'}
                label={status.passwordResetTemplate
                  ? t('الگوی رمز موقت: {{name}}', { name: status.passwordResetTemplate })
                  : t('الگوی رمز موقت تنظیم نشده')}
              />
            </Stack>

            {alert && alert.severity !== 'none' && (
              <Alert severity={alert.severity === 'error' ? 'error' : 'warning'}>{smsAlertText(alert, t)}</Alert>
            )}

            {status.problems.length > 0 && (
              <Alert severity={status.configured ? 'warning' : 'info'}>
                <Stack spacing={0.5}>
                  {status.problems.map((p) => <Typography key={p} variant="body2">• {p}</Typography>)}
                  {!status.configured && (
                    <Typography variant="body2" sx={{ mt: 1 }}>
                      {t('کلید و خط ارسال فقط در تنظیمات سرور (appsettings.Local.json یا متغیرهای محیطی) قرار می‌گیرند؛ راهنمای کامل در docs/SMS-Setup.md است.')}
                    </Typography>
                  )}
                </Stack>
              </Alert>
            )}

            <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap>
              <Stat
                label={t('اعتبار حساب')}
                value={status.remainCreditRial != null
                  ? t('{{amount}} تومان', { amount: formatNumber(Math.floor(status.remainCreditRial / 10)) })
                  : '—'}
              />
              <Stat label={t('انقضای حساب')} value={status.accountExpiresAt ? formatDate(status.accountExpiresAt) : '—'} />
              <Stat label={t('ارسال موفق (۲۴ ساعت)')} value={formatNumber(status.sentLast24h)} />
              <Stat
                label={t('ارسال ناموفق (۲۴ ساعت)')}
                value={formatNumber(status.failedLast24h)}
                color={status.failedLast24h > 0 ? 'error.main' : undefined}
              />
            </Stack>

            {alertSettings && (
              <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
                <CardContent>
                  <Typography variant="cardTitle">{t('هشدار اتمام اعتبار')}</Typography>
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 0.5 }}>
                    {t('اعتبار و انقضای حساب کاوه‌نگار هر ساعت بررسی می‌شود. اگر اعتبار از آستانه کمتر شود، تمام شود یا حساب نزدیک انقضا باشد، در نوار بالا و داشبورد مالک هشدار نمایش داده می‌شود و (در صورت فعال بودن) به موبایل مالک پیامک می‌رود. مقدار ۰ آن هشدار را خاموش می‌کند.')}
                  </Typography>
                  <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }} sx={{ mt: 1.5 }}>
                    <TextField
                      size="small"
                      label={t('آستانه‌ی اعتبار (تومان)')}
                      value={alertSettings.lowCreditThresholdToman}
                      onChange={setSetting('lowCreditThresholdToman')}
                      helperText={alertSettings.lowCreditThresholdToman ? formatNumber(Number(alertSettings.lowCreditThresholdToman)) : ' '}
                      slotProps={{ htmlInput: { dir: 'ltr', inputMode: 'numeric', maxLength: 10 } }}
                      sx={{ minWidth: 200 }}
                    />
                    <TextField
                      size="small"
                      label={t('هشدار پیش از انقضا (روز)')}
                      value={alertSettings.expiryWarningDays}
                      onChange={setSetting('expiryWarningDays')}
                      helperText=" "
                      slotProps={{ htmlInput: { dir: 'ltr', inputMode: 'numeric', maxLength: 2 } }}
                      sx={{ minWidth: 170 }}
                    />
                    <FormControlLabel
                      control={<Switch checked={!!alertSettings.notifyBySms} onChange={setSetting('notifyBySms')} />}
                      label={t('پیامک به موبایل مالک')}
                      sx={{ mb: { sm: 2.5 } }}
                    />
                    <Button variant="contained" startIcon={<SaveIcon />} onClick={saveSettings} disabled={savingSettings} sx={{ mb: { sm: 2.5 } }}>
                      {t('ذخیره')}
                    </Button>
                  </Stack>
                  {alert?.checkedAt && (
                    <Typography variant="caption" color="text.secondary">
                      {t('آخرین بررسی: {{time}}', { time: formatDateTime(alert.checkedAt) })}
                    </Typography>
                  )}
                  {settingsResult && <Alert severity={settingsResult.severity} sx={{ mt: 1.5 }}>{settingsResult.text}</Alert>}
                </CardContent>
              </Card>
            )}

            <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
              <CardContent>
                <Typography variant="cardTitle">{t('ارسال آزمایشی')}</Typography>
                <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }} sx={{ mt: 1.5 }}>
                  <TextField
                    size="small"
                    label={t('شماره موبایل')}
                    value={mobile}
                    onChange={(e) => setMobile(e.target.value)}
                    placeholder="09121234567"
                    slotProps={{ htmlInput: { dir: 'ltr', inputMode: 'tel', maxLength: 20 } }}
                    sx={{ minWidth: 220 }}
                  />
                  <FormControlLabel
                    control={<Switch checked={useTemplate} onChange={(e) => setUseTemplate(e.target.checked)} disabled={!status.passwordResetTemplate} />}
                    label={t('با الگوی رمز موقت')}
                  />
                  <Button
                    variant="contained"
                    startIcon={<SendIcon />}
                    onClick={test}
                    disabled={!status.configured || sending || !mobile.trim()}
                  >
                    {sending ? t('در حال ارسال…') : t('ارسال آزمایشی')}
                  </Button>
                </Stack>
                {testResult && <Alert severity={testResult.severity} sx={{ mt: 1.5 }}>{testResult.text}</Alert>}
              </CardContent>
            </Card>

            <Typography variant="cardTitle">{t('آخرین پیامک‌ها')}</Typography>
            <Box sx={{ overflowX: 'auto' }}>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>{t('زمان')}</TableCell>
                    <TableCell>{t('سازمان')}</TableCell>
                    <TableCell>{t('نوع')}</TableCell>
                    <TableCell>{t('گیرنده')}</TableCell>
                    <TableCell>{t('نتیجه')}</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {logs.length === 0 && (
                    <TableRow><TableCell colSpan={5}>{t('هنوز پیامکی ارسال نشده است.')}</TableCell></TableRow>
                  )}
                  {logs.map((row) => (
                    <TableRow key={row.id}>
                      <TableCell>{formatDateTime(row.createdAt)}</TableCell>
                      <TableCell>{row.tenantName ?? t('پلتفرم')}</TableCell>
                      <TableCell>{kindLabel(row.kind, t)}</TableCell>
                      <TableCell sx={{ direction: 'ltr', textAlign: 'start' }}>{row.maskedRecipient}</TableCell>
                      <TableCell>
                        <Chip
                          size="small"
                          color={row.success ? 'success' : 'error'}
                          label={row.success ? t('ارسال شد') : `${t('ناموفق')}${row.error ? ` (${row.error})` : ''}`}
                        />
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>
          </>
        )}
      </Stack>
    </Paper>
  );
};

export default SmsGatewayPage;
