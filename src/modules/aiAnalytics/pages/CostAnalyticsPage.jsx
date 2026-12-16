import { useTranslation } from 'react-i18next';

import { Grid, Stack } from '@mui/material';

import { getCostAnalytics } from '../api/aiAnalyticsApi';
import { usePeriod, useAnalyticsData } from '../hooks/useAnalytics';
import AnalyticsPageShell from '../components/AnalyticsPageShell';
import AnalyticsSummaryCards from '../components/AnalyticsSummaryCards';
import AnalyticsChart from '../components/AnalyticsChart';
import AnalyticsTable from '../components/AnalyticsTable';
import { LimitationsCard } from '../components/InsightCards';
import { monthlyToChart } from '../utils/analytics';
import { changeTrend } from '../utils/format';
import { renderPlate } from '@/components/common/plate';

// ✅ تحلیل مالی: هزینه به تفکیک بخش و خودرو، روند ماهانه، مقایسه با دوره‌ی قبل (همه decimal و از سرور)
const CostAnalyticsPage = () => {
  const { t } = useTranslation();
  const period = usePeriod();
  const { data, loading, error } = useAnalyticsData(getCostAnalytics, period.params);

  const breakdown = data
    ? [
        { name: t('سوخت'), current: data.totals.fuel, previous: data.previousPeriodTotals.fuel },
        { name: t('سرویس و تعمیر'), current: data.totals.maintenance, previous: data.previousPeriodTotals.maintenance },
        { name: t('معاینه فنی'), current: data.totals.inspection, previous: data.previousPeriodTotals.inspection },
        { name: t('بیمه'), current: data.totals.insurance, previous: data.previousPeriodTotals.insurance },
        { name: t('سایر هزینه‌ها'), current: data.totals.otherExpenses, previous: data.previousPeriodTotals.otherExpenses },
        { name: t('جمع'), current: data.totals.total, previous: data.previousPeriodTotals.total },
      ]
    : [];

  return (
    <AnalyticsPageShell title="تحلیل هزینه‌ها" subtitle="هزینه‌های عملیاتی ناوگان و روند آن‌ها" period={period} loading={loading} error={error}>
      {data && (
        <Stack spacing={3}>
          <AnalyticsSummaryCards
            items={[
              { title: 'کل هزینه‌ها', value: data.totals.total, unit: 'rial', icon: 'money', color: 'secondary', trend: changeTrend(t, data.totalChangePercent) },
              { title: 'هزینه به‌ازای هر خودرو', value: data.costPerVehicle, unit: 'rial', icon: 'vehicle' },
              { title: 'هزینه‌ی هر کیلومتر', value: data.costPerKm, unit: 'rialPerKm', icon: 'money', basis: 'Estimate' },
              { title: 'هزینه‌ی سوخت', value: data.totals.fuel, unit: 'rial', icon: 'fuel' },
            ]}
          />

          <AnalyticsChart
            title="روند ماهانه‌ی هزینه‌ها"
            chart={{ type: 'line', unit: 'rial', ...monthlyToChart(data.monthly, t('کل هزینه‌ها'), t('سوخت')) }}
          />

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 6 }}>
              <AnalyticsTable
                title="مقایسه با دوره‌ی قبل (هم‌طول)"
                columns={[
                  { key: 'name', label: 'بخش' },
                  { key: 'current', label: 'این دوره (ریال)', numeric: true },
                  { key: 'previous', label: 'دوره‌ی قبل (ریال)', numeric: true },
                ]}
                rows={breakdown}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <AnalyticsTable
                title="هزینه‌ها به تفکیک نوع"
                columns={[
                  { key: 'name', label: 'نوع هزینه' },
                  { key: 'count', label: 'تعداد', numeric: true },
                  { key: 'amount', label: 'مبلغ (ریال)', numeric: true },
                ]}
                rows={data.byExpenseType}
              />
            </Grid>
            <Grid size={12}>
              <AnalyticsTable
                title="هزینه به تفکیک خودرو"
                columns={[
                  { key: 'plateNumber', label: 'پلاک', render: renderPlate() },
                  { key: 'fuel', label: 'سوخت', numeric: true },
                  { key: 'maintenance', label: 'سرویس و تعمیر', numeric: true },
                  { key: 'other', label: 'سایر', numeric: true },
                  { key: 'total', label: 'جمع (ریال)', numeric: true },
                  { key: 'kmDriven', label: 'کیلومتر', numeric: true },
                  { key: 'costPerKm', label: 'هزینه‌ی هر کیلومتر', numeric: true },
                ]}
                rows={data.vehicles.map((v) => ({
                  plateNumber: v.plateNumber,
                  fuel: v.costs.fuel,
                  maintenance: v.costs.maintenance,
                  other: v.costs.inspection + v.costs.insurance + v.costs.otherExpenses,
                  total: v.costs.total,
                  kmDriven: v.kmDriven,
                  costPerKm: v.costPerKm,
                }))}
                maxRows={30}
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

export default CostAnalyticsPage;
