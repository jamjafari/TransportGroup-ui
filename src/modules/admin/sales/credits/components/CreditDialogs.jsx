import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Box,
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
import { entryType, EXHAUSTION_POLICY, OPERATION_LABEL, SOURCE_LABEL } from '../creditLabels';

const toApiDate = (value) => (value ? new Date(value).toISOString() : undefined);

// ---------- بسته ----------

export const PackageDialog = ({ open, pkg, onClose, onSave }) => {
  const { t } = useTranslation();
  const editing = Boolean(pkg);
  const [reason, setReason] = useState('');
  const [form, setForm] = useState(() =>
    pkg
      ? {
          name: pkg.name,
          nameEn: pkg.nameEn ?? '',
          description: pkg.description ?? '',
          isActive: pkg.isActive,
          sortOrder: pkg.sortOrder,
        }
      : {
          code: '',
          name: '',
          nameEn: '',
          description: '',
          kind: 'Purchased',
          isActive: true,
          sortOrder: 0,
          credits: 100,
          price: 1000000,
          validityDays: 365,
          effectiveFrom: null,
          note: '',
        },
  );

  const submit = () =>
    onSave(
      editing
        ? {
            name: form.name,
            nameEn: form.nameEn || null,
            description: form.description || null,
            isActive: form.isActive,
            sortOrder: Number(form.sortOrder) || 0,
            reason: reason || null,
          }
        : {
            code: form.code,
            name: form.name,
            nameEn: form.nameEn || null,
            description: form.description || null,
            kind: form.kind,
            isActive: form.isActive,
            sortOrder: Number(form.sortOrder) || 0,
            firstVersion: {
              credits: Number(form.credits),
              price: Number(form.price) || 0,
              validityDays: Number(form.validityDays) || 0,
              effectiveFrom: toApiDate(form.effectiveFrom),
              note: form.note || null,
              reason: reason || null,
            },
          },
    );

  const isFree = !editing && (form.kind === 'Free' || form.kind === 'Subscription');

  return (
    <FormDialog open={open} title={editing ? 'ویرایش بسته' : 'بسته‌ی اعتبار تازه'} onClose={onClose} onSubmit={submit}>
      {!editing && (
        <TextField label={t('کد بسته')} value={form.code} onChange={(e) => setForm({ ...form, code: e.target.value })}
          helperText={t('پس از ثبت تغییر نمی‌کند (مثل basic-1000).')} required />
      )}
      <TextField label={t('نام')} value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} required />
      <TextField label={t('نام انگلیسی')} value={form.nameEn} onChange={(e) => setForm({ ...form, nameEn: e.target.value })} />
      <TextField label={t('توضیح')} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} multiline minRows={2} />
      {!editing && (
        <TextField select label={t('نوع بسته')} value={form.kind} onChange={(e) => setForm({ ...form, kind: e.target.value })}>
          <MenuItem value="Purchased">{t('خریداری')}</MenuItem>
          <MenuItem value="Negotiated">{t('توافقی (قیمت دستی در هر شارژ)')}</MenuItem>
          <MenuItem value="Free">{t('رایگان')}</MenuItem>
          <MenuItem value="Subscription">{t('همراه اشتراک')}</MenuItem>
        </TextField>
      )}
      {!editing && (
        <>
          <TextField label={t('تعداد اعتبار')} type="number" value={form.credits}
            onChange={(e) => setForm({ ...form, credits: e.target.value })} required />
          <TextField label={t('قیمت ({{unit}})', { unit: currencyName() })} type="number" value={form.price} disabled={isFree}
            onChange={(e) => setForm({ ...form, price: e.target.value })} />
          <TextField label={t('مدت اعتبار (روز؛ ۰ = بدون انقضا)')} type="number" value={form.validityDays}
            onChange={(e) => setForm({ ...form, validityDays: e.target.value })} />
          <AppJalaliDatePicker label={t('شروع اعتبار (خالی = امروز)')} value={form.effectiveFrom}
            onChange={(v) => setForm({ ...form, effectiveFrom: v })} />
        </>
      )}
      <Stack direction="row" spacing={2}>
        <TextField label={t('ترتیب نمایش')} type="number" value={form.sortOrder}
          onChange={(e) => setForm({ ...form, sortOrder: e.target.value })} fullWidth />
        <TextField select label={t('وضعیت')} value={form.isActive ? 'active' : 'inactive'}
          onChange={(e) => setForm({ ...form, isActive: e.target.value === 'active' })} fullWidth>
          <MenuItem value="active">{t('فعال')}</MenuItem>
          <MenuItem value="inactive">{t('غیرفعال')}</MenuItem>
        </TextField>
      </Stack>
      <TextField label={t('دلیل تغییر (برای تاریخچه)')} value={reason} onChange={(e) => setReason(e.target.value)} />
    </FormDialog>
  );
};

// ---------- نسخه‌ی بسته ----------

export const PackageVersionDialog = ({ open, pkg, onClose, onSave }) => {
  const { t } = useTranslation();
  const [form, setForm] = useState(() => {
    const current = pkg?.currentVersion;
    return {
      credits: current?.credits ?? 100,
      price: current?.price ?? 0,
      validityDays: current?.validityDays ?? 365,
      effectiveFrom: null,
      note: '',
      reason: '',
    };
  });

  return (
    <FormDialog open={open} title="نسخه‌ی تازه‌ی بسته" onClose={onClose}
      onSubmit={() => onSave({
        credits: Number(form.credits),
        price: Number(form.price) || 0,
        validityDays: Number(form.validityDays) || 0,
        effectiveFrom: toApiDate(form.effectiveFrom),
        note: form.note || null,
        reason: form.reason || null,
      })}>
      <Typography variant="body2" color="text.secondary">
        {t('نسخه‌ی فعلی: {{credits}} اعتبار با {{price}}. نسخه‌ی تازه از تاریخ انتخابی جای آن را می‌گیرد؛ سندهای قبلی تغییر نمی‌کنند.', {
          credits: formatNumber(pkg?.currentVersion?.credits ?? 0),
          price: formatMoneyExact(pkg?.currentVersion?.price ?? 0),
        })}
      </Typography>
      <TextField label={t('تعداد اعتبار')} type="number" value={form.credits}
        onChange={(e) => setForm({ ...form, credits: e.target.value })} required />
      <TextField label={t('قیمت ({{unit}})', { unit: currencyName() })} type="number" value={form.price}
        onChange={(e) => setForm({ ...form, price: e.target.value })} />
      <TextField label={t('مدت اعتبار (روز؛ ۰ = بدون انقضا)')} type="number" value={form.validityDays}
        onChange={(e) => setForm({ ...form, validityDays: e.target.value })} />
      <AppJalaliDatePicker label={t('شروع اعتبار')} value={form.effectiveFrom}
        onChange={(v) => setForm({ ...form, effectiveFrom: v })} />
      <TextField label={t('یادداشت')} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
      <TextField label={t('دلیل تغییر')} value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} />
    </FormDialog>
  );
};

// ---------- نرخ عملیات ----------

export const RateDialog = ({ open, operation, onClose, onSave }) => {
  const { t } = useTranslation();
  const [form, setForm] = useState(() => ({ credits: operation?.credits ?? 1, effectiveFrom: null, note: '', reason: '' }));

  if (!operation) return null;

  return (
    <FormDialog open={open} title="نرخ تازه‌ی عملیات" onClose={onClose}
      onSubmit={() => onSave({
        operationKey: operation.key,
        credits: Number(form.credits),
        effectiveFrom: toApiDate(form.effectiveFrom),
        note: form.note || null,
        reason: form.reason || null,
      })}>
      <Typography variant="body2" color="text.secondary">
        {t('{{name}} — نرخ فعلی {{credits}} اعتبار', {
          name: t(OPERATION_LABEL[operation.key] ?? operation.key),
          credits: formatNumber(operation.credits),
        })}
      </Typography>
      <TextField label={t('اعتبار هر عملیات')} type="number" value={form.credits}
        onChange={(e) => setForm({ ...form, credits: e.target.value })} required />
      <AppJalaliDatePicker label={t('شروع اعتبار (خالی = امروز)')} value={form.effectiveFrom}
        onChange={(v) => setForm({ ...form, effectiveFrom: v })} />
      <TextField label={t('یادداشت')} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
      <TextField label={t('دلیل تغییر')} value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} />
    </FormDialog>
  );
};

// ---------- قیمت سرویس‌دهنده ----------

export const ProviderPriceDialog = ({ open, onClose, onSave }) => {
  const { t } = useTranslation();
  const [form, setForm] = useState({
    providerKind: 'cloud', model: '', input: 0, output: 0, perRequest: 0, currency: 'USD', effectiveFrom: null, note: '', reason: '',
  });

  return (
    <FormDialog open={open} title="قیمت تازه‌ی مدل" onClose={onClose}
      onSubmit={() => onSave({
        providerKind: form.providerKind,
        model: form.model,
        inputPerMillionTokens: Number(form.input) || 0,
        outputPerMillionTokens: Number(form.output) || 0,
        perRequest: Number(form.perRequest) || 0,
        currency: form.currency,
        effectiveFrom: toApiDate(form.effectiveFrom),
        note: form.note || null,
        reason: form.reason || null,
      })}>
      <Stack direction="row" spacing={2}>
        <TextField select label={t('نوع')} value={form.providerKind} onChange={(e) => setForm({ ...form, providerKind: e.target.value })} fullWidth>
          <MenuItem value="cloud">{t('ابری')}</MenuItem>
          <MenuItem value="local">{t('محلی')}</MenuItem>
        </TextField>
        <TextField label={t('مدل')} value={form.model} onChange={(e) => setForm({ ...form, model: e.target.value })} fullWidth required />
      </Stack>
      <Stack direction="row" spacing={2}>
        <TextField label={t('قیمت ورودی هر میلیون توکن')} type="number" value={form.input}
          onChange={(e) => setForm({ ...form, input: e.target.value })} fullWidth />
        <TextField label={t('قیمت خروجی هر میلیون توکن')} type="number" value={form.output}
          onChange={(e) => setForm({ ...form, output: e.target.value })} fullWidth />
      </Stack>
      <Stack direction="row" spacing={2}>
        <TextField label={t('هزینه‌ی هر درخواست')} type="number" value={form.perRequest}
          onChange={(e) => setForm({ ...form, perRequest: e.target.value })} fullWidth />
        <TextField label={t('ارز')} value={form.currency} onChange={(e) => setForm({ ...form, currency: e.target.value })} fullWidth />
      </Stack>
      <AppJalaliDatePicker label={t('شروع اعتبار (خالی = امروز)')} value={form.effectiveFrom}
        onChange={(v) => setForm({ ...form, effectiveFrom: v })} />
      <TextField label={t('یادداشت')} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
      <TextField label={t('دلیل تغییر')} value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} />
    </FormDialog>
  );
};

// ---------- شارژ بسته برای سازمان ----------

export const GrantPackageDialog = ({ open, account, packages, onClose, onSave }) => {
  const { t } = useTranslation();
  const [form, setForm] = useState(() => ({ packageId: packages?.[0]?.id ?? '', price: '', credits: '', validityDays: '', note: '', reason: '' }));

  const selected = packages?.find((p) => p.id === Number(form.packageId));

  return (
    <FormDialog open={open} title="شارژ بسته برای سازمان" onClose={onClose}
      onSubmit={() => onSave({
        packageId: Number(form.packageId),
        price: form.price === '' ? null : Number(form.price),
        credits: form.credits === '' ? null : Number(form.credits),
        validityDays: form.validityDays === '' ? null : Number(form.validityDays),
        note: form.note || null,
        reason: form.reason || null,
      })}>
      <Typography variant="body2" color="text.secondary">
        {t('سازمان: {{name}} — مانده: {{balance}} اعتبار', {
          name: account?.tenantName, balance: formatNumber(account?.balance ?? 0),
        })}
      </Typography>
      <TextField select label={t('بسته')} value={form.packageId} onChange={(e) => setForm({ ...form, packageId: e.target.value })} required>
        {(packages ?? []).map((p) => (
          <MenuItem key={p.id} value={p.id}>
            {p.name} — {formatNumber(p.currentVersion?.credits ?? 0)} {t('اعتبار')} — {formatMoneyExact(p.currentVersion?.price ?? 0)}
          </MenuItem>
        ))}
      </TextField>
      {selected?.kind === 'Negotiated' && (
        <TextField label={t('قیمت توافقی ({{unit}})', { unit: currencyName() })} type="number" value={form.price}
          onChange={(e) => setForm({ ...form, price: e.target.value })} required />
      )}
      <Stack direction="row" spacing={2}>
        <TextField label={t('اعتبار (اختیاری)')} type="number" value={form.credits}
          onChange={(e) => setForm({ ...form, credits: e.target.value })} fullWidth
          helperText={selected ? t('پیش‌فرض بسته: {{n}}', { n: formatNumber(selected.currentVersion?.credits ?? 0) }) : ''} />
        <TextField label={t('مدت اعتبار روز (اختیاری)')} type="number" value={form.validityDays}
          onChange={(e) => setForm({ ...form, validityDays: e.target.value })} fullWidth />
      </Stack>
      <TextField label={t('یادداشت')} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
      <TextField label={t('دلیل / مرجع پرداخت')} value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} />
      <Typography variant="caption" color="text.secondary">
        {t('ثبت خرید اعتبار است؛ فاکتور و پرداخت آنلاین در فاز ۷ اضافه می‌شود.')}
      </Typography>
    </FormDialog>
  );
};

// ---------- اصلاح اعتبار ----------

export const AdjustCreditsDialog = ({ open, account, onClose, onSave }) => {
  const { t } = useTranslation();
  const [form, setForm] = useState({ credits: '', unitValue: '', reason: '', note: '' });

  return (
    <FormDialog open={open} title="اصلاح اعتبار" onClose={onClose}
      onSubmit={() => onSave({
        credits: Number(form.credits),
        unitValueToman: form.unitValue === '' ? null : Number(form.unitValue),
        reason: form.reason,
        note: form.note || null,
      })} disabled={!form.credits || !form.reason}>
      <Typography variant="body2" color="text.secondary">
        {t('سازمان: {{name}} — مانده: {{balance}} اعتبار (مقدار منفی، مانده را کم می‌کند)', {
          name: account?.tenantName, balance: formatNumber(account?.balance ?? 0),
        })}
      </Typography>
      <TextField label={t('مقدار اعتبار (+/-)')} type="number" value={form.credits}
        onChange={(e) => setForm({ ...form, credits: e.target.value })} required />
      <TextField label={t('ارزش هر اعتبار ({{unit}}؛ اختیاری)', { unit: currencyName() })} type="number" value={form.unitValue}
        onChange={(e) => setForm({ ...form, unitValue: e.target.value })} />
      <TextField label={t('دلیل (اجباری)')} value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })} required />
      <TextField label={t('یادداشت')} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} />
    </FormDialog>
  );
};

// ---------- جزئیات حساب ----------

export const AccountDetailDialog = ({ open, detail, loading, error, onClose }) => {
  const { t } = useTranslation();
  const summary = detail?.summary;
  const ledger = detail?.ledger ?? [];

  return (
    <FormDialog open={open} title={summary ? `اعتبار ${summary.tenantName}` : 'اعتبار سازمان'} onClose={onClose}
      onSubmit={async () => {}} submitLabel="بستن" maxWidth="md">
      {loading && <Typography variant="body2" color="text.secondary">{t('در حال بارگذاری…')}</Typography>}
      {error && <Typography variant="body2" color="error">{error.message}</Typography>}
      {summary && (
        <Stack spacing={2}>
          <Stack direction="row" spacing={3} flexWrap="wrap" useFlexGap>
            <Box><Typography variant="caption" color="text.secondary">{t('مانده')}</Typography><Typography variant="h6">{formatNumber(summary.balance)}</Typography></Box>
            <Box><Typography variant="caption" color="text.secondary">{t('مصرف این ماه')}</Typography><Typography variant="h6">{formatNumber(summary.usedThisMonth)}</Typography></Box>
            <Box><Typography variant="caption" color="text.secondary">{t('شارژ این ماه')}</Typography><Typography variant="h6">{formatNumber(summary.grantThisMonth)}</Typography></Box>
            <Box><Typography variant="caption" color="text.secondary">{t('نزدیک‌ترین انقضا')}</Typography><Typography variant="h6">{summary.nextExpiryAt ? formatDate(summary.nextExpiryAt) : '—'}</Typography></Box>
            <Box><Typography variant="caption" color="text.secondary">{t('سیاست اتمام')}</Typography><Typography variant="h6">{t(EXHAUSTION_POLICY[summary.exhaustionPolicy]?.label ?? summary.exhaustionPolicy)}</Typography></Box>
          </Stack>

          <Divider />
          <Typography variant="subtitle2">{t('سبدهای اعتبار')}</Typography>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>{t('منبع')}</TableCell>
                <TableCell>{t('مانده')}</TableCell>
                <TableCell>{t('ارزش هر اعتبار')}</TableCell>
                <TableCell>{t('انقضا')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {summary.buckets.length === 0 && <TableRow><TableCell colSpan={4}>{t('سبدی ندارد.')}</TableCell></TableRow>}
              {summary.buckets.map((b) => (
                <TableRow key={b.id}>
                  <TableCell>{b.packageName || t(SOURCE_LABEL[b.source] ?? b.source)}</TableCell>
                  <TableCell>{formatNumber(b.remainingCredits)}</TableCell>
                  <TableCell>{formatMoneyExact(b.unitValueToman)}</TableCell>
                  <TableCell>{b.expiresAt ? formatDate(b.expiresAt) : t('بدون انقضا')}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>

          <Divider />
          <Typography variant="subtitle2">{t('دفترکل (آخرین ۲۰۰ ردیف)')}</Typography>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>{t('تاریخ')}</TableCell>
                <TableCell>{t('نوع')}</TableCell>
                <TableCell>{t('اعتبار')}</TableCell>
                <TableCell>{t('مانده بعد')}</TableCell>
                <TableCell>{t('یادداشت')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {ledger.length === 0 && <TableRow><TableCell colSpan={5}>{t('ردیفی ثبت نشده است.')}</TableCell></TableRow>}
              {ledger.map((row) => {
                const type = entryType(row.entryType);
                return (
                  <TableRow key={row.id}>
                    <TableCell>{formatDate(row.createdAt)}</TableCell>
                    <TableCell><Chip size="small" color={type.color} label={t(type.label)} /></TableCell>
                    <TableCell>{formatNumber(row.credits)}</TableCell>
                    <TableCell>{formatNumber(row.balanceAfter)}</TableCell>
                    <TableCell>{row.note || row.operationKey || '—'}</TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Stack>
      )}
    </FormDialog>
  );
};
