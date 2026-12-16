import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Alert, FormControlLabel, Grid, InputAdornment, MenuItem, Switch, TextField, Typography } from '@mui/material';

import { AppJalaliDatePicker } from '@/components';
import { currencyName } from '@/utils';

import FormDialog from '../../components/FormDialog';
import { PARTNER_STATUSES, REVENUE_TYPES, revenueType, toApiDate } from '../partnerLabels';

// هر دیالوگ وقتی باز می‌شود با key تازه ساخته می‌شود (در صفحه‌ی جزئیات) تا وضعیت فرم از مقدار اولیه شروع شود.

const ReasonField = ({ value, onChange, required, label = 'دلیل' }) => {
  const { t } = useTranslation();
  return (
    <TextField fullWidth multiline minRows={2} required={required} label={t(label)} value={value} onChange={(e) => onChange(e.target.value)}
      helperText={t('در تاریخچه‌ی تغییرات این بازاریاب ثبت می‌شود.')} slotProps={{ htmlInput: { maxLength: 1000 } }} />
  );
};

// ---------- وضعیت ----------
export const StatusDialog = ({ open, partner, onClose, onSubmit }) => {
  const { t } = useTranslation();
  const [status, setStatus] = useState(partner?.status ?? 'Active');
  const [reason, setReason] = useState('');
  const needsReason = status === 'Suspended' || status === 'Inactive';

  return (
    <FormDialog open={open} title="تغییر وضعیت بازاریاب" onClose={onClose}
      disabled={status === partner?.status || (needsReason && !reason.trim())}
      onSubmit={() => onSubmit({ status, reason: reason.trim() || null })}>
      <TextField select fullWidth label={t('وضعیت')} value={status} onChange={(e) => setStatus(e.target.value)}>
        {PARTNER_STATUSES.map((s) => (
          <MenuItem key={s.id} value={s.id}>
            {t(s.label)}
          </MenuItem>
        ))}
      </TextField>
      <Alert severity="info">{t('فقط بازاریاب «فعال» می‌تواند وارد پنل شود. با تعلیق یا پایان همکاری، نشست‌های باز او هم بسته می‌شود.')}</Alert>
      <ReasonField value={reason} onChange={setReason} required={needsReason} />
    </FormDialog>
  );
};

// ---------- قرارداد ----------
// mode: create (نسخه‌ی تازه) | edit (ویرایش قرارداد فعال)
export const AgreementDialog = ({ open, mode, agreement, onClose, onSubmit }) => {
  const { t } = useTranslation();
  const [form, setForm] = useState(() => ({
    startDate: mode === 'create' ? null : agreement?.startDate,
    endDate: mode === 'create' ? null : agreement?.endDate ?? null,
    territory: mode === 'create' ? agreement?.territory ?? '' : agreement?.territory ?? '',
    terms: mode === 'create' ? '' : agreement?.terms ?? '',
    copyCurrentRules: true,
    reason: '',
  }));
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));

  const submit = () =>
    mode === 'create'
      ? onSubmit({
          startDate: toApiDate(form.startDate),
          endDate: toApiDate(form.endDate),
          territory: form.territory,
          terms: form.terms,
          copyCurrentRules: form.copyCurrentRules,
          reason: form.reason,
        })
      : onSubmit({ endDate: toApiDate(form.endDate), territory: form.territory, terms: form.terms, reason: form.reason });

  return (
    <FormDialog open={open} maxWidth="md" title={mode === 'create' ? 'قرارداد تازه (نسخه‌ی بعدی)' : 'ویرایش قرارداد فعال'}
      onClose={onClose} onSubmit={submit} disabled={mode === 'create' && !form.startDate}>
      {mode === 'create' && (
        <Alert severity="info">{t('قرارداد فعلی در تاریخ شروع قرارداد تازه پایان می‌یابد و نرخ‌های آن بسته می‌شوند. سوابق قبلی حذف نمی‌شوند.')}</Alert>
      )}
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 6 }}>
          {mode === 'create' ? (
            <AppJalaliDatePicker label="تاریخ شروع" value={form.startDate} onChange={set('startDate')} />
          ) : (
            <AppJalaliDatePicker label="تاریخ شروع" value={form.startDate} onChange={() => {}} disabled />
          )}
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <AppJalaliDatePicker label="تاریخ پایان (اختیاری)" value={form.endDate} onChange={set('endDate')} />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <TextField fullWidth label={t('محدوده‌ی فعالیت')} value={form.territory} onChange={(e) => set('territory')(e.target.value)}
            helperText={t('محدوده‌ی جغرافیایی یا صنعتی مجاز برای این همکار.')} />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <TextField fullWidth multiline minRows={3} label={t('شرایط قرارداد')} value={form.terms} onChange={(e) => set('terms')(e.target.value)} />
        </Grid>
        {mode === 'create' && (
          <Grid size={{ xs: 12 }}>
            <FormControlLabel
              control={<Switch checked={form.copyCurrentRules} onChange={(e) => set('copyCurrentRules')(e.target.checked)} />}
              label={t('نرخ‌های پورسانت فعلی کپی شوند (خاموش: نرخ‌های پیش‌فرض تنظیمات)')}
            />
          </Grid>
        )}
        <Grid size={{ xs: 12 }}>
          <ReasonField value={form.reason} onChange={set('reason')} label="توضیح (اختیاری)" />
        </Grid>
      </Grid>
    </FormDialog>
  );
};

// ---------- قانون پورسانت ----------
// mode: create (نسخه‌ی تازه از یک نوع درآمد) | edit (اصلاح قانون قفل‌نشده در همان نسخه)
export const RuleDialog = ({ open, mode, rule, presetType, onClose, onSubmit }) => {
  const { t } = useTranslation();
  const [form, setForm] = useState(() => ({
    revenueType: rule?.revenueType ?? presetType ?? 'Initial',
    ratePercent: rule?.ratePercent ?? '',
    fixedAmount: rule?.fixedAmount ?? '',
    renewalMonths: rule?.renewalMonths ?? 12,
    effectiveFrom: null,
    reason: '',
  }));
  const set = (key) => (value) => setForm((f) => ({ ...f, [key]: value }));
  const type = revenueType(form.revenueType);
  const isAmount = type.kind === 'amount';

  const valid =
    form.reason.trim() &&
    (isAmount
      ? form.fixedAmount !== '' && Number(form.fixedAmount) >= 0
      : form.ratePercent !== '' && Number(form.ratePercent) >= 0 && Number(form.ratePercent) <= 100) &&
    (!type.months || (Number(form.renewalMonths) >= 1 && Number(form.renewalMonths) <= 120));

  const submit = () => {
    const values = {
      ratePercent: isAmount ? null : Number(form.ratePercent),
      fixedAmount: isAmount ? Number(form.fixedAmount) : null,
      renewalMonths: type.months ? Number(form.renewalMonths) : null,
      reason: form.reason.trim(),
    };
    return mode === 'create'
      ? onSubmit({ ...values, revenueType: form.revenueType, effectiveFrom: toApiDate(form.effectiveFrom) })
      : onSubmit(values);
  };

  return (
    <FormDialog open={open} title={mode === 'create' ? 'نسخه‌ی تازه‌ی نرخ پورسانت' : 'اصلاح نرخ پورسانت'} onClose={onClose}
      onSubmit={submit} disabled={!valid}>
      <Alert severity="info">
        {mode === 'create'
          ? t('نرخ قبلیِ همین نوع در تاریخ شروع نرخ تازه بسته می‌شود؛ پورسانت‌های گذشته با نرخ قبلی می‌مانند.')
          : t('این اصلاح جایگزین همین نرخ می‌شود. نرخی که در محاسبه‌ی پورسانت استفاده شده قفل است و فقط نسخه‌ی تازه می‌گیرد.')}
      </Alert>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField select fullWidth label={t('نوع درآمد')} value={form.revenueType} disabled={mode === 'edit'}
            onChange={(e) => set('revenueType')(e.target.value)}>
            {REVENUE_TYPES.map((x) => (
              <MenuItem key={x.id} value={x.id}>
                {t(x.label)}
              </MenuItem>
            ))}
          </TextField>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          {isAmount ? (
            <TextField fullWidth type="number" label={t('مبلغ')} value={form.fixedAmount} onChange={(e) => set('fixedAmount')(e.target.value)}
              slotProps={{ htmlInput: { min: 0, step: 1 }, input: { endAdornment: <InputAdornment position="end">{currencyName()}</InputAdornment> } }} />
          ) : (
            <TextField fullWidth type="number" label={t('نرخ')} value={form.ratePercent} onChange={(e) => set('ratePercent')(e.target.value)}
              slotProps={{ htmlInput: { min: 0, max: 100, step: 0.01 }, input: { endAdornment: <InputAdornment position="end">{t('٪')}</InputAdornment> } }} />
          )}
        </Grid>
        {type.months && (
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField fullWidth type="number" label={t('مدت پورسانت تمدید')} value={form.renewalMonths}
              onChange={(e) => set('renewalMonths')(e.target.value)}
              slotProps={{ htmlInput: { min: 1, max: 120, step: 1 }, input: { endAdornment: <InputAdornment position="end">{t('ماه')}</InputAdornment> } }} />
          </Grid>
        )}
        {mode === 'create' && (
          <Grid size={{ xs: 12, md: 6 }}>
            <AppJalaliDatePicker label="معتبر از (خالی: همین حالا)" value={form.effectiveFrom} onChange={set('effectiveFrom')} />
          </Grid>
        )}
        <Grid size={{ xs: 12 }}>
          <ReasonField value={form.reason} onChange={set('reason')} required />
        </Grid>
      </Grid>
    </FormDialog>
  );
};

// ---------- کد معرفی تازه ----------
export const RegenerateCodeDialog = ({ open, onClose, onSubmit }) => {
  const { t } = useTranslation();
  const [reason, setReason] = useState('');
  return (
    <FormDialog open={open} title="ساخت کد معرفی تازه" submitLabel="ساخت کد تازه" onClose={onClose}
      onSubmit={() => onSubmit({ reason: reason.trim() || null })}>
      <Typography variant="body2">
        {t('کد فعلی غیرفعال می‌شود و لینک‌های قبلی دیگر به این بازاریاب منتسب نمی‌شوند. کد قبلی برای سابقه نگه داشته می‌شود.')}
      </Typography>
      <ReasonField value={reason} onChange={setReason} label="توضیح (اختیاری)" />
    </FormDialog>
  );
};
