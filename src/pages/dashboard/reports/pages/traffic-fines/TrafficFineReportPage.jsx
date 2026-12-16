import { useMemo } from 'react';
import { Alert } from '@mui/material';
import { useTranslation } from 'react-i18next';

import {
  AppLoader,
  DashboardCard,
  DashboardColumn,
  DashboardGrid,
  DashboardSection,
  KpiCard,
  LineChart,
  PieChart,
} from '@/components';
import DashboardSearchShortForm from '@/pages/dashboard/components/DashboardSearch/DashboardSearchShortForm';
import DashboardSearchProvider from '@/pages/dashboard/context/DashboardSearchProvider';
import { formatCurrency, formatMoney, formatNumber, moneyUnit } from '@/utils';
import { fineStatusLabel, violationTypeLabel } from '@/modules/trafficFines/constants';

import ReportLayout from '../../components/ReportLayout';
import RankedBars from './RankedBars';
import TrafficFineReportTable from './TrafficFineReportTable';
import useTrafficFineReport from './useTrafficFineReport';

const TrafficFineReportContent = () => {
  const { t } = useTranslation();
  const { data, loading, error } = useTrafficFineReport();

  const summary = data?.summary ?? {};
  const charts = data?.charts ?? {};

  const kpis = [
    { title: 'تعداد جرایم', value: formatNumber(summary.totalCount ?? 0), color: 'primary', icon: 'report' },
    { title: 'جمع مبلغ جرایم', value: formatCurrency(summary.totalAmount ?? 0), color: 'info', icon: 'money', subtitle: t('{{unit}}، بدون ابطال‌شده‌ها', { unit: moneyUnit() }) },
    { title: 'پرداخت‌شده', value: formatCurrency(summary.paidAmount ?? 0), color: 'success', icon: 'check', subtitle: t('{{amount}} بر عهده‌ی رانندگان', { amount: formatMoney(summary.driverPaidAmount ?? 0) }) },
    { title: 'مبلغ پرداخت‌نشده', value: formatCurrency(summary.unpaidAmount ?? 0), color: 'warning', icon: 'warning', subtitle: t('{{unit}}، شامل جرایم اعتراض‌شده', { unit: moneyUnit() }) },
    { title: 'جرایم معوق', value: formatNumber(summary.overdueCount ?? 0), color: 'error', icon: 'expired', subtitle: formatMoney(summary.overdueAmount ?? 0) },
    { title: 'جمع نمره منفی', value: formatNumber(summary.totalNegativePoints ?? 0), color: 'secondary', icon: 'error' },
  ];

  const byType = useMemo(
    () => (charts.byType ?? []).map((x) => ({ key: x.key, label: t(violationTypeLabel(x.key)), amount: x.amount, count: x.count })),
    [charts.byType, t],
  );
  const topDrivers = useMemo(
    () => (charts.topDrivers ?? []).map((x) => ({ key: x.driverId, label: x.driverName, amount: x.amount, count: x.count, color: 'warning' })),
    [charts.topDrivers],
  );

  return (
    <ReportLayout title="گزارش جرایم رانندگی" subtitle="مبلغ، نوع تخلف، وضعیت پرداخت و رانندگان پرجریمه">
      <DashboardSection title="جستجو">
        <DashboardSearchShortForm />
      </DashboardSection>

      {loading && <AppLoader />}
      {!loading && error && <Alert severity="error">{error.message}</Alert>}

      {!loading && !error && data && (
        <>
          <DashboardSection title="خلاصه">
            <DashboardGrid>
              {kpis.map((kpi) => (
                <DashboardColumn key={kpi.title} xs={12} sm={6} lg={4}>
                  <KpiCard {...kpi} />
                </DashboardColumn>
              ))}
            </DashboardGrid>
          </DashboardSection>

          <DashboardSection title="نمودارها">
            <DashboardGrid>
              <DashboardColumn xs={12} lg={8}>
                {/* فقط مبلغ: تعداد (چند مورد) روی همان محور مبلغ (میلیون تومان) صاف و نامرئی می‌شد */}
                <DashboardCard title="روند ماهانه‌ی جرایم" subtitle={t('مبلغ جرایم ({{unit}}) در ۱۲ ماه اخیر', { unit: moneyUnit() })}>
                  <LineChart
                    categories={charts.monthlyCategories ?? []}
                    series={[{ name: 'مبلغ جریمه', data: charts.monthlyAmounts ?? [], color: '#d32f2f' }]}
                    tooltip
                    legend
                    money
                  />
                </DashboardCard>
              </DashboardColumn>

              <DashboardColumn xs={12} md={6} lg={4}>
                <DashboardCard title="وضعیت جرایم" subtitle="تعداد بر اساس وضعیت پرداخت">
                  <PieChart
                    labels={(charts.byStatus ?? []).map((x) => fineStatusLabel(x.key))}
                    series={(charts.byStatus ?? []).map((x) => x.count)}
                    legend
                    tooltip
                  />
                </DashboardCard>
              </DashboardColumn>

              <DashboardColumn xs={12} md={6}>
                <RankedBars title="مبلغ بر اساس نوع تخلف" subtitle="پرهزینه‌ترین تخلف‌ها" items={byType} emptyText="جریمه‌ای در این بازه ثبت نشده است" />
              </DashboardColumn>

              <DashboardColumn xs={12} md={6}>
                <RankedBars title="رانندگان پرجریمه" subtitle="۵ راننده با بیشترین مبلغ جریمه" items={topDrivers} emptyText="برای جرایم این بازه راننده‌ای ثبت نشده است" />
              </DashboardColumn>
            </DashboardGrid>
          </DashboardSection>

          <DashboardSection title="جداول">
            <DashboardCard title="فهرست جرایم" subtitle="همه‌ی جرایم بازه‌ی انتخاب‌شده">
              <TrafficFineReportTable rows={data.table} loading={loading} />
            </DashboardCard>
          </DashboardSection>
        </>
      )}
    </ReportLayout>
  );
};

const TrafficFineReportPage = () => (
  <DashboardSearchProvider>
    <TrafficFineReportContent />
  </DashboardSearchProvider>
);

export default TrafficFineReportPage;
