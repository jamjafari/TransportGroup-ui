import { useTranslation } from 'react-i18next';

import { Grid, Stack } from '@mui/material';

import { getMissionAnalytics } from '../api/aiAnalyticsApi';
import { usePeriod, useAnalyticsData } from '../hooks/useAnalytics';
import AnalyticsPageShell from '../components/AnalyticsPageShell';
import AnalyticsSummaryCards from '../components/AnalyticsSummaryCards';
import AnalyticsChart from '../components/AnalyticsChart';
import AnalyticsTable from '../components/AnalyticsTable';
import { LimitationsCard } from '../components/InsightCards';
import { monthlyToChart } from '../utils/analytics';

// ✅ تحلیل مأموریت‌ها: تعداد، مدت، مسافت، عملکرد مسیر؛ برنامه در برابر واقعیت فقط وقتی زمان برنامه‌ریزی‌شده ثبت شده باشد
const MissionAnalyticsPage = () => {
  const { t } = useTranslation();
  const period = usePeriod();
  const { data, loading, error } = useAnalyticsData(getMissionAnalytics, period.params);
  const pva = data?.plannedVsActual;

  return (
    <AnalyticsPageShell title="تحلیل مأموریت‌ها" subtitle="عملکرد مأموریت‌ها و مسیرها" period={period} loading={loading} error={error}>
      {data && (
        <Stack spacing={3}>
          <AnalyticsSummaryCards
            items={[
              { title: 'مأموریت تکمیل‌شده', value: data.completedMissions, unit: 'count', icon: 'check', color: 'success' },
              { title: 'مأموریت در جریان', value: data.activeMissions, unit: 'count', icon: 'report', color: 'info' },
              { title: 'مأموریت برنامه‌ریزی‌شده', value: data.plannedMissions, unit: 'count', icon: 'report' },
              { title: 'مأموریت لغوشده', value: data.cancelledMissions, unit: 'count', icon: 'error', color: 'error' },
              { title: 'میانگین مدت مأموریت', value: data.averageDurationHours, unit: 'hours', icon: 'report',
                subtitle: t('از {{count}} مأموریت دارای ساعت شروع و پایان', { count: data.missionsWithDuration }) },
              { title: 'مسافت کل', value: data.totalDistanceKm, unit: 'km', icon: 'vehicle' },
              { title: 'میانگین مسافت هر مأموریت', value: data.averageDistanceKm, unit: 'km', icon: 'vehicle' },
              { title: 'رسیدن به‌موقع', value: pva?.onTimePercent ?? null, unit: 'percent', icon: 'check', color: 'success',
                subtitle: pva ? t('از {{count}} مأموریت دارای زمان برنامه‌ریزی‌شده', { count: pva.comparedMissions }) : t('زمان برنامه‌ریزی‌شده ثبت نشده است') },
            ]}
          />

          <AnalyticsChart title="مأموریت‌های تکمیل‌شده در ماه" chart={{ type: 'bar', unit: 'count', ...monthlyToChart(data.monthly, t('تعداد مأموریت')) }} />

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 8 }}>
              <AnalyticsTable
                title="عملکرد مسیرها"
                columns={[
                  { key: 'origin', label: 'مبدأ' },
                  { key: 'destination', label: 'مقصد' },
                  { key: 'tripTypeLabel', label: 'نوع' },
                  { key: 'missions', label: 'تعداد', numeric: true },
                  { key: 'averageDistanceKm', label: 'میانگین مسافت (کیلومتر)', numeric: true, digits: 1 },
                  { key: 'averageDurationHours', label: 'میانگین مدت (ساعت)', numeric: true, digits: 2 },
                ]}
                rows={(data.routes ?? []).map((r) => ({ ...r, tripTypeLabel: t(r.roundTrip ? 'رفت و برگشت' : 'رفت') }))}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 4 }}>
              <LimitationsCard items={data.limitations} />
            </Grid>
          </Grid>
        </Stack>
      )}
    </AnalyticsPageShell>
  );
};

export default MissionAnalyticsPage;
