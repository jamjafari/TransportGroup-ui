import React, { memo } from 'react';
import { useState } from 'react';

import { Grid, Stack } from '@mui/material';

import {
  DashboardLayout,
  DashboardSkeleton,
  DashboardError,
} from '@/components/dashboard';

import useDashboardRefresh from './hooks/useDashboardRefresh';
import useDashboardPage from './hooks/useDashboardPage';

import { DashboardHeader } from './components/DashboardHeader';
import { DashboardStatistics } from './components/DashboardStatistics';
import { DashboardCharts } from './components/DashboardCharts';
import { DashboardTables } from './components/DashboardTables';
import { DashboardAlerts } from './components/DashboardAlerts';
import DashboardSearchDialog from './components/DashboardSearch/DashboardSearchDialog';
import ActiveVehiclesMapPanel from './components/ActiveVehiclesMap/ActiveVehiclesMapPanel';
import CollapsibleMapCard from './components/ActiveVehiclesMap/CollapsibleMapCard';

// ✅ چیدمان مشابه دمو: نقشه در متن داشبورد، جداول و نمودارها در کارت‌های تب‌دار،
// آمار و هشدارها به‌صورت ستونی در کنار
const DashboardContent = () => {
  const { refreshDashboard, refreshing, lastRefreshTime } =
    useDashboardRefresh();
  const { loading, error, refresh } = useDashboardPage();
  const [searchOpen, setSearchOpen] = useState(false);
  const [mapOpen, setMapOpen] = useState(false);

  const handleSearchOpen = () => setSearchOpen(true);
  const handleSearchClose = () => setSearchOpen(false);

  if (loading) return <DashboardSkeleton />;
  if (error) return <DashboardError onRetry={refresh} />;

  const handleExport = () => {
    console.log('Dashboard Export');
  };

  return (
    <DashboardLayout>
      <DashboardHeader
        loading={refreshing}
        lastUpdate={lastRefreshTime}
        onRefresh={refreshDashboard}
        onFilter={handleSearchOpen}
        onExport={handleExport}
        onShowMap={() => setMapOpen(true)}
      />

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, lg: 8, xl: 9 }} sx={{ minWidth: 0 }}>
          <Stack spacing={2}>
            {/* ✅ نقشه به‌طور پیش‌فرض یک نوار باریک است؛ با کلیک باز می‌شود (در اینترانت بدون کاشی، فضای خالی نمی‌گیرد) */}
            <CollapsibleMapCard onExpand={() => setMapOpen(true)} />
            <DashboardTables />
            <DashboardCharts />
          </Stack>
        </Grid>

        <Grid size={{ xs: 12, lg: 4, xl: 3 }} sx={{ minWidth: 0 }}>
          <Stack spacing={0}>
            {/* مأموریت‌های باز فقط از آیکن نوار بالا (OpenMissionsHeaderButton) باز می‌شود */}
            <DashboardStatistics />
            <DashboardAlerts />
          </Stack>
        </Grid>
      </Grid>

      <DashboardSearchDialog open={searchOpen} onClose={handleSearchClose} />
      <ActiveVehiclesMapPanel open={mapOpen} onClose={() => setMapOpen(false)} />
    </DashboardLayout>
  );
};

export default memo(DashboardContent);
