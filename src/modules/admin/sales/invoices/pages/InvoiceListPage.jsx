import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Alert,
  Box,
  Button,
  Chip,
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
import RefreshIcon from '@mui/icons-material/Refresh';
import SyncIcon from '@mui/icons-material/Sync';

import { useAuth } from '@/hooks';
import { formatDate, formatMoneyExact } from '@/utils';

import SalesPageShell from '../../components/SalesPageShell';
import {
  getInvoice,
  getInvoices,
  getPaymentGateways,
  reconcilePayments,
  recordManualPayment,
  refundPayment,
  startInvoicePayment,
  voidInvoice,
} from '../../api/salesApi';
import { invoiceStatus, INVOICE_SOURCE, isOpenInvoice } from '../invoiceLabels';
import {
  InvoiceDetailDialog,
  ManualPaymentDialog,
  PayOnlineDialog,
  RefundDialog,
  VoidInvoiceDialog,
} from '../components/InvoiceDialogs';

const money = (value) => formatMoneyExact(value);

// ✅ فاکتورها و پرداخت‌ها: فهرست، جزئیات، پرداخت دستی/آنلاین، استرداد، ابطال و تطبیق
const InvoiceListPage = () => {
  const { t } = useTranslation();
  const { can } = useAuth();
  const canManage = can('Invoices.Manage');
  const canMoney = can('Payments.Refund');

  const [rows, setRows] = useState([]);
  const [gateways, setGateways] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState({ status: 'open', search: '' });
  const [dialog, setDialog] = useState(null);
  const [detail, setDetail] = useState(null);
  const [detailLoading, setDetailLoading] = useState(false);
  const [detailError, setDetailError] = useState(null);
  const [message, setMessage] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    getInvoices({ status: filter.status || undefined, search: filter.search || undefined })
      .then((data) => active && setRows(data))
      .catch((err) => active && setError(err))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [filter, reloadKey]);

  useEffect(() => {
    getPaymentGateways().then(setGateways).catch(() => {});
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

  const openDetail = async (id) => {
    setDialog({ kind: 'detail' });
    setDetail(null);
    setDetailError(null);
    setDetailLoading(true);
    try {
      setDetail(await getInvoice(id));
    } catch (err) {
      setDetailError(err);
    } finally {
      setDetailLoading(false);
    }
  };

  return (
    <SalesPageShell
      title="فاکتورها و پرداخت‌ها"
      subtitle="صدور فاکتور از سفارش، پرداخت دستی و درگاه، تأیید مستقل، استرداد و تطبیق پرداخت‌های معلق"
      loading={loading && rows.length === 0}
      error={error}
      actions={
        <>
          <Button startIcon={<RefreshIcon />} onClick={() => reload()} disabled={loading}>{t('بازخوانی')}</Button>
          {can('Payments.View') && (
            <Button startIcon={<SyncIcon />} onClick={async () => {
              await reconcilePayments();
              reload('تطبیق انجام شد.');
            }}>
              {t('تطبیق پرداخت‌ها')}
            </Button>
          )}
        </>
      }
    >
      {message && <Alert severity={message.severity} onClose={() => setMessage(null)}>{message.text}</Alert>}

      <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2}>
        <TextField select label={t('وضعیت')} value={filter.status} onChange={(e) => changeFilter({ status: e.target.value })} sx={{ minWidth: 180 }}>
          <MenuItem value="open">{t('باز')}</MenuItem>
          <MenuItem value="">{t('همه')}</MenuItem>
          <MenuItem value="Paid">{t('پرداخت شده')}</MenuItem>
          <MenuItem value="Void">{t('ابطال شده')}</MenuItem>
        </TextField>
        <TextField label={t('جستجوی شماره‌ی فاکتور')} value={filter.search}
          onChange={(e) => changeFilter({ search: e.target.value })} sx={{ minWidth: 240 }} />
      </Stack>

      <Box sx={{ overflowX: 'auto' }}>
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>{t('شماره')}</TableCell>
              <TableCell>{t('سازمان')}</TableCell>
              <TableCell>{t('منبع')}</TableCell>
              <TableCell>{t('صدور / سررسید')}</TableCell>
              <TableCell>{t('مبلغ نهایی')}</TableCell>
              <TableCell>{t('پرداخت‌شده')}</TableCell>
              <TableCell>{t('وضعیت')}</TableCell>
              <TableCell>{t('عملیات')}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {rows.length === 0 && <TableRow><TableCell colSpan={8}>{t('فاکتوری یافت نشد.')}</TableCell></TableRow>}
            {rows.map((row) => {
              const status = invoiceStatus(row.status);
              const open = isOpenInvoice(row);
              return (
                <TableRow key={row.id}>
                  <TableCell>{row.number}</TableCell>
                  <TableCell>{row.tenantName}</TableCell>
                  <TableCell>{t(INVOICE_SOURCE[row.source] ?? row.source)}</TableCell>
                  <TableCell>
                    <Typography variant="body2">{formatDate(row.issueDate)}</Typography>
                    <Typography variant="caption" color="text.secondary">{formatDate(row.dueDate)}</Typography>
                  </TableCell>
                  <TableCell>{money(row.total, t)}</TableCell>
                  <TableCell>{money(row.paidAmount, t)}</TableCell>
                  <TableCell><Chip size="small" color={status.color} label={t(status.label)} /></TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap>
                      <Button size="small" onClick={() => openDetail(row.id)}>{t('جزئیات')}</Button>
                      {canMoney && open && (
                        <Button size="small" onClick={() => openDialog('manual', { invoice: row })}>{t('پرداخت دستی')}</Button>
                      )}
                      {open && (
                        <Button size="small" onClick={() => openDialog('pay', { invoice: row })}>{t('پرداخت آنلاین')}</Button>
                      )}
                      {canMoney && row.payments?.some((p) => p.status === 'Succeeded' || p.status === 'Refunded') && (
                        <Button size="small" color="warning" onClick={() => openDialog('refund', { invoice: row })}>{t('استرداد')}</Button>
                      )}
                      {canManage && open && (
                        <Button size="small" color="error" onClick={() => openDialog('void', { invoice: row })}>{t('ابطال')}</Button>
                      )}
                    </Stack>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </Box>

      <ManualPaymentDialog open={dialog?.kind === 'manual'} key={`ManualPaymentDialog-${dialog?.seq ?? 0}`} invoice={dialog?.invoice}
        onClose={() => setDialog(null)}
        onSave={async (payload) => {
          await recordManualPayment(dialog.invoice.id, payload);
          reload('پرداخت دستی ثبت شد.');
        }} />
      <PayOnlineDialog open={dialog?.kind === 'pay'} key={`PayOnlineDialog-${dialog?.seq ?? 0}`} invoice={dialog?.invoice} gateways={gateways}
        onClose={() => setDialog(null)}
        onPay={async (payload) => {
          const start = await startInvoicePayment(dialog.invoice.id, payload);
          window.location.assign(start.redirectUrl);
        }} />
      <RefundDialog open={dialog?.kind === 'refund'} key={`RefundDialog-${dialog?.seq ?? 0}`} invoice={dialog?.invoice}
        onClose={() => setDialog(null)}
        onSave={async ({ paymentId, ...payload }) => {
          await refundPayment(paymentId, payload);
          reload('استرداد ثبت شد.');
        }} />
      <VoidInvoiceDialog open={dialog?.kind === 'void'} key={`VoidInvoiceDialog-${dialog?.seq ?? 0}`} invoice={dialog?.invoice}
        onClose={() => setDialog(null)}
        onSave={async (payload) => {
          await voidInvoice(dialog.invoice.id, payload);
          reload('فاکتور ابطال شد.');
        }} />
      <InvoiceDetailDialog open={dialog?.kind === 'detail'} invoice={detail} loading={detailLoading}
        error={detailError} onClose={() => setDialog(null)} />
    </SalesPageShell>
  );
};

export default InvoiceListPage;
