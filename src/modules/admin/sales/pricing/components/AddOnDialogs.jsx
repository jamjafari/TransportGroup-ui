import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Alert, Grid, InputAdornment, MenuItem, TextField } from '@mui/material';

import { AppJalaliDatePicker } from '@/components';
import { currencyName } from '@/utils';

import FormDialog from '../../components/FormDialog';
import { toApiDate } from '../../partners/partnerLabels';
import { ADD_ON_KINDS } from '../pricingLabels';

// ✅ افزونه‌ی تازه: نوع (تعیین‌کننده‌ی کد ثابت)، نام و قیمت اول
export const AddOnDialog = ({ open, addOn, onClose, onSubmit }) => {
  const { t } = useTranslation();
  const editing = !!addOn;
  const [form, setForm] = useState({
    kind: addOn?.kind ?? 'VehicleRequests',
    name: addOn?.name ?? '',
    nameEn: addOn?.nameEn ?? '',
    description: addOn?.description ?? '',
    isActive: addOn?.isActive ?? true,
    sortOrder: addOn?.sortOrder ?? 0,
    monthlyPrice: '',
    includedQuota: '',
    includedCredits: 0,
    reason: '',
  });
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));
  const kind = ADD_ON_KINDS.find((k) => k.id === form.kind);
  const valid = form.name.trim() && (editing || (form.monthlyPrice !== '' && Number(form.monthlyPrice) >= 0));

  const submit = () =>
    onSubmit(
      editing
        ? {
            name: form.name.trim(), nameEn: form.nameEn || null, description: form.description || null,
            isActive: form.isActive, sortOrder: Number(form.sortOrder), reason: form.reason.trim() || null,
          }
        : {
            kind: form.kind, name: form.name.trim(), nameEn: form.nameEn || null, description: form.description || null,
            isActive: form.isActive, sortOrder: Number(form.sortOrder),
            firstPrice: {
              monthlyPrice: Number(form.monthlyPrice),
              includedQuota: form.includedQuota || null,
              includedCredits: kind?.credits ? Number(form.includedCredits) : 0,
            },
          },
    );

  return (
    <FormDialog open={open} title={editing ? 'ویرایش افزونه' : 'افزونه‌ی تازه'} onClose={onClose} onSubmit={submit} disabled={!valid}>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField select fullWidth label={t('نوع افزونه')} value={form.kind} disabled={editing} onChange={set('kind')}
            helperText={editing ? t('کد افزونه پس از ساخت تغییر نمی‌کند.') : t('از هر نوع فقط یک افزونه تعریف می‌شود.')}>
            {ADD_ON_KINDS.map((k) => (
              <MenuItem key={k.id} value={k.id}>
                {t(k.label)}
              </MenuItem>
            ))}
          </TextField>
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField fullWidth required label={t('نام افزونه')} value={form.name} onChange={set('name')} slotProps={{ htmlInput: { maxLength: 100 } }} />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <TextField fullWidth label={t('توضیح')} value={form.description} onChange={set('description')} slotProps={{ htmlInput: { maxLength: 1000 } }} />
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <TextField select fullWidth label={t('وضعیت')} value={form.isActive ? 'active' : 'inactive'} onChange={(e) => setForm({ ...form, isActive: e.target.value === 'active' })}>
            <MenuItem value="active">{t('فعال')}</MenuItem>
            <MenuItem value="inactive">{t('غیرفعال')}</MenuItem>
          </TextField>
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <TextField fullWidth type="number" label={t('ترتیب نمایش')} value={form.sortOrder} onChange={set('sortOrder')} slotProps={{ htmlInput: { min: 0, step: 1 } }} />
        </Grid>
        {!editing && (
          <>
            <Grid size={{ xs: 12, md: 3 }}>
              <TextField fullWidth required type="number" label={t('قیمت ماهانه')} value={form.monthlyPrice} onChange={set('monthlyPrice')}
                slotProps={{ htmlInput: { min: 0, step: 1 }, input: { endAdornment: <InputAdornment position="end">{currencyName()}</InputAdornment> } }} />
            </Grid>
            <Grid size={{ xs: 12, md: 3 }}>
              <TextField fullWidth label={t('سهمیه‌ی شامل')} value={form.includedQuota} onChange={set('includedQuota')}
                helperText={t('متن نمایشی، مثل «تا ۱۰۰ درخواست‌کننده».')} slotProps={{ htmlInput: { maxLength: 200 } }} />
            </Grid>
            {kind?.credits && (
              <Grid size={{ xs: 12, md: 3 }}>
                <TextField fullWidth type="number" label={t('اعتبار ماهانه (AI Credit)')} value={form.includedCredits}
                  onChange={set('includedCredits')} helperText={t('۰: بدون اعتبار')} slotProps={{ htmlInput: { min: 0, step: 1 } }} />
              </Grid>
            )}
          </>
        )}
        {editing && (
          <Grid size={{ xs: 12 }}>
            <TextField fullWidth multiline minRows={2} label={t('دلیل (اختیاری)')} value={form.reason} onChange={set('reason')}
              slotProps={{ htmlInput: { maxLength: 1000 } }} />
          </Grid>
        )}
      </Grid>
      {!editing && form.kind === 'Combined' && (
        <Alert severity="info">{t('قیمت بسته نمی‌تواند از مجموع دو افزونه‌ی جداگانه بیشتر باشد.')}</Alert>
      )}
    </FormDialog>
  );
};

// ✅ نسخه‌ی قیمت تازه‌ی افزونه
export const AddOnPriceDialog = ({ open, addOn, price, onClose, onSubmit }) => {
  const { t } = useTranslation();
  const [form, setForm] = useState({
    monthlyPrice: price?.monthlyPrice ?? addOn?.currentPrice?.monthlyPrice ?? '',
    includedQuota: price?.includedQuota ?? addOn?.currentPrice?.includedQuota ?? '',
    includedCredits: price?.includedCredits ?? addOn?.currentPrice?.includedCredits ?? 0,
    effectiveFrom: null,
    note: '',
    reason: '',
  });
  const creditsRelevant = addOn?.kind !== 'VehicleRequests';
  const valid = form.monthlyPrice !== '' && Number(form.monthlyPrice) >= 0 && form.reason.trim();

  return (
    <FormDialog open={open} title={t('نسخه‌ی قیمت تازه — {{name}}', { name: addOn?.name ?? '' })} onClose={onClose} disabled={!valid}
      onSubmit={() =>
        onSubmit({
          monthlyPrice: Number(form.monthlyPrice),
          includedQuota: form.includedQuota || null,
          includedCredits: creditsRelevant ? Number(form.includedCredits) : 0,
          effectiveFrom: toApiDate(form.effectiveFrom),
          note: form.note || null,
          reason: form.reason.trim(),
        })
      }>
      <Alert severity="info">{t('قیمت فعلی در تاریخ شروع قیمت تازه بسته می‌شود؛ اسناد قبلی تغییر نمی‌کنند.')}</Alert>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField fullWidth required type="number" label={t('قیمت ماهانه')} value={form.monthlyPrice}
            onChange={(e) => setForm({ ...form, monthlyPrice: e.target.value })}
            slotProps={{ htmlInput: { min: 0, step: 1 }, input: { endAdornment: <InputAdornment position="end">{currencyName()}</InputAdornment> } }} />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <AppJalaliDatePicker label="معتبر از (خالی: همین حالا)" value={form.effectiveFrom} onChange={(v) => setForm({ ...form, effectiveFrom: v })} />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <TextField fullWidth label={t('سهمیه‌ی شامل')} value={form.includedQuota} onChange={(e) => setForm({ ...form, includedQuota: e.target.value })}
            slotProps={{ htmlInput: { maxLength: 200 } }} />
        </Grid>
        {creditsRelevant && (
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField fullWidth type="number" label={t('اعتبار ماهانه (AI Credit)')} value={form.includedCredits}
              onChange={(e) => setForm({ ...form, includedCredits: e.target.value })} slotProps={{ htmlInput: { min: 0, step: 1 } }} />
          </Grid>
        )}
        <Grid size={{ xs: 12 }}>
          <TextField fullWidth label={t('توضیح نسخه (اختیاری)')} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })}
            slotProps={{ htmlInput: { maxLength: 1000 } }} />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <TextField fullWidth required multiline minRows={2} label={t('دلیل تغییر قیمت')} value={form.reason}
            onChange={(e) => setForm({ ...form, reason: e.target.value })} slotProps={{ htmlInput: { maxLength: 1000 } }} />
        </Grid>
      </Grid>
    </FormDialog>
  );
};
