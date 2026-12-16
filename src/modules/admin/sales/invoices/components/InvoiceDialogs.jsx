import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import PictureAsPdfIcon from '@mui/icons-material/PictureAsPdf';

import {
  Button,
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

import { AppJalaliDatePicker } from '@/components';
import { currencyName, formatDate, formatMoneyExact, formatNumber } from '@/utils';

import FormDialog from '../../components/FormDialog';
import { invoiceStatus, LINE_KIND, paymentStatus, PAYMENT_METHOD } from '../invoiceLabels';
import { downloadInvoicePdf } from '../invoicePdf';

const money = (value) => formatMoneyExact(value);

export const ManualPaymentDialog = ({ open, invoice, onClose, onSave }) => {
  const { t } = useTranslation();
  const [form, setForm] = useState(() => ({
    amount: invoice ? invoice.total - invoice.paidAmount : 0,
    trackingNumber: '',
    paidAt: null,
    note: '',
  }));

  return (
    <FormDialog open={open} title="ثبت پرداخت دستی" onClose={onClose}
      disabled={!form.amount || !form.trackingNumber}
      onSubmit={() => onSave({
        amount: Number(form.amount),
        trackingNumber: form.trackingNumber,
        paidAt: form.paidAt ? new Date(form.paidAt).toISOString() : null,
        note: form.note || null,
      })}>
      <Typography variant="body2" color="text.secondary">
        {t('فاکتور {{number}} — مانده: {{remaining}}', {
          number: invoice?.number,
          remaining: formatMoneyExact((invoice?.total ?? 0) - (invoice?.paidAmount ?? 0)),
        })}
      </Typography>
      <TextField label={t('مبلغ واریز ({{unit}})', { unit: currencyName() })} type="number" value={form.amount}
        onChange={(e) => setForm({ ...form, amount: e.target.value })} required />
      <TextField label={t('شماره‌ی پیگیری بانکی')} value={form.trackingNumber}
        onChange={(e) => setForm({ ...form, trackingNumber: e.target.value })} required />
      <AppJalaliDatePicker label={t('تاریخ واریز (خالی = امروز)')} value={form.paidAt}
        onChange={(v) => setForm({ ...form, paidAt: v })} />
      <TextField label={t('یادداشت / مرجع')} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
      <Typography variant="caption" color="text.secondary">
        {t('پرداخت فقط پس از تأیید شما ثبت می‌شود و فاکتور را (در صورت کامل بودن) پرداخت‌شده می‌کند.')}
      </Typography>
    </FormDialog>
  );
};

export const PayOnlineDialog = ({ open, invoice, gateways, onClose, onPay }) => {
  const { t } = useTranslation();
  const usable = (gateways ?? []).filter((g) => g.enabled && g.configured);
  const [gateway, setGateway] = useState(() => usable[0]?.name ?? '');

  return (
    <FormDialog open={open} title="پرداخت آنلاین" onClose={onClose}
      disabled={!gateway}
      submitLabel="انتقال به درگاه"
      onSubmit={() => onPay({ gateway })}>
      <Typography variant="body2" color="text.secondary">
        {t('فاکتور {{number}} — مبلغ قابل پرداخت: {{remaining}}', {
          number: invoice?.number,
          remaining: formatMoneyExact((invoice?.total ?? 0) - (invoice?.paidAmount ?? 0)),
        })}
      </Typography>
      {usable.length === 0 && (
        <Typography variant="body2" color="warning.main">
          {t('هیچ درگاه فعال و پیکربندی‌شده‌ای وجود ندارد.')}
        </Typography>
      )}
      <TextField select label={t('درگاه')} value={gateway} onChange={(e) => setGateway(e.target.value)}>
        {usable.map((g) => <MenuItem key={g.name} value={g.name}>{t(PAYMENT_METHOD[g.name] ?? g.name)}</MenuItem>)}
      </TextField>
      <Typography variant="caption" color="text.secondary">
        {t('پس از بازگشت از درگاه، پرداخت به‌صورت مستقل از سرور تأیید می‌شود.')}
      </Typography>
    </FormDialog>
  );
};

export const RefundDialog = ({ open, invoice, onClose, onSave }) => {
  const { t } = useTranslation();
  const payments = (invoice?.payments ?? []).filter((p) => p.status === 'Succeeded' || p.status === 'Refunded');
  const [form, setForm] = useState(() => ({
    paymentId: payments[0]?.id ?? '',
    amount: '',
    reason: '',
    reference: '',
  }));
  const selected = payments.find((p) => p.id === Number(form.paymentId));

  return (
    <FormDialog open={open} title="استرداد پرداخت" onClose={onClose}
      disabled={!form.paymentId || !form.amount || !form.reason}
      onSubmit={() => onSave({
        paymentId: Number(form.paymentId),
        amount: Number(form.amount),
        reason: form.reason,
        reference: form.reference || null,
      })}>
      <TextField select label={t('پرداخت')} value={form.paymentId} onChange={(e) => setForm({ ...form, paymentId: e.target.value })}>
        {payments.map((p) => (
          <MenuItem key={p.id} value={p.id}>
            {t(PAYMENT_METHOD[p.method] ?? p.method)} — {money(p.amount, t)} — {formatDate(p.paidAt)}
          </MenuItem>
        ))}
      </TextField>
      <TextField label={t('مبلغ استرداد ({{unit}})', { unit: currencyName() })} type="number" value={form.amount}
        onChange={(e) => setForm({ ...form, amount: e.target.value })}
        helperText={selected ? t('حداکثر: {{n}}', { n: formatMoneyExact(selected.amount) }) : ''} required />
      <TextField label={t('دلیل استرداد')} value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} required />
      <TextField label={t('مرجع / شماره‌ی تراکنش')} value={form.reference} onChange={(e) => setForm({ ...form, reference: e.target.value })} />
      <Typography variant="caption" color="text.secondary">
        {t('استرداد، اشتراک را خودکار لغو نمی‌کند؛ سند پرداخت و فاکتور برای حسابرسی باقی می‌مانند.')}
      </Typography>
    </FormDialog>
  );
};

export const VoidInvoiceDialog = ({ open, invoice, onClose, onSave }) => {
  const { t } = useTranslation();
  const [reason, setReason] = useState('');
  return (
    <FormDialog open={open} title="ابطال فاکتور" onClose={onClose} disabled={!reason}
      onSubmit={() => onSave({ reason })}>
      <Typography variant="body2" color="text.secondary">
        {t('فاکتور {{number}} برای {{tenant}}', { number: invoice?.number, tenant: invoice?.tenantName })}
      </Typography>
      <TextField label={t('دلیل ابطال')} value={reason} onChange={(e) => setReason(e.target.value)} required />
      <Typography variant="caption" color="text.secondary">
        {t('فاکتور دارای پرداخت تأییدشده ابطال نمی‌شود؛ ابتدا استرداد ثبت کنید.')}
      </Typography>
    </FormDialog>
  );
};

export const InvoiceDetailDialog = ({ open, invoice, loading, error, onClose }) => {
  const { t } = useTranslation();
  const status = invoiceStatus(invoice?.status);

  return (
    <FormDialog open={open} title={invoice ? `فاکتور ${invoice.number}` : 'فاکتور'} onClose={onClose}
      onSubmit={async () => {}} submitLabel="بستن" maxWidth="md">
      {loading && <Typography variant="body2" color="text.secondary">{t('در حال بارگذاری…')}</Typography>}
      {error && <Typography variant="body2" color="error">{error.message}</Typography>}
      {invoice && (
        <Stack spacing={2}>
          <Stack direction="row" spacing={2} flexWrap="wrap" useFlexGap alignItems="center">
            <Chip size="small" color={status.color} label={t(status.label)} />
            <Typography variant="body2">{t('سازمان')}: {invoice.tenantName}</Typography>
            <Typography variant="body2">{t('صدور')}: {formatDate(invoice.issueDate)}</Typography>
            <Typography variant="body2">{t('سررسید')}: {formatDate(invoice.dueDate)}</Typography>
            <Button size="small" variant="outlined" startIcon={<PictureAsPdfIcon />} sx={{ marginInlineStart: 'auto' }}
              onClick={() => downloadInvoicePdf(invoice)}>
              {t('دانلود PDF')}
            </Button>
          </Stack>

          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>{t('شرح')}</TableCell>
                <TableCell>{t('نوع')}</TableCell>
                <TableCell>{t('تعداد')}</TableCell>
                <TableCell>{t('مبلغ واحد')}</TableCell>
                <TableCell>{t('مبلغ')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {invoice.lines.map((line) => (
                <TableRow key={line.id}>
                  <TableCell>{line.description}</TableCell>
                  <TableCell>{t(LINE_KIND[line.kind] ?? line.kind)}</TableCell>
                  <TableCell>{formatNumber(line.quantity)}</TableCell>
                  <TableCell>{money(line.unitPrice, t)}</TableCell>
                  <TableCell>{money(line.amount, t)}</TableCell>
                </TableRow>
              ))}
              <TableRow>
                <TableCell colSpan={4}>{t('جمع')}</TableCell>
                <TableCell>{money(invoice.subtotal, t)}</TableCell>
              </TableRow>
              {invoice.discountAmount > 0 && (
                <TableRow><TableCell colSpan={4}>{t('تخفیف')}</TableCell><TableCell>-{money(invoice.discountAmount, t)}</TableCell></TableRow>
              )}
              {invoice.vatAmount > 0 && (
                <TableRow><TableCell colSpan={4}>{t('مالیات')}</TableCell><TableCell>{money(invoice.vatAmount, t)}</TableCell></TableRow>
              )}
              <TableRow>
                <TableCell colSpan={4}><strong>{t('مبلغ نهایی')}</strong></TableCell>
                <TableCell><strong>{money(invoice.total, t)}</strong></TableCell>
              </TableRow>
              <TableRow>
                <TableCell colSpan={4}>{t('پرداخت‌شده')}</TableCell>
                <TableCell>{money(invoice.paidAmount, t)}</TableCell>
              </TableRow>
            </TableBody>
          </Table>

          <Divider />
          <Typography variant="subtitle2">{t('پرداخت‌ها')}</Typography>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>{t('روش')}</TableCell>
                <TableCell>{t('وضعیت')}</TableCell>
                <TableCell>{t('مبلغ')}</TableCell>
                <TableCell>{t('تاریخ')}</TableCell>
                <TableCell>{t('مرجع')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {invoice.payments.length === 0 && <TableRow><TableCell colSpan={5}>{t('پرداختی ثبت نشده است.')}</TableCell></TableRow>}
              {invoice.payments.map((payment) => {
                const ps = paymentStatus(payment.status);
                return (
                  <TableRow key={payment.id}>
                    <TableCell>{t(PAYMENT_METHOD[payment.method] ?? payment.method)}</TableCell>
                    <TableCell><Chip size="small" color={ps.color} label={t(ps.label)} /></TableCell>
                    <TableCell>{money(payment.amount, t)}</TableCell>
                    <TableCell>{payment.paidAt ? formatDate(payment.paidAt) : '—'}</TableCell>
                    <TableCell>{payment.referenceNumber || payment.gatewayRefId || payment.trackingNumber || '—'}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>

          {invoice.refunds?.length > 0 && (
            <>
              <Divider />
              <Typography variant="subtitle2">{t('استردادها')}</Typography>
              <Table size="small">
                <TableBody>
                  {invoice.refunds.map((refund) => (
                    <TableRow key={refund.id}>
                      <TableCell>{formatDate(refund.refundedAt)}</TableCell>
                      <TableCell>{money(refund.amount, t)}</TableCell>
                      <TableCell>{refund.reason}</TableCell>
                      <TableCell>{refund.reference || '—'}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </>
          )}
        </Stack>
      )}
    </FormDialog>
  );
};
