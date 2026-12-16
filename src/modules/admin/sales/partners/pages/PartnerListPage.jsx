import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { Chip, Grid, MenuItem, TextField } from '@mui/material';
import PersonAddIcon from '@mui/icons-material/PersonAdd';

import { AppButton, AppDataGrid } from '@/components';
import { useAuth, useTranslatedColumns } from '@/hooks';
import { formatDate } from '@/utils';

import SalesPageShell from '../../components/SalesPageShell';
import { getPartners } from '../../api/salesApi';
import { PARTNER_STATUSES, PARTNER_TYPES, partnerStatus, partnerTypeLabel } from '../partnerLabels';

// ✅ فهرست بازاریابان و همکاران فروش (سطح پلتفرم)
const PartnerListPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { can } = useAuth();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [type, setType] = useState('');
  const [status, setStatus] = useState('');

  useEffect(() => {
    let active = true;
    getPartners()
      .then((data) => active && setRows(data))
      .catch((err) => active && setError(err))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, []);

  const filtered = useMemo(
    () => rows.filter((r) => (!type || r.partnerType === type) && (!status || r.status === status)),
    [rows, type, status],
  );

  const baseColumns = useMemo(
    () => [
      { field: 'name', headerName: 'نام', width: 170 },
      { field: 'companyName', headerName: 'نام شرکت', width: 160, renderCell: ({ value }) => value || '—' },
      { field: 'partnerType', headerName: 'نوع همکاری', width: 130, renderCell: ({ value }) => t(partnerTypeLabel(value)) },
      {
        field: 'status',
        headerName: 'وضعیت',
        width: 120,
        renderCell: ({ value }) => {
          const s = partnerStatus(value);
          return <Chip size="small" color={s.color} label={t(s.label)} />;
        },
      },
      { field: 'phone', headerName: 'شماره تماس', width: 130 },
      { field: 'city', headerName: 'شهر', width: 110, renderCell: ({ value }) => value || '—' },
      { field: 'userName', headerName: 'نام کاربری', width: 130 },
      { field: 'agreementVersion', headerName: 'نسخه قرارداد', width: 110, renderCell: ({ value }) => value ?? '—' },
      { field: 'referralCode', headerName: 'کد معرفی', width: 120, renderCell: ({ value }) => <span dir="ltr">{value || '—'}</span> },
      { field: 'joinedAt', headerName: 'تاریخ شروع همکاری', width: 140, renderCell: ({ value }) => formatDate(value) },
    ],
    [t],
  );
  const columns = useTranslatedColumns(baseColumns);

  return (
    <SalesPageShell
      title="بازاریابان"
      subtitle="همکاران فروش، نوع همکاری، قرارداد و کد معرفی"
      error={error}
      actions={
        can('SalesPartners.Create') && (
          <AppButton startIcon={<PersonAddIcon />} onClick={() => navigate('/admin/sales/partners/create')}>
            {t('افزودن بازاریاب')}
          </AppButton>
        )
      }
    >
      <Grid container spacing={2}>
        <Grid size={{ xs: 6, md: 3 }}>
          <TextField select fullWidth size="small" label={t('نوع همکاری')} value={type} onChange={(e) => setType(e.target.value)}>
            <MenuItem value="">{t('همه')}</MenuItem>
            {PARTNER_TYPES.map((x) => (
              <MenuItem key={x.id} value={x.id}>
                {t(x.label)}
              </MenuItem>
            ))}
          </TextField>
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <TextField select fullWidth size="small" label={t('وضعیت')} value={status} onChange={(e) => setStatus(e.target.value)}>
            <MenuItem value="">{t('همه')}</MenuItem>
            {PARTNER_STATUSES.map((x) => (
              <MenuItem key={x.id} value={x.id}>
                {t(x.label)}
              </MenuItem>
            ))}
          </TextField>
        </Grid>
      </Grid>
      <AppDataGrid
        rows={filtered}
        columns={columns}
        loading={loading}
        toolbar
        pagination
        onRowClick={(row) => navigate(`/admin/sales/partners/${row.id}`)}
        emptyTitle="بازاریابی ثبت نشده است"
      />
    </SalesPageShell>
  );
};

export default PartnerListPage;
