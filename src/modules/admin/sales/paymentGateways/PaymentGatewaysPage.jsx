import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Alert, Box, Button, Card, CardContent, Chip, Stack, Switch, Table, TableBody, TableCell, TableHead, TableRow, Typography,
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';
import NetworkCheckIcon from '@mui/icons-material/NetworkCheck';

import { formatDateTime, formatNumber } from '@/utils';

import SalesPageShell from '../components/SalesPageShell';
import { checkPaymentGateway, getPaymentGatewayStatus, setPaymentGateway } from '../api/salesApi';

// ✅ آمادگی پرداخت آنلاین: وضعیت هر درگاه (پیکربندی، آزمایشی/واقعی، فعال)، آدرس‌های Callback و بازگشت،
// فهرست مشکلات و «بررسی اتصال». کد پذیرنده فقط در تنظیمات امن سرور است (اینجا فقط چهار نویسه‌ی آخر).
const PaymentGatewaysPage = () => {
  const { t } = useTranslation();
  const [status, setStatus] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);
  const [checking, setChecking] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    getPaymentGatewayStatus()
      .then((data) => active && setStatus(data))
      .catch((err) => active && setError(err))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [reloadKey]);

  const reload = () => {
    setLoading(true);
    setError(null);
    setReloadKey((k) => k + 1);
  };

  const toggle = async (row, enabled) => {
    setError(null);
    try {
      await setPaymentGateway(row.name, enabled);
      setMessage({ severity: 'success', text: t(enabled ? 'درگاه فعال شد.' : 'درگاه غیرفعال شد.') });
      reload();
    } catch (err) {
      setError(err);
    }
  };

  const check = async (row) => {
    setChecking(row.name);
    setMessage(null);
    try {
      const result = await checkPaymentGateway(row.name);
      setMessage(result.success
        ? { severity: 'success', text: t('اتصال به {{name}} برقرار است و درگاه توکن پرداخت صادر کرد ({{mode}}).', { name: row.name, mode: result.sandbox ? t('حالت آزمایشی') : t('حالت واقعی') }) }
        : { severity: 'error', text: t('درگاه {{name}} درخواست را نپذیرفت: {{error}}', { name: row.name, error: result.error ?? '—' }) });
    } catch (err) {
      setMessage({ severity: 'error', text: err.message });
    } finally {
      setChecking(null);
    }
  };

  const gateways = status?.gateways ?? [];

  return (
    <SalesPageShell
      title="درگاه‌های پرداخت"
      subtitle="آمادگی پرداخت آنلاین، وضعیت زرین‌پال و زیبال، و بررسی اتصال"
      loading={loading && !status}
      error={error}
      actions={<Button startIcon={<RefreshIcon />} onClick={reload} disabled={loading}>{t('بازخوانی')}</Button>}
    >
      {message && <Alert severity={message.severity} onClose={() => setMessage(null)}>{message.text}</Alert>}

      {status && (
        <Stack spacing={2.5}>
          <Alert severity={status.ready ? 'success' : 'warning'}>
            <Typography variant="body2" fontWeight={600}>
              {status.ready ? t('پرداخت آنلاین آماده است.') : t('پرداخت آنلاین هنوز آماده نیست:')}
            </Typography>
            {status.problems.map((p) => <Typography key={p} variant="body2">• {p}</Typography>)}
          </Alert>

          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>{t('درگاه')}</TableCell>
                <TableCell>{t('پیکربندی سرور')}</TableCell>
                <TableCell>{t('حالت')}</TableCell>
                <TableCell>{t('فعال')}</TableCell>
                <TableCell>{t('عملیات')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {gateways.map((row) => (
                <TableRow key={row.name}>
                  <TableCell>{row.name}</TableCell>
                  <TableCell>
                    <Chip size="small" color={row.configured ? 'success' : 'default'}
                      label={row.configured
                        ? `${t('پیکربندی شده')}${row.merchantHint ? ` (${row.merchantHint})` : ''}`
                        : t('پیکربندی نشده')} />
                  </TableCell>
                  <TableCell>
                    <Chip size="small" variant="outlined" color={row.sandbox ? 'warning' : 'success'}
                      label={row.sandbox ? t('آزمایشی (Sandbox)') : t('واقعی')} />
                  </TableCell>
                  <TableCell>
                    <Switch checked={row.enabled} onChange={(e) => toggle(row, e.target.checked)} disabled={!row.configured} />
                  </TableCell>
                  <TableCell>
                    <Button size="small" startIcon={<NetworkCheckIcon />} onClick={() => check(row)}
                      disabled={!row.configured || checking !== null}>
                      {checking === row.name ? t('در حال بررسی…') : t('بررسی اتصال')}
                    </Button>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <Stack direction={{ xs: 'column', md: 'row' }} spacing={2}>
            <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', flex: 1 }}>
              <CardContent>
                <Typography variant="caption" color="text.secondary">{t('آدرس بازگشت درگاه (Callback)')}</Typography>
                <Typography variant="body2" sx={{ direction: 'ltr', textAlign: 'left', wordBreak: 'break-all' }}>
                  {status.callbackUrlExample ?? '—'}
                </Typography>
                <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 1 }}>
                  {t('دامنه‌ی این آدرس باید همان دامنه‌ای باشد که در پنل درگاه ثبت کرده‌اید.')}
                </Typography>
              </CardContent>
            </Card>
            <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', flex: 1 }}>
              <CardContent>
                <Typography variant="caption" color="text.secondary">{t('بازگشت مشتری پس از پرداخت')}</Typography>
                <Typography variant="body2" sx={{ direction: 'ltr', textAlign: 'left', wordBreak: 'break-all' }}>
                  {status.returnUrl ?? '—'}
                </Typography>
              </CardContent>
            </Card>
            <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', flex: 1 }}>
              <CardContent>
                <Typography variant="caption" color="text.secondary">{t('پرداخت‌های در انتظار تأیید')}</Typography>
                <Typography variant="h6">{formatNumber(status.pendingPayments)}</Typography>
                <Typography variant="caption" color="text.secondary" display="block">
                  {t('آخرین پرداخت آنلاین موفق: {{date}}', { date: status.lastSucceededAt ? formatDateTime(status.lastSucceededAt) : '—' })}
                </Typography>
              </CardContent>
            </Card>
          </Stack>

          <Box>
            <Typography variant="caption" color="text.secondary">
              {t('«بررسی اتصال» فقط از درگاه توکن پرداخت می‌گیرد؛ هیچ وجهی برداشت و هیچ پرداختی ثبت نمی‌شود. پرداخت‌های در انتظار هر ۵ دقیقه خودکار از درگاه پیگیری می‌شوند. راهنمای کامل: docs/Online-Payment-Setup.md')}
            </Typography>
          </Box>
        </Stack>
      )}
    </SalesPageShell>
  );
};

export default PaymentGatewaysPage;
