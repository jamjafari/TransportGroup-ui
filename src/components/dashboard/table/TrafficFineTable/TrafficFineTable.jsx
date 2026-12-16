import { memo, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { StatusChip } from '@/components/common/chips';
import { plateColumn } from '@/components/common/plate';
import useDashboardSearch from '@/pages/dashboard/hooks/useDashboardSearch';
import useDashboardWidget from '@/pages/dashboard/hooks/useDashboardWidget';
import DashboardRepository from '@/repositories/dashboard/dashboard.repository';
import useTranslatedColumns from '@/hooks/useTranslatedColumns';
import i18n from '@/i18n';
import { formatCurrency, formatJalaliDate, moneyUnit } from '@/utils';
import { fineStatusChipKey, violationTypeLabel } from '@/modules/trafficFines/constants';

import { DashboardTable } from '../widgets';

// ✅ جرایم پرداخت‌نشده یا اعتراض‌شده؛ معوق‌ها بالای جدول
const TrafficFineTable = () => {
  const { filters } = useDashboardSearch();
  const { t } = useTranslation();

  const widget = useDashboardWidget({
    title: 'جرایم پرداخت‌نشده',
    subtitle: 'جرایم معوق بالای فهرست',
    fetcher: () => DashboardRepository.getOpenTrafficFines(filters),
  });

  const baseColumns = useMemo(
    () => [
      plateColumn({ field: 'plateNumber', headerName: 'خودرو', flex: 1 }),
      { field: 'driverName', headerName: 'راننده', flex: 1, renderCell: ({ value }) => value || '—' },
      { field: 'violationDate', headerName: 'تاریخ تخلف', flex: 1, renderCell: ({ value }) => formatJalaliDate(value) },
      { field: 'violationType', headerName: 'نوع تخلف', flex: 1.2, renderCell: ({ value }) => i18n.t(violationTypeLabel(value)) },
      { field: 'amount', headerName: t('مبلغ ({{unit}})', { unit: moneyUnit() }), flex: 1, renderCell: ({ value }) => formatCurrency(value) },
      { field: 'dueDate', headerName: 'مهلت پرداخت', flex: 1, renderCell: ({ value }) => (value ? formatJalaliDate(value) : '—') },
      {
        field: 'status',
        headerName: 'وضعیت',
        flex: 1,
        renderCell: ({ row }) => <StatusChip status={fineStatusChipKey(row.status, row.isOverdue)} />,
      },
    ],
    [t],
  );

  const columns = useTranslatedColumns(baseColumns);

  return <DashboardTable {...widget} columns={columns} rows={widget.rows} />;
};

export default memo(TrafficFineTable);
