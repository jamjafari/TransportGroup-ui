import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useSearchParams } from 'react-router-dom';

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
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
import PaymentIcon from '@mui/icons-material/Payment';
import RefreshIcon from '@mui/icons-material/Refresh';

import { useAuth } from '@/hooks';
import { formatDate, formatMoneyExact, formatNumber } from '@/utils';

import SalesPageShell from '../../components/SalesPageShell';
import {
  buyAIPackage,
  cancelMyOrder,
  getMyAICredits,
  getMyAiAllowance,
  getMyBillingPage,
  getMyPlanCatalog,
  getMySubscription,
  payMyInvoice,
} from '../../api/salesApi';
import SubscriptionPurchase from '../components/SubscriptionPurchase';
import AIOrganizationSwitchCard from '@/modules/aiAnalytics/components/AIOrganizationSwitchCard';
import ConversationalEntryOrganizationCard from '@/modules/conversationalEntry/components/ConversationalEntryOrganizationCard';
import { INVOICE_SOURCE, invoiceStatus, isOpenInvoice } from '../invoiceLabels';
import { InvoiceDetailDialog, PayOnlineDialog } from '../components/InvoiceDialogs';

const money = (value) => formatMoneyExact(value);

const Stat = ({ label, value }) => (
  <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider', minWidth: 160 }}>
    <CardContent sx={{ py: 1.5 }}>
      <Typography variant="caption" color="text.secondary">{label}</Typography>
      <Typography variant="h6">{value}</Typography>
    </CardContent>
  </Card>
);

// ✅ صفحه‌ی «اشتراک و صورت‌حساب» مدیر شرکت: پلن، اعتبار، فاکتورها، پرداخت آنلاین و خرید بسته‌ی اعتبار
const MyBillingPage = () => {
  const { t } = useTranslation();
  const { can } = useAuth();
  const canPay = can('Billing.PayOwn');

  // ✅ بازگشت از درگاه: /billing?payment=success|failed|pending&invoice=… ⇐ پیام روشن، سپس پاک‌کردن آدرس
  const [params, setParams] = useSearchParams();
  const [paymentResult] = useState(() => {
    const outcome = params.get('payment');
    if (!outcome) return null;
    if (outcome === 'success') {
      return { severity: 'success', text: 'پرداخت با موفقیت تأیید شد؛ فاکتور تسویه و اشتراک یا اعتبار شما فعال شد.' };
    }
    if (outcome === 'pending') {
      return { severity: 'info', text: 'نتیجه‌ی پرداخت هنوز از بانک نهایی نشده است؛ حداکثر چند دقیقه‌ی دیگر خودکار بررسی و فاکتور به‌روز می‌شود.' };
    }
    return { severity: 'error', text: 'پرداخت انجام یا تأیید نشد. اگر مبلغی از حساب شما کم شده، طبق قوانین بانکی حداکثر ظرف ۷۲ ساعت برمی‌گردد.' };
  });
  useEffect(() => {
    if (params.get('payment')) {
      const next = new URLSearchParams(params);
      next.delete('payment');
      next.delete('invoice');
      setParams(next, { replace: true });
    }
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const [page, setPage] = useState(null);
  const [subscription, setSubscription] = useState(null);
  const [credits, setCredits] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [dialog, setDialog] = useState(null);
  const [detail, setDetail] = useState(null);
  const [buyPackageId, setBuyPackageId] = useState('');
  const [catalog, setCatalog] = useState(null);
  const [allowance, setAllowance] = useState(null);
  const [cancelling, setCancelling] = useState(false);

  useEffect(() => {
    let active = true;
    Promise.all([getMyBillingPage(), getMySubscription(), getMyAICredits(), getMyPlanCatalog(), getMyAiAllowance()])
      .then(([billing, subscriptionData, creditData, catalogData, allowanceData]) => {
        if (!active) return;
        setPage(billing);
        setSubscription(subscriptionData);
        setCredits(creditData);
        setCatalog(catalogData);
        setAllowance(allowanceData);
      })
      .catch((err) => active && setError(err))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [reloadKey]);

  const reload = useCallback((text) => {
    if (text) setMessage({ severity: 'success', text: t(text) });
    setLoading(true);
    setError(null);
    setReloadKey((k) => k + 1);
  }, [t]);

  const openDialog = (kind, props = {}) =>
    setDialog((prev) => ({ kind, ...props, seq: (prev?.seq ?? 0) + 1 }));

  return (
    <SalesPageShell
      title="اشتراک و صورت‌حساب"
      subtitle="فاکتورها، پرداخت آنلاین و خرید بسته‌ی اعتبار هوش مصنوعی سازمان شما"
      loading={loading && !page}
      error={error}
      actions={<Button startIcon={<RefreshIcon />} onClick={() => reload()} disabled={loading}>{t('بازخوانی')}</Button>}
    >
      {paymentResult && <Alert severity={paymentResult.severity} sx={{ mb: 1 }}>{t(paymentResult.text)}</Alert>}
      {message && <Alert severity={message.severity} onClose={() => setMessage(null)}>{message.text}</Alert>}

      {page && (
        <Stack spacing={3}>
          {subscription?.status === 'PendingPayment' && (
            <Alert
              severity="info"
              action={
                <Button
                  color="inherit"
                  size="small"
                  disabled={cancelling || !canPay}
                  onClick={async () => {
                    setCancelling(true);
                    try {
                      await cancelMyOrder(subscription.subscriptionId);
                      reload('سفارش لغو شد و فاکتور باز آن باطل شد.');
                    } finally {
                      setCancelling(false);
                    }
                  }}
                >
                  {t('لغو سفارش')}
                </Button>
              }
            >
              {t('شما یک سفارش پرداخت‌نشده دارید؛ فاکتور آن را از فهرست زیر پرداخت کنید یا سفارش را لغو کنید.')}
            </Alert>
          )}

          <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap>
            <Stat label={t('پلن')} value={subscription?.planName || subscription?.currentPlan || '—'} />
            <Stat label={t('تعداد خودرو')} value={formatNumber(subscription?.vehicleCount ?? 0)} />
            <Stat label={t('تاریخ تمدید')} value={formatDate(subscription?.endDate || subscription?.expiresAt) || '—'} />
            <Stat label={t('اعتبار هوش مصنوعی')} value={formatNumber(credits?.balance ?? 0)} />
            <Stat
              label={t('خواندن تصویر (این ماه)')}
              value={`${formatNumber(allowance?.imageReadsUsed ?? 0)} / ${formatNumber(allowance?.imageReadsTotal ?? 0)}`}
            />
            <Stat
              label={t('راهنمای صوتی (این ماه)')}
              value={`${formatNumber(allowance?.voiceUsed ?? 0)} / ${formatNumber(allowance?.voiceTotal ?? 0)}`}
            />
            <Stat label={t('مانده‌ی بدهی')} value={money(page.outstanding, t)} />
            <Stat label={t('فاکتورهای باز')} value={formatNumber(page.invoices.filter(isOpenInvoice).length)} />
          </Stack>

          {allowance?.excelFree && (
            <Alert severity="success" variant="outlined">
              {t('آپلود فایل اکسل در پلن شما رایگان است؛ خواندن تصویر و راهنمای صوتی هم سهمیه‌ی ماهانه‌ی پلن دارند.')}
            </Alert>
          )}

          <AIOrganizationSwitchCard />
          <ConversationalEntryOrganizationCard />

          <Divider />
          <SubscriptionPurchase
            catalog={catalog}
            canPay={canPay}
            onOrdered={() => reload('سفارش ثبت و فاکتور صادر شد؛ آن را از فهرست زیر پرداخت کنید.')}
          />

          <Divider />
          <Typography variant="cardTitle">{t('فاکتورها')}</Typography>
          <Box sx={{ overflowX: 'auto' }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>{t('شماره')}</TableCell>
                  <TableCell>{t('منبع')}</TableCell>
                  <TableCell>{t('صدور')}</TableCell>
                  <TableCell>{t('مبلغ')}</TableCell>
                  <TableCell>{t('پرداخت‌شده')}</TableCell>
                  <TableCell>{t('وضعیت')}</TableCell>
                  <TableCell>{t('عملیات')}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {page.invoices.length === 0 && <TableRow><TableCell colSpan={7}>{t('فاکتوری ندارید.')}</TableCell></TableRow>}
                {page.invoices.map((row) => {
                  const status = invoiceStatus(row.status);
                  return (
                    <TableRow key={row.id}>
                      <TableCell>{row.number}</TableCell>
                      <TableCell>{t(INVOICE_SOURCE[row.source] ?? row.source)}</TableCell>
                      <TableCell>{formatDate(row.issueDate)}</TableCell>
                      <TableCell>{money(row.total, t)}</TableCell>
                      <TableCell>{money(row.paidAmount, t)}</TableCell>
                      <TableCell><Chip size="small" color={status.color} label={t(status.label)} /></TableCell>
                      <TableCell>
                        <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                          <Button size="small" onClick={() => setDetail(row)}>{t('جزئیات')}</Button>
                          {canPay && isOpenInvoice(row) && (
                            <Button size="small" startIcon={<PaymentIcon />} onClick={() => openDialog('pay', { invoice: row })}>
                              {t('پرداخت')}
                            </Button>
                          )}
                        </Stack>
                      </TableCell>
                    </TableRow>
                  );
                })}
              </TableBody>
            </Table>
          </Box>

          <Divider />
          <Typography variant="cardTitle">{t('خرید بسته‌ی اعتبار هوش مصنوعی')}</Typography>
          <Typography variant="body2" color="text.secondary">
            {t('با انتخاب بسته، فاکتور صادر می‌شود؛ پس از پرداخت، اعتبار به حساب سازمان اضافه می‌شود.')}
          </Typography>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }}>
            <TextField select label={t('بسته')} value={buyPackageId} onChange={(e) => setBuyPackageId(e.target.value)} sx={{ minWidth: 320 }}>
              {page.packages.map((p) => (
                <MenuItem key={p.id} value={p.id}>
                  {p.name} — {formatNumber(p.currentVersion?.credits ?? 0)} {t('اعتبار')} — {money(p.currentVersion?.price ?? 0, t)}
                </MenuItem>
              ))}
            </TextField>
            <Button variant="contained" disabled={!canPay || !buyPackageId}
              onClick={async () => {
                await buyAIPackage(Number(buyPackageId));
                setBuyPackageId('');
                reload('فاکتور بسته صادر شد؛ آن را پرداخت کنید.');
              }}>
              {t('صدور فاکتور')}
            </Button>
          </Stack>
        </Stack>
      )}

      <PayOnlineDialog open={dialog?.kind === 'pay'} key={`PayOnlineDialog-${dialog?.seq ?? 0}`} invoice={dialog?.invoice} gateways={page?.gateways}
        onClose={() => setDialog(null)}
        onPay={async (payload) => {
          const start = await payMyInvoice(dialog.invoice.id, payload);
          window.location.assign(start.redirectUrl);
        }} />
      <InvoiceDetailDialog open={Boolean(detail)} invoice={detail} onClose={() => setDetail(null)} />
    </SalesPageShell>
  );
};

export default MyBillingPage;
