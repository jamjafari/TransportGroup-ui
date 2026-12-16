import { memo } from 'react';
import { useTranslation } from 'react-i18next';

import { AppChartCard, BarChart, ChartEmpty, LineChart } from '@/components/common/charts';

import { moneyUnit } from '@/utils';

import { UNIT_SUFFIX, hasChartData, isMoneyUnit } from '../utils/analytics';

// ✅ نمودار فقط از ارقام سرور؛ بدون داده ⇒ «داده‌ای نیست»، نه نمودار ساختگی
// chart: { title, type: 'bar' | 'line', unit, categories (جدیدترین اول), series: [{ name, data }] }
const AnalyticsChart = ({ chart, title, subheader, height = 420 }) => {
  const { t } = useTranslation();
  const heading = t(title ?? chart?.title ?? '');
  const money = isMoneyUnit(chart?.unit);
  const unit = money ? moneyUnit() : chart?.unit && UNIT_SUFFIX[chart.unit] ? t(UNIT_SUFFIX[chart.unit]) : undefined;

  return (
    <AppChartCard title={heading} subheader={subheader ?? unit} height={height}>
      {!hasChartData(chart) ? (
        <ChartEmpty title={t('داده‌ای برای نمایش وجود ندارد')} height={300} />
      ) : chart.type === 'line' ? (
        <LineChart money={money} categories={chart.categories} series={chart.series} grid tooltip legend={chart.series.length > 1} />
      ) : (
        <BarChart money={money} categories={chart.categories} series={chart.series} grid tooltip legend={chart.series.length > 1} />
      )}
    </AppChartCard>
  );
};

export default memo(AnalyticsChart);
