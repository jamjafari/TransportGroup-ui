import { memo, useCallback, useEffect, useMemo, useState } from 'react';
import { Alert, Chip, Stack } from '@mui/material';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { AppButton, AppDataGrid, ConfirmDialog, DashboardColumn, DashboardGrid, KpiCard } from '@/components';
import { plateColumn } from '@/components/common/plate';
import { useAuth, useTranslatedColumns } from '@/hooks';
import { formatCurrency, formatJalaliDate, formatNumber, moneyUnit } from '@/utils';

import DriverEntryReviewBar from '@/components/common/review/DriverEntryReviewBar';
import useDriverEntryReview from '@/components/common/review/useDriverEntryReview';
import PushToggle from '@/modules/messaging/components/PushToggle';

import useWaybills from '../hooks/useWaybills';
import { WAYBILL_STATUS_COLOR, waybillSourceLabel, waybillStatusLabel } from '../constants';

const reviewUrl = (id) => `/waybills/${id}/review-complete`;

// ✅ فهرست بارنامه‌ها (افزونه‌ی سازمان)
const WaybillListPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { can } = useAuth();
  const { waybills, loading, getAll, remove } = useWaybills();
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [loadError, setLoadError] = useState(null);
  // ✅ بارنامه‌های ثبت‌شده توسط راننده: برجسته تا اپراتور بررسی، مدارک را کامل و «تکمیل شد» بزند
  const [searchParams] = useSearchParams();
  const review = useDriverEntryReview(waybills, reviewUrl, getAll, searchParams.get('review') === '1');
  const { complete, busyId } = review;

  useEffect(() => {
    getAll().catch((error) => setLoadError(error));
  }, [getAll]);

  const handleDeleteConfirm = useCallback(async () => {
    if (!deleteTarget) return;
    await remove(deleteTarget.id);
    setDeleteTarget(null);
    getAll();
  }, [deleteTarget, remove, getAll]);

  const totals = useMemo(() => {
    const active = waybills.filter((w) => w.status !== 'Cancelled');
    return {
      count: waybills.length,
      inTransit: waybills.filter((w) => w.status === 'InTransit' || w.status === 'Issued').length,
      weight: active.reduce((sum, w) => sum + (w.weightKg || 0), 0),
      freight: active.reduce((sum, w) => sum + (w.freightAmount || 0), 0),
    };
  }, [waybills]);

  const baseColumns = useMemo(
    () => [
      { field: 'waybillNumber', headerName: 'شماره بارنامه', width: 140 },
      {
        field: 'issueDate',
        headerName: 'تاریخ صدور',
        width: 115,
        renderCell: ({ value }) => formatJalaliDate(value),
      },
      plateColumn({ field: 'plateNumber', headerName: 'خودرو', width: 150 }),
      { field: 'driverName', headerName: 'راننده', width: 140, valueFormatter: (v) => v || '—' },
      {
        field: 'route',
        headerName: 'مسیر',
        width: 180,
        valueGetter: (_, row) => [row.origin, row.destination].filter(Boolean).join(' ← ') || '—',
      },
      { field: 'cargoType', headerName: 'نوع کالا', width: 150, valueFormatter: (v) => v || '—' },
      {
        field: 'weightKg',
        headerName: 'وزن (کیلوگرم)',
        width: 120,
        renderCell: ({ value }) => (value != null ? formatNumber(value) : '—'),
      },
      {
        field: 'freightAmount',
        // ✅ کرایه با ضریب (مثلاً میلیون تومان)؛ عنوان همین‌جا ترجمه می‌شود چون واحد متغیر است
        headerName: t('کرایه ({{unit}})', { unit: moneyUnit() }),
        width: 130,
        renderCell: ({ value }) => (value != null ? formatCurrency(value) : '—'),
      },
      {
        field: 'status',
        headerName: 'وضعیت',
        width: 120,
        renderCell: ({ value }) => (
          <Chip size="small" color={WAYBILL_STATUS_COLOR[value] ?? 'default'} label={t(waybillStatusLabel(value))} />
        ),
        valueFormatter: (value) => waybillStatusLabel(value),
      },
      {
        field: 'source',
        headerName: 'ثبت از',
        width: 120,
        renderCell: ({ value }) => t(waybillSourceLabel(value)),
        valueFormatter: (value) => waybillSourceLabel(value),
      },
      {
        field: 'actions',
        headerName: 'عملیات',
        width: 230,
        renderCell: ({ row }) => (
          <>
            {row.needsReview && can('Waybill.Edit') && (
              <AppButton
                size="small"
                color="warning"
                loading={busyId === row.id}
                onClick={(event) => {
                  event.stopPropagation();
                  complete(row.id);
                }}
                labelKey="تکمیل شد"
              />
            )}
            <AppButton
              size="small"
              onClick={(event) => {
                event.stopPropagation();
                navigate(`/waybills/edit/${row.id}`);
              }}
              labelKey="ویرایش"
            />
            {can('Waybill.Delete') && (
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
    [navigate, can, t, busyId, complete],
  );

  const columns = useTranslatedColumns(baseColumns);

  if (loadError) return <Alert severity="warning">{loadError.message}</Alert>;

  return (
    <>
      <DashboardGrid>
        <DashboardColumn xs={12} sm={6} lg={3}>
          <KpiCard title="تعداد بارنامه‌ها" value={formatNumber(totals.count)} color="primary" icon="report" />
        </DashboardColumn>
        <DashboardColumn xs={12} sm={6} lg={3}>
          <KpiCard title="بار در راه" value={formatNumber(totals.inTransit)} color="warning" icon="warning" subtitle="صادرشده یا در راه" />
        </DashboardColumn>
        <DashboardColumn xs={12} sm={6} lg={3}>
          <KpiCard title="جمع وزن بار" value={formatNumber(totals.weight)} color="info" icon="report" subtitle="کیلوگرم، بدون ابطال‌شده‌ها" />
        </DashboardColumn>
        <DashboardColumn xs={12} sm={6} lg={3}>
          <KpiCard title="جمع کرایه" value={formatCurrency(totals.freight)} color="success" icon="money" subtitle={t('{{unit}}، بدون ابطال‌شده‌ها', { unit: moneyUnit() })} />
        </DashboardColumn>
      </DashboardGrid>

      <Stack direction="row" spacing={1} sx={{ my: 2 }} flexWrap="wrap" useFlexGap>
        {can('Waybill.Create') && <AppButton onClick={() => navigate('/waybills/create')} labelKey="ثبت بارنامه" />}
        {/* ✅ اعلان ثبت‌های تازه‌ی راننده برای اپراتور (روی همین مرورگر/گوشی) */}
        {can('Waybill.Edit') && (
          <PushToggle app="office" quiet onLabel="اعلان ثبت‌های راننده روشن است" offLabel="اعلان ثبت‌های راننده" />
        )}
      </Stack>

      <DriverEntryReviewBar
        count={review.pendingCount}
        filtering={review.filtering}
        onToggle={review.toggleReviewOnly}
        error={review.error}
      />

      <AppDataGrid
        rows={review.visibleRows}
        getRowHighlight={review.getRowHighlight}
        columns={columns}
        loading={loading}
        toolbar
        pagination
        onRowClick={(row) => navigate(`/waybills/edit/${row.id}`)}
        emptyTitle="بارنامه‌ای ثبت نشده است"
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="حذف بارنامه"
        message={t('آیا از حذف {{entity}} «{{name}}» مطمئن هستید؟', {
          entity: t('بارنامه'),
          name: deleteTarget?.waybillNumber ?? '',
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

export default memo(WaybillListPage);
