import { useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { Alert, Box, Grid, Paper, Stack, Typography } from '@mui/material';

import i18n from '@/i18n';

import { DashboardHeader } from '@/pages/dashboard/components/dashboardHeader';
import { DashboardStatistics } from '@/pages/dashboard/components/DashboardStatistics';
import { DashboardCharts } from '@/pages/dashboard/components/DashboardCharts';
import { DashboardTables } from '@/pages/dashboard/components/DashboardTables';
import { DashboardAlerts } from '@/pages/dashboard/components/DashboardAlerts';
import DashboardSearchDialog from '@/pages/dashboard/components/DashboardSearch/DashboardSearchDialog';
import DashboardRefreshProvider from '@/pages/dashboard/context/DashboardRefreshProvider';
import DashboardSearchProvider from '@/pages/dashboard/context/DashboardSearchProvider';
import useDashboardRefresh from '@/pages/dashboard/hooks/useDashboardRefresh';
import { setDashboardDemoMode } from '@/services/dashboard/dashboardSource';
import { clearPlateColors } from '@/components/common/plate/plateColorStore';

import {
  DEFAULT_DEMO_MAP_MODE,
  DEMO_MAP_AUTO,
  DEMO_MAP_MODES,
  DEMO_MAP_SETTING,
  probeOnlineMap,
} from '../config/demoMapConfig';
import { useDemoSession } from '../context/useDemoSession';
import useDemoDashboardData from '../hooks/useDemoDashboardData';
import useDemoMapPolling from '../hooks/useDemoMapPolling';
import { colorForIndex } from '../utils/demoUtils';
import DemoAlertsPanel from './DemoAlertsPanel';
import DemoConversionPanel from './DemoConversionPanel';
import DemoMap from './DemoMap';
import DemoSummaryCards from './DemoSummaryCards';
import DemoWaybillsPanel from './DemoWaybillsPanel';
import DemoFuelRecordsPanel from './DemoFuelRecordsPanel';
import DemoDriverAppPanel from './driverApp/DemoDriverAppPanel';
import MissionDetails from './MissionDetails';
import VehicleDetailsPanel from './VehicleDetailsPanel';
import VehicleStatusTable from './VehicleStatusTable';

const Panel = ({ title, children, sx }) => (
  <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, minWidth: 0, ...sx }}>
    {title && (
      <Typography variant="subtitle1" fontWeight={800} sx={{ mb: 1.5 }}>
        {i18n.t(title)}
      </Typography>
    )}
    {children}
  </Paper>
);

// ✅ کامپوننت‌های داشبورد اصلی در این بخش داده را از /public-demo/dashboard می‌خوانند.
// حالت دمو پیش از رندر فرزندان روشن می‌شود (اثر فرزندان قبل از اثر والد اجرا می‌شود) و هنگام خروج خاموش.
const DemoDashboardDataSource = ({ children }) => {
  useState(() => setDashboardDemoMode(true));
  useEffect(() => {
    setDashboardDemoMode(true);
    return () => {
      setDashboardDemoMode(false);
      clearPlateColors(); // رنگ پلاک‌های دمو به برنامه‌ی اصلی نرسد
    };
  }, []);
  return children;
};

// ✅ داشبورد دموی عمومی (/demo): همه‌ی بخش‌های داشبورد اصلی مدیر نقلیه
// (آمار، هشدارها، ۹ جدول، ۵ نمودار، جستجو) + نقشه‌ی زنده‌ی شبیه‌سازی‌شده و جزئیات خودرو
const DemoDashboardContent = () => {
  const { restartToken, paused, syncFromServer } = useDemoSession();
  const { refreshDashboard, refreshing, lastRefreshTime } = useDashboardRefresh();
  const data = useDemoDashboardData(restartToken);
  const { map, failed: mapFailed, intervalMs } = useDemoMapPolling({ restartToken, paused, onSimulation: syncFromServer });

  const [mapMode, setMapMode] = useState(DEFAULT_DEMO_MAP_MODE);
  const [onlineFailed, setOnlineFailed] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const userPickedMode = useRef(false);

  // ✅ حالت auto: اگر اینترنت وصل باشد (کاشی آنلاین بارگذاری شود) خودکار نقشه‌ی آنلاین
  useEffect(() => {
    if (DEMO_MAP_SETTING !== DEMO_MAP_AUTO) return undefined;
    let active = true;
    probeOnlineMap().then((ok) => {
      if (ok && active && !userPickedMode.current) setMapMode(DEMO_MAP_MODES.ONLINE);
    });
    return () => {
      active = false;
    };
  }, []);

  // «شروع دوباره»ی شبیه‌سازی، جدول‌ها و نمودارها را هم تازه می‌کند
  const firstRestart = useRef(true);
  useEffect(() => {
    if (firstRestart.current) {
      firstRestart.current = false;
      return;
    }
    refreshDashboard();
  }, [restartToken, refreshDashboard]);

  const [detailsCode, setDetailsCode] = useState(null);
  const [focus, setFocus] = useState(null);
  const [selectedCode, setSelectedCode] = useState(null);

  const mapVehicles = useMemo(() => map?.vehicles ?? [], [map]);

  // هر مأموریت یک رنگ ثابت، به ترتیب کد مأموریت (فقط با تغییر فهرست مأموریت‌ها دوباره ساخته می‌شود)
  const missionKey = mapVehicles
    .map((v) => `${v.missionCode}|${v.fleetCode}`)
    .sort()
    .join(',');
  const colors = useMemo(
    () =>
      Object.fromEntries(
        (missionKey ? missionKey.split(',') : []).map((pair, i) => [pair.split('|')[1], colorForIndex(i)]),
      ),
    [missionKey],
  );

  const handleOnlineUnavailable = useCallback(() => {
    setOnlineFailed(true);
    setMapMode(DEMO_MAP_MODES.OFFLINE);
  }, []);

  const handleModeChange = useCallback((value) => {
    userPickedMode.current = true;
    if (value === DEMO_MAP_MODES.ONLINE) setOnlineFailed(false);
    setMapMode(value);
  }, []);

  const scrollToMap = useCallback(() => {
    document.getElementById('demo-map')?.scrollIntoView({ behavior: 'smooth', block: 'center' });
  }, []);

  const locate = useCallback(
    (fleetCode) => {
      setDetailsCode(null);
      setSelectedCode(fleetCode);
      setFocus({ fleetCode, at: Date.now() });
      scrollToMap();
    },
    [scrollToMap],
  );

  // کلیک روی خودرو در نقشه: فقط انتخاب؛ دکمه‌ی «جزئیات»: باز کردن پنل
  const handleMapSelect = useCallback((fleetCode, openDetails) => {
    setSelectedCode(fleetCode);
    if (openDetails) setDetailsCode(fleetCode);
  }, []);

  return (
    <Stack spacing={2}>
      <Alert severity="info" variant="outlined">
        {i18n.t('این یک محیط نمایشی است: سازمان، خودروها، رانندگان و موقعیت‌ها همه ساختگی و شبیه‌سازی‌شده‌اند و GPS واقعی نیستند.')}
      </Alert>

      <DashboardHeader
        loading={refreshing}
        lastUpdate={lastRefreshTime}
        onRefresh={refreshDashboard}
        onFilter={() => setSearchOpen(true)}
        onExport={() => {}}
        onShowMap={scrollToMap}
      />

      <DemoSummaryCards overview={data.overview} loading={data.loading} />

      {onlineFailed && (
        <Alert severity="info" onClose={() => setOnlineFailed(false)}>
          {i18n.t('نقشه‌ی آنلاین در دسترس نیست؛ نقشه‌ی آفلاین نمایش داده می‌شود.')}
        </Alert>
      )}
      {mapFailed && (
        <Alert severity="warning">
          {i18n.t('به‌روزرسانی موقعیت‌ها موقتاً ممکن نشد؛ آخرین موقعیت‌ها نمایش داده می‌شود.')}
        </Alert>
      )}

      <Grid container spacing={2}>
        <Grid size={{ xs: 12, lg: 8 }} sx={{ minWidth: 0 }}>
          <Paper variant="outlined" id="demo-map" sx={{ height: { xs: 420, md: '62vh' }, minHeight: 380, borderRadius: 2, overflow: 'hidden' }}>
            <DemoMap
              mode={mapMode}
              onModeChange={handleModeChange}
              vehicles={mapVehicles}
              colors={colors}
              selectedCode={selectedCode}
              focus={focus}
              onSelect={handleMapSelect}
              onOnlineUnavailable={handleOnlineUnavailable}
              animationMs={paused ? 0 : intervalMs}
            />
          </Paper>
        </Grid>
        <Grid size={{ xs: 12, lg: 4 }} sx={{ minWidth: 0 }}>
          <Panel title="مأموریت‌های فعال" sx={{ height: { lg: '62vh' }, minHeight: { lg: 380 }, overflowY: 'auto' }}>
            <MissionDetails missions={mapVehicles} colors={colors} onLocate={locate} onOpenVehicle={setDetailsCode} />
          </Panel>
        </Grid>

        {/* ✅ همان بخش‌های داشبورد اصلی */}
        <Grid size={{ xs: 12, lg: 8, xl: 9 }} sx={{ minWidth: 0 }}>
          <Stack spacing={2}>
            <DashboardTables />
            <DashboardCharts />
            <Panel title="وضعیت لحظه‌ای خودروها و رانندگان">
              {data.errors.vehicles ? (
                <Alert severity="warning">{i18n.t('دریافت فهرست خودروها ممکن نشد.')}</Alert>
              ) : (
                <VehicleStatusTable vehicles={data.vehicles} drivers={data.drivers} onOpenVehicle={setDetailsCode} />
              )}
            </Panel>
          </Stack>
        </Grid>
        <Grid size={{ xs: 12, lg: 4, xl: 3 }} sx={{ minWidth: 0 }}>
          <Stack spacing={0}>
            <DashboardStatistics />
            <DashboardAlerts />
            <Panel title="هشدارهای عملیاتی">
              <DemoAlertsPanel alerts={data.alerts} failed={data.errors.alerts} onOpenVehicle={setDetailsCode} />
            </Panel>
          </Stack>
        </Grid>
      </Grid>

      {/* ✅ پیش‌نمایش اپ موبایل راننده با داده‌ی همین دمو */}
      <DemoDriverAppPanel
        drivers={data.drivers}
        mapVehicles={mapVehicles}
        colors={colors}
        mapMode={mapMode}
        animationMs={paused ? 0 : intervalMs}
        restartToken={restartToken}
      />

      {/* ✅ امکان انتخابی بارنامه (مفید برای باربری‌ها) */}
      <DemoWaybillsPanel restartToken={restartToken} />

      {/* ✅ سوخت‌گیری‌ها از نگاه دفتر: ثبت‌های راننده برجسته تا «تکمیل شد» */}
      <DemoFuelRecordsPanel restartToken={restartToken} />

      <Box>
        <DemoConversionPanel />
      </Box>

      <DashboardSearchDialog open={searchOpen} onClose={() => setSearchOpen(false)} />

      <VehicleDetailsPanel
        fleetCode={detailsCode}
        restartToken={restartToken}
        onClose={() => setDetailsCode(null)}
        onLocate={locate}
      />
    </Stack>
  );
};

const DemoDashboard = () => (
  <DemoDashboardDataSource>
    <DashboardSearchProvider>
      <DashboardRefreshProvider>
        <DemoDashboardContent />
      </DashboardRefreshProvider>
    </DashboardSearchProvider>
  </DemoDashboardDataSource>
);

export default DemoDashboard;
