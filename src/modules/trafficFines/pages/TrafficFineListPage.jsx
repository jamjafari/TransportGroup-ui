import { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { Stack } from '@mui/material';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { AppButton, AppDataGrid, ConfirmDialog, DashboardColumn, DashboardGrid, KpiCard, StatusChip } from '@/components';
import { plateColumn } from '@/components/common/plate';
import { useAuth, useTranslatedColumns } from '@/hooks';
import { formatCurrency, formatJalaliDate, formatNumber, moneyUnit } from '@/utils';
import { getStatusLabel } from '@/utils/statusLabels';

import useTrafficFines from '../hooks/useTrafficFines';
import { TRAFFIC_FINE_STATUS, fineStatusChipKey, violationTypeLabel } from '../constants';

const isEffective = (f) => f.status !== TRAFFIC_FINE_STATUS.CANCELLED;

const TrafficFineListPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { can } = useAuth();
  const { fines, loading, getFines, deleteFine } = useTrafficFines();
  const [deleteTarget, setDeleteTarget] = useState(null);

  useEffect(() => {
    getFines();
  }, [getFines]);

  const handleDeleteConfirm = useCallback(async () => {
    if (!deleteTarget) return;
    await deleteFine(deleteTarget.id);
    setDeleteTarget(null);
    getFines();
  }, [deleteTarget, deleteFine, getFines]);

  // خلاصه‌ی بالای صفحه: بدهی فعلی و موارد معوق
  const totals = useMemo(() => {
    const effective = fines.filter(isEffective);
    const unpaid = effective.filter((f) => f.status !== TRAFFIC_FINE_STATUS.PAID);
    const overdue = fines.filter((f) => f.isOverdue);
    return {
      count: fines.length,
      total: effective.reduce((sum, f) => sum + (f.amount || 0), 0),
      unpaid: unpaid.reduce((sum, f) => sum + (f.amount || 0), 0),
      overdueCount: overdue.length,
    };
  }, [fines]);

  const baseColumns = useMemo(
    () => [
      plateColumn({ field: 'plateNumber', headerName: 'خودرو', width: 160 }),
      { field: 'driverName', headerName: 'راننده', width: 150, valueFormatter: (v) => v || '—' },
      {
        field: 'violationDate',
        headerName: 'تاریخ تخلف',
        width: 120,
        renderCell: ({ value }) => formatJalaliDate(value),
      },
      {
        field: 'violationType',
        headerName: 'نوع تخلف',
        width: 170,
        renderCell: ({ value }) => t(violationTypeLabel(value)),
        valueFormatter: (value) => violationTypeLabel(value),
      },
      { field: 'location', headerName: 'محل تخلف', width: 180, valueFormatter: (v) => v || '—' },
      {
        field: 'amount',
        // ✅ مبلغ با ضریب (مثلاً میلیون تومان)؛ عنوان همین‌جا ترجمه می‌شود چون واحد متغیر است
        headerName: t('مبلغ ({{unit}})', { unit: moneyUnit() }),
        width: 130,
        renderCell: ({ value }) => formatCurrency(value),
      },
      {
        field: 'negativePoints',
        headerName: 'نمره منفی',
        width: 100,
        renderCell: ({ value }) => (value != null ? formatNumber(value) : '—'),
      },
      {
        field: 'status',
        headerName: 'وضعیت',
        width: 140,
        renderCell: ({ row }) => <StatusChip status={fineStatusChipKey(row.status, row.isOverdue)} />,
        valueFormatter: (_, row) => getStatusLabel(fineStatusChipKey(row.status, row.isOverdue)),
      },
      {
        field: 'dueDate',
        headerName: 'مهلت پرداخت',
        width: 120,
        renderCell: ({ value }) => (value ? formatJalaliDate(value) : '—'),
      },
      { field: 'ticketNumber', headerName: 'شماره قبض', width: 130, valueFormatter: (v) => v || '—' },
      {
        field: 'actions',
        headerName: 'عملیات',
        width: 140,
        renderCell: ({ row }) => (
          <>
            <AppButton
              size="small"
              onClick={(event) => {
                event.stopPropagation();
                navigate(`/traffic-fines/edit/${row.id}`);
              }}
              labelKey="ویرایش"
            />
            {can('TrafficFine.Delete') && (
              <AppButton
                size="small"
                color="error"
                onClick={(event) => {
                  event.stopPropagation();
                  setDeleteTarget(row);
                }}
                labelKey="حذف"
              />
            )}
          </>
        ),
      },
    ],
    [navigate, can, t],
  );

  const columns = useTranslatedColumns(baseColumns);

  return (
    <>
      <DashboardGrid>
        <DashboardColumn xs={12} sm={6} lg={3}>
          <KpiCard title="تعداد جرایم" value={formatNumber(totals.count)} color="primary" icon="report" />
        </DashboardColumn>
        <DashboardColumn xs={12} sm={6} lg={3}>
          <KpiCard title="جمع مبلغ جرایم" value={formatCurrency(totals.total)} color="info" icon="money" subtitle={t('{{unit}}، بدون ابطال‌شده‌ها', { unit: moneyUnit() })} />
        </DashboardColumn>
        <DashboardColumn xs={12} sm={6} lg={3}>
          <KpiCard title="مبلغ پرداخت‌نشده" value={formatCurrency(totals.unpaid)} color="warning" icon="warning" subtitle={t('{{unit}}، شامل جرایم اعتراض‌شده', { unit: moneyUnit() })} />
        </DashboardColumn>
        <DashboardColumn xs={12} sm={6} lg={3}>
          <KpiCard title="جرایم معوق" value={formatNumber(totals.overdueCount)} color="error" icon="expired" subtitle="گذشته از مهلت پرداخت" />
        </DashboardColumn>
      </DashboardGrid>

      <Stack direction="row" spacing={1} sx={{ my: 2 }} flexWrap="wrap" useFlexGap>
        {can('TrafficFine.Create') && (
          <AppButton onClick={() => navigate('/traffic-fines/create')} labelKey="ثبت جریمه" />
        )}
      </Stack>

      <AppDataGrid
        rows={fines}
        columns={columns}
        loading={loading}
        toolbar
        pagination
        onRowClick={(row) => navigate(`/traffic-fines/edit/${row.id}`)}
        emptyTitle="جریمه‌ای ثبت نشده است"
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="حذف جریمه"
        message={t('آیا از حذف {{entity}} «{{name}}» مطمئن هستید؟', {
          entity: t('جریمه'),
          name: deleteTarget ? `${deleteTarget.plateNumber ?? ''} — ${formatJalaliDate(deleteTarget.violationDate)}` : '',
        })}
        confirmText="حذف"
        cancelText="انصراف"
        severity="error"
        onConfirm={handleDeleteConfirm}
        onCancel={() => setDeleteTarget(null)}
      />
    </>
  );
};

export default memo(TrafficFineListPage);
