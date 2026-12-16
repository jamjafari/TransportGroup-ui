import React, { memo } from 'react';

import { FuelConsumptionChart } from '@/components';
import { MonthlyDistanceChart } from '@/components';
import { MissionChart } from '@/components';
import { ExpenseChart } from '@/components/dashboard/widgets/chart/ExpenseChart';
import TrafficFineChart from '@/components/dashboard/widgets/chart/TrafficFineChart/TrafficFineChart';

import DashboardTabsCard from '../DashboardTabsCard/DashboardTabsCard';

// ✅ همه‌ی نمودارهای داشبورد در یک کارت تب‌دار
const CHART_TABS = [
  { value: 'fuel', label: 'مصرف سوخت', render: () => <FuelConsumptionChart /> },
  { value: 'expenses', label: 'هزینه‌های ماهیانه', render: () => <ExpenseChart /> },
  { value: 'distance', label: 'مسافت طی شده', render: () => <MonthlyDistanceChart /> },
  { value: 'missions', label: 'ماموریت ها', render: () => <MissionChart /> },
  { value: 'fines', label: 'جرایم رانندگی', render: () => <TrafficFineChart /> },
];

const DashboardCharts = () => <DashboardTabsCard title="نمودارها" tabs={CHART_TABS} />;

export default memo(DashboardCharts);
