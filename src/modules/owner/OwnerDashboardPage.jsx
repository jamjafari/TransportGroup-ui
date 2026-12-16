import { memo, useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link as RouterLink } from 'react-router-dom';

import {
  Alert, Box, Button, Chip, Divider, Grid, IconButton, Link, List, ListItem, ListItemText, Paper, Stack,
  Table, TableBody, TableCell, TableHead, TableRow, Tooltip, Typography,
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';

import { apiClient } from '@/services';
import { getCurrentLocale } from '@/i18n';
import toApiError from '@/services/apiError';
import { formatDate, formatDateTime, formatMoney, formatMoneyExact, formatNumber } from '@/utils';

import OwnerRevenueChart from './components/OwnerRevenueChart';
import SmsCreditAlertBanner from '@/modules/admin/sms/SmsCreditAlertBanner';
import { TOPIC_LABELS } from '@/modules/admin/sales/leads/leadLabels';
import { WEBSITE_REQUESTS_PATH } from '@/modules/admin/sales/leads/components/WebsiteRequestsHeaderButton';

const loadDashboard = () => apiClient.get('/owner/dashboard', { params: { calendar: getCurrentLocale().calendar } });

// کارت عدد اصلی؛ to = صفحه‌ی مربوط برای پیگیری
const Stat = ({ label, value, hint, to, tone, linkLabel = 'مشاهده' }) => {
  const { t } = useTranslation();
  return (
  <Paper variant="outlined" sx={{ p: 2, height: '100%' }}>
    <Typography variant="caption" color="text.secondary">{label}</Typography>
    <Typography variant="h5" fontWeight={700} sx={{ my: 0.5 }} color={tone ? `${tone}.main` : 'text.primary'}>
      {value}
    </Typography>
    {hint && <Typography variant="caption" color="text.secondary" component="div">{hint}</Typography>}
    {to && (
      <Link component={RouterLink} to={to} variant="caption" underline="hover" sx={{ display: 'inline-block', mt: 0.5 }}>
        {t(linkLabel)}
      </Link>
    )}
  </Paper>
  );
};

const Section = ({ title, to, linkLabel, children }) => (
  <Paper variant="outlined" sx={{ p: 2, height: '100%' }}>
    <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
      <Typography variant="subtitle2" fontWeight={700}>{title}</Typography>
      {to && <Button size="small" component={RouterLink} to={to}>{linkLabel}</Button>}
    </Stack>
    {children}
  </Paper>
);

// ✅ داشبورد مالک: مشتریان، اشتراک، صورت‌حساب، فروش و بازاریابان (بدون داده‌ی ناوگان مشتری؛ فقط شمارش)
const OwnerDashboardPage = () => {
  const { t } = useTranslation();
  const [data, setData] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const refresh = useCallback(async () => {
    setLoading(true);
    const response = await loadDashboard();
    setLoading(false);
    if (response.success) {
      setData(response.data);
      setError(null);
    } else {
      setError(toApiError(response, 'داشبورد بارگذاری نشد.').message);
    }
  }, []);

  useEffect(() => {
    const first = setTimeout(refresh, 0);
    return () => clearTimeout(first);
  }, [refresh]);

  const money = (value) => formatMoney(value ?? 0);
  const change = data && data.revenueLastMonth > 0
    ? Math.round(((data.revenueThisMonth - data.revenueLastMonth) / data.revenueLastMonth) * 100)
    : null;

  return (
    <Box sx={{ p: { xs: 1, md: 2 } }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" mb={2}>
        <Box>
          <Typography variant="h6" fontWeight={700}>{t('داشبورد مالک')}</Typography>
          {data && (
            <Typography variant="caption" color="text.secondary">
              {t('به‌روزرسانی: {{time}}', { time: formatDateTime(data.generatedAt) })}
            </Typography>
          )}
        </Box>
        <Tooltip title={t('بروزرسانی')}>
          <span>
            <IconButton onClick={refresh} disabled={loading} aria-label={t('بروزرسانی')}><RefreshIcon /></IconButton>
          </span>
        </Tooltip>
      </Stack>

      {error && <Alert severity="error" sx={{ mb: 2 }}>{error}</Alert>}
      <SmsCreditAlertBanner reloadKey={data?.generatedAt} />

      {data && (
        <Stack spacing={2}>
          {/* ===== مشتریان و اشتراک ===== */}
          <Grid container spacing={2}>
            <Grid size={{ xs: 6, md: 3 }}>
              <Stat
                label={t('مشتریان فعال')}
                value={formatNumber(data.customersActive)}
                hint={t('از {{total}} مشتری · {{count}} جدید این ماه', { total: formatNumber(data.customersTotal), count: formatNumber(data.customersNewThisMonth) })}
                to="/admin/tenants"
              />
            </Grid>
            <Grid size={{ xs: 6, md: 3 }}>
              <Stat
                label={t('اشتراک رو به پایان (۳۰ روز)')}
                value={formatNumber(data.subscriptionsExpiringSoon)}
                tone={data.subscriptionsExpiringSoon ? 'warning' : undefined}
                hint={t('{{valid}} معتبر · {{expired}} منقضی · {{none}} بدون اشتراک', {
                  valid: formatNumber(data.subscriptionsValid), expired: formatNumber(data.subscriptionsExpired), none: formatNumber(data.subscriptionsNone),
                })}
                to="/admin/sales/subscriptions"
              />
            </Grid>
            <Grid size={{ xs: 6, md: 3 }}>
              <Stat
                label={t('درآمد این ماه')}
                value={money(data.revenueThisMonth)}
                hint={change === null
                  ? t('خالص: {{net}}', { net: money(data.netRevenueThisMonth) })
                  : t('خالص: {{net}} · {{change}}٪ نسبت به ماه قبل', { net: money(data.netRevenueThisMonth), change: formatNumber(change) })}
                to="/admin/sales/reports"
              />
            </Grid>
            <Grid size={{ xs: 6, md: 3 }}>
              <Stat
                label={t('صورت‌حساب پرداخت‌نشده')}
                value={money(data.unpaidAmount)}
                tone={data.overdueInvoices ? 'error' : undefined}
                hint={t('{{count}} فاکتور · {{overdue}} سررسید گذشته', { count: formatNumber(data.unpaidInvoices), overdue: formatNumber(data.overdueInvoices) })}
                to="/admin/sales/invoices"
              />
            </Grid>
          </Grid>

          {/* ===== بازاریابان، هوش مصنوعی، اندازه‌ی ناوگان مشتریان ===== */}
          <Grid container spacing={2}>
            <Grid size={{ xs: 6, md: 3 }}>
              <Stat
                label={t('بازاریابان فعال')}
                value={formatNumber(data.partnersActive)}
                hint={t('{{apps}} درخواست همکاری در انتظار · {{leads}} سرنخ باز', { apps: formatNumber(data.applicationsPending), leads: formatNumber(data.leadsOpen) })}
                to="/admin/sales/partners"
              />
            </Grid>
            <Grid size={{ xs: 6, md: 3 }}>
              <Stat
                label={t('پورسانت قابل پرداخت')}
                value={money(data.commissionsPayable)}
                hint={t('{{count}} پیام خوانده‌نشده‌ی بازاریابان', { count: formatNumber(data.partnerMessagesUnread) })}
                to="/admin/sales/commissions"
              />
            </Grid>
            <Grid size={{ xs: 6, md: 3 }}>
              <Stat
                label={t('سود هوش مصنوعی این ماه')}
                value={money(data.aiMarginThisMonth)}
                hint={t('فروش {{charge}} · هزینه {{cost}}', { charge: money(data.aiChargeThisMonth), cost: money(data.aiCostThisMonth) })}
                to="/admin/sales/ai-credits"
              />
            </Grid>
            <Grid size={{ xs: 6, md: 3 }}>
              <Stat
                label={t('ناوگان مشتریان')}
                value={t('{{count}} خودرو', { count: formatNumber(data.vehicles) })}
                hint={t('{{drivers}} راننده · {{users}} کاربر · {{missions}} مأموریت در حال اجرا', {
                  drivers: formatNumber(data.drivers), users: formatNumber(data.users), missions: formatNumber(data.runningMissions),
                })}
              />
            </Grid>
          </Grid>

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 7 }}>
              <OwnerRevenueChart points={data.monthly} />
            </Grid>
            <Grid size={{ xs: 12, md: 5 }}>
              <Section title={t('اشتراک‌های رو به پایان')} to="/admin/sales/subscriptions" linkLabel={t('همه')}>
                {data.expiringSoon.length === 0 ? (
                  <Typography variant="body2" color="text.secondary">{t('اشتراکی در ۳۰ روز آینده تمام نمی‌شود.')}</Typography>
                ) : (
                  <List dense disablePadding>
                    {data.expiringSoon.map((c) => (
                      <ListItem key={c.tenantId} disableGutters
                        secondaryAction={
                          <Chip size="small" color={c.daysLeft < 0 ? 'error' : 'warning'}
                            label={c.daysLeft < 0 ? t('منقضی') : t('{{days}} روز', { days: formatNumber(c.daysLeft) })} />
                        }>
                        <ListItemText
                          primary={c.name}
                          secondary={`${c.plan ?? '—'} · ${formatDate(c.expiresAt)}${c.partnerName ? ` · ${t('بازاریاب')}: ${c.partnerName}` : ''}`}
                        />
                      </ListItem>
                    ))}
                  </List>
                )}
              </Section>
            </Grid>
          </Grid>

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 7 }}>
              <Section title={t('بزرگ‌ترین مشتریان')} to="/admin/tenants" linkLabel={t('همه‌ی مشتریان')}>
                <Box sx={{ overflowX: 'auto' }}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>{t('سازمان')}</TableCell>
                        <TableCell>{t('پلن')}</TableCell>
                        <TableCell align="right">{t('خودرو')}</TableCell>
                        <TableCell align="right">{t('کاربر')}</TableCell>
                        <TableCell>{t('انقضا')}</TableCell>
                        <TableCell>{t('بازاریاب')}</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {data.largestCustomers.map((c) => (
                        <TableRow key={c.tenantId} sx={{ opacity: c.isActive ? 1 : 0.55 }}>
                          <TableCell>
                            <Link component={RouterLink} to={`/admin/tenants/edit/${c.tenantId}`} underline="hover">{c.name}</Link>
                          </TableCell>
                          <TableCell>{c.plan ?? '—'}</TableCell>
                          <TableCell align="right">{formatNumber(c.vehicles)}</TableCell>
                          <TableCell align="right">{formatNumber(c.users)}</TableCell>
                          <TableCell>{c.expiresAt ? formatDate(c.expiresAt) : '—'}</TableCell>
                          <TableCell>{c.partnerName ?? '—'}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Box>
              </Section>
            </Grid>
            <Grid size={{ xs: 12, md: 5 }}>
              <Stack spacing={2} sx={{ height: '100%' }}>
                <Section title={t('آخرین پرداخت‌ها')} to="/admin/sales/invoices" linkLabel={t('همه')}>
                  {data.recentPayments.length === 0 ? (
                    <Typography variant="body2" color="text.secondary">{t('پرداختی ثبت نشده است.')}</Typography>
                  ) : (
                    <List dense disablePadding>
                      {data.recentPayments.map((p, index) => (
                        <Box key={p.paymentId}>
                          {index > 0 && <Divider component="li" />}
                          <ListItem disableGutters>
                            <ListItemText
                              primary={`${p.tenantName} · ${formatMoneyExact(p.amount)}`}
                              secondary={`${p.invoiceNumber} · ${formatDateTime(p.paidAt)}`}
                            />
                          </ListItem>
                        </Box>
                      ))}
                    </List>
                  )}
                </Section>
                <Section title={`${t('درخواست‌های سایت در انتظار')} (${formatNumber(data.websiteRequestsNew ?? 0)})`} to={WEBSITE_REQUESTS_PATH} linkLabel={t('بررسی')}>
                  {!data.websiteRequests?.length ? (
                    <Typography variant="body2" color="text.secondary">{t('درخواست تازه‌ای در انتظار نیست.')}</Typography>
                  ) : (
                    <List dense disablePadding>
                      {data.websiteRequests.map((r) => (
                        <ListItem key={r.id} disableGutters>
                          <ListItemText
                            primary={<Link component={RouterLink} to={`/admin/sales/leads/${r.id}`} underline="hover">{r.companyName}</Link>}
                            secondary={[r.contactName, r.topic && TOPIC_LABELS[r.topic] ? t(TOPIC_LABELS[r.topic]) : null, formatDate(r.createdAt)].filter(Boolean).join(' · ')}
                          />
                        </ListItem>
                      ))}
                    </List>
                  )}
                </Section>
                <Section title={`${t('درخواست‌های همکاری در انتظار')} (${formatNumber(data.applicationsPending ?? 0)})`} to="/admin/sales/partner-applications" linkLabel={t('بررسی')}>
                  {data.pendingApplications.length === 0 ? (
                    <Typography variant="body2" color="text.secondary">{t('درخواستی در انتظار نیست.')}</Typography>
                  ) : (
                    <List dense disablePadding>
                      {data.pendingApplications.map((a) => (
                        <ListItem key={a.id} disableGutters>
                          <ListItemText primary={a.name} secondary={`${a.city ?? '—'} · ${formatDate(a.createdAt)}`} />
                        </ListItem>
                      ))}
                    </List>
                  )}
                </Section>
              </Stack>
            </Grid>
          </Grid>

          <Typography variant="caption" color="text.secondary">
            {t('داشبورد مالک فقط شمارش و خلاصه‌ی مشتریان را نشان می‌دهد؛ داده‌ی ناوگان هر سازمان (خودرو، مأموریت، گزارش) فقط در اختیار خود آن سازمان است.')}
          </Typography>
        </Stack>
      )}
    </Box>
  );
};

export default memo(OwnerDashboardPage);
