import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Alert,
  Box,
  Button,
  Chip,
  MenuItem,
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
import RefreshIcon from '@mui/icons-material/Refresh';

import { useAuth } from '@/hooks';
import { formatDate, formatMoneyExact, formatNumber } from '@/utils';

import SalesPageShell from '../../components/SalesPageShell';
import FormDialog from '../../components/FormDialog';
import {
  approveCommission,
  disputeCommission,
  getCommissionBalances,
  getCommissions,
  getPayoutRequests,
  getPayouts,
  recordPayout,
  reviewPayoutRequest,
} from '../../api/salesApi';

const money = (value) => formatMoneyExact(value);

const STATUS_COLOR = {
  Pending: 'info', Approved: 'warning', Payable: 'success', Paid: 'success',
  Reversed: 'error', Disputed: 'error',
};
const STATUS_LABEL = {
  Pending: 'در انتظار تأیید', Approved: 'تأیید شده', Payable: 'قابل پرداخت',
  Paid: 'پرداخت شده', Reversed: 'برگشت', Disputed: 'اختلاف',
};
const REVENUE_LABEL = {
  Initial: 'فروش اولیه', Renewal: 'تمدید', AddOnVehicleRequests: 'افزونه‌ی درخواست خودرو',
  AddOnAi: 'افزونه‌ی هوش مصنوعی', FixedBonus: 'پاداش ثابت', ResellerDiscount: 'تخفیف بازفروشنده',
};
const REQUEST_STATUS = { Submitted: 'ثبت شده', Approved: 'تأیید شده', Rejected: 'رد شده', Paid: 'پرداخت شده' };

const DisputeDialog = ({ open, commission, onClose, onSave }) => {
  const { t } = useTranslation();
  const [reason, setReason] = useState('');
  return (
    <FormDialog open={open} title="ثبت اختلاف پورسانت" onClose={onClose} disabled={!reason}
      onSubmit={() => onSave({ reason })}>
      <Typography variant="body2" color="text.secondary">
        {t('پورسانت {{amount}} برای {{tenant}}', {
          amount: formatMoneyExact(commission?.amount ?? 0), tenant: commission?.tenantName,
        })}
      </Typography>
      <TextField label={t('دلیل اختلاف')} value={reason} onChange={(e) => setReason(e.target.value)} required />
    </FormDialog>
  );
};

const PayoutDialog = ({ open, balance, onClose, onSave }) => {
  const { t } = useTranslation();
  const [form, setForm] = useState({ reference: '', receiptNote: '' });
  return (
    <FormDialog open={open} title="ثبت تسویه با بازاریاب" onClose={onClose}
      onSubmit={() => onSave({
        partnerId: balance.partnerId,
        reference: form.reference || null,
        receiptNote: form.receiptNote || null,
      })}>
      <Typography variant="body2" color="text.secondary">
        {t('{{name}} — مبلغ قابل پرداخت: {{amount}} (همه‌ی پورسانت‌های قابل پرداخت تسویه می‌شوند)', {
          name: balance?.partnerName, amount: formatMoneyExact(balance?.available ?? 0),
        })}
      </Typography>
      <TextField label={t('شماره‌ی پیگیری / مرجع بانکی')} value={form.reference}
        onChange={(e) => setForm({ ...form, reference: e.target.value })} />
      <TextField label={t('یادداشت رسید')} value={form.receiptNote}
        onChange={(e) => setForm({ ...form, receiptNote: e.target.value })} />
      <Typography variant="caption" color="text.secondary">
        {t('هر تسویه یک سند مستقل است و پورسانت‌های انتخاب‌شده «پرداخت شده» می‌شوند.')}
      </Typography>
    </FormDialog>
  );
};

// ✅ پورسانت‌ها، تأیید/اختلاف، درخواست‌های تسویه، تسویه‌ها و مانده‌ی بازاریابان
const CommissionPage = () => {
  const { t } = useTranslation();
  const { can } = useAuth();
  const canApprove = can('Commissions.Approve');
  const canPay = can('Payouts.Pay');
  const canReview = can('Payouts.Review');

  const [tab, setTab] = useState('commissions');
  const [rows, setRows] = useState([]);
  const [balances, setBalances] = useState([]);
  const [requests, setRequests] = useState([]);
  const [payouts, setPayouts] = useState([]);
  const [status, setStatus] = useState('open');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [dialog, setDialog] = useState(null);

  useEffect(() => {
    let active = true;
    Promise.all([
      getCommissions({ status: status || undefined }),
      getCommissionBalances(),
      getPayoutRequests(),
      getPayouts(),
    ])
      .then(([commissionRows, balanceRows, requestRows, payoutRows]) => {
        if (!active) return;
        setRows(commissionRows);
        setBalances(balanceRows);
        setRequests(requestRows);
        setPayouts(payoutRows);
      })
      .catch((err) => active && setError(err))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [status, reloadKey]);

  const reload = useCallback((text) => {
    if (text) setMessage({ severity: 'success', text: t(text) });
    setLoading(true);
    setError(null);
    setReloadKey((k) => k + 1);
  }, [t]);

  const changeStatus = (value) => {
    setLoading(true);
    setError(null);
    setStatus(value);
  };

  const openDialog = (kind, props = {}) =>
    setDialog((prev) => ({ kind, ...props, seq: (prev?.seq ?? 0) + 1 }));

  const act = async (action, text) => {
    setError(null);
    try {
      await action();
      reload(text);
    } catch (err) {
      setError(err);
    }
  };

  return (
    <SalesPageShell
      title="پورسانت‌ها و تسویه"
      subtitle="پورسانت از پرداخت‌های تأییدشده، تأیید و اختلاف، مهلت پرداخت، درخواست و ثبت تسویه"
      loading={loading && rows.length === 0}
      error={error}
      actions={<Button startIcon={<RefreshIcon />} onClick={() => reload()} disabled={loading}>{t('بازخوانی')}</Button>}
    >
      {message && <Alert severity={message.severity} onClose={() => setMessage(null)}>{message.text}</Alert>}

      <Tabs value={tab} onChange={(_, value) => setTab(value)}>
        <Tab value="commissions" label={t('پورسانت‌ها')} />
        <Tab value="balances" label={t('مانده‌ی بازاریابان')} />
        <Tab value="requests" label={t('درخواست‌های تسویه')} />
        <Tab value="payouts" label={t('تسویه‌ها')} />
      </Tabs>

      {tab === 'commissions' && (
        <>
          <TextField select size="small" label={t('وضعیت')} value={status} onChange={(e) => changeStatus(e.target.value)} sx={{ maxWidth: 200 }}>
            <MenuItem value="open">{t('باز')}</MenuItem>
            <MenuItem value="">{t('همه')}</MenuItem>
            <MenuItem value="Pending">{t('در انتظار تأیید')}</MenuItem>
            <MenuItem value="Payable">{t('قابل پرداخت')}</MenuItem>
            <MenuItem value="Paid">{t('پرداخت شده')}</MenuItem>
            <MenuItem value="Disputed">{t('اختلاف')}</MenuItem>
          </TextField>
          <Box sx={{ overflowX: 'auto' }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>{t('بازاریاب')}</TableCell>
                  <TableCell>{t('سازمان')}</TableCell>
                  <TableCell>{t('نوع')}</TableCell>
                  <TableCell>{t('مبنا')}</TableCell>
                  <TableCell>{t('نرخ')}</TableCell>
                  <TableCell>{t('مبلغ')}</TableCell>
                  <TableCell>{t('تاریخ')}</TableCell>
                  <TableCell>{t('وضعیت')}</TableCell>
                  <TableCell>{t('عملیات')}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {rows.length === 0 && <TableRow><TableCell colSpan={9}>{t('پورسانتی ثبت نشده است.')}</TableCell></TableRow>}
                {rows.map((row) => (
                  <TableRow key={row.id}>
                    <TableCell>{row.partnerName}</TableCell>
                    <TableCell>{row.tenantName}</TableCell>
                    <TableCell>{t(REVENUE_LABEL[row.revenueType] ?? row.revenueType)}</TableCell>
                    <TableCell>{money(row.baseAmount, t)}</TableCell>
                    <TableCell>{formatNumber(row.ratePercent, { maximumFractionDigits: 2 })}٪</TableCell>
                    <TableCell>{money(row.amount, t)}</TableCell>
                    <TableCell>{formatDate(row.earnedAt)}</TableCell>
                    <TableCell><Chip size="small" color={STATUS_COLOR[row.status] ?? 'default'} label={t(STATUS_LABEL[row.status] ?? row.status)} /></TableCell>
                    <TableCell>
                      {canApprove && (row.status === 'Pending' || row.status === 'Disputed') && (
                        <Button size="small" onClick={() => act(() => approveCommission(row.id), 'پورسانت تأیید شد.')}>{t('تأیید')}</Button>
                      )}
                      {canApprove && (row.status === 'Pending' || row.status === 'Approved') && (
                        <Button size="small" color="error" onClick={() => openDialog('dispute', { commission: row })}>{t('اختلاف')}</Button>
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
        </>
      )}

      {tab === 'balances' && (
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>{t('بازاریاب')}</TableCell>
              <TableCell>{t('در انتظار')}</TableCell>
              <TableCell>{t('تأییدشده')}</TableCell>
              <TableCell>{t('قابل پرداخت')}</TableCell>
              <TableCell>{t('برگشت')}</TableCell>
              <TableCell>{t('قابل پرداخت خالص')}</TableCell>
              <TableCell>{t('عملیات')}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {balances.length === 0 && <TableRow><TableCell colSpan={7}>{t('مانده‌ای ثبت نشده است.')}</TableCell></TableRow>}
            {balances.map((balance) => (
              <TableRow key={balance.partnerId}>
                <TableCell>{balance.partnerName}</TableCell>
                <TableCell>{money(balance.pending, t)}</TableCell>
                <TableCell>{money(balance.approved, t)}</TableCell>
                <TableCell>{money(balance.payable, t)}</TableCell>
                <TableCell>{money(balance.reversed, t)}</TableCell>
                <TableCell><strong>{money(balance.available, t)}</strong></TableCell>
                <TableCell>
                  {canPay && balance.available > 0 && (
                    <Button size="small" onClick={() => openDialog('payout', { balance })}>{t('ثبت تسویه')}</Button>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {tab === 'requests' && (
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>{t('بازاریاب')}</TableCell>
              <TableCell>{t('مبلغ')}</TableCell>
              <TableCell>{t('تاریخ')}</TableCell>
              <TableCell>{t('وضعیت')}</TableCell>
              <TableCell>{t('یادداشت')}</TableCell>
              <TableCell>{t('عملیات')}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {requests.length === 0 && <TableRow><TableCell colSpan={6}>{t('درخواستی ثبت نشده است.')}</TableCell></TableRow>}
            {requests.map((request) => (
              <TableRow key={request.id}>
                <TableCell>{request.partnerName}</TableCell>
                <TableCell>{money(request.amount, t)}</TableCell>
                <TableCell>{formatDate(request.requestedAt)}</TableCell>
                <TableCell>{t(REQUEST_STATUS[request.status] ?? request.status)}</TableCell>
                <TableCell>{request.note || request.reviewNote || '—'}</TableCell>
                <TableCell>
                  {canReview && request.status === 'Submitted' && (
                    <>
                      <Button size="small" onClick={() => act(() => reviewPayoutRequest(request.id, { approve: true }), 'درخواست تأیید شد.')}>{t('تأیید')}</Button>
                      <Button size="small" color="error" onClick={() => act(() => reviewPayoutRequest(request.id, { approve: false }), 'درخواست رد شد.')}>{t('رد')}</Button>
                    </>
                  )}
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {tab === 'payouts' && (
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>{t('بازاریاب')}</TableCell>
              <TableCell>{t('مبلغ')}</TableCell>
              <TableCell>{t('تاریخ')}</TableCell>
              <TableCell>{t('مرجع')}</TableCell>
              <TableCell>{t('یادداشت رسید')}</TableCell>
              <TableCell>{t('تعداد پورسانت')}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {payouts.length === 0 && <TableRow><TableCell colSpan={6}>{t('تسویه‌ای ثبت نشده است.')}</TableCell></TableRow>}
            {payouts.map((payout) => (
              <TableRow key={payout.id}>
                <TableCell>{payout.partnerName}</TableCell>
                <TableCell>{money(payout.amount, t)}</TableCell>
                <TableCell>{formatDate(payout.paidAt)}</TableCell>
                <TableCell>{payout.reference || '—'}</TableCell>
                <TableCell>{payout.receiptNote || '—'}</TableCell>
                <TableCell>{formatNumber(payout.commissionCount)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      <DisputeDialog open={dialog?.kind === 'dispute'} key={`DisputeDialog-${dialog?.seq ?? 0}`} commission={dialog?.commission}
        onClose={() => setDialog(null)}
        onSave={async ({ reason }) => { await disputeCommission(dialog.commission.id, { reason }); reload('اختلاف ثبت شد.'); }} />
      <PayoutDialog open={dialog?.kind === 'payout'} key={`PayoutDialog-${dialog?.seq ?? 0}`} balance={dialog?.balance}
        onClose={() => setDialog(null)}
        onSave={async (payload) => { await recordPayout(payload); reload('تسویه ثبت شد.'); }} />
    </SalesPageShell>
  );
};

export default CommissionPage;
