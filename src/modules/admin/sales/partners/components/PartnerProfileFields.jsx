import { useTranslation } from 'react-i18next';

import { Grid, MenuItem, TextField } from '@mui/material';

import { PARTNER_TYPES } from '../partnerLabels';

// ✅ فیلدهای پروفایل بازاریاب (مشترک بین فرم ساخت و تب پروفایل)
// shebaMasked: در ویرایش، شبای فعلی ماسک‌شده؛ فیلد خالی یعنی «بدون تغییر»
const PartnerProfileFields = ({ value, onChange, disabled = false, shebaMasked }) => {
  const { t } = useTranslation();
  const set = (key) => (e) => onChange({ ...value, [key]: e.target.value });
  const type = PARTNER_TYPES.find((x) => x.id === value.partnerType);

  return (
    <Grid container spacing={2}>
      <Grid size={{ xs: 12, md: 6 }}>
        <TextField select fullWidth required label={t('نوع همکاری')} value={value.partnerType ?? ''} onChange={set('partnerType')}
          disabled={disabled} helperText={type ? t(type.help) : ''}>
          {PARTNER_TYPES.map((x) => (
            <MenuItem key={x.id} value={x.id}>
              {t(x.label)}
            </MenuItem>
          ))}
        </TextField>
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <TextField fullWidth required label={t('نام و نام‌خانوادگی')} value={value.name ?? ''} onChange={set('name')} disabled={disabled}
          slotProps={{ htmlInput: { maxLength: 100 } }} />
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <TextField fullWidth label={t('نام شرکت')} value={value.companyName ?? ''} onChange={set('companyName')} disabled={disabled}
          slotProps={{ htmlInput: { maxLength: 150 } }} />
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <TextField fullWidth label={t('کد ملی / شناسه ملی شرکت')} value={value.nationalId ?? ''} onChange={set('nationalId')}
          disabled={disabled} helperText={t('۱۰ رقم برای اشخاص، ۱۱ رقم برای شرکت‌ها؛ تکراری پذیرفته نمی‌شود.')} />
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <TextField fullWidth required label={t('شماره تماس')} value={value.phone ?? ''} onChange={set('phone')} disabled={disabled} />
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <TextField fullWidth label={t('ایمیل')} type="email" value={value.email ?? ''} onChange={set('email')} disabled={disabled} />
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <TextField fullWidth label={t('شهر')} value={value.city ?? ''} onChange={set('city')} disabled={disabled} />
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <TextField fullWidth label={t('منطقه / حوزه‌ی فعالیت')} value={value.region ?? ''} onChange={set('region')} disabled={disabled} />
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <TextField
          fullWidth
          label={t('شماره شبا')}
          value={value.sheba ?? ''}
          onChange={set('sheba')}
          disabled={disabled}
          placeholder={shebaMasked || 'IR000000000000000000000000'}
          helperText={shebaMasked ? t('برای تغییر، شبای تازه را وارد کنید؛ خالی بماند یعنی بدون تغییر.') : t('برای تسویه‌ی پورسانت؛ فقط چهار رقم آخر نمایش داده می‌شود.')}
          slotProps={{ htmlInput: { dir: 'ltr', maxLength: 40 } }}
        />
      </Grid>
      <Grid size={{ xs: 12 }}>
        <TextField fullWidth multiline minRows={2} label={t('یادداشت داخلی')} value={value.notes ?? ''} onChange={set('notes')}
          disabled={disabled} helperText={t('فقط مدیران می‌بینند؛ در پنل بازاریاب نمایش داده نمی‌شود.')} />
      </Grid>
    </Grid>
  );
};

export default PartnerProfileFields;
