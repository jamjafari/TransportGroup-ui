import { useTranslation } from 'react-i18next';

import { Chip, Grid, Stack } from '@mui/material';

import { getFuelAnalytics } from '../api/aiAnalyticsApi';
import { usePeriod, useAnalyticsData } from '../hooks/useAnalytics';
import AnalyticsPageShell from '../components/AnalyticsPageShell';
import AnalyticsSummaryCards from '../components/AnalyticsSummaryCards';
import AnalyticsChart from '../components/AnalyticsChart';
import AnalyticsTable from '../components/AnalyticsTable';
import { LimitationsCard } from '../components/InsightCards';
import { monthlyToChart } from '../utils/analytics';
import { changeTrend } from '../utils/format';
import { renderPlate } from '@/components/common/plate';

// ✅ تحلیل سوخت: مصرف باک‌پر‌تا‌باک‌پر، مقایسه با خودروهای مشابه (قاعده‌محور)، روند ماهانه
const FuelAnalyticsPage = () => {
  const { t } = useTranslation();
  const period = usePeriod();
  const { data, loading, error } = useAnalyticsData(getFuelAnalytics, period.params);

  return (
    <AnalyticsPageShell title="تحلیل سوخت" subtitle="مصرف، هزینه و مقایسه‌ی خودروهای مشابه" period={period} loading={loading} error={error}>
      {data && (
        <Stack spacing={3}>
          <AnalyticsSummaryCards
            items={[
              { title: 'سوخت مصرفی', value: data.totalLiters, unit: 'liters', icon: 'fuel' },
              { title: 'هزینه‌ی سوخت', value: data.totalCost, unit: 'rial', icon: 'money', color: 'secondary',
                trend: changeTrend(t, data.monthOverMonthCostChangePercent), subtitle: 'تغییر: ماه جاری نسبت به ماه قبل' },
              { title: 'مصرف در ۱۰۰ کیلومتر', value: data.fleetLitersPer100Km, unit: 'l100km', icon: 'fuel', color: 'info' },
              { title: 'هزینه‌ی سوخت هر کیلومتر', value: data.fuelCostPerKm, unit: 'rialPerKm', icon: 'money', basis: 'Estimate' },
              { title: 'میانگین سوخت هر خودرو', value: data.averageLitersPerVehicle, unit: 'liters', icon: 'vehicle' },
              { title: 'تعداد سوخت‌گیری', value: data.recordCount, unit: 'count', icon: 'report' },
              { title: 'خودرو با مصرف غیرعادی', value: data.vehicles.filter((v) => v.unusualConsumption).length, unit: 'count', icon: 'warning', color: 'warning', basis: 'RuleBased' },
            ]}
          />

          <AnalyticsChart
            title="هزینه و حجم ماهانه‌ی سوخت"
            chart={{ type: 'bar', unit: 'rial', ...monthlyToChart(data.monthly, t('هزینه (ریال)')) }}
          />

          <AnalyticsTable
            title="مصرف سوخت به تفکیک خودرو"
            columns={[
              { key: 'plateNumber', label: 'پلاک', render: renderPlate() },
              { key: 'peerGroup', label: 'گروه مشابه' },
              { key: 'liters', label: 'لیتر', numeric: true, digits: 1 },
              { key: 'cost', label: 'هزینه (ریال)', numeric: true },
              { key: 'litersPer100Km', label: 'لیتر در ۱۰۰ کیلومتر', numeric: true, digits: 2 },
              { key: 'peerMedianLitersPer100Km', label: 'میانه‌ی گروه', numeric: true, digits: 2 },
              {
                key: 'deviationPercent',
                label: 'اختلاف',
                render: (r) =>
                  r.deviationPercent === null || r.deviationPercent === undefined ? '—' : (
                    <Chip size="small" color={r.unusualConsumption ? 'warning' : 'default'}
                      label={`${r.deviationPercent > 0 ? '+' : ''}${r.deviationPercent}${t('٪')}`} />
                  ),
              },
            ]}
            rows={data.vehicles}
            maxRows={30}
          />

          <Grid container>
            <Grid size={12}>
              <LimitationsCard items={data.limitations} />
            </Grid>
          </Grid>
        </Stack>
      )}
    </AnalyticsPageShell>
  );
};

export default FuelAnalyticsPage;
