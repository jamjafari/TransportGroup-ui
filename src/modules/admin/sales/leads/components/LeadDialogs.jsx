import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Alert, Autocomplete, FormControlLabel, Grid, MenuItem, Switch, TextField, ToggleButton, ToggleButtonGroup } from '@mui/material';

import { formatDate, getTenantDisplayName } from '@/utils';

import FormDialog from '../../components/FormDialog';
import { getCustomerTenants, getLeadOwners, getPartners } from '../../api/salesApi';
import { LEAD_STATUSES, OPEN_STATUSES, leadStatus, suggestSlug } from '../leadLabels';

// هر دیالوگ با key تازه ساخته می‌شود تا فرم از مقدار اولیه شروع شود.

const Reason = ({ value, onChange, required, label = 'دلیل' }) => {
  const { t } = useTranslation();
  return (
    <TextField fullWidth multiline minRows={2} required={required} label={t(label)} value={value} onChange={(e) => onChange(e.target.value)}
      slotProps={{ htmlInput: { maxLength: 1000 } }} />
  );
};

// ---------- وضعیت ----------
export const LeadStatusDialog = ({ open, lead, onClose, onSubmit }) => {
  const { t } = useTranslation();
  const [status, setStatus] = useState(lead.status);
  const [reason, setReason] = useState('');
  const closing = status === 'Rejected' || status === 'Lost';
  const reopening = !OPEN_STATUSES.includes(lead.status) && OPEN_STATUSES.includes(status);
  const needsReason = closing || reopening;

  return (
    <FormDialog open={open} title="تغییر وضعیت سرنخ" onClose={onClose}
      disabled={status === lead.status || (needsReason && !reason.trim())}
      onSubmit={() => onSubmit({ status, reason: reason.trim() || null })}>
      <TextField select fullWidth label={t('وضعیت')} value={status} onChange={(e) => setStatus(e.target.value)}>
        {LEAD_STATUSES.filter((s) => s.id !== 'Converted').map((s) => (
          <MenuItem key={s.id} value={s.id}>
            {t(s.label)}
          </MenuItem>
        ))}
      </TextField>
      <Alert severity="info">{t('برای «تبدیل‌شده به مشتری» از دکمه‌ی «تبدیل به مشتری» استفاده کنید. رد، ازدست‌رفتن و بازگشایی سرنخ دلیل لازم دارد.')}</Alert>
      <Reason value={reason} onChange={setReason} required={needsReason} label={needsReason ? 'دلیل' : 'توضیح (اختیاری)'} />
    </FormDialog>
  );
};

// ---------- مسئول ----------
export const LeadOwnerDialog = ({ open, lead, onClose, onSubmit }) => {
  const { t } = useTranslation();
  const [owners, setOwners] = useState([]);
  const [owner, setOwner] = useState(lead.ownerUserId ?? '');

  useEffect(() => {
    let active = true;
    getLeadOwners().then((list) => active && setOwners(list)).catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <FormDialog open={open} title="تغییر مسئول پیگیری" onClose={onClose} disabled={(owner || null) === (lead.ownerUserId ?? null)}
      onSubmit={() => onSubmit({ ownerUserId: owner ? Number(owner) : null })}>
      <TextField select fullWidth label={t('مسئول پیگیری')} value={owner} onChange={(e) => setOwner(e.target.value)}>
        <MenuItem value="">{t('بدون مسئول')}</MenuItem>
        {owners.map((o) => (
          <MenuItem key={o.id} value={o.id}>
            {o.fullName}
          </MenuItem>
        ))}
      </TextField>
    </FormDialog>
  );
};

// ---------- بازاریاب ----------
export const LeadPartnerDialog = ({ open, lead, onClose, onSubmit }) => {
  const { t } = useTranslation();
  const [partners, setPartners] = useState([]);
  const [partnerId, setPartnerId] = useState(lead.partnerId ?? '');
  const [reason, setReason] = useState('');

  useEffect(() => {
    let active = true;
    getPartners().then((list) => active && setPartners(list.filter((p) => p.status === 'Active'))).catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  return (
    <FormDialog open={open} title="تغییر بازاریاب سرنخ" onClose={onClose}
      disabled={(partnerId || null) === (lead.partnerId ?? null) || !reason.trim()}
      onSubmit={() => onSubmit({ partnerId: partnerId ? Number(partnerId) : null, reason: reason.trim() })}>
      <Alert severity="info">{t('با انتخاب بازاریاب، پنجره‌ی انتساب از همین حالا دوباره شروع می‌شود.')}</Alert>
      <TextField select fullWidth label={t('بازاریاب')} value={partnerId} onChange={(e) => setPartnerId(e.target.value)}>
        <MenuItem value="">{t('بدون بازاریاب')}</MenuItem>
        {partners.map((p) => (
          <MenuItem key={p.id} value={p.id}>
            {p.name}
          </MenuItem>
        ))}
      </TextField>
      <Reason value={reason} onChange={setReason} required />
    </FormDialog>
  );
};

// ---------- تبدیل به مشتری ----------
export const LeadConvertDialog = ({ open, lead, onClose, onSubmit }) => {
  const { t } = useTranslation();
  const [mode, setMode] = useState('NewTenant');
  const [tenants, setTenants] = useState([]);
  const [tenant, setTenant] = useState(null);
  const [form, setForm] = useState({ tenantName: lead.companyName, tenantNameEn: '', slug: '', adminUserName: '', adminFullName: lead.contactName, adminPassword: '' });
  const [withAdmin, setWithAdmin] = useState(true);
  const [override, setOverride] = useState(false);
  const [reason, setReason] = useState('');
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  useEffect(() => {
    let active = true;
    getCustomerTenants().then((list) => active && setTenants(list)).catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const hasPartner = !!lead.partnerId;
  const windowEnded = hasPartner && !lead.attributionValid;
  const slugOk = /^[a-z0-9][a-z0-9-]{1,48}[a-z0-9]$/.test(form.slug);
  const adminOk = !withAdmin || (form.adminUserName.trim() && form.adminFullName.trim() && form.adminPassword.length >= 6);
  const valid =
    (mode === 'NewTenant' ? form.tenantName.trim() && slugOk && adminOk : !!tenant) && (!override || reason.trim());

  const submit = () =>
    onSubmit({
      mode,
      tenantId: mode === 'ExistingTenant' ? tenant?.id : null,
      ...(mode === 'NewTenant'
        ? {
            tenantName: form.tenantName,
            tenantNameEn: form.tenantNameEn || null,
            slug: form.slug,
            ...(withAdmin ? { adminUserName: form.adminUserName, adminFullName: form.adminFullName, adminPassword: form.adminPassword } : {}),
          }
        : {}),
      overrideAttribution: override,
      reason: reason.trim() || null,
    });

  return (
    <FormDialog open={open} maxWidth="md" title="تبدیل سرنخ به مشتری" submitLabel="تبدیل به مشتری" onClose={onClose} onSubmit={submit} disabled={!valid}>
      {hasPartner && !windowEnded && (
        <Alert severity="success">
          {t('سازمان به بازاریاب «{{name}}» منتسب می‌شود (پنجره‌ی انتساب تا {{date}}).', { name: lead.partnerName, date: formatDate(lead.attributionExpiresAt) })}
        </Alert>
      )}
      {windowEnded && (
        <Alert severity="warning">
          {t('پنجره‌ی انتساب این سرنخ تمام شده یا معتبر نیست؛ سازمان به بازاریاب منتسب نمی‌شود مگر با گزینه‌ی زیر و نوشتن دلیل.')}
        </Alert>
      )}

      <ToggleButtonGroup exclusive size="small" value={mode} onChange={(_, v) => v && setMode(v)}>
        <ToggleButton value="NewTenant">{t('سازمان تازه')}</ToggleButton>
        <ToggleButton value="ExistingTenant">{t('سازمان موجود')}</ToggleButton>
      </ToggleButtonGroup>

      {mode === 'NewTenant' ? (
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField fullWidth required label={t('نام سازمان')} value={form.tenantName} onChange={set('tenantName')} slotProps={{ htmlInput: { maxLength: 100 } }} />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField fullWidth label={t('نام انگلیسی سازمان')} value={form.tenantNameEn}
              onChange={(e) => setForm((f) => ({ ...f, tenantNameEn: e.target.value, slug: f.slug || suggestSlug(e.target.value) }))}
              slotProps={{ htmlInput: { dir: 'ltr', maxLength: 100 } }} />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <TextField fullWidth required label="Slug" value={form.slug} onChange={(e) => setForm((f) => ({ ...f, slug: e.target.value.toLowerCase() }))}
              error={!!form.slug && !slugOk} helperText={t('۳ تا ۵۰ نویسه: حروف کوچک انگلیسی، رقم و خط تیره؛ یکتا.')}
              slotProps={{ htmlInput: { dir: 'ltr', maxLength: 50 } }} />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <FormControlLabel control={<Switch checked={withAdmin} onChange={(e) => setWithAdmin(e.target.checked)} />} label={t('مدیر سازمان هم ساخته شود')} />
          </Grid>
          {withAdmin && (
            <>
              <Grid size={{ xs: 12, md: 4 }}>
                <TextField fullWidth required label={t('نام کاربری مدیر')} value={form.adminUserName} onChange={set('adminUserName')}
                  slotProps={{ htmlInput: { dir: 'ltr', maxLength: 50 } }} />
              </Grid>
              <Grid size={{ xs: 12, md: 4 }}>
                <TextField fullWidth required label={t('نام و نام‌خانوادگی')} value={form.adminFullName} onChange={set('adminFullName')}
                  slotProps={{ htmlInput: { maxLength: 50 } }} />
              </Grid>
              <Grid size={{ xs: 12, md: 4 }}>
                <TextField fullWidth required type="password" label={t('رمز عبور موقت')} value={form.adminPassword} onChange={set('adminPassword')}
                  error={form.adminPassword.length > 0 && form.adminPassword.length < 6}
                  helperText={t('حداقل ۶ کاراکتر؛ در اولین ورود باید عوض شود.')} />
              </Grid>
            </>
          )}
          <Grid size={{ xs: 12 }}>
            <Alert severity="info">{t('پلن، تعداد خودرو و افزونه‌ها در مرحله‌ی اشتراک تعیین می‌شوند؛ تا آن زمان در فرم سازمان قابل تنظیم‌اند.')}</Alert>
          </Grid>
        </Grid>
      ) : (
        <Autocomplete
          options={tenants}
          value={tenant}
          onChange={(_, v) => setTenant(v)}
          getOptionLabel={(o) => `${getTenantDisplayName(o)} (${o.slug})`}
          isOptionEqualToValue={(a, b) => a.id === b.id}
          renderInput={(params) => <TextField {...params} required label={t('سازمان مشتری')} />}
        />
      )}

      {windowEnded && (
        <FormControlLabel control={<Switch checked={override} onChange={(e) => setOverride(e.target.checked)} />}
          label={t('با وجود پایان پنجره، به بازاریاب منتسب شود')} />
      )}
      <Reason value={reason} onChange={setReason} required={override} label={override ? 'دلیل' : 'توضیح (اختیاری)'} />
      <Alert severity="info" icon={false}>
        {t('وضعیت فعلی')}: {t(leadStatus(lead.status).label)} ⇐ {t('تبدیل‌شده به مشتری')}
      </Alert>
    </FormDialog>
  );
};
