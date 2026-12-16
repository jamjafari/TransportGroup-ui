import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Paper,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Typography,
} from '@mui/material';
import DownloadIcon from '@mui/icons-material/Download';
import RefreshIcon from '@mui/icons-material/Refresh';

import { formatMoney, formatMoneyExact, formatNumber } from '@/utils';

import SalesPageShell from '../../components/SalesPageShell';
import {
  downloadSalesReport,
  getAiMarginReport,
  getPartnerReport,
  getRevenueReport,
  getSalesSummary,
} from '../../api/salesApi';

const money = (value) => formatMoney(value);
const percent = (value) => `${formatNumber(value, { maximumFractionDigits: 1 })}٪`;

const PARTNER_TYPE = { Referral: 'معرف', Reseller: 'بازفروشنده' };
const PARTNER_STATUS = { Active: 'فعال', Suspended: 'معلق', Terminated: 'خاتمه‌یافته' };

const todayInput = () => {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
};
const monthStartInput = () => `${todayInput().slice(0, 8)}01`;

const Stat = ({ label, value, hint }) => (
  <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', minWidth: 160 }}>
    <CardContent sx={{ py: 1.5 }}>
      <Typography variant="caption" color="text.secondary">{label}</Typography>
      <Typography variant="h6">{value}</Typography>
      {hint && <Typography variant="caption" color="text.secondary">{hint}</Typography>}
    </CardContent>
  </Card>
);

const ExportButtons = ({ report, onExport }) => {
  const { t } = useTranslation();
  return (
    <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
      <Button size="small" startIcon={<DownloadIcon />} onClick={() => onExport(report, 'xlsx')}>
        {t('خروجی Excel')}
      </Button>
      <Button size="small" startIcon={<DownloadIcon />} onClick={() => onExport(report, 'csv')}>
        {t('خروجی CSV')}
      </Button>
    </Stack>
  );
};

// ✅ فاز ۱۰: داشبورد فروش، درآمد/پورسانت، عملکرد بازاریاب و حاشیه‌ی هوش مصنوعی با خروجی Excel/CSV
const SalesReportsPage = () => {
  const { t } = useTranslation();
  const [from, setFrom] = useState(monthStartInput);
  const [to, setTo] = useState(todayInput);
  const [tab, setTab] = useState('revenue');
  const [summary, setSummary] = useState(null);
  const [revenue, setRevenue] = useState([]);
  const [partners, setPartners] = useState([]);
  const [ai, setAi] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  const params = useCallback(() => ({ from: from || undefined, to: to || undefined }), [from, to]);

  useEffect(() => {
    let active = true;
    const query = { from: from || undefined, to: to || undefined };
    Promise.all([
      getSalesSummary(query), getRevenueReport(query), getPartnerReport(query), getAiMarginReport(query),
    ])
      .then(([summaryRow, revenueRows, partnerRows, aiReport]) => {
        if (!active) return;
        setSummary(summaryRow);
        setRevenue(revenueRows);
        setPartners(partnerRows);
        setAi(aiReport);
      })
      .catch((err) => active && setError(err))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [from, to, reloadKey]);

  const reload = () => {
    setLoading(true);
    setError(null);
    setMessage(null);
    setReloadKey((k) => k + 1);
  };

  const exportReport = async (report, format) => {
    try {
      await downloadSalesReport(report, format, params());
      setMessage({ severity: 'success', text: t('فایل گزارش آماده شد.') });
    } catch (err) {
      setError(err);
    }
  };

  return (
    <SalesPageShell
      title="داشبورد و گزارش‌های فروش"
      subtitle="درآمد، پورسانت، عملکرد بازاریابان و هزینه/درآمد هوش مصنوعی در بازه‌ی انتخابی"
      loading={loading}
      error={error}
      actions={<Button startIcon={<RefreshIcon />} onClick={reload} disabled={loading}>{t('بازخوانی')}</Button>}
    >
      {message && <Alert severity={message.severity} onClose={() => setMessage(null)}>{message.text}</Alert>}

      <Paper variant="outlined" sx={{ p: 2 }}>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }}>
          <TextField type="date" label={t('از تاریخ')} value={from} onChange={(e) => setFrom(e.target.value)}
            InputLabelProps={{ shrink: true }} size="small" />
          <TextField type="date" label={t('تا تاریخ')} value={to} onChange={(e) => setTo(e.target.value)}
            InputLabelProps={{ shrink: true }} size="small" />
          <Button variant="contained" onClick={reload} disabled={loading}>{t('اعمال بازه')}</Button>
          <Typography variant="caption" color="text.secondary">
            {t('پیش‌فرض: از ابتدای ماه جاری. حداکثر بازه دو سال است.')}
          </Typography>
        </Stack>
      </Paper>

      {summary && (
        <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap>
          <Stat label={t('درآمد')} value={money(summary.revenue, t)}
            hint={`${t('استرداد')}: ${money(summary.refunds, t)}`} />
          <Stat label={t('درآمد خالص')} value={money(summary.netRevenue, t)} />
          <Stat label={t('پورسانت کسب‌شده')} value={money(summary.commissionsEarned, t)}
            hint={`${t('قابل پرداخت')}: ${money(summary.commissionsPayable, t)}`} />
          <Stat label={t('پورسانت پرداخت‌شده')} value={money(summary.commissionsPaid, t)} />
          <Stat label={t('مبلغ فروش هوش مصنوعی')} value={money(summary.aiChargeToman, t)}
            hint={`${t('حاشیه')}: ${money(summary.aiMarginToman, t)}`} />
          <Stat label={t('سرنخ‌ها')} value={formatNumber(summary.leadsTotal)}
            hint={`${t('تبدیل‌شده')}: ${formatNumber(summary.leadsConverted)}`} />
          <Stat label={t('شرکت‌های فعال')} value={formatNumber(summary.companiesActive)}
            hint={`${t('اشتراک فعال')}: ${formatNumber(summary.subscriptionsActive)}`} />
        </Stack>
      )}

      <Tabs value={tab} onChange={(_, value) => setTab(value)}>
        <Tab value="revenue" label={t('درآمد و پورسانت')} />
        <Tab value="partners" label={t('عملکرد بازاریابان')} />
        <Tab value="ai" label={t('هوش مصنوعی')} />
      </Tabs>

      {tab === 'revenue' && (
        <Stack spacing={2}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" useFlexGap>
            <Typography variant="subtitle2">{t('درآمد ماهانه، استرداد و پورسانت')}</Typography>
            <ExportButtons report="revenue" onExport={exportReport} />
          </Stack>
          <Box sx={{ overflowX: 'auto' }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>{t('ماه')}</TableCell>
                  <TableCell align="left">{t('درآمد')}</TableCell>
                  <TableCell align="left">{t('استرداد')}</TableCell>
                  <TableCell align="left">{t('درآمد خالص')}</TableCell>
                  <TableCell align="left">{t('پورسانت')}</TableCell>
                  <TableCell align="left">{t('خالص پس از پورسانت')}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {revenue.length === 0 && (
                  <TableRow><TableCell colSpan={6}>{t('در این بازه پرداختی ثبت نشده است.')}</TableCell></TableRow>
                )}
                {revenue.map((row) => (
                  <TableRow key={row.month}>
                    <TableCell>{row.month}</TableCell>
                    <TableCell>{money(row.revenue, t)}</TableCell>
                    <TableCell>{money(row.refunds, t)}</TableCell>
                    <TableCell>{money(row.netRevenue, t)}</TableCell>
                    <TableCell>{money(row.commissions, t)}</TableCell>
                    <TableCell>{money(row.netAfterCommissions, t)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
        </Stack>
      )}

      {tab === 'partners' && (
        <Stack spacing={2}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" useFlexGap>
            <Typography variant="subtitle2">
              {t('سرنخ، تبدیل، شرکت فعال و پورسانت هر بازاریاب در بازه')}
            </Typography>
            <ExportButtons report="partners" onExport={exportReport} />
          </Stack>
          <Box sx={{ overflowX: 'auto' }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>{t('بازاریاب')}</TableCell>
                  <TableCell>{t('نوع')}</TableCell>
                  <TableCell>{t('وضعیت')}</TableCell>
                  <TableCell align="left">{t('سرنخ‌ها')}</TableCell>
                  <TableCell align="left">{t('تبدیل‌شده')}</TableCell>
                  <TableCell align="left">{t('شرکت‌های فعال')}</TableCell>
                  <TableCell align="left">{t('مبلغ پایه')}</TableCell>
                  <TableCell align="left">{t('پورسانت کسب‌شده')}</TableCell>
                  <TableCell align="left">{t('پرداخت‌شده')}</TableCell>
                  <TableCell align="left">{t('مانده')}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {partners.length === 0 && (
                  <TableRow><TableCell colSpan={10}>{t('بازاریابی ثبت نشده است.')}</TableCell></TableRow>
                )}
                {partners.map((row) => (
                  <TableRow key={row.partnerId}>
                    <TableCell>{row.partnerName}</TableCell>
                    <TableCell>{t(PARTNER_TYPE[row.partnerType] ?? row.partnerType)}</TableCell>
                    <TableCell>{t(PARTNER_STATUS[row.status] ?? row.status)}</TableCell>
                    <TableCell>{formatNumber(row.leadsTotal)}</TableCell>
                    <TableCell>{formatNumber(row.leadsConverted)}</TableCell>
                    <TableCell>{formatNumber(row.companiesActive)}</TableCell>
                    <TableCell>{money(row.attributedBase, t)}</TableCell>
                    <TableCell>{money(row.commissionEarned, t)}</TableCell>
                    <TableCell>{money(row.commissionPaid, t)}</TableCell>
                    <TableCell>{money(row.commissionBalance, t)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
        </Stack>
      )}

      {tab === 'ai' && (
        <Stack spacing={2}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" useFlexGap>
            <Typography variant="subtitle2">
              {t('مصرف، مبلغ فروش و هزینه‌ی ارائه‌دهنده‌ی هوش مصنوعی به تفکیک سازمان')}
              {ai?.usdToTomanRate ? ` — ${t('نرخ دلار')}: ${formatMoneyExact(ai.usdToTomanRate)}` : ''}
            </Typography>
            <ExportButtons report="ai" onExport={exportReport} />
          </Stack>
          <Box sx={{ overflowX: 'auto' }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>{t('سازمان')}</TableCell>
                  <TableCell align="left">{t('درخواست‌ها')}</TableCell>
                  <TableCell align="left">{t('اعتبار مصرف‌شده')}</TableCell>
                  <TableCell align="left">{t('مبلغ فروش')}</TableCell>
                  <TableCell align="left">{t('هزینه‌ی ارائه‌دهنده')}</TableCell>
                  <TableCell align="left">{t('حاشیه')}</TableCell>
                  <TableCell align="left">{t('هزینه‌ی تبدیل‌نشده')}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {(!ai || ai.rows.length === 0) && (
                  <TableRow><TableCell colSpan={7}>{t('در این بازه مصرفی ثبت نشده است.')}</TableCell></TableRow>
                )}
                {ai?.rows.map((row) => (
                  <TableRow key={row.tenantId}>
                    <TableCell>{row.tenantName}</TableCell>
                    <TableCell>{formatNumber(row.requests)}</TableCell>
                    <TableCell>{formatNumber(row.creditsUsed)}</TableCell>
                    <TableCell>{money(row.chargeToman, t)}</TableCell>
                    <TableCell>{money(row.costToman, t)}</TableCell>
                    <TableCell>{money(row.marginToman, t)}</TableCell>
                    <TableCell>
                      {row.unconvertedCost
                        ? `${formatNumber(row.unconvertedCost, { maximumFractionDigits: 2 })} ${row.unconvertedCurrency ?? ''}`
                        : '—'}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
          {ai && ai.rows.length > 0 && ai.chargeToman > 0 && (
            <Typography variant="caption" color="text.secondary">
              {t('حاشیه‌ی کل')}: {money(ai.marginToman, t)} — {t('نسبت حاشیه')}: {percent((ai.marginToman / ai.chargeToman) * 100)}
            </Typography>
          )}
        </Stack>
      )}
    </SalesPageShell>
  );
};

export default SalesReportsPage;
