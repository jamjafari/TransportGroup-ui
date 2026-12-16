import { useEffect, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { Alert, Grid, Link, Stack, TextField, Typography } from '@mui/material';

import { checkLeadDuplicates } from '../../api/salesApi';
import { DUPLICATE_FIELDS, leadStatus } from '../leadLabels';

// ✅ هشدار زنده‌ی تکراری بودن (با تأخیر کوتاه پس از تایپ). فرم مدیر سرنخ تکراری را ذخیره نمی‌کند.
export const DuplicateWarning = ({ companyName, nationalId, phone, excludeLeadId }) => {
  const { t } = useTranslation();
  const [duplicates, setDuplicates] = useState([]);

  useEffect(() => {
    let active = true;
    const handle = setTimeout(() => {
      if (!companyName?.trim() && !nationalId?.trim() && !phone?.trim()) {
        if (active) setDuplicates([]);
        return;
      }
      checkLeadDuplicates({ companyName, nationalId, phone, excludeLeadId })
        .then((list) => active && setDuplicates(list))
        .catch(() => active && setDuplicates([]));
    }, 500);
    return () => {
      active = false;
      clearTimeout(handle);
    };
  }, [companyName, nationalId, phone, excludeLeadId]);

  if (duplicates.length === 0) return null;

  return (
    <Alert severity="warning">
      <Typography variant="body2" sx={{ mb: 0.5 }}>{t('این شرکت قبلاً ثبت شده است:')}</Typography>
      <Stack component="ul" spacing={0.5} sx={{ m: 0, ps: 2.5 }}>
        {duplicates.map((d) => (
          <li key={`${d.kind}-${d.id}`}>
            {d.kind === 'Lead' ? (
              <Link component={RouterLink} to={`/admin/sales/leads/${d.id}`}>
                {t('سرنخ')} «{d.name}» — {t(leadStatus(d.status).label)}
                {d.partnerName ? ` — ${d.partnerName}` : ''}
              </Link>
            ) : (
              <span>{t('سازمان مشتری')} «{d.name}»</span>
            )}{' '}
            ({d.matchedOn.map((m) => t(DUPLICATE_FIELDS[m] ?? m)).join('، ')})
          </li>
        ))}
      </Stack>
    </Alert>
  );
};

// ✅ فیلدهای مشخصات سرنخ (مشترک بین فرم ثبت و تب مشخصات)
const LeadContactFields = ({ value, onChange, disabled = false }) => {
  const { t } = useTranslation();
  const set = (key) => (e) => onChange({ ...value, [key]: e.target.value });

  return (
    <Grid container spacing={2}>
      <Grid size={{ xs: 12, md: 6 }}>
        <TextField fullWidth required label={t('نام شرکت')} value={value.companyName ?? ''} onChange={set('companyName')} disabled={disabled}
          slotProps={{ htmlInput: { maxLength: 150 } }} />
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <TextField fullWidth label={t('کد ملی / شناسه ملی شرکت')} value={value.nationalId ?? ''} onChange={set('nationalId')} disabled={disabled} />
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <TextField fullWidth required label={t('شخص تماس')} value={value.contactName ?? ''} onChange={set('contactName')} disabled={disabled}
          slotProps={{ htmlInput: { maxLength: 100 } }} />
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <TextField fullWidth required label={t('شماره تماس')} value={value.phone ?? ''} onChange={set('phone')} disabled={disabled} />
      </Grid>
      <Grid size={{ xs: 12, md: 6 }}>
        <TextField fullWidth label={t('ایمیل')} type="email" value={value.email ?? ''} onChange={set('email')} disabled={disabled} />
      </Grid>
      <Grid size={{ xs: 12, md: 3 }}>
        <TextField fullWidth label={t('شهر')} value={value.city ?? ''} onChange={set('city')} disabled={disabled} />
      </Grid>
      <Grid size={{ xs: 12, md: 3 }}>
        <TextField fullWidth type="number" label={t('تعداد تقریبی خودرو')} value={value.fleetSizeEstimate ?? ''}
          onChange={(e) => onChange({ ...value, fleetSizeEstimate: e.target.value === '' ? null : Number(e.target.value) })}
          disabled={disabled} slotProps={{ htmlInput: { min: 0, step: 1 } }} />
      </Grid>
      <Grid size={{ xs: 12 }}>
        <TextField fullWidth multiline minRows={2} label={t('نیازها و توضیحات')} value={value.needs ?? ''} onChange={set('needs')} disabled={disabled}
          slotProps={{ htmlInput: { maxLength: 2000 } }} />
      </Grid>
    </Grid>
  );
};

export default LeadContactFields;
