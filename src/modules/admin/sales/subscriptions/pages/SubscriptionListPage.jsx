import { useCallback, useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Alert, Box, Button, Chip, Grid, MenuItem, Stack, TextField, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';

import { AppButton, AppDataGrid } from '@/components';
import { useAuth, useTranslatedColumns } from '@/hooks';
import { formatDate, formatMoneyExact, formatNumber, getTenantDisplayName } from '@/utils';

import SalesPageShell from '../../components/SalesPageShell';
import {
  activateSubscription,
  cancelSubscription,
  createSubscription,
  getSubscriptions,
  migrateLegacy,
} from '../../api/salesApi';
import { CancelSubscriptionDialog, LegacyMigrationDialog, SubscriptionDialog } from '../components/SubscriptionDialogs';
import { SUBSCRIPTION_STATUSES, subscriptionStatus } from '../subscriptionLabels';

const money = (value) => formatMoneyExact(value);

// ✅ اشتراک سازمان‌ها: فهرست، ثبت با پیش‌نمایش، فعال‌سازی، لغو و مهاجرت مشتریان فعلی
const SubscriptionListPage = () => {
  const { t } = useTranslation();
  const { can } = useAuth();
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [filter, setFilter] = useState({ status: '', activeOnly: false });
  const [dialog, setDialog] = useState(null);
  const [message, setMessage] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  const canManage = can('Subscriptions.Manage');

  useEffect(() => {
    let active = true;
    getSubscriptions({ status: filter.status || undefined, activeOnly: filter.activeOnly })
      .then((data) => active && setRows(data))
      .catch((err) => active && setError(err))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [filter, reloadKey]);

  const change = (patch) => {
    setLoading(true);
    setError(null);
    setFilter((f) => ({ ...f, ...patch }));
  };

  const reload = useCallback((text) => {
    if (text) setMessage({ severity: 'success', text: t(text) });
    setLoading(true);
    setReloadKey((k) => k + 1);
  }, [t]);

  const baseColumns = useMemo(
    () => [
      { field: 'tenantName', headerName: 'سازمان', width: 190, renderCell: ({ row }) => getTenantDisplayName(row) },
      { field: 'planName', headerName: 'پلن', width: 130, renderCell: ({ row }) => row.planName || row.planCode },
      { field: 'vehicleCount', headerName: 'خودرو', width: 90, renderCell: ({ value }) => formatNumber(value) },
      {
        field: 'periodMonths',
        headerName: 'دوره',
        width: 90,
        renderCell: ({ value }) => t('{{n}} ماه', { n: formatNumber(value) }),
      },
      { field: 'startDate', headerName: 'از', width: 110, renderCell: ({ value }) => formatDate(value) },
      { field: 'endDate', headerName: 'تا', width: 110, renderCell: ({ value }) => formatDate(value) },
      {
        field: 'status',
        headerName: 'وضعیت',
        width: 130,
        renderCell: ({ row }) => {
          const s = subscriptionStatus(row.status);
          return <Chip size="small" color={s.color} label={t(s.label)} />;
        },
      },
      { field: 'finalAmount', headerName: 'مبلغ نهایی', width: 140, renderCell: ({ value }) => money(value, t) },
      {
        field: 'addOns',
        headerName: 'افزونه‌ها',
        width: 120,
        renderCell: ({ row }) => (row.addOns.filter((a) => a.isActive).map((a) => t(a.addOnName)).join('، ') || '—'),
      },
      {
        field: 'actions',
        headerName: 'عملیات',
        width: 200,
        renderCell: ({ row }) =>
          canManage &&
          (row.status === 'PendingPayment' || row.status === 'Draft' ? (
            <AppButton size="small" labelKey="فعال‌سازی" onClick={async (e) => {
              e.stopPropagation();
              await activateSubscription(row.id);
              reload('اشتراک فعال شد.');
            }} />
          ) : row.status === 'Active' ? (
            <AppButton size="small" color="error" labelKey="لغو" onClick={(e) => {
              e.stopPropagation();
              setDialog({ kind: 'cancel', key: Date.now(), subscription: row });
            }} />
          ) : null),
      },
    ],
    [t, canManage, reload],
  );
  const columns = useTranslatedColumns(baseColumns);

  return (
    <SalesPageShell
      title="اشتراک‌ها"
      subtitle="اشتراک سازمان‌های مشتری، پلن و تعداد خودرو، دوره و مبلغ ثبت‌شده"
      loading={loading && rows.length === 0}
      error={error}
      actions={
        canManage && (
          <>
            <Button size="small" variant="outlined" startIcon={<AutoAwesomeIcon />} onClick={() => setDialog({ kind: 'legacy', key: Date.now() })}>
              {t('مهاجرت مشتریان فعلی')}
            </Button>
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => setDialog({ kind: 'create', key: Date.now() })}>
              {t('ثبت اشتراک')}
            </Button>
          </>
        )
      }
    >
      {message && <Alert severity={message.severity} onClose={() => setMessage(null)}>{message.text}</Alert>}

      <Grid container spacing={2} alignItems="center">
        <Grid size={{ xs: 6, md: 3 }}>
          <TextField select fullWidth size="small" label={t('وضعیت')} value={filter.status}
            onChange={(e) => change({ status: e.target.value })}>
            <MenuItem value="">{t('همه')}</MenuItem>
            {SUBSCRIPTION_STATUSES.map((s) => (
              <MenuItem key={s.id} value={s.id}>
                {t(s.label)}
              </MenuItem>
            ))}
          </TextField>
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <TextField select fullWidth size="small" label={t('نمایش')} value={filter.activeOnly ? 'active' : 'all'}
            onChange={(e) => change({ activeOnly: e.target.value === 'active' })}>
            <MenuItem value="all">{t('همه')}</MenuItem>
            <MenuItem value="active">{t('فقط فعال')}</MenuItem>
          </TextField>
        </Grid>
      </Grid>

      <Box>
        <AppDataGrid rows={rows} columns={columns} loading={loading} toolbar pagination emptyTitle="اشتراکی ثبت نشده است" />
      </Box>

      <Typography variant="caption" color="text.secondary">
        {t('پس از ثبت، مبلغ و نسخه‌های قیمت استفاده‌شده در اشتراک ذخیره و قفل می‌شوند؛ تغییر قیمت‌ها اسناد قبلی را تغییر نمی‌دهد.')}
      </Typography>

      {dialog?.kind === 'create' && (
        <SubscriptionDialog key={dialog.key} open initialTenant={dialog.tenant} onClose={() => setDialog(null)}
          onSubmit={async (data) => {
            await createSubscription(data);
            reload('اشتراک ثبت شد.');
          }} />
      )}
      {dialog?.kind === 'cancel' && (
        <CancelSubscriptionDialog key={dialog.key} open subscription={dialog.subscription} onClose={() => setDialog(null)}
          onSubmit={async (data) => {
            await cancelSubscription(dialog.subscription.id, data);
            reload('اشتراک لغو شد.');
          }} />
      )}
      {dialog?.kind === 'legacy' && (
        <LegacyMigrationDialog key={dialog.key} open onClose={() => setDialog(null)}
          onMigrate={async () => {
            const result = await migrateLegacy();
            reload(t('{{n}} اشتراک ساخته شد.', { n: formatNumber(result.created) }));
          }} />
      )}
      <Stack direction="row" spacing={1}>
        <Typography variant="caption" color="text.secondary">
          {t('سازمان‌های بدون اشتراک همچنان از فرم سازمان قابل تنظیم‌اند؛ پس از ساخت اشتراک، فیلدهای اشتراک در فرم سازمان قفل می‌شوند.')}
        </Typography>
      </Stack>
    </SalesPageShell>
  );
};

export default SubscriptionListPage;
