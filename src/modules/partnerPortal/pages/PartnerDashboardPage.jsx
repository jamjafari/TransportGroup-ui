import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  LinearProgress,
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
import AddIcon from '@mui/icons-material/Add';
import RefreshIcon from '@mui/icons-material/Refresh';

import { formatDate, formatMoneyExact, formatNumber } from '@/utils';

import { subscriptionStatus } from '@/modules/admin/sales/subscriptions/subscriptionLabels';
import { revenueType } from '@/modules/admin/sales/partners/partnerLabels';

import { monthLabel } from '../monthLabel';

import {
  createPartnerLead,
  getMyCommissionBalance,
  getMyCommissions,
  getPartnerCompanies,
  getPartnerDashboard,
  getPartnerLeaderboard,
  getPartnerLeads,
  getPartnerPerformance,
  getPartnerStanding,
  requestMyPayout,
  startTrialTenant,
} from '../api/partnerPortalApi';
import CommissionComparisonChart from '../components/CommissionComparisonChart';

const money = (value) => formatMoneyExact(value);
const LEAD_STATUS = {
  New: 'تازه', Contacted: 'تماس گرفته شده', Qualified: 'واجد شرایط', DemoRequested: 'درخواست دمو',
  Negotiation: 'مذاکره', Converted: 'تبدیل شده', Rejected: 'رد شده', Lost: 'از دست رفته',
};
const COMMISSION_STATUS = {
  Pending: 'در انتظار تأیید', Approved: 'تأیید شده', Payable: 'قابل پرداخت',
  Paid: 'پرداخت شده', Reversed: 'برگشت', Disputed: 'اختلاف',
};
const BADGE_LABEL = { Bronze: 'برنز', Silver: 'نقره', Gold: 'طلا' };
const BADGE_COLOR = { Bronze: 'default', Silver: 'info', Gold: 'warning' };
const EMPTY_TRIAL = { companyName: '', adminFullName: '', adminUserName: '', adminPassword: '' };
const EMPTY_LEAD = {
  companyName: '', contactName: '', phone: '', email: '', city: '',
  fleetSizeEstimate: '', needs: '', nextFollowUpAt: '',
};

const Stat = ({ label, value }) => (
  <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', minWidth: 150 }}>
    <CardContent sx={{ py: 1.5 }}>
      <Typography variant="caption" color="text.secondary">{label}</Typography>
      <Typography variant="h6">{value}</Typography>
    </CardContent>
  </Card>
);

// ✅ داشبورد بازاریاب: فقط داده‌ی خودش؛ سرنخ‌ها، شرکت‌ها، پورسانت و مانده
const PartnerDashboardPage = () => {
  const { t } = useTranslation();
  const [tab, setTab] = useState('overview');
  const [dashboard, setDashboard] = useState(null);
  const [leads, setLeads] = useState([]);
  const [companies, setCompanies] = useState([]);
  const [commissions, setCommissions] = useState([]);
  const [balance, setBalance] = useState(null);
  const [standing, setStanding] = useState(null);
  const [leaderboard, setLeaderboard] = useState(null);
  const [performance, setPerformance] = useState(null);
  const [leadOpen, setLeadOpen] = useState(false);
  // ✅ ساخت سازمان آزمایشی: بازاریاب مشتری را با برنامه آشنا می‌کند (سقف ۳ مورد، یک ماه، سپس خرید اشتراک)
  const [trialOpen, setTrialOpen] = useState(false);
  const [trialForm, setTrialForm] = useState(EMPTY_TRIAL);
  const [trialBusy, setTrialBusy] = useState(false);
  const [trialError, setTrialError] = useState(null);
  const [trialResult, setTrialResult] = useState(null);
  const [leadForm, setLeadForm] = useState(EMPTY_LEAD);
  const [leadBusy, setLeadBusy] = useState(false);
  const [leadError, setLeadError] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    Promise.allSettled([
      getPartnerDashboard(), getPartnerLeads(), getPartnerCompanies(), getMyCommissions(),
      getMyCommissionBalance(), getPartnerStanding(), getPartnerLeaderboard(), getPartnerPerformance(),
    ])
      .then((results) => {
        if (!active) return;
        const value = (index) => (results[index].status === 'fulfilled' ? results[index].value : null);
        const failed = results.filter((result) => result.status === 'rejected');

        const dash = value(0);
        if (dash) setDashboard(dash);
        else if (failed[0]) setError(failed[0].reason);

        setLeads(value(1) ?? []);
        setCompanies(value(2) ?? []);
        setCommissions(value(3) ?? []);
        setBalance(value(4));
        setStanding(value(5));
        setLeaderboard(value(6));
        setPerformance(value(7));

        // یک بخش جانبی (مثلاً تابلوی رقابت) نباید کل داشبورد را خالی کند
        if (dash && failed.length > 0)
          setMessage({ severity: 'warning', text: t('بخشی از اطلاعات بارگذاری نشد؛ بخش‌های دیگر قابل استفاده است.') });
      })
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [reloadKey, t]);

  const reload = (text) => {
    if (text) setMessage({ severity: 'success', text: t(text) });
    setLoading(true);
    setError(null);
    setReloadKey((k) => k + 1);
  };

  const setLead = (key) => (e) => setLeadForm((f) => ({ ...f, [key]: e.target.value }));

  const saveLead = async () => {
    setLeadBusy(true);
    setLeadError(null);
    try {
      await createPartnerLead({
        companyName: leadForm.companyName,
        contactName: leadForm.contactName,
        phone: leadForm.phone,
        email: leadForm.email || null,
        city: leadForm.city || null,
        fleetSizeEstimate: leadForm.fleetSizeEstimate === '' ? null : Number(leadForm.fleetSizeEstimate),
        needs: leadForm.needs || null,
        nextFollowUpAt: leadForm.nextFollowUpAt || null,
      });
      setLeadOpen(false);
      setLeadForm(EMPTY_LEAD);
      reload('سرنخ ثبت شد و در انتظار پیگیری تیم فروش است.');
    } catch (err) {
      setLeadError(err);
    } finally {
      setLeadBusy(false);
    }
  };

  const setTrial = (key) => (e) => setTrialForm((f) => ({ ...f, [key]: e.target.value }));

  const saveTrial = async () => {
    setTrialBusy(true);
    setTrialError(null);
    try {
      const result = await startTrialTenant({
        companyName: trialForm.companyName,
        adminFullName: trialForm.adminFullName,
        adminUserName: trialForm.adminUserName,
        adminPassword: trialForm.adminPassword,
      });
      setTrialResult({ ...result, adminPassword: trialForm.adminPassword, companyName: trialForm.companyName });
      setTrialOpen(false);
      setTrialForm(EMPTY_TRIAL);
      reload('سازمان آزمایشی ساخته شد؛ مشخصات ورود را به مشتری بدهید.');
    } catch (err) {
      setTrialError(err);
    } finally {
      setTrialBusy(false);
    }
  };

  return (
    <Paper elevation={0} sx={{ p: { xs: 2, md: 3 }, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
      <Stack spacing={2.5}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={2} justifyContent="space-between" alignItems={{ md: 'center' }}>
          <Stack spacing={0.5}>
            <Typography variant="pageTitle">{t('داشبورد من')}</Typography>
            <Typography variant="pageSubtitle" color="text.secondary">
              {dashboard
                ? `${dashboard.name} — ${t('کد معرفی')}: ${dashboard.referralCode || '—'}`
                : t('در حال بارگذاری…')}
            </Typography>
          </Stack>
          <Stack direction="row" spacing={1.5} alignItems="center">
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => { setTrialError(null); setTrialOpen(true); }}>
              {t('ساخت سازمان آزمایشی')}
            </Button>
            <Button startIcon={<RefreshIcon />} onClick={() => reload()} disabled={loading}>{t('بازخوانی')}</Button>
          </Stack>
        </Stack>

        {message && <Alert severity={message.severity} onClose={() => setMessage(null)}>{message.text}</Alert>}
        {error && <Alert severity="error">{error.message}</Alert>}

        {dashboard && (
          <>
            <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap>
              <Stat label={t('سرنخ‌ها')} value={formatNumber(dashboard.leadsTotal)} />
              <Stat label={t('سرنخ‌های باز')} value={formatNumber(dashboard.leadsOpen)} />
              <Stat label={t('تبدیل‌شده')} value={formatNumber(dashboard.leadsConverted)} />
              <Stat label={t('شرکت‌های فعال')} value={formatNumber(dashboard.companiesActive)} />
              <Stat label={t('قابل پرداخت')} value={money(dashboard.availableBalance, t)} />
              <Stat label={t('پورسانت پرداخت‌شده')} value={money(dashboard.paidCommissions, t)} />
              <Stat label={t('خودروی فعال')} value={formatNumber(performance?.activeVehicles ?? 0)} />
              <Stat label={t('راننده فعال')} value={formatNumber(performance?.activeDrivers ?? 0)} />
              <Stat label={t('سهم از پورسانت شبکه')} value={performance ? `${formatNumber(performance.mySharePercent)}٪` : '—'} />
            </Stack>

            <Tabs value={tab} onChange={(_, value) => setTab(value)}>
              <Tab value="overview" label={t('نمای کلی')} />
              <Tab value="leads" label={t('سرنخ‌های من')} />
              <Tab value="companies" label={t('شرکت‌های من')} />
              <Tab value="commissions" label={t('پورسانت‌های من')} />
            </Tabs>

            {tab === 'overview' && (
              <Stack spacing={3}>
                {standing && (
                  <Paper variant="outlined" sx={{ p: 2 }}>
                    <Stack spacing={2}>
                      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }} justifyContent="space-between">
                        <Stack direction="row" spacing={1.5} alignItems="center" flexWrap="wrap" useFlexGap>
                          <Chip label={t(BADGE_LABEL[standing.badge] ?? standing.badge)} color={BADGE_COLOR[standing.badge] ?? 'default'} />
                          <Typography variant="subtitle2">
                            {t('پورسانت ۱۲ ماه اخیر')}: {money(standing.trailing12MonthsEarned, t)}
                          </Typography>
                          {standing.rank > 0 && (
                            <Typography variant="subtitle2">
                              {t('رتبه')}: {formatNumber(standing.rank)} {t('از')} {formatNumber(standing.totalPartners)}
                            </Typography>
                          )}
                        </Stack>
                        <Button component={RouterLink} to="/partners/guide" size="small" target="_blank" rel="noopener">
                          {t('راهنمای فروش و پورسانت')}
                        </Button>
                      </Stack>
                      {standing.nextBadge && (
                        <Box>
                          <Typography variant="caption" color="text.secondary">
                            {t('تا نشان {{badge}} مانده: {{amount}}', {
                              badge: t(BADGE_LABEL[standing.nextBadge] ?? standing.nextBadge),
                              amount: formatMoneyExact(standing.amountToNextBadge ?? 0),
                            })}
                          </Typography>
                          <LinearProgress variant="determinate"
                            value={Math.min(100, standing.nextBadgeFromToman
                              ? (standing.trailing12MonthsEarned / standing.nextBadgeFromToman) * 100 : 100)}
                            sx={{ mt: 0.5, height: 8, borderRadius: 4 }} />
                        </Box>
                      )}
                      <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap>
                        {[
                          ['پروفایل و شبا', standing.checklist.profileComplete],
                          ['قرارداد فعال', standing.checklist.agreementSigned],
                          ['اولین سرنخ', standing.checklist.firstLead],
                          ['اولین تبدیل', standing.checklist.firstConversion],
                        ].map(([label, done]) => (
                          <Chip key={label} size="small" variant={done ? 'filled' : 'outlined'}
                            color={done ? 'success' : 'default'} label={`${done ? '✓' : '○'} ${t(label)}`} />
                        ))}
                        <Typography variant="caption" color="text.secondary" sx={{ alignSelf: 'center' }}>
                          {t('{{done}} از {{total}} قدم کامل شده', {
                            done: formatNumber(standing.checklist.completed),
                            total: formatNumber(standing.checklist.total),
                          })}
                        </Typography>
                      </Stack>
                    </Stack>
                  </Paper>
                )}

                {performance && (
                  <Paper variant="outlined" sx={{ p: 2 }}>
                    <Stack spacing={1.5}>
                      <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" useFlexGap>
                        <Typography variant="subtitle2">{t('مقایسه‌ی درآمد من با میانگین بازاریابان')}</Typography>
                        <Typography variant="caption" color="text.secondary">{t('شش ماه اخیر')}</Typography>
                      </Stack>
                      <CommissionComparisonChart points={performance.monthly} />
                      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
                        <Chip size="small"
                          label={`${t('پورسانت این ماه')}: ${money(performance.myCommissionThisMonth, t)}`} />
                        <Chip size="small" variant="outlined"
                          label={`${t('میانگین شبکه')}: ${money(performance.monthly[5]?.networkAverage ?? 0, t)}`} />
                        <Chip size="small" variant="outlined"
                          label={`${t('شرکت‌های فعال')}: ${formatNumber(performance.activeCompanies)}`} />
                        <Chip size="small" variant="outlined"
                          label={`${t('پورسانت کل پورتفوی')}: ${money(performance.totalCommission, t)}`} />
                      </Stack>
                    </Stack>
                  </Paper>
                )}

                {leaderboard && (
                  <Box>
                    <Typography variant="subtitle2" sx={{ mb: 1 }}>
                      {t('رقابت ماه {{month}}', { month: monthLabel(leaderboard, t) })}
                    </Typography>
                    {leaderboard.rows.length === 0 ? (
                      <Typography variant="body2" color="text.secondary">
                        {t('پورسانتی در این ماه ثبت نشده است.')}
                      </Typography>
                    ) : (
                      <Table size="small">
                        <TableHead>
                          <TableRow>
                            <TableCell>{t('رتبه')}</TableCell>
                            <TableCell>{t('بازاریاب')}</TableCell>
                            <TableCell align="left">{t('پورسانت ماه')}</TableCell>
                          </TableRow>
                        </TableHead>
                        <TableBody>
                          {leaderboard.rows.map((row) => (
                            <TableRow key={row.partnerId} selected={row.isMe}>
                              <TableCell>{formatNumber(row.rank)}</TableCell>
                              <TableCell>
                                {row.displayName}
                                {row.isMe && <Chip size="small" label={t('شما')} sx={{ ml: 1 }} />}
                              </TableCell>
                              <TableCell>{money(row.earned, t)}</TableCell>
                            </TableRow>
                          ))}
                        </TableBody>
                      </Table>
                    )}
                    {leaderboard.myRank && (
                      <Typography variant="caption" color="text.secondary">
                        {t('رتبه‌ی شما در این ماه')}: {formatNumber(leaderboard.myRank)} — {money(leaderboard.myEarned, t)}
                      </Typography>
                    )}
                  </Box>
                )}

                <Box>
                  <Typography variant="subtitle2" sx={{ mb: 1 }}>{t('پورسانت شش ماه اخیر')}</Typography>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>{t('ماه')}</TableCell>
                        <TableCell>{t('مبلغ')}</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {dashboard.monthly.map((point) => (
                        <TableRow key={point.month}>
                          <TableCell>{monthLabel(point, t)}</TableCell>
                          <TableCell>{money(point.amount, t)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Box>

                <Box>
                  <Typography variant="subtitle2" sx={{ mb: 1 }}>{t('تمدیدهای نزدیک (۳۰ روز)')}</Typography>
                  <Table size="small">
                    <TableHead>
                      <TableRow><TableCell>{t('سازمان')}</TableCell><TableCell>{t('پلن')}</TableCell><TableCell>{t('پایان')}</TableCell></TableRow>
                    </TableHead>
                    <TableBody>
                      {dashboard.expiring.length === 0 && <TableRow><TableCell colSpan={3}>{t('موردی نیست.')}</TableCell></TableRow>}
                      {dashboard.expiring.map((company) => (
                        <TableRow key={company.tenantId}>
                          <TableCell>{company.name}</TableCell>
                          <TableCell>{company.plan || '—'}</TableCell>
                          <TableCell>{formatDate(company.subscriptionEnd)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Box>

                <Box>
                  <Typography variant="subtitle2" sx={{ mb: 1 }}>{t('آخرین سرنخ‌ها')}</Typography>
                  <Table size="small">
                    <TableBody>
                      {dashboard.recentLeads.map((lead) => (
                        <TableRow key={lead.id}>
                          <TableCell>{lead.companyName}</TableCell>
                          <TableCell>{t(LEAD_STATUS[lead.status] ?? lead.status)}</TableCell>
                          <TableCell>{formatDate(lead.createdAt)}</TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Box>
              </Stack>
            )}

            {tab === 'leads' && (
              <Stack spacing={2}>
                <Stack direction="row" justifyContent="space-between" alignItems="center" flexWrap="wrap" useFlexGap>
                  <Typography variant="subtitle2">{t('سرنخ‌های من')}</Typography>
                  <Button size="small" variant="contained" startIcon={<AddIcon />}
                    onClick={() => { setLeadForm(EMPTY_LEAD); setLeadError(null); setLeadOpen(true); }}>
                    {t('ثبت سرنخ جدید')}
                  </Button>
                </Stack>
                <Box sx={{ overflowX: 'auto' }}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>{t('سازمان')}</TableCell><TableCell>{t('تماس')}</TableCell><TableCell>{t('تلفن')}</TableCell>
                      <TableCell>{t('وضعیت')}</TableCell><TableCell>{t('تاریخ ثبت')}</TableCell><TableCell>{t('پیگیری بعدی')}</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {leads.length === 0 && <TableRow><TableCell colSpan={6}>{t('سرنخی ندارید.')}</TableCell></TableRow>}
                    {leads.map((lead) => (
                      <TableRow key={lead.id}>
                        <TableCell>{lead.companyName}</TableCell>
                        <TableCell>{lead.contactName}</TableCell>
                        <TableCell>{lead.phone}</TableCell>
                        <TableCell><Chip size="small" label={t(LEAD_STATUS[lead.status] ?? lead.status)} /></TableCell>
                        <TableCell>{formatDate(lead.createdAt)}</TableCell>
                        <TableCell>{lead.nextFollowUpAt ? formatDate(lead.nextFollowUpAt) : '—'}</TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
                </Box>
              </Stack>
            )}

            {tab === 'companies' && (
              <Box sx={{ overflowX: 'auto' }}>
                <Table size="small">
                  <TableHead>
                    <TableRow>
                      <TableCell>{t('سازمان')}</TableCell><TableCell>{t('پلن')}</TableCell><TableCell>{t('وضعیت اشتراک')}</TableCell>
                      <TableCell>{t('پایان اشتراک')}</TableCell><TableCell>{t('اعتبار AI')}</TableCell>
                      <TableCell align="left">{t('خودرو (فعال/کل)')}</TableCell>
                      <TableCell align="left">{t('راننده فعال')}</TableCell>
                      <TableCell align="left">{t('پورسانت من')}</TableCell>
                      <TableCell>{t('انتساب')}</TableCell>
                    </TableRow>
                  </TableHead>
                  <TableBody>
                    {companies.length === 0 && <TableRow><TableCell colSpan={9}>{t('شرکتی ندارید.')}</TableCell></TableRow>}
                    {companies.map((company) => {
                      const insight = performance?.companies?.find((c) => c.tenantId === company.tenantId);
                      return (
                        <TableRow key={`${company.tenantId}-${company.attributedAt}`}>
                          <TableCell>{company.name}</TableCell>
                          <TableCell>{company.plan || '—'}</TableCell>
                          <TableCell>{company.subscriptionStatus ? t(subscriptionStatus(company.subscriptionStatus).label) : '—'}</TableCell>
                          <TableCell>{company.subscriptionEnd ? formatDate(company.subscriptionEnd) : '—'}</TableCell>
                          <TableCell>{formatNumber(company.aiCredits)}</TableCell>
                          <TableCell>{insight ? `${formatNumber(insight.activeVehicles)} / ${formatNumber(insight.totalVehicles)}` : '—'}</TableCell>
                          <TableCell>{insight ? formatNumber(insight.activeDrivers) : '—'}</TableCell>
                          <TableCell>{insight ? money(insight.commissionTotal, t) : '—'}</TableCell>
                          <TableCell>{formatDate(company.attributedAt)}{company.isActive ? '' : ` — ${t('غیرفعال')}`}</TableCell>
                        </TableRow>
                      );
                    })}
                  </TableBody>
                </Table>
              </Box>
            )}

            {tab === 'commissions' && (
              <Stack spacing={2}>
                <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap alignItems="center">
                  <Stat label={t('مانده‌ی قابل پرداخت')} value={money(balance?.available ?? 0, t)} />
                  <Button variant="contained" disabled={!balance || balance.available <= 0}
                    onClick={async () => {
                      try {
                        await requestMyPayout(balance.available);
                        reload('درخواست تسویه ثبت شد.');
                      } catch (err) {
                        setError(err);
                      }
                    }}>
                    {t('درخواست تسویه')}
                  </Button>
                </Stack>
                <Box sx={{ overflowX: 'auto' }}>
                  <Table size="small">
                    <TableHead>
                      <TableRow>
                        <TableCell>{t('تاریخ')}</TableCell><TableCell>{t('نوع')}</TableCell><TableCell>{t('مبنا')}</TableCell>
                        <TableCell>{t('نرخ')}</TableCell><TableCell>{t('مبلغ')}</TableCell><TableCell>{t('وضعیت')}</TableCell>
                      </TableRow>
                    </TableHead>
                    <TableBody>
                      {commissions.length === 0 && <TableRow><TableCell colSpan={6}>{t('پورسانتی ندارید.')}</TableCell></TableRow>}
                      {commissions.map((row) => (
                        <TableRow key={row.id}>
                          <TableCell>{formatDate(row.earnedAt)}</TableCell>
                          <TableCell>{t(revenueType(row.revenueType).label)}</TableCell>
                          <TableCell>{money(row.baseAmount, t)}</TableCell>
                          <TableCell>{formatNumber(row.ratePercent, { maximumFractionDigits: 2 })}٪</TableCell>
                          <TableCell>{money(row.amount, t)}</TableCell>
                          <TableCell><Chip size="small" label={t(COMMISSION_STATUS[row.status] ?? row.status)} /></TableCell>
                        </TableRow>
                      ))}
                    </TableBody>
                  </Table>
                </Box>
              </Stack>
            )}
          </>
        )}

        {/* ✅ فاز ۱۲: ثبت سرنخ توسط خود بازاریاب؛ منبع و انتساب سمت سرور تعیین می‌شود */}
        <Dialog open={leadOpen} onClose={() => !leadBusy && setLeadOpen(false)} fullWidth maxWidth="sm">
          <DialogTitle>{t('ثبت سرنخ جدید')}</DialogTitle>
          <DialogContent dividers>
            <Stack spacing={2}>
              {leadError && <Alert severity="error">{leadError.message}</Alert>}
              <TextField required label={t('نام شرکت یا سازمان')} value={leadForm.companyName}
                onChange={setLead('companyName')} slotProps={{ htmlInput: { maxLength: 150 } }} />
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <TextField required fullWidth label={t('نام شخص تماس')} value={leadForm.contactName}
                  onChange={setLead('contactName')} slotProps={{ htmlInput: { maxLength: 100 } }} />
                <TextField required fullWidth label={t('شماره تماس')} value={leadForm.phone}
                  onChange={setLead('phone')} slotProps={{ htmlInput: { dir: 'ltr', inputMode: 'tel', maxLength: 20 } }} />
              </Stack>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <TextField fullWidth type="email" label={t('ایمیل')} value={leadForm.email}
                  onChange={setLead('email')} slotProps={{ htmlInput: { dir: 'ltr', maxLength: 150 } }} />
                <TextField fullWidth label={t('شهر')} value={leadForm.city}
                  onChange={setLead('city')} slotProps={{ htmlInput: { maxLength: 100 } }} />
              </Stack>
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
                <TextField fullWidth type="number" label={t('تعداد تقریبی خودرو')} value={leadForm.fleetSizeEstimate}
                  onChange={setLead('fleetSizeEstimate')} slotProps={{ htmlInput: { min: 0, step: 1 } }} />
                <TextField fullWidth type="date" label={t('پیگیری بعدی')} value={leadForm.nextFollowUpAt}
                  onChange={setLead('nextFollowUpAt')} InputLabelProps={{ shrink: true }} />
              </Stack>
              <TextField fullWidth multiline minRows={3} label={t('توضیحات نیاز مشتری')} value={leadForm.needs}
                onChange={setLead('needs')} slotProps={{ htmlInput: { maxLength: 2000 } }} />
              <Typography variant="caption" color="text.secondary">
                {t('سرنخ به نام شما ثبت می‌شود و تیم فروش آن را پیگیری می‌کند. اگر شرکت قبلاً ثبت شده باشد، فقط علامت «احتمال تکرار» می‌خورد.')}
              </Typography>
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setLeadOpen(false)} disabled={leadBusy}>{t('انصراف')}</Button>
            <Button variant="contained" onClick={saveLead}
              disabled={leadBusy || !leadForm.companyName.trim() || !leadForm.contactName.trim() || !leadForm.phone.trim()}>
              {t('ثبت سرنخ')}
            </Button>
          </DialogActions>
        </Dialog>

        {/* ✅ ساخت سازمان آزمایشی: نام شرکت، مدیر سازمان و مشخصات ورود؛ دوره یک‌ماهه با سقف فعالیت */}
        <Dialog open={trialOpen} onClose={() => !trialBusy && setTrialOpen(false)} fullWidth maxWidth="sm">
          <DialogTitle>{t('ساخت سازمان آزمایشی')}</DialogTitle>
          <DialogContent dividers>
            <Stack spacing={2}>
              {trialError && <Alert severity="error">{trialError.message}</Alert>}
              <Alert severity="info">
                {t('یک سازمان با دوره‌ی آزمایشی یک‌ماهه ساخته می‌شود: حداکثر ۳ خودرو و ۳ مورد از هر فعالیت، با ۴ کاربر. پس از پایان دوره فعالیت فقط خواندنی می‌شود و برای ادامه باید اشتراک خریداری شود.')}
              </Alert>
              <TextField required label={t('نام شرکت یا سازمان')} value={trialForm.companyName}
                onChange={setTrial('companyName')} slotProps={{ htmlInput: { maxLength: 150 } }} />
              <TextField required label={t('نام مدیر سازمان')} value={trialForm.adminFullName}
                onChange={setTrial('adminFullName')} slotProps={{ htmlInput: { maxLength: 150 } }} />
              <TextField required label={t('نام کاربری مدیر')} value={trialForm.adminUserName}
                onChange={setTrial('adminUserName')}
                helperText={t('۳ تا ۵۰ نویسه‌ی انگلیسی: حرف، رقم، نقطه و خط تیره')}
                slotProps={{ htmlInput: { dir: 'ltr', maxLength: 50 } }} />
              <TextField required type="password" label={t('رمز عبور اولیه')} value={trialForm.adminPassword}
                onChange={setTrial('adminPassword')}
                helperText={t('دست‌کم ۸ نویسه؛ مدیر در اولین ورود باید آن را تغییر دهد.')}
                slotProps={{ htmlInput: { dir: 'ltr', maxLength: 128 } }} />
            </Stack>
          </DialogContent>
          <DialogActions>
            <Button onClick={() => setTrialOpen(false)} disabled={trialBusy}>{t('انصراف')}</Button>
            <Button variant="contained" onClick={saveTrial}
              disabled={trialBusy || !trialForm.companyName.trim() || !trialForm.adminFullName.trim()
                || !trialForm.adminUserName.trim() || trialForm.adminPassword.length < 8}>
              {t('ساخت سازمان')}
            </Button>
          </DialogActions>
        </Dialog>

        {/* ✅ مشخصات ورود سازمان ساخته‌شده؛ تا مشتری بتواند وارد شود */}
        <Dialog open={!!trialResult} onClose={() => setTrialResult(null)} fullWidth maxWidth="xs">
          <DialogTitle>{t('سازمان آزمایشی ساخته شد')}</DialogTitle>
          <DialogContent dividers>
            {trialResult && (
              <Stack spacing={1.5}>
                <Typography variant="body2">{t('مشخصات ورود را به مشتری بدهید:')}</Typography>
                <TextField label={t('نام سازمان')} value={trialResult.companyName} slotProps={{ input: { readOnly: true } }} />
                <TextField label={t('نام کاربری')} value={trialResult.adminUserName} slotProps={{ input: { readOnly: true, sx: { direction: 'ltr' } } }} />
                <TextField label={t('رمز عبور')} value={trialResult.adminPassword} slotProps={{ input: { readOnly: true, sx: { direction: 'ltr' } } }} />
                <Typography variant="caption" color="text.secondary">
                  {t('پایان دوره: {{date}} — در اولین ورود، تغییر رمز عبور لازم است.', { date: formatDate(trialResult.trialEndsAt) })}
                </Typography>
              </Stack>
            )}
          </DialogContent>
          <DialogActions>
            <Button variant="contained" onClick={() => setTrialResult(null)}>{t('بستن')}</Button>
          </DialogActions>
        </Dialog>
      </Stack>
    </Paper>
  );
};

export default PartnerDashboardPage;
