import { memo, useMemo } from 'react';
import { useTranslation } from 'react-i18next';

import { AppDataGrid, AttachmentsButton, StatusChip } from '@/components';
import { plateColumn } from '@/components/common/plate';
import { ATTACHMENT_OWNER_TYPE } from '@/constants/attachmentTypes';
import { useTranslatedColumns } from '@/hooks';
import i18n from '@/i18n';
import { formatJalaliDate, formatNumber, formatScaled, moneyUnit } from '@/utils';
import { getStatusLabel } from '@/utils/statusLabels';
import { fineStatusChipKey, finePayerLabel, violationTypeLabel } from '@/modules/trafficFines/constants';

const dash = (value) => (value === null || value === undefined || value === '' ? '—' : value);

// ✅ ستون‌های money: عنوان با واحد مبالغ (مثلاً «مبلغ (میلیون تومان)») و عدد با ضریب
const BASE_COLUMNS = [
  plateColumn({ field: 'plateNumber', headerName: 'خودرو', flex: 1 }),
  { field: 'driverName', headerName: 'راننده', flex: 1.2, valueFormatter: dash },
  { field: 'violationDate', headerName: 'تاریخ تخلف', flex: 1, renderCell: ({ value }) => formatJalaliDate(value) },
  {
    field: 'violationType',
    headerName: 'نوع تخلف',
    flex: 1.4,
    renderCell: ({ value }) => i18n.t(violationTypeLabel(value)),
    valueFormatter: (value) => violationTypeLabel(value),
  },
  { field: 'location', headerName: 'محل تخلف', flex: 1.4, valueFormatter: dash },
  { field: 'amount', headerName: 'مبلغ ({{unit}})', flex: 1, money: true },
  {
    field: 'negativePoints',
    headerName: 'نمره منفی',
    flex: 0.8,
    renderCell: ({ value }) => (value != null ? formatNumber(value) : '—'),
  },
  {
    field: 'status',
    headerName: 'وضعیت',
    flex: 1.1,
    renderCell: ({ row }) => <StatusChip status={fineStatusChipKey(row.status, row.isOverdue)} />,
    valueFormatter: (_, row) => getStatusLabel(fineStatusChipKey(row.status, row.isOverdue)),
  },
  {
    field: 'paidBy',
    headerName: 'پرداخت‌کننده',
    flex: 1,
    renderCell: ({ value }) => (value ? i18n.t(finePayerLabel(value)) : '—'),
    valueFormatter: (value) => (value ? finePayerLabel(value) : '—'),
  },
  { field: 'ticketNumber', headerName: 'شماره قبض', flex: 1, valueFormatter: dash },
  {
    field: 'attachments',
    headerName: 'مدارک',
    width: 90,
    renderCell: ({ row }) => (
      <AttachmentsButton
        ownerType={ATTACHMENT_OWNER_TYPE.TRAFFIC_FINE}
        ownerId={row.id}
        title={i18n.t('مدارک جریمه — {{name}}', { name: row.ticketNumber || row.plateNumber })}
      />
    ),
  },
];

const TrafficFineReportTable = ({ rows = [], loading }) => {
  const { t } = useTranslation();
  const baseColumns = useMemo(
    () =>
      BASE_COLUMNS.map(({ money, ...column }) =>
        money
          ? { ...column, headerName: t(column.headerName, { unit: moneyUnit() }), renderCell: ({ value }) => formatScaled(value) }
          : column,
      ),
    [t],
  );
  const columns = useTranslatedColumns(baseColumns);
  return <AppDataGrid rows={rows} columns={columns} loading={loading} toolbar pagination emptyTitle="جریمه‌ای ثبت نشده است" />;
};

export default memo(TrafficFineReportTable);
