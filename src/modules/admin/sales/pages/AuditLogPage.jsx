import { useEffect, useMemo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Alert,
  Box,
  Button,
  Grid,
  MenuItem,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';

import { AppDataGrid, AppButton, AppJalaliDatePicker } from '@/components';
import { useTranslatedColumns } from '@/hooks';
import { formatDateTime, getTenantDisplayName } from '@/utils';

import { getAuditLogs } from '../api/salesApi';
import { toQueryDate } from '../utils/auditDiff';
import AuditDiffDialog from '../components/AuditDiffDialog';
import { HISTORY_ACTIONS } from '../partners/partnerLabels';

// ✅ تاریخچه‌ی فقط‌خواندنیِ تغییرات حساس (تنظیمات، نرخ‌ها، انتساب، عملیات مالی). هیچ ردیفی قابل ویرایش یا حذف نیست.
const ENTITY_LABELS = {
  BillingSettings: 'تنظیمات فروش و صورت‌حساب',
  Tenant: 'سازمان',
  SalesPartner: 'بازاریاب',
};

const ACTION_LABELS = {
  Create: 'ایجاد',
  Update: 'ویرایش',
  Delete: 'حذف',
  CreateSystemTenant: 'ساخت سازمان سیستمی',
};

// برچسب عملیات؛ عملیات بازاریاب برچسب‌های خودش را دارد
const actionLabel = (entityName, action) =>
  (entityName === 'SalesPartner' && HISTORY_ACTIONS[action]) || ACTION_LABELS[action] || action;

const TAKE_OPTIONS = [100, 200, 500, 1000];

const AuditLogPage = () => {
  const { t } = useTranslation();
  const [filters, setFilters] = useState({ entityName: '', from: null, to: null, take: 200 });
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [selected, setSelected] = useState(null);

  const [reloadKey, setReloadKey] = useState(0);

  // هر تغییر فیلتر یا «بازخوانی» ⇐ نمایش بارگذاری و درخواست دوباره
  const changeFilters = (patch) => {
    setLoading(true);
    setError(null);
    setFilters((f) => ({ ...f, ...patch }));
  };

  const reload = () => {
    setLoading(true);
    setError(null);
    setReloadKey((k) => k + 1);
  };

  useEffect(() => {
    let active = true;
    getAuditLogs({
      entityName: filters.entityName || undefined,
      from: toQueryDate(filters.from),
      to: toQueryDate(filters.to, 1),
      take: filters.take,
    })
      .then((data) => active && setRows(data))
      .catch((err) => active && setError(err))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [filters, reloadKey]);

  const baseColumns = useMemo(
    () => [
      { field: 'createdAt', headerName: 'زمان', width: 150, renderCell: ({ value }) => formatDateTime(value) },
      {
        field: 'actorFullName',
        headerName: 'کاربر',
        width: 160,
        renderCell: ({ row }) => row.actorFullName || row.actorUserName || '—',
      },
      {
        field: 'entityName',
        headerName: 'بخش',
        width: 180,
        renderCell: ({ value }) => (ENTITY_LABELS[value] ? t(ENTITY_LABELS[value]) : value),
      },
      { field: 'entityId', headerName: 'شناسه', width: 90, renderCell: ({ value }) => value || '—' },
      {
        field: 'action',
        headerName: 'عملیات',
        width: 150,
        renderCell: ({ row }) => t(actionLabel(row.entityName, row.action)),
      },
      {
        field: 'tenantName',
        headerName: 'سازمان',
        width: 160,
        renderCell: ({ row }) =>
          row.tenantId ? getTenantDisplayName({ name: row.tenantName, nameEn: row.tenantNameEn }) || `#${row.tenantId}` : '—',
      },
      { field: 'reason', headerName: 'دلیل', width: 200, renderCell: ({ value }) => value || '—' },
      {
        field: 'details',
        headerName: 'جزئیات',
        width: 110,
        renderCell: ({ row }) => (
          <AppButton
            size="small"
            labelKey="مشاهده"
            onClick={(e) => {
              e.stopPropagation();
              setSelected(row);
            }}
          />
        ),
      },
    ],
    [t],
  );

  const columns = useTranslatedColumns(baseColumns);

  return (
    <Paper elevation={0} sx={{ p: { xs: 2, md: 3 }, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
      <Stack spacing={2.5}>
        <Stack spacing={0.5}>
          <Typography variant="pageTitle">{t('تاریخچه‌ی تغییرات')}</Typography>
          <Typography variant="pageSubtitle" color="text.secondary">
            {t('چه کسی، چه زمانی و چه چیزی را در تنظیمات و اسناد حساس تغییر داده است')}
          </Typography>
        </Stack>

        <Grid container spacing={2} alignItems="center">
          <Grid size={{ xs: 12, md: 3 }}>
            <TextField
              select
              fullWidth
              size="small"
              label={t('بخش')}
              value={filters.entityName}
              onChange={(e) => changeFilters({ entityName: e.target.value })}
            >
              <MenuItem value="">{t('همه')}</MenuItem>
              {Object.entries(ENTITY_LABELS).map(([key, label]) => (
                <MenuItem key={key} value={key}>
                  {t(label)}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid size={{ xs: 6, md: 3 }}>
            <AppJalaliDatePicker size="small" label="از تاریخ" value={filters.from} onChange={(v) => changeFilters({ from: v })} />
          </Grid>
          <Grid size={{ xs: 6, md: 3 }}>
            <AppJalaliDatePicker size="small" label="تا تاریخ" value={filters.to} onChange={(v) => changeFilters({ to: v })} />
          </Grid>
          <Grid size={{ xs: 8, md: 2 }}>
            <TextField
              select
              fullWidth
              size="small"
              label={t('تعداد آخرین ردیف‌ها')}
              value={filters.take}
              onChange={(e) => changeFilters({ take: Number(e.target.value) })}
            >
              {TAKE_OPTIONS.map((n) => (
                <MenuItem key={n} value={n}>
                  {n}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
          <Grid size={{ xs: 4, md: 1 }}>
            <Button fullWidth startIcon={<RefreshIcon />} onClick={reload}>
              {t('بازخوانی')}
            </Button>
          </Grid>
        </Grid>

        {error && <Alert severity="error">{error.message}</Alert>}

        <Box>
          <AppDataGrid
            rows={rows}
            columns={columns}
            loading={loading}
            toolbar
            pagination
            onRowClick={setSelected}
            emptyTitle="تغییری ثبت نشده است"
          />
        </Box>
      </Stack>

      <AuditDiffDialog
        entry={selected}
        title={
          selected
            ? `${ENTITY_LABELS[selected.entityName] ? t(ENTITY_LABELS[selected.entityName]) : selected.entityName} — ${
                t(actionLabel(selected.entityName, selected.action))
              }`
            : ''
        }
        onClose={() => setSelected(null)}
      />
    </Paper>
  );
};

export default AuditLogPage;
