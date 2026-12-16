import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { Alert, Button, Card, CardContent, CardHeader, Divider, Grid, MenuItem, Stack, TextField, Typography } from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';

import { AppJalaliDatePicker } from '@/components';

import SalesPageShell from '../../components/SalesPageShell';
import { createPartner } from '../../api/salesApi';
import PartnerProfileFields from '../components/PartnerProfileFields';
import { toApiDate } from '../partnerLabels';

const todayUtc = () => {
  const now = new Date();
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
};

const Section = ({ title, children }) => {
  const { t } = useTranslation();
  return (
    <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
      <CardHeader title={<Typography variant="cardTitle">{t(title)}</Typography>} />
      <Divider />
      <CardContent>{children}</CardContent>
    </Card>
  );
};

// ✅ ثبت بازاریاب: پروفایل، حساب کاربری ورود به پنل و قرارداد اول (نرخ‌ها از پیش‌فرض‌های تنظیمات)
const PartnerCreatePage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [profile, setProfile] = useState({ partnerType: 'Referral' });
  const [account, setAccount] = useState({ userName: '', password: '', status: 'Pending' });
  const [agreement, setAgreement] = useState({ startDate: todayUtc(), endDate: null, territory: '', terms: '' });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const valid =
    profile.name?.trim() && profile.phone?.trim() && account.userName.trim() && account.password.length >= 6 && agreement.startDate;

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      const { id } = await createPartner({
        ...profile,
        ...account,
        agreement: { ...agreement, startDate: toApiDate(agreement.startDate), endDate: toApiDate(agreement.endDate) },
      });
      navigate(`/admin/sales/partners/${id}`, { replace: true });
    } catch (err) {
      setError(err);
      setSaving(false);
    }
  };

  return (
    <SalesPageShell title="افزودن بازاریاب" subtitle="پروفایل، حساب ورود به پنل بازاریاب و قرارداد اول">
      {error && <Alert severity="error">{error.message}</Alert>}

      <Section title="مشخصات">
        <PartnerProfileFields value={profile} onChange={setProfile} />
      </Section>

      <Section title="حساب ورود به پنل بازاریاب">
        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField fullWidth required label={t('نام کاربری')} value={account.userName}
              onChange={(e) => setAccount({ ...account, userName: e.target.value })} slotProps={{ htmlInput: { dir: 'ltr', maxLength: 50 } }} />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField fullWidth required type="password" label={t('رمز عبور موقت')} value={account.password}
              onChange={(e) => setAccount({ ...account, password: e.target.value })}
              error={account.password.length > 0 && account.password.length < 6}
              helperText={t('حداقل ۶ کاراکتر؛ بازاریاب در اولین ورود باید آن را عوض کند.')} />
          </Grid>
          <Grid size={{ xs: 12, md: 4 }}>
            <TextField select fullWidth label={t('وضعیت اولیه')} value={account.status} onChange={(e) => setAccount({ ...account, status: e.target.value })}
              helperText={t('«در انتظار»: حساب ساخته می‌شود ولی تا فعال‌سازی امکان ورود ندارد.')}>
              <MenuItem value="Pending">{t('در انتظار')}</MenuItem>
              <MenuItem value="Active">{t('فعال')}</MenuItem>
            </TextField>
          </Grid>
        </Grid>
      </Section>

      <Section title="قرارداد اول">
        <Stack spacing={2}>
          <Alert severity="info">
            {t('نرخ‌های پورسانت این قرارداد از «نرخ‌های پیش‌فرض پورسانت» در تنظیمات فروش کپی می‌شوند و بعداً در صفحه‌ی بازاریاب قابل تغییرند.')}
          </Alert>
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 6 }}>
              <AppJalaliDatePicker label="تاریخ شروع" value={agreement.startDate} onChange={(v) => setAgreement({ ...agreement, startDate: v })} />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <AppJalaliDatePicker label="تاریخ پایان (اختیاری)" value={agreement.endDate} onChange={(v) => setAgreement({ ...agreement, endDate: v })} />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField fullWidth label={t('محدوده‌ی فعالیت')} value={agreement.territory}
                onChange={(e) => setAgreement({ ...agreement, territory: e.target.value })} />
            </Grid>
            <Grid size={{ xs: 12 }}>
              <TextField fullWidth multiline minRows={3} label={t('شرایط قرارداد')} value={agreement.terms}
                onChange={(e) => setAgreement({ ...agreement, terms: e.target.value })} />
            </Grid>
          </Grid>
        </Stack>
      </Section>

      <Stack direction="row" spacing={1} justifyContent="flex-end">
        <Button onClick={() => navigate('/admin/sales/partners')} disabled={saving}>
          {t('انصراف')}
        </Button>
        <Button variant="contained" startIcon={<SaveIcon />} onClick={save} disabled={!valid || saving}>
          {t('ذخیره')}
        </Button>
      </Stack>
    </SalesPageShell>
  );
};

export default PartnerCreatePage;
