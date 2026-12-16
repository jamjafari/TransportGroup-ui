import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { Button, Grid, Stack } from '@mui/material';
import AutoAwesomeIcon from '@mui/icons-material/AutoAwesome';

import { useAuth } from '@/context/auth';

import { getOverview } from '../api/aiAnalyticsApi';
import { usePeriod, useAnalyticsData } from '../hooks/useAnalytics';
import AnalyticsPageShell from '../components/AnalyticsPageShell';
import AnalyticsSummaryCards from '../components/AnalyticsSummaryCards';
import AnalyticsTable from '../components/AnalyticsTable';
import { AlertCard, LimitationsCard } from '../components/InsightCards';
import { changeTrend } from '../utils/format';
import { renderPlate } from '@/components/common/plate';


// ✅ داشبورد تحلیل هوشمند: نمای کلی ناوگان، هزینه‌ها، سوخت، مأموریت و هشدارها (همه از محاسبات سرور)
const AIAnalyticsDashboardPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { can } = useAuth();
  const period = usePeriod();
  const { data, loading, error } = useAnalyticsData(getOverview, period.params);

  const fleet = data?.fleet;
  const reasonLabel = { InRepair: 'در تعمیر', Inactive: 'غیرفعال', OnMission: 'در مأموریت' };

  return (
    <AnalyticsPageShell
      title="داشبورد تحلیل هوشمند"
      subtitle="خلاصه‌ی عملکرد ناوگان از داده‌های ثبت‌شده‌ی سازمان"
      period={period}
      loading={loading}
      error={error}
      actions={
        can('AIAnalytics.Ask') && (
          <Button variant="contained" startIcon={<AutoAwesomeIcon />} onClick={() => navigate('/ai-analytics/assistant')}>
            {t('پرسش از دستیار')}
          </Button>
        )
      }
    >
      {data && (
        <Stack spacing={3}>
          <AnalyticsSummaryCards
            items={[
              { title: 'تعداد خودروها', value: fleet.totalVehicles, unit: 'count', icon: 'vehicle' },
              { title: 'در دسترس', value: fleet.availableVehicles, unit: 'count', icon: 'check', color: 'success' },
              { title: 'در مأموریت', value: fleet.vehiclesOnMission, unit: 'count', icon: 'report', color: 'info' },
              { title: 'در تعمیر', value: fleet.vehiclesUnderMaintenance, unit: 'count', icon: 'service', color: 'warning' },
              { title: 'ضریب بهره‌برداری', value: fleet.utilizationRatePercent, unit: 'percent', icon: 'report', basis: 'Estimate' },
              { title: 'کل هزینه‌ها', value: data.costs.total, unit: 'rial', icon: 'money', color: 'secondary', trend: changeTrend(t, data.costChangePercent) },
              { title: 'مصرف در ۱۰۰ کیلومتر', value: data.fleetLitersPer100Km, unit: 'l100km', icon: 'fuel' },
              { title: 'هزینه‌ی عملیاتی هر کیلومتر', value: fleet.operatingCostPerKm, unit: 'rialPerKm', icon: 'money', basis: 'Estimate' },
              { title: 'مأموریت تکمیل‌شده', value: data.completedMissions, unit: 'count', icon: 'check', color: 'success' },
              { title: 'مأموریت در جریان', value: data.activeMissions, unit: 'count', icon: 'report', color: 'info' },
              { title: 'هشدار فوری', value: data.alertErrors, unit: 'count', icon: 'error', color: 'error' },
              { title: 'خودرو با مصرف غیرعادی', value: data.unusualFuelVehicles, unit: 'count', icon: 'warning', color: 'warning', basis: 'RuleBased' },
            ]}
          />

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 6 }}>
              <AlertCard title="مهم‌ترین هشدارها" alerts={data.topAlerts} />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <AnalyticsTable
                title="ترکیب هزینه‌ها"
                columns={[
                  { key: 'name', label: 'بخش' },
                  { key: 'amount', label: 'مبلغ (ریال)', numeric: true },
                ]}
                rows={[
                  { name: t('سوخت'), amount: data.costs.fuel },
                  { name: t('سرویس و تعمیر'), amount: data.costs.maintenance },
                  { name: t('معاینه فنی'), amount: data.costs.inspection },
                  { name: t('بیمه'), amount: data.costs.insurance },
                  { name: t('سایر هزینه‌ها'), amount: data.costs.otherExpenses },
                  { name: t('جمع'), amount: data.costs.total },
                ]}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <AnalyticsTable
                title="خودروهای خارج از دسترس"
                columns={[
                  { key: 'plateNumber', label: 'پلاک', render: renderPlate() },
                  { key: 'reason', label: 'علت', render: (r) => t(reasonLabel[r.reason] ?? r.reason) },
                ]}
                rows={fleet.unavailableVehicles}
                emptyText="همه‌ی خودروها در دسترس‌اند."
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <LimitationsCard items={data.limitations} />
            </Grid>
          </Grid>
        </Stack>
      )}
    </AnalyticsPageShell>
  );
};

export default AIAnalyticsDashboardPage;
