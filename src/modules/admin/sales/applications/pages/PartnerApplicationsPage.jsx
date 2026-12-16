import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Alert,
  Button,
  Chip,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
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

import { useAuth } from '@/hooks';
import { formatDate } from '@/utils';

import SalesPageShell from '../../components/SalesPageShell';
import {
  approvePartnerApplication,
  getPartnerApplication,
  getPartnerApplications,
  rejectPartnerApplication,
} from '../../api/salesApi';

const STATUS_LABEL = { Pending: 'در انتظار بررسی', Approved: 'تأیید شده', Rejected: 'رد شده' };
const STATUS_COLOR = { Pending: 'warning', Approved: 'success', Rejected: 'error' };
const TYPE_LABEL = { Referral: 'معرف', SalesAgent: 'نماینده فروش', Reseller: 'بازفروشنده' };

// ✅ فاز ۱۱: صف بررسی درخواست‌های همکاری؛ تأیید، بازاریاب و حساب ورود را می‌سازد
const PartnerApplicationsPage = () => {
  const { t } = useTranslation();
  const { can } = useAuth();
  const canReview = can('SalesPartners.Create');

  const [status, setStatus] = useState('Pending');
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  const [detail, setDetail] = useState(null);
  const [mode, setMode] = useState('view');
  const [note, setNote] = useState('');
  const [startDate, setStartDate] = useState('');
  const [reason, setReason] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    let active = true;
    getPartnerApplications(status ? { status } : undefined)
      .then((data) => active && setRows(data))
      .catch((err) => active && setError(err))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [status, reloadKey]);

  const reload = () => {
    setLoading(true);
    setError(null);
    setReloadKey((k) => k + 1);
  };

  const changeStatus = (value) => {
    setLoading(true);
    setError(null);
    setStatus(value);
  };

  const open = async (id) => {
    setError(null);
    setMode('view');
    setNote('');
    setStartDate('');
    setReason('');
    try {
      setDetail(await getPartnerApplication(id));
    } catch (err) {
      setError(err);
    }
  };

  const approve = async () => {
    setBusy(true);
    setError(null);
    try {
      await approvePartnerApplication(detail.id, {
        agreementStartDate: startDate || null,
        note: note || null,
      });
      setDetail(null);
      setMessage({ severity: 'success', text: t('درخواست تأیید شد و حساب بازاریاب ساخته شد.') });
      reload();
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  const reject = async () => {
    setBusy(true);
    setError(null);
    try {
      await rejectPartnerApplication(detail.id, { reason });
      setDetail(null);
      setMessage({ severity: 'info', text: t('درخواست همکاری رد شد.') });
      reload();
    } catch (err) {
      setError(err);
    } finally {
      setBusy(false);
    }
  };

  const field = (label, value) => (
    <Stack direction="row" spacing={1} sx={{ fontSize: 14 }}>
      <Typography variant="body2" color="text.secondary" sx={{ minWidth: 140 }}>{label}</Typography>
      <Typography variant="body2">{value || '—'}</Typography>
    </Stack>
  );

  return (
    <SalesPageShell
      title="درخواست‌های همکاری"
      subtitle="درخواست‌های ثبت‌شده از سایت عمومی؛ تأیید، حساب بازاریاب، قرارداد و کد معرفی را یک‌جا می‌سازد."
      loading={loading}
      error={error}
      actions={<Button startIcon={<RefreshIcon />} onClick={reload} disabled={loading}>{t('بازخوانی')}</Button>}
    >
      {message && <Alert severity={message.severity} onClose={() => setMessage(null)}>{message.text}</Alert>}

      <Stack direction="row" spacing={2} alignItems="center">
        <TextField select size="small" label={t('وضعیت')} value={status} onChange={(e) => changeStatus(e.target.value)} sx={{ minWidth: 180 }}>
          <MenuItem value="">{t('همه')}</MenuItem>
          <MenuItem value="Pending">{t('در انتظار بررسی')}</MenuItem>
          <MenuItem value="Approved">{t('تأیید شده')}</MenuItem>
          <MenuItem value="Rejected">{t('رد شده')}</MenuItem>
        </TextField>
        <Typography variant="caption" color="text.secondary">
          {t('فقط کاربران دارای مجوز «ثبت بازاریاب» می‌توانند تأیید یا رد کنند.')}
        </Typography>
      </Stack>

      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>{t('کد')}</TableCell>
            <TableCell>{t('نام')}</TableCell>
            <TableCell>{t('شرکت')}</TableCell>
            <TableCell>{t('تماس')}</TableCell>
            <TableCell>{t('نوع')}</TableCell>
            <TableCell>{t('شهر')}</TableCell>
            <TableCell>{t('تاریخ ارسال درخواست')}</TableCell>
            <TableCell>{t('وضعیت')}</TableCell>
            <TableCell />
          </TableRow>
        </TableHead>
        <TableBody>
          {rows.length === 0 && (
            <TableRow><TableCell colSpan={9}>{t('درخواستی با این وضعیت نیست.')}</TableCell></TableRow>
          )}
          {rows.map((row) => (
            <TableRow key={row.id} hover>
              <TableCell sx={{ fontFamily: 'monospace' }}>{row.code}</TableCell>
              <TableCell>{row.fullName}</TableCell>
              <TableCell>{row.companyName || '—'}</TableCell>
              <TableCell>{row.phone}</TableCell>
              <TableCell>{t(TYPE_LABEL[row.partnerType] ?? row.partnerType)}</TableCell>
              <TableCell>{row.city || '—'}</TableCell>
              <TableCell>{formatDate(row.createdAt)}</TableCell>
              <TableCell><Chip size="small" label={t(STATUS_LABEL[row.status] ?? row.status)} color={STATUS_COLOR[row.status] ?? 'default'} /></TableCell>
              <TableCell>
                <Button size="small" onClick={() => open(row.id)}>{t('مشاهده')}</Button>
              </TableCell>
            </TableRow>
          ))}
        </TableBody>
      </Table>

      <Dialog open={!!detail} onClose={() => !busy && setDetail(null)} fullWidth maxWidth="sm">
        <DialogTitle>
          {mode === 'approve' ? t('تأیید درخواست همکاری')
            : mode === 'reject' ? t('رد درخواست همکاری')
              : `${t('درخواست')} ${detail?.code ?? ''}`}
        </DialogTitle>
        <DialogContent dividers>
          {detail && mode === 'view' && (
            <Stack spacing={1}>
              {field(t('نام'), detail.fullName)}
              {field(t('شرکت'), detail.companyName)}
              {field(t('کد/شناسه ملی'), detail.nationalId)}
              {field(t('تماس'), detail.phone)}
              {field(t('ایمیل'), detail.email)}
              {field(t('شهر / منطقه'), [detail.city, detail.region].filter(Boolean).join(' — '))}
              {field(t('نوع همکاری'), t(TYPE_LABEL[detail.partnerType] ?? detail.partnerType))}
              {field(t('نام کاربری'), detail.userName)}
              {field(t('مخاطب'), detail.audience)}
              {field(t('تجربه'), detail.experience)}
              {field(t('توضیحات'), detail.note)}
              {field(t('تاریخ ارسال درخواست'), formatDate(detail.createdAt))}
              {field(t('وضعیت'), t(STATUS_LABEL[detail.status] ?? detail.status))}
              {detail.reviewedAt && field(t('تاریخ بررسی'), `${formatDate(detail.reviewedAt)} — ${detail.reviewedByName ?? ''}`)}
              {detail.reviewNote && field(t('یادداشت بررسی'), detail.reviewNote)}
              {detail.partnerName && field(t('بازاریاب ساخته‌شده'), detail.partnerName)}
            </Stack>
          )}

          {detail && mode === 'approve' && (
            <Stack spacing={2}>
              <Typography variant="body2" color="text.secondary">
                {t('با تأیید، کاربر و بازاریاب فعال، قرارداد نسخه‌ی ۱ با نرخ‌های پیش‌فرض تنظیمات و کد معرفی ساخته می‌شود.')}
              </Typography>
              <TextField type="date" label={t('تاریخ شروع قرارداد (خالی = امروز)')} value={startDate}
                onChange={(e) => setStartDate(e.target.value)} InputLabelProps={{ shrink: true }} />
              <TextField label={t('یادداشت تأیید (اختیاری)')} value={note} onChange={(e) => setNote(e.target.value)}
                multiline minRows={2} />
              <Alert severity="info">
                {t('متقاضی با همان نام کاربری و رمزی که انتخاب کرده وارد می‌شود.')}
              </Alert>
            </Stack>
          )}

          {detail && mode === 'reject' && (
            <Stack spacing={2}>
              <TextField required label={t('دلیل رد درخواست')} value={reason} onChange={(e) => setReason(e.target.value)}
                multiline minRows={3} helperText={t('این متن در صفحه‌ی پیگیری متقاضی نمایش داده می‌شود.')} />
            </Stack>
          )}
        </DialogContent>
        <DialogActions>
          {mode === 'view' && detail?.status === 'Pending' && canReview && (
            <>
              <Button color="error" onClick={() => setMode('reject')}>{t('رد')}</Button>
              <Button variant="contained" onClick={() => setMode('approve')}>{t('تأیید')}</Button>
            </>
          )}
          {mode === 'approve' && (
            <>
              <Button onClick={() => setMode('view')} disabled={busy}>{t('بازگشت')}</Button>
              <Button variant="contained" onClick={approve} disabled={busy}>{t('تأیید و ساخت حساب')}</Button>
            </>
          )}
          {mode === 'reject' && (
            <>
              <Button onClick={() => setMode('view')} disabled={busy}>{t('بازگشت')}</Button>
              <Button color="error" variant="contained" onClick={reject} disabled={busy || reason.trim().length < 3}>
                {t('ثبت رد')}
              </Button>
            </>
          )}
          {mode === 'view' && (
            <Button onClick={() => setDetail(null)}>{t('بستن')}</Button>
          )}
        </DialogActions>
      </Dialog>
    </SalesPageShell>
  );
};

export default PartnerApplicationsPage;
