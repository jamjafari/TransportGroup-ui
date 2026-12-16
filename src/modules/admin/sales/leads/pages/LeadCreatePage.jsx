import { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { Alert, Button, Card, CardContent, CardHeader, Divider, Grid, MenuItem, Stack, TextField, Typography } from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';

import { AppJalaliDatePicker } from '@/components';
import { useAuth } from '@/hooks';

import SalesPageShell from '../../components/SalesPageShell';
import { createLead, getLeadOwners, getPartners } from '../../api/salesApi';
import { toApiDate } from '../../partners/partnerLabels';
import LeadContactFields, { DuplicateWarning } from '../components/LeadContactFields';

// ✅ ثبت سرنخ توسط مدیر/کارشناس فروش؛ سرنخ تکراری ذخیره نمی‌شود
const LeadCreatePage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { can } = useAuth();
  const [contact, setContact] = useState({});
  const [assign, setAssign] = useState({ partnerMode: 'none', partnerId: '', referralCode: '', ownerUserId: '', nextFollowUpAt: null });
  const [partners, setPartners] = useState([]);
  const [owners, setOwners] = useState([]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    let active = true;
    getLeadOwners().then((list) => active && setOwners(list)).catch(() => {});
    if (can('SalesPartners.View'))
      getPartners().then((list) => active && setPartners(list.filter((p) => p.status === 'Active'))).catch(() => {});
    return () => {
      active = false;
    };
  }, [can]);

  const valid = contact.companyName?.trim() && contact.contactName?.trim() && contact.phone?.trim();

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      const { id } = await createLead({
        ...contact,
        partnerId: assign.partnerMode === 'partner' && assign.partnerId ? Number(assign.partnerId) : null,
        referralCode: assign.partnerMode === 'code' ? assign.referralCode : null,
        ownerUserId: assign.ownerUserId ? Number(assign.ownerUserId) : null,
        nextFollowUpAt: toApiDate(assign.nextFollowUpAt),
      });
      navigate(`/admin/sales/leads/${id}`, { replace: true });
    } catch (err) {
      setError(err);
      setSaving(false);
    }
  };

  return (
    <SalesPageShell title="افزودن سرنخ" subtitle="مشخصات شرکت، بازاریاب معرف و مسئول پیگیری">
      {error && <Alert severity="error">{error.message}</Alert>}
      <DuplicateWarning companyName={contact.companyName} nationalId={contact.nationalId} phone={contact.phone} />

      <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
        <CardHeader title={<Typography variant="cardTitle">{t('مشخصات شرکت')}</Typography>} />
        <Divider />
        <CardContent>
          <LeadContactFields value={contact} onChange={setContact} />
        </CardContent>
      </Card>

      <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
        <CardHeader title={<Typography variant="cardTitle">{t('بازاریاب و پیگیری')}</Typography>} />
        <Divider />
        <CardContent>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField select fullWidth label={t('معرف')} value={assign.partnerMode} onChange={(e) => setAssign({ ...assign, partnerMode: e.target.value })}
                helperText={t('با انتخاب بازاریاب، پنجره‌ی انتساب از همین حالا شروع می‌شود.')}>
                <MenuItem value="none">{t('بدون بازاریاب')}</MenuItem>
                {partners.length > 0 && <MenuItem value="partner">{t('انتخاب بازاریاب')}</MenuItem>}
                <MenuItem value="code">{t('کد معرفی')}</MenuItem>
              </TextField>
            </Grid>
            {assign.partnerMode === 'partner' && (
              <Grid size={{ xs: 12, md: 4 }}>
                <TextField select fullWidth label={t('بازاریاب')} value={assign.partnerId} onChange={(e) => setAssign({ ...assign, partnerId: e.target.value })}>
                  {partners.map((p) => (
                    <MenuItem key={p.id} value={p.id}>
                      {p.name}
                    </MenuItem>
                  ))}
                </TextField>
              </Grid>
            )}
            {assign.partnerMode === 'code' && (
              <Grid size={{ xs: 12, md: 4 }}>
                <TextField fullWidth label={t('کد معرفی')} value={assign.referralCode} onChange={(e) => setAssign({ ...assign, referralCode: e.target.value })}
                  slotProps={{ htmlInput: { dir: 'ltr', maxLength: 20 } }} />
              </Grid>
            )}
            <Grid size={{ xs: 12, md: 4 }}>
              <TextField select fullWidth label={t('مسئول پیگیری')} value={assign.ownerUserId} onChange={(e) => setAssign({ ...assign, ownerUserId: e.target.value })}
                helperText={t('خالی: خود شما (اگر مجاز باشید)')}>
                <MenuItem value="">—</MenuItem>
                {owners.map((o) => (
                  <MenuItem key={o.id} value={o.id}>
                    {o.fullName}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <AppJalaliDatePicker label="پیگیری بعدی" value={assign.nextFollowUpAt} onChange={(v) => setAssign({ ...assign, nextFollowUpAt: v })} />
            </Grid>
          </Grid>
        </CardContent>
      </Card>

      <Stack direction="row" spacing={1} justifyContent="flex-end">
        <Button onClick={() => navigate('/admin/sales/leads')} disabled={saving}>
          {t('انصراف')}
        </Button>
        <Button variant="contained" startIcon={<SaveIcon />} onClick={save} disabled={!valid || saving}>
          {t('ذخیره')}
        </Button>
      </Stack>
    </SalesPageShell>
  );
};

export default LeadCreatePage;
