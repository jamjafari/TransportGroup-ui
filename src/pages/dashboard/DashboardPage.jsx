import React, { memo } from 'react';

import DashboardRefreshProvider from './context/DashboardRefreshProvider';
import DashboardSearchProvider from './context/DashboardSearchProvider';

import DashboardContent from './DashboardContent';
import { OnboardingBanner } from '@/modules/onboarding';

const DashboardPage = () => {
  return (
    <DashboardSearchProvider>
      <DashboardRefreshProvider>
        <OnboardingBanner />
        <DashboardContent />
      </DashboardRefreshProvider>
    </DashboardSearchProvider>
  );
};
export default memo(DashboardPage);
