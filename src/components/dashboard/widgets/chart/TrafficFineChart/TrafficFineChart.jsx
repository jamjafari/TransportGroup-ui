import { memo } from 'react';

import DashboardRepository from '@/repositories/dashboard/dashboard.repository';
import useDashboardSearch from '@/pages/dashboard/hooks/useDashboardSearch';
import useDashboardWidget from '@/pages/dashboard/hooks/useDashboardWidget';

import useChartSeries from '../../../../common/charts/hooks/useChartSeries';
import { AreaChartWidget } from '../chartwidgets/AreaChartWidget';

// ✅ مبلغ جرایم ۱۲ ماه اخیر (همان ساختار ExpenseChart؛ ماه‌ها در تقویم زبان فعال)
const TrafficFineChart = () => {
  const { filters } = useDashboardSearch();

  const widget = useDashboardWidget({
    title: 'جرایم رانندگی',
    subtitle: 'مبلغ جرایم ۱۲ ماه گذشته',
    fetcher: () => DashboardRepository.getTrafficFineTrend(filters),
  });

  const chart = useChartSeries(widget.rows, {
    categoryField: 'monthName',
    series: [{ field: 'amount', name: 'مبلغ جریمه', color: '#ed6c02' }],
  });

  return <AreaChartWidget money title={widget.title} subtitle={widget.subtitle} categories={chart.categories} series={chart.series} />;
};

export default memo(TrafficFineChart);
