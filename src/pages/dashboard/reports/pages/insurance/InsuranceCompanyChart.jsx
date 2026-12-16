import React from 'react';

import { DashboardCard, BarChart } from '@/components';

const InsuranceCompanyChart = ({ categories, series }) => {
  return (
    <DashboardCard
      title="هزینه بیمه بر اساس شرکت"
      subtitle="مقایسه شرکت‌های بیمه"
    >
      <BarChart money categories={categories} series={series} tooltip legend />
    </DashboardCard>
  );
};

export default InsuranceCompanyChart;
