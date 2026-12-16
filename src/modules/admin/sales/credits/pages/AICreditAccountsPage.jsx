import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  LinearProgress,
  MenuItem,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  TextField,
  Typography,
} from '@mui/material';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';
import RefreshIcon from '@mui/icons-material/Refresh';

import { useAuth } from '@/hooks';
import { formatDate, formatMoneyExact, formatNumber } from '@/utils';

import SalesPageShell from '../../components/SalesPageShell';
import {
  adjustAICredits,
  getAICreditAccount,
  getAICreditAccounts,
  getAICreditCatalog,
  getAICreditReport,
  grantAICreditPackage,
  runAIMonthlyGrants,
} from '../../api/salesApi';
import { AdjustCreditsDialog, AccountDetailDialog, GrantPackageDialog } from '../components/CreditDialogs';

const money = (value) => formatMoneyExact(value);

const Stat = ({ label, value, color }) => (
  <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', minWidth: 150 }}>
    <CardContent sx={{ py: 1.5 }}>
      <Typography variant="caption" color="text.secondary">{label}</Typography>
      <Typography variant="h6" color={color ?? 'text.primary'}>{value}</Typography>
    </CardContent>
  </Card>
);

// ✅ مانده‌ی اعتبار همه‌ی سازمان‌ها، دفترکل، شارژ بسته، اصلاح دستی و گزارش هزینه‌ی واقعی در برابر مبلغ فروش
const AICreditAccountsPage = () => {
  const { t } = useTranslation();
  const { can } = useAuth();
  const canManage = can('AiPackages.Manage');

  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState({ state: '', search: '' });
  const [dialog, setDialog] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState(null);
  const [message, setMessage] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [packages, setPackages] = useState([]);
  const [reportMonth, setReportMonth] = useState('');
  const [report, setReport] = useState(null);

  useEffect(() => {
    let active = true;
    getAICreditAccounts({ state: filter.state || undefined, search: filter.search || undefined })
      .then((data) => active && setRows(data))
      .catch((err) => active && setError(err))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [filter, reloadKey]);

  useEffect(() => {
    let active = true;
    getAICreditReport({ month: reportMonth || undefined })
      .then((data) => active && setReport(data))
      .catch(() => {});
    return () => { active = false; };
  }, [reportMonth, reloadKey]);

  useEffect(() => {
    getAICreditCatalog().then((catalog) => setPackages(catalog.packages.filter((p) => p.isActive))).catch(() => {});
  }, [reloadKey]);

  const reload = useCallback((text) => {
    if (text) setMessage({ severity: 'success', text: t(text) });
    setLoading(true);
    setError(null);
    setReloadKey((k) => k + 1);
  }, [t]);

  const changeFilter = (patch) => {
    setLoading(true);
    setError(null);
    setFilter((f) => ({ ...f, ...patch }));
  };

  const openDialog = (kind, props = {}) =>
    setDialog((prev) => ({ kind, ...props, seq: (prev?.seq ?? 0) + 1 }));

  const openDetail = async (tenantId) => {
    setDialog({ kind: 'detail' });
    setDetail(null);
    setDetailError(null);
    setDetailLoading(true);
    try {
      setDetail(await getAICreditAccount(tenantId));
    } catch (err) {
      setDetailError(err);
    } finally {
      setDetailLoading(false);
    }
  };

  const counts = {
    total: rows.length,
    warning: rows.filter((r) => r.warning && !r.exhausted).length,
    exhausted: rows.filter((r) => r.exhausted).length,
    balance: rows.reduce((sum, r) => sum + Number(r.balance || 0), 0),
  };

  return (
    <SalesPageShell
      title="اعتبار هوش مصنوعی سازمان‌ها"
      subtitle="مانده، مصرف ماه، شارژ بسته، اصلاح دستی و گزارش هزینه‌ی واقعی در برابر مبلغ فروش"
      loading={loading && rows.length === 0}
      error={error}
      actions={
        <>
          <Button startIcon={<RefreshIcon />} onClick={() => reload()} disabled={loading}>{t('بازخوانی')}</Button>
          {canManage && (
            <Button startIcon={<AutoAwesomeIcon />} onClick={async () => {
              await runAIMonthlyGrants();
              reload('شارژ ماهانه اجرا شد.');
            }}>
              {t('اجرای شارژ ماهانه')}
            </Button>
          )}
        </>
      }
    >
      {message && <Alert severity={message.severity} onClose={() => setMessage(null)}>{message.text}</Alert>}

      <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap>
        <Stat label={t('سازمان‌ها')} value={formatNumber(counts.total)} />
        <Stat label={t('نزدیک به پایان')} value={formatNumber(counts.warning)} color="warning.main" />
        <Stat label={t('اتمام اعتبار')} value={formatNumber(counts.exhausted)} color="error.main" />
        <Stat label={t('جمع مانده‌ی اعتبار')} value={formatNumber(counts.balance)} />
      </Stack>

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        <TextField select label={t('وضعیت')} value={filter.state} onChange={(e) => changeFilter({ state: e.target.value })} sx={{ minWidth: 180 }}>
          <MenuItem value="">{t('همه')}</MenuItem>
          <MenuItem value="warning">{t('نزدیک به پایان')}</MenuItem>
          <MenuItem value="exhausted">{t('اتمام اعتبار')}</MenuItem>
          <MenuItem value="zero">{t('مانده صفر')}</MenuItem>
        </TextField>
        <TextField label={t('جستجوی سازمان')} value={filter.search} onChange={(e) => changeFilter({ search: e.target.value })} sx={{ minWidth: 260 }} />
      </Stack>

      <Box sx={{ overflowX: 'auto' }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>{t('سازمان')}</TableCell>
              <TableCell>{t('پلن')}</TableCell>
              <TableCell>{t('مانده')}</TableCell>
              <TableCell>{t('مصرف ماه')}</TableCell>
              <TableCell sx={{ minWidth: 140 }}>{t('درصد مصرف')}</TableCell>
              <TableCell>{t('نزدیک‌ترین انقضا')}</TableCell>
              <TableCell>{t('آخرین فعالیت')}</TableCell>
              <TableCell>{t('عملیات')}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.length === 0 && (
              <TableRow><TableCell colSpan={8}>{t('سازمان مشتری‌ای یافت نشد.')}</TableCell></TableRow>
            )}
            {rows.map((row) => (
              <TableRow key={row.tenantId}>
                <TableCell>
                  <Stack spacing={0.5}>
                    <Typography variant="body2">{row.tenantName}</Typography>
                    <Stack direction="row" spacing={0.5}>
                      {!row.aiEnabled && <Chip size="small" variant="outlined" label={t('هوش مصنوعی خاموش')} />}
                      {row.exhausted && <Chip size="small" color="error" label={t('اتمام اعتبار')} />}
                      {!row.exhausted && row.warning && <Chip size="small" color="warning" label={t('نزدیک به پایان')} />}
                    </Stack>
                  </Stack>
                </TableCell>
                <TableCell>{row.plan || '—'}</TableCell>
                <TableCell>{formatNumber(row.balance)}</TableCell>
                <TableCell>{formatNumber(row.usedThisMonth)}</TableCell>
                <TableCell>
                  <Stack spacing={0.5}>
                    <LinearProgress variant="determinate" color={row.exhausted ? 'error' : row.warning ? 'warning' : 'primary'}
                      value={Math.min(100, Number(row.usedPercent) || 0)} sx={{ height: 6, borderRadius: 3 }} />
                    <Typography variant="caption" color="text.secondary">{formatNumber(row.usedPercent, { maximumFractionDigits: 1 })}٪</Typography>
                  </Stack>
                </TableCell>
                <TableCell>{row.nextExpiryAt ? formatDate(row.nextExpiryAt) : '—'}</TableCell>
                <TableCell>{row.lastActivityAt ? formatDate(row.lastActivityAt) : '—'}</TableCell>
                <TableCell>
                  <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                    <Button size="small" onClick={() => openDetail(row.tenantId)}>{t('جزئیات و دفترکل')}</Button>
                    {canManage && (
                      <>
                        <Button size="small" onClick={() => openDialog('grant', { account: row })}>{t('شارژ بسته')}</Button>
                        <Button size="small" onClick={() => openDialog('adjust', { account: row })}>{t('اصلاح')}</Button>
                      </>
                    )}
                  </Stack>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </Box>

      <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
        <CardContent>
          <Stack spacing={2}>
            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }} justifyContent="space-between">
              <Typography variant="cardTitle">{t('هزینه‌ی واقعی در برابر مبلغ فروش')}</Typography>
              <TextField type="month" size="small" label={t('ماه')} value={reportMonth}
                onChange={(e) => setReportMonth(e.target.value)} InputLabelProps={{ shrink: true }} />
            </Stack>
            {report && (
              <>
                <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap>
                  <Stat label={t('اعتبار مصرف‌شده')} value={formatNumber(report.creditsUsed)} />
                  <Stat label={t('مبلغ فروش')} value={money(report.customerChargeToman, t)} />
                  <Stat label={t('هزینه‌ی سرویس‌دهنده')} value={money(report.providerCostToman, t)} />
                  <Stat label={t('حاشیه‌ی تخمینی')} value={money(report.grossMarginToman, t)} color={report.grossMarginToman >= 0 ? 'success.main' : 'error.main'} />
                </Stack>
                <Typography variant="caption" color="text.secondary">
                  {t('نرخ تبدیل دلار: {{rate}}. هزینه‌ی ابری «هزینه‌ی واقعی» و مدل محلی «برآورد داخلی» است؛ این دو با هم جمع نمی‌شوند.', {
                    rate: formatMoneyExact(report.usdToTomanRate),
                  })}
                </Typography>
                <Box sx={{ overflowX: 'auto' }}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>{t('سازمان')}</TableCell>
                        <TableCell>{t('اعتبار')}</TableCell>
                        <TableCell>{t('مبلغ فروش')}</TableCell>
                        <TableCell>{t('هزینه‌ی سرویس‌دهنده')}</TableCell>
                        <TableCell>{t('حاشیه')}</TableCell>
                        <TableCell>{t('درخواست')}</TableCell>
                        <TableCell>{t('توکن ورودی/خروجی')}</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {report.byTenant.length === 0 && <TableRow><TableCell colSpan={7}>{t('در این ماه مصرفی ثبت نشده است.')}</TableCell></TableRow>}
                      {report.byTenant.map((row) => (
                        <TableRow key={row.tenantId}>
                          <TableCell>{row.tenantName}</TableCell>
                          <TableCell>{formatNumber(row.creditsUsed)}</TableCell>
                          <TableCell>{money(row.customerChargeToman, t)}</TableCell>
                          <TableCell>{money(row.providerCostToman, t)}</TableCell>
                          <TableCell>{money(row.grossMarginToman, t)}</TableCell>
                          <TableCell>{formatNumber(row.requests)}</TableCell>
                          <TableCell>{formatNumber(row.inputTokens)} / {formatNumber(row.outputTokens)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Box>
              </>
            )}
          </Stack>
        </CardContent>
      </Card>

      <AccountDetailDialog
        open={dialog?.kind === 'detail'}
        detail={detail}
        loading={detailLoading}
        error={detailError}
        onClose={() => setDialog(null)}
      />
      <GrantPackageDialog
        open={dialog?.kind === 'grant'}
        key={`GrantPackageDialog-${dialog?.seq ?? 0}`}
        account={dialog?.account}
        packages={packages}
        onClose={() => setDialog(null)}
        onSave={async (payload) => {
          await grantAICreditPackage(dialog.account.tenantId, payload);
          reload('بسته شارژ شد.');
        }}
      />
      <AdjustCreditsDialog
        open={dialog?.kind === 'adjust'}
        key={`AdjustCreditsDialog-${dialog?.seq ?? 0}`}
        account={dialog?.account}
        onClose={() => setDialog(null)}
        onSave={async (payload) => {
          await adjustAICredits(dialog.account.tenantId, payload);
          reload('مانده اعتبار اصلاح شد.');
        }}
      />
    </SalesPageShell>
  );
};

export default AICreditAccountsPage;
