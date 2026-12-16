import { useTranslation } from 'react-i18next';

import { Grid, Stack } from '@mui/material';

import { formatDate } from '@/utils';

import { getMaintenanceAnalytics } from '../api/aiAnalyticsApi';
import { usePeriod, useAnalyticsData } from '../hooks/useAnalytics';
import AnalyticsPageShell from '../components/AnalyticsPageShell';
import AnalyticsSummaryCards from '../components/AnalyticsSummaryCards';
import AnalyticsChart from '../components/AnalyticsChart';
import AnalyticsTable from '../components/AnalyticsTable';
import { LimitationsCard } from '../components/InsightCards';
import { monthlyToChart } from '../utils/analytics';
import { renderPlate } from '@/components/common/plate';

const dueColumns = [
  { key: 'plateNumber', label: 'پلاک', render: renderPlate() },
  { key: 'serviceType', label: 'نوع سرویس' },
  { key: 'remainingKm', label: 'کیلومتر مانده', numeric: true },
  { key: 'remainingDays', label: 'روز مانده', numeric: true },
  { key: 'dueDate', label: 'موعد', render: (r) => (r.dueDate ? formatDate(r.dueDate) : '—') },
];

// ✅ تحلیل نگهداری: هزینه، خرابی تکراری، هزینه‌ی غیرعادی بالا، سرویس‌های معوق و نزدیک
const MaintenanceAnalyticsPage = () => {
  const { t } = useTranslation();
  const period = usePeriod();
  const { data, loading, error } = useAnalyticsData(getMaintenanceAnalytics, period.params);

  return (
    <AnalyticsPageShell title="تحلیل نگهداری و تعمیرات" subtitle="هزینه‌ها، خرابی‌های تکراری و سرویس‌های دوره‌ای" period={period} loading={loading} error={error}>
      {data && (
        <Stack spacing={3}>
          <AnalyticsSummaryCards
            items={[
              { title: 'هزینه‌ی نگهداری', value: data.totalCost, unit: 'rial', icon: 'money', color: 'secondary' },
              { title: 'تعداد سرویس و تعمیر', value: data.serviceEvents, unit: 'count', icon: 'service' },
              { title: 'سرویس دوره‌ای', value: data.periodicServiceEvents, unit: 'count', icon: 'check', color: 'success' },
              { title: 'تعمیر', value: data.repairEvents, unit: 'count', icon: 'service', color: 'warning' },
              { title: 'خودرو در تعمیر', value: data.vehiclesUnderMaintenance, unit: 'count', icon: 'vehicle', color: 'warning' },
              { title: 'سرویس معوق', value: data.overdueServices.length, unit: 'count', icon: 'error', color: 'error', basis: 'RuleBased' },
              { title: 'سرویس نزدیک', value: data.upcomingServices.length, unit: 'count', icon: 'warning', color: 'warning', basis: 'RuleBased' },
              { title: 'خرابی تکراری', value: data.repeatedFailures.length, unit: 'count', icon: 'warning', color: 'error', basis: 'RuleBased' },
            ]}
          />

          <AnalyticsChart title="هزینه‌ی ماهانه‌ی نگهداری" chart={{ type: 'bar', unit: 'rial', ...monthlyToChart(data.monthly, t('هزینه (ریال)')) }} />

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 6 }}>
              <AnalyticsTable title="سرویس‌های معوق" columns={dueColumns} rows={data.overdueServices} emptyText="سرویس معوقی وجود ندارد." />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <AnalyticsTable title="سرویس‌های نزدیک" columns={dueColumns} rows={data.upcomingServices} emptyText="سرویس نزدیکی وجود ندارد." />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <AnalyticsTable
                title="هزینه‌ی نگهداری به تفکیک خودرو"
                columns={[
                  { key: 'plateNumber', label: 'پلاک', render: renderPlate() },
                  { key: 'events', label: 'تعداد', numeric: true },
                  { key: 'cost', label: 'هزینه (ریال)', numeric: true },
                ]}
                rows={data.vehicles}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <AnalyticsTable
                title="خودروهای با هزینه‌ی غیرعادی بالا"
                columns={[
                  { key: 'plateNumber', label: 'پلاک', render: renderPlate() },
                  { key: 'cost', label: 'هزینه (ریال)', numeric: true },
                  { key: 'fleetMedianCost', label: 'میانه‌ی ناوگان', numeric: true },
                ]}
                rows={data.highCostVehicles}
                emptyText="موردی پیدا نشد."
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <AnalyticsTable
                title="خرابی‌های تکراری"
                columns={[
                  { key: 'plateNumber', label: 'پلاک', render: renderPlate() },
                  { key: 'serviceType', label: 'نوع تعمیر' },
                  { key: 'count', label: 'تعداد', numeric: true },
                  { key: 'lastDate', label: 'آخرین بار', render: (r) => formatDate(r.lastDate) },
                ]}
                rows={data.repeatedFailures}
                emptyText="خرابی تکراری دیده نشد."
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <AnalyticsTable
                title="هزینه به تفکیک نوع سرویس"
                columns={[
                  { key: 'name', label: 'نوع سرویس' },
                  { key: 'count', label: 'تعداد', numeric: true },
                  { key: 'amount', label: 'هزینه (ریال)', numeric: true },
                ]}
                rows={data.byServiceType}
              />
            </Grid>
            <Grid size={12}>
              <LimitationsCard items={data.limitations} />
            </Grid>
          </Grid>
        </Stack>
      )}
    </AnalyticsPageShell>
  );
};

export default MaintenanceAnalyticsPage;
