import { useEffect, useMemo, useState } from 'react';
import { Link as RouterLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { Alert, Autocomplete, Chip, FormControlLabel, Link, MenuItem, Switch, TextField } from '@mui/material';
import SwapHorizIcon from '@mui/icons-material/SwapHoriz';

import { AppButton, AppDataGrid } from '@/components';
import { useAuth, useTranslatedColumns } from '@/hooks';
import { formatDate, getTenantDisplayName } from '@/utils';

import SalesPageShell from '../components/SalesPageShell';
import FormDialog from '../components/FormDialog';
import { getAttributions, getCustomerTenants, getPartners, reassignAttribution } from '../api/salesApi';

// ✅ دیالوگ تغییر انتساب یک سازمان (یا منتسب کردن سازمانی که هنوز بازاریاب ندارد)
export const ReassignDialog = ({ open, current, onClose, onSubmit }) => {
  const { t } = useTranslation();
  const [tenants, setTenants] = useState([]);
  const [partners, setPartners] = useState([]);
  const [tenant, setTenant] = useState(current ? { id: current.tenantId, name: current.tenantName, nameEn: current.tenantNameEn, slug: '' } : null);
  const [partnerId, setPartnerId] = useState('');
  const [reason, setReason] = useState('');

  useEffect(() => {
    let active = true;
    getPartners().then((list) => active && setPartners(list.filter((p) => p.status === 'Active'))).catch(() => {});
    if (!current) getCustomerTenants().then((list) => active && setTenants(list)).catch(() => {});
    return () => {
      active = false;
    };
  }, [current]);

  const unchanged = current && Number(partnerId || 0) === current.partnerId;
  return (
    <FormDialog open={open} title="تغییر انتساب سازمان" onClose={onClose}
      disabled={!tenant || !reason.trim() || unchanged || (!current && !partnerId)}
      onSubmit={() => onSubmit(tenant.id, { partnerId: partnerId ? Number(partnerId) : null, reason: reason.trim() })}>
      <Alert severity="info">
        {t('انتساب فعلی بسته می‌شود و انتساب تازه از همین حالا شروع می‌شود؛ سوابق قبلی حذف نمی‌شوند. پورسانت‌های آینده‌ی این سازمان به بازاریاب تازه تعلق می‌گیرد.')}
      </Alert>
      {current ? (
        <TextField fullWidth disabled label={t('سازمان')} value={getTenantDisplayName({ name: current.tenantName, nameEn: current.tenantNameEn })} />
      ) : (
        <Autocomplete options={tenants} value={tenant} onChange={(_, v) => setTenant(v)}
          getOptionLabel={(o) => `${getTenantDisplayName(o)}${o.slug ? ` (${o.slug})` : ''}`}
          isOptionEqualToValue={(a, b) => a.id === b.id}
          renderInput={(params) => <TextField {...params} required label={t('سازمان مشتری')} />} />
      )}
      <TextField select fullWidth label={t('بازاریاب تازه')} value={partnerId} onChange={(e) => setPartnerId(e.target.value)}>
        {current && <MenuItem value="">{t('بدون بازاریاب (پایان انتساب)')}</MenuItem>}
        {partners.map((p) => (
          <MenuItem key={p.id} value={p.id}>
            {p.name}
          </MenuItem>
        ))}
      </TextField>
      <TextField fullWidth multiline minRows={2} required label={t('دلیل')} value={reason} onChange={(e) => setReason(e.target.value)}
        slotProps={{ htmlInput: { maxLength: 1000 } }} />
    </FormDialog>
  );
};

// ✅ شرکت‌های معرفی‌شده: انتساب سازمان‌های مشتری به بازاریاب‌ها با تاریخچه
const AttributionListPage = () => {
  const { t } = useTranslation();
  const { can } = useAuth();
  const [rows, setRows] = useState([]);
  const [activeOnly, setActiveOnly] = useState(true);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [dialog, setDialog] = useState(null);
  const [message, setMessage] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const canAssign = can('SalesLeads.Assign') && can('SalesPartners.View');

  useEffect(() => {
    let active = true;
    getAttributions({ activeOnly })
      .then((data) => active && setRows(data))
      .catch((err) => active && setError(err))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [activeOnly, reloadKey]);

  const baseColumns = useMemo(
    () => [
      { field: 'tenantName', headerName: 'سازمان', width: 200, renderCell: ({ row }) => getTenantDisplayName({ name: row.tenantName, nameEn: row.tenantNameEn }) },
      {
        field: 'partnerName',
        headerName: 'بازاریاب',
        width: 170,
        renderCell: ({ row }) =>
          can('SalesPartners.View') ? <Link component={RouterLink} to={`/admin/sales/partners/${row.partnerId}`} onClick={(e) => e.stopPropagation()}>{row.partnerName}</Link> : row.partnerName,
      },
      { field: 'isActive', headerName: 'وضعیت', width: 110, renderCell: ({ value }) => <Chip size="small" color={value ? 'success' : 'default'} label={t(value ? 'فعال' : 'پایان‌یافته')} /> },
      { field: 'startAt', headerName: 'از', width: 110, renderCell: ({ value }) => formatDate(value) },
      { field: 'endAt', headerName: 'تا', width: 110, renderCell: ({ value }) => (value ? formatDate(value) : '—') },
      {
        field: 'leadId',
        headerName: 'سرنخ',
        width: 90,
        renderCell: ({ value }) => (value ? <Link component={RouterLink} to={`/admin/sales/leads/${value}`} onClick={(e) => e.stopPropagation()}>#{value}</Link> : '—'),
      },
      { field: 'reason', headerName: 'دلیل', width: 220, renderCell: ({ value }) => value || '—' },
      ...(canAssign
        ? [{
            field: 'actions',
            headerName: 'عملیات',
            width: 120,
            renderCell: ({ row }) => row.isActive && (
              <AppButton size="small" labelKey="تغییر انتساب" onClick={(e) => { e.stopPropagation(); setDialog({ key: Date.now(), current: row }); }} />
            ),
          }]
        : []),
    ],
    [t, can, canAssign],
  );
  const columns = useTranslatedColumns(baseColumns);

  return (
    <SalesPageShell
      title="شرکت‌های معرفی‌شده"
      subtitle="سازمان‌های مشتری و بازاریاب منتسب به هر کدام"
      error={error}
      actions={
        canAssign && (
          <AppButton startIcon={<SwapHorizIcon />} onClick={() => setDialog({ key: Date.now(), current: null })}>
            {t('منتسب کردن سازمان')}
          </AppButton>
        )
      }
    >
      {message && <Alert severity="success" onClose={() => setMessage(null)}>{message}</Alert>}
      <FormControlLabel control={<Switch checked={activeOnly} onChange={(e) => { setLoading(true); setActiveOnly(e.target.checked); }} />}
        label={t('فقط انتساب‌های فعال')} />
      <AppDataGrid rows={rows} columns={columns} loading={loading} toolbar pagination emptyTitle="سازمانی به بازاریاب منتسب نشده است" />
      {dialog && (
        <ReassignDialog key={dialog.key} open current={dialog.current} onClose={() => setDialog(null)}
          onSubmit={async (tenantId, data) => {
            await reassignAttribution(tenantId, data);
            setMessage(t('انتساب تغییر کرد.'));
            setLoading(true);
            setReloadKey((k) => k + 1);
          }} />
      )}
    </SalesPageShell>
  );
};

export default AttributionListPage;
