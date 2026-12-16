import { useTranslation } from 'react-i18next';

import { Card, CardContent, Grid, Stack, Typography } from '@mui/material';

import { formatDate, formatNumber } from '@/utils';

import { getUsage } from '../api/aiAnalyticsApi';
import { useAnalyticsData } from '../hooks/useAnalytics';
import AnalyticsPageShell from '../components/AnalyticsPageShell';
import AnalyticsSummaryCards from '../components/AnalyticsSummaryCards';
import AnalyticsTable from '../components/AnalyticsTable';
import AIUsageIndicator from '../components/AIUsageIndicator';
import AIOrganizationSwitchCard from '../components/AIOrganizationSwitchCard';
import { formatBytes } from '../utils/analytics';

const COST_TYPE = { Billed: 'هزینه‌ی API ابری', InternalEstimate: 'برآورد هزینه‌ی داخلی' };
const KIND = { Local: 'محلی', Cloud: 'ابری' };

// ✅ مصرف و سقف هوش مصنوعی سازمان در ماه جاری
const AIUsagePage = () => {
  const { t } = useTranslation();
  const { data, loading, error } = useAnalyticsData(getUsage, null);
  const historyLimit = data ? formatBytes(data.historyLimitBytes) : null;

  return (
    <AnalyticsPageShell title="مصرف و سقف هوش مصنوعی" subtitle="مصرف ماه جاری سازمان" hidePeriod loading={loading} error={error} header={<AIOrganizationSwitchCard />}>
      {data && (
        <Stack spacing={3}>
          <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
            <CardContent>
              <Stack spacing={1}>
                <Typography variant="cardTitle">
                  {t(data.quota.unit === 'requests' ? 'سقف ماهانه‌ی پرسش' : 'اعتبار ماهانه')}
                  {data.quota.plan ? ` — ${data.quota.plan}` : ''}
                  {data.quota.exhaustionPolicy && data.quota.exhaustionPolicy !== 'Stop'
                    ? ` — ${t(data.quota.exhaustionPolicy === 'Overage' ? 'مصرف معوق' : 'توقف و پیشنهاد خرید')}`
                    : ''}
                </Typography>
                <AIUsageIndicator quota={data.quota} />
                <Typography variant="meta" color="text.secondary">
                  {t(data.quota.unit === 'requests'
                    ? 'از {{from}} تا {{to}}؛ هر پرسشِ پاسخ‌داده‌شده با مدل یکی از سقف ماهانه‌ی سازمان کم می‌کند. سقف را مدیر سامانه در تنظیمات سازمان تعیین می‌کند.'
                    : 'از {{from}} تا {{to}}؛ هر پرسشِ پاسخ‌داده‌شده با مدل از حساب اعتبار سازمان کم می‌شود.', {
                    from: formatDate(data.periodStart),
                    to: formatDate(data.quota.resetsAt),
                  })}
                </Typography>
              </Stack>
            </CardContent>
          </Card>

          <AnalyticsSummaryCards
            items={[
              { title: 'کل درخواست‌ها', value: data.requests, unit: 'count', icon: 'report' },
              { title: 'پاسخ مدل محلی', value: data.localRequests, unit: 'count', icon: 'check', color: 'success' },
              { title: 'پاسخ مدل ابری', value: data.cloudRequests, unit: 'count', icon: 'report', color: 'info' },
              { title: 'پاسخ بدون هوش مصنوعی', value: data.withoutAiRequests, unit: 'count', icon: 'report', color: 'secondary' },
              { title: 'درخواست ناموفق', value: data.failedRequests, unit: 'count', icon: 'error', color: 'error' },
              { title: 'توکن ورودی', value: data.inputTokens, unit: 'count', icon: 'report' },
              { title: 'توکن خروجی', value: data.outputTokens, unit: 'count', icon: 'report' },
              {
                title: 'حجم تاریخچه‌ی گفت‌وگوها',
                value: data.historyBytes / 1024 ** 2,
                unit: 'mb',
                icon: 'report',
                subtitle: t('از {{limit}} {{unit}} (قدیمی‌ترین‌ها خودکار حذف می‌شوند)', {
                  limit: formatNumber(historyLimit.value, { maximumFractionDigits: 1 }),
                  unit: historyLimit.unit,
                }),
              },
            ]}
          />

          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 6 }}>
              <AnalyticsTable
                title="مصرف به تفکیک کاربر"
                columns={[
                  { key: 'name', label: 'کاربر' },
                  { key: 'requests', label: 'درخواست', numeric: true },
                  { key: 'inputTokens', label: 'توکن ورودی', numeric: true },
                  { key: 'outputTokens', label: 'توکن خروجی', numeric: true },
                ]}
                rows={data.byUser}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <AnalyticsTable
                title="مصرف به تفکیک مدل"
                columns={[
                  { key: 'key', label: 'نوع', render: (r) => t(KIND[r.key] ?? r.key) },
                  { key: 'name', label: 'مدل' },
                  { key: 'requests', label: 'درخواست', numeric: true },
                  { key: 'inputTokens', label: 'توکن ورودی', numeric: true },
                  { key: 'outputTokens', label: 'توکن خروجی', numeric: true },
                ]}
                rows={data.byModel}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <AnalyticsTable
                title="مصرف به تفکیک قابلیت"
                columns={[
                  { key: 'name', label: 'قابلیت' },
                  { key: 'requests', label: 'درخواست', numeric: true },
                ]}
                rows={data.byFeature}
              />
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <AnalyticsTable
                title="هزینه‌ی برآوردی"
                columns={[
                  { key: 'costType', label: 'نوع', render: (r) => t(COST_TYPE[r.costType] ?? r.costType) },
                  { key: 'amount', label: 'مبلغ', numeric: true, digits: 4 },
                  { key: 'currency', label: 'واحد' },
                ]}
                rows={data.costs}
                emptyText="هزینه‌ای ثبت نشده است (مدل محلی بدون قیمت تنظیم‌شده هزینه ندارد)."
              />
            </Grid>
          </Grid>
        </Stack>
      )}
    </AnalyticsPageShell>
  );
};

export default AIUsagePage;
