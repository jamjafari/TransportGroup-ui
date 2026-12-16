import { memo, useCallback, useEffect, useRef, useState } from 'react';

import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import {
  Alert, Badge, Box, BottomNavigation, BottomNavigationAction, Button, Chip, Divider, Drawer,
  IconButton, Paper, Stack, Typography,
} from '@mui/material';
import AssignmentIcon from '@mui/icons-material/Assignment';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import CloseIcon from '@mui/icons-material/Close';
import CloseFullscreenIcon from '@mui/icons-material/CloseFullscreen';
import OpenInFullIcon from '@mui/icons-material/OpenInFull';
import LocalGasStationIcon from '@mui/icons-material/LocalGasStation';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import SmsIcon from '@mui/icons-material/Sms';
import DisplaySettingsIcon from '@mui/icons-material/DisplaySettings';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';

import { AppCard, AppLoader, StatusChip } from '@/components';
import { useAuth } from '@/context/auth';
import useTenantContext from '@/context/tenant/useTenantContext';
import { formatMissionRoute } from '@/modules/missions/constants';
import { missionStatusOptions } from '../constants';

import useDriverMissions from '../hooks/useDriverMissions';
import useLivePosition from '../hooks/useLivePosition';
import useRemainingRoute from '../hooks/useRemainingRoute';
import useMissionPace from '../hooks/useMissionPace';
import MissionPaceOverlay from '../components/MissionPaceOverlay';
import { formatDuration } from '@/modules/missions/utils/polyline';
import { driverMessaging } from '@/modules/messaging/api/messagingApi';
import DriverMissionMap from '../components/DriverMissionMap';
import DriverMessagesPage from './DriverMessagesPage';
import DriverFuelPage from './DriverFuelPage';
import DriverWaybillPage from './DriverWaybillPage';
import DriverVehiclePanel from '../components/DriverVehiclePanel';
import { IranPlate } from '@/components/common/plate';
import { formatNumber } from '@/utils';
import NavigateButton from '@/modules/missions/components/NavigateButton';
import { useCarDisplay } from '../carDisplay/carDisplayContext';
import useWakeLock from '../carDisplay/useWakeLock';
import DriverDisplaySettings from '../carDisplay/DriverDisplaySettings';

const ENDED_STATUSES = [3, 4]; // Completed, Canceled

// ✅ پایین‌کش روی نقشه: ارتفاع متناسب با کار (فرم سوخت بلندتر، فهرست مأموریت کوتاه‌تر)
// و دکمه‌ی «تمام‌صفحه» برای وقتی راننده فضای بیشتری می‌خواهد؛ بالای نقشه همیشه کمی پیداست.
// در حالت مانیتور خودرو (side) به‌جای پایین، از کنار و روی نقشه باز می‌شود تا پنل کناری دیده بماند.
// anchor="right" در راست‌به‌چپ به سمت چپ برده می‌شود (MUI)، یعنی همیشه سمت نقشه.
const Sheet = ({ open, title, onClose, height = '60dvh', side = false, children }) => {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);
  // با بسته شدن، حالت تمام‌صفحه هم کنار می‌رود (تنظیم در زمان رندر، بدون effect)
  const [wasOpen, setWasOpen] = useState(open);
  if (wasOpen !== open) {
    setWasOpen(open);
    if (!open) setExpanded(false);
  }
  const size = expanded ? 'calc(100dvh - 24px)' : height;
  const paperSx = side
    ? {
      width: expanded ? '100vw' : 'min(640px, 64vw)', height: '100dvh',
      display: 'flex', flexDirection: 'column', transition: 'width .25s ease',
    }
    : {
      height: size, maxHeight: 'calc(100dvh - 24px)',
      display: 'flex', flexDirection: 'column',
      borderTopLeftRadius: 18, borderTopRightRadius: 18,
      transition: 'height .25s ease',
    };
  return (
    <Drawer
      anchor={side ? 'right' : 'bottom'}
      open={open}
      onClose={onClose}
      slotProps={{ paper: { sx: paperSx } }}
    >
      {!side && <Box sx={{ width: 44, height: 5, borderRadius: 3, bgcolor: 'divider', mx: 'auto', mt: 1, flexShrink: 0 }} />}
      <Stack direction="row" alignItems="center" spacing={0.5} sx={{ px: 2, pt: side ? 1.5 : 0.5, pb: 0.75, flexShrink: 0 }}>
        <Typography variant="subtitle1" fontWeight={700} sx={{ flexGrow: 1 }}>{title}</Typography>
        <IconButton size="small" onClick={() => setExpanded((v) => !v)} aria-label={expanded ? t('کوچک کردن') : t('تمام صفحه')}>
          {expanded ? <CloseFullscreenIcon fontSize="small" /> : <OpenInFullIcon fontSize="small" />}
        </IconButton>
        <IconButton size="small" onClick={onClose} aria-label={t('بستن')}>
          <CloseIcon fontSize="small" />
        </IconButton>
      </Stack>
      <Divider />
      <Box sx={{ flexGrow: 1, minHeight: 0, overflow: 'hidden' }}>{children}</Box>
    </Drawer>
  );
};

// ✅ اپ راننده: نقشه‌ی تمام‌صفحه با نوار پایین (مثل اپ بازاریاب/دیسپچ).
// هر دکمه‌ی نوار، یک پایین‌کش نیم‌صفحه روی نقشه باز می‌کند و پیام تازه خودش باز می‌شود تا راننده متوجه شود.
const DriverMissionsPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { tenant } = useTenantContext();
  const waybillsEnabled = !!tenant?.waybillsEnabled;
  const [params] = useSearchParams();
  const { missions, loading, getMyMissions, points, getGpsPoints } = useDriverMissions();
  const { position: livePosition } = useLivePosition();
  const { logout } = useAuth();
  const { active: carMode, settings: display } = useCarDisplay();
  // ✅ حساب غیرراننده (مثلاً مدیر در همان مرورگر) یا خطای بارگذاری: پیام روشن به‌جای خطای بی‌پاسخ
  const [loadError, setLoadError] = useState(null);

  const [unread, setUnread] = useState(0);
  const lastUnread = useRef(null);
  const [sheet, setSheet] = useState(() => {
    const panel = params.get('panel');
    return ['missions', 'messages', 'fuel', 'vehicle', 'display'].includes(panel) ? panel : null;
  });

  const missionLabel = useCallback(
    (value) => missionStatusOptions.find((option) => option.value === value)?.label ?? '—',
    [],
  );

  useEffect(() => {
    getMyMissions()
      .then(() => setLoadError(null))
      .catch((err) => setLoadError(err?.message || t('بارگذاری مأموریت‌ها انجام نشد.')));
  }, [getMyMissions, t]);

  const activeMission = missions.find((m) => !ENDED_STATUSES.includes(m.status)) ?? null;
  // ✅ مسافت و زمان باقی‌مانده تا مقصد (موتور مسیریابی داخلی، بدون ترافیک)
  const remaining = useRemainingRoute(activeMission?.id, livePosition, 'destination', !!activeMission);
  // ✅ زمان سپری‌شده، میانگین سرعت و زمان باقی‌مانده بر اساس میانگین سرعت (هر ۵ دقیقه)
  const pace = useMissionPace({ mission: activeMission, points, live: livePosition, remaining, enabled: !!activeMission });
  // ✅ صفحه در طول مأموریت خاموش نشود (تنظیمات نمایش)
  useWakeLock(display.keepAwake && !!activeMission);


  // نقاط مسیر مأموریت جاری (و تازه‌سازی هر ۳۰ ثانیه وقتی برگه دیده می‌شود)
  useEffect(() => {
    if (!activeMission?.id) return undefined;
    getGpsPoints(activeMission.id);
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') getGpsPoints(activeMission.id);
    }, 30 * 1000);
    return () => clearInterval(timer);
  }, [activeMission?.id, getGpsPoints]);

  // ✅ پیام تازه: تعداد خوانده‌نشده هر ۱۵ ثانیه بررسی می‌شود و با افزایش، پایین‌کش پیام‌ها خودکار باز می‌شود
  useEffect(() => {
    if (loadError) return undefined;   // حساب راننده نیست ⇒ بررسی پیام هم لازم نیست
    let active = true;
    const load = () => {
      if (document.visibilityState !== 'visible') return;
      driverMessaging.context()
        .then((response) => {
          if (!active || !response.success) return;
          const count = response.data?.unread ?? 0;
          setUnread(count);
          if (lastUnread.current !== null && count > lastUnread.current) {
            setSheet('messages');
            try { navigator.vibrate?.(150); } catch { /* مرورگر پشتیبانی نمی‌کند */ }
          }
          lastUnread.current = count;
        })
        .catch(() => { /* موقتاً در دسترس نیست؛ دور بعد دوباره تلاش می‌شود */ });
    };
    load();
    const timer = setInterval(load, 15 * 1000);
    return () => {
      active = false;
      clearInterval(timer);
    };
  }, [loadError]);

  if (loadError) {
    return (
      <Box sx={{ height: '100dvh', display: 'flex', alignItems: 'center', justifyContent: 'center', p: 3 }}>
        <Stack spacing={2} sx={{ maxWidth: 420, width: '100%' }}>
          <Alert severity="warning">{loadError}</Alert>
          <Typography variant="body2" color="text.secondary">
            {t('اپ راننده فقط با حساب کاربری راننده کار می‌کند. اگر در همین مرورگر با حساب مدیر وارد شده‌اید، خارج شوید و با حساب راننده وارد شوید.')}
          </Typography>
          <Stack direction="row" spacing={1}>
            <Button
              variant="contained"
              onClick={async () => {
                await logout();
                navigate('/login');
              }}
            >
              {t('خروج و ورود با حساب راننده')}
            </Button>
            <Button
              onClick={() => {
                setLoadError(null);
                getMyMissions().catch((err) => setLoadError(err?.message || t('بارگذاری مأموریت‌ها انجام نشد.')));
              }}
            >
              {t('تلاش دوباره')}
            </Button>
          </Stack>
        </Stack>
      </Box>
    );
  }

  if (loading && missions.length === 0) return <AppLoader />;

  const openMission = (id) => {
    setSheet(null);
    navigate(`/driver/missions/${id}`);
  };

  const remainingText = remaining?.available
    ? `${t('باقی‌مانده: {{km}} کیلومتر، {{time}}', {
      km: formatNumber(remaining.distanceKm, { maximumFractionDigits: 1 }),
      time: formatDuration(remaining.durationMinutes, t, formatNumber),
    })}${remaining.trafficDelayMinutes > 0
      ? ` · ${t('{{delay}} دقیقه تأخیر ترافیک', { delay: `+${formatNumber(remaining.trafficDelayMinutes)}` })}`
      : ''}`
    : null;

  const destinationTarget = activeMission ? {
    latitude: activeMission.destinationLatitude,
    longitude: activeMission.destinationLongitude,
    name: activeMission.destinationLocationName,
  } : null;

  const map = (
    <DriverMissionMap
      fill
      points={points}
      current={livePosition}
      origin={activeMission ? {
        latitude: activeMission.originLatitude,
        longitude: activeMission.originLongitude,
        name: activeMission.originLocationName,
      } : null}
      destination={destinationTarget}
      plannedRoute={activeMission?.plannedRoutePolyline}
      overlay={pace ? <MissionPaceOverlay pace={pace} large={!!carMode} /> : null}
      fullscreenOverlay={pace ? <MissionPaceOverlay pace={pace} variant="minimal" /> : null}
      overlayBottom={carMode ? 8 : 'calc(76px + env(safe-area-inset-bottom))'}
    />
  );

  const navItems = [
    { value: 'missions', label: t('مأموریت‌ها'), icon: <AssignmentIcon /> },
    { value: 'messages', label: t('پیام‌ها'), icon: <Badge color="error" badgeContent={unread} max={99}><SmsIcon /></Badge> },
    { value: 'fuel', label: t('سوخت‌گیری'), icon: <LocalGasStationIcon /> },
    // افزونه‌ی بارنامه فقط برای سازمان‌هایی که سوپرادمین روشن کرده
    ...(waybillsEnabled ? [{ value: 'waybill', label: t('بارنامه'), icon: <ReceiptLongIcon /> }] : []),
    { value: 'vehicle', label: t('خودروی من'), icon: <DirectionsCarIcon /> },
    { value: 'display', label: t('تنظیم نمایش'), icon: <DisplaySettingsIcon /> },
  ];

  // پایین‌کش‌ها (در حالت خودرو: کشوی کناری روی نقشه)
  const sheets = (
    <>
      <Sheet side={carMode} open={sheet === 'missions'} title={t('مأموریت‌های من')} onClose={() => setSheet(null)} height="55dvh">
        <Box sx={{ height: '100%', overflow: 'auto', p: 2 }}>
          {missions.length === 0 && (
            <Typography variant="body2" color="text.secondary">
              {t('هیچ مأموریتی برای شما ثبت نشده است.')}
            </Typography>
          )}
          <Stack spacing={1.5}>
            {missions.map((mission) => {
              const isEnded = ENDED_STATUSES.includes(mission.status);
              return (
                <Box
                  key={mission.id}
                  onClick={() => openMission(mission.id)}
                  sx={{ cursor: 'pointer', opacity: isEnded ? 0.6 : 1 }}
                >
                  <AppCard>
                    <Stack direction="row" justifyContent="space-between" alignItems="center" mb={1}>
                      <Typography variant="subtitle1" fontWeight={700}>{mission.missionCode}</Typography>
                      <StatusChip status={missionLabel(mission.status)} />
                    </Stack>
                    <Typography variant="body2" color="text.secondary">
                      {formatMissionRoute(mission.originLocationName, mission.destinationLocationName, mission.tripType)}
                    </Typography>
                    {mission.vehiclePlate ? (
                      <Stack direction="row" spacing={1} alignItems="center" sx={{ mt: 0.5 }}>
                        <IranPlate value={mission.vehiclePlate} />
                        {mission.vehicleTitle && <Typography variant="caption" color="text.secondary">{mission.vehicleTitle}</Typography>}
                      </Stack>
                    ) : (
                      <Typography variant="caption" color="text.secondary">{mission.vehicleName}</Typography>
                    )}
                  </AppCard>
                </Box>
              );
            })}
          </Stack>
        </Box>
      </Sheet>

      <Sheet side={carMode} open={sheet === 'messages'} title={t('پیام با دیسپچ')} onClose={() => setSheet(null)} height="80dvh">
        <DriverMessagesPage embedded />
      </Sheet>

      <Sheet side={carMode} open={sheet === 'vehicle'} title={t('خودروی من')} onClose={() => setSheet(null)} height="88dvh">
        {sheet === 'vehicle' && <DriverVehiclePanel />}
      </Sheet>

      <Sheet side={carMode} open={sheet === 'fuel'} title={t('ثبت سوخت‌گیری')} onClose={() => setSheet(null)} height="88dvh">
        <DriverFuelPage embedded />
      </Sheet>

      {waybillsEnabled && (
        <Sheet side={carMode} open={sheet === 'waybill'} title={t('ثبت بارنامه')} onClose={() => setSheet(null)} height="92dvh">
          {sheet === 'waybill' && <DriverWaybillPage embedded />}
        </Sheet>
      )}

      <Sheet side={carMode} open={sheet === 'display'} title={t('نمایش روی مانیتور خودرو')} onClose={() => setSheet(null)} height="80dvh">
        {sheet === 'display' && <DriverDisplaySettings />}
      </Sheet>
    </>
  );

  // ✅ حالت مانیتور خودرو: پنل ثابت کنار نقشه با مأموریت جاری و دکمه‌های بزرگ
  if (carMode) {
    return (
      <Box sx={{ display: 'flex', height: '100dvh', overflow: 'hidden', bgcolor: 'background.default' }}>
        <Paper
          square
          elevation={6}
          sx={{
            width: 'clamp(300px, 36vw, 460px)', flexShrink: 0, zIndex: 1100,
            display: 'flex', flexDirection: 'column', gap: 1.5, p: 1.5, overflow: 'auto',
          }}
        >
          {activeMission ? (
            <AppCard sx={{ p: 1.5 }}>
              <Stack direction="row" alignItems="center" spacing={1} mb={0.5}>
                <Typography variant="h6" fontWeight={700}>{activeMission.missionCode}</Typography>
                <Chip size="small" label={missionLabel(activeMission.status)} />
              </Stack>
              <Typography variant="body1" color="text.secondary">
                {formatMissionRoute(activeMission.originLocationName, activeMission.destinationLocationName, activeMission.tripType)}
              </Typography>
              {remainingText && (
                <Typography variant="h6" color="primary" fontWeight={700} sx={{ mt: 1 }}>
                  {remainingText}
                </Typography>
              )}
              <Stack direction="row" spacing={1} sx={{ mt: 1.5 }}>
                <NavigateButton
                  fullWidth
                  buttonVariant="contained"
                  size="large"
                  label="مسیریابی تا مقصد"
                  target={destinationTarget}
                />
                <Button
                  fullWidth
                  size="large"
                  variant="outlined"
                  startIcon={<InfoOutlinedIcon />}
                  onClick={() => openMission(activeMission.id)}
                >
                  {t('جزئیات')}
                </Button>
              </Stack>
            </AppCard>
          ) : (
            <Alert severity="info">{t('مأموریت بازی ندارید.')}</Alert>
          )}

          <Box sx={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 1 }}>
            {navItems.map((n) => (
              <Button
                key={n.value}
                variant={sheet === n.value ? 'contained' : 'outlined'}
                onClick={() => setSheet(sheet === n.value ? null : n.value)}
                sx={{ minHeight: 76, flexDirection: 'column', gap: 0.5, fontWeight: 700 }}
              >
                {n.icon}
                {n.label}
              </Button>
            ))}
          </Box>
        </Paper>

        <Box sx={{ flexGrow: 1, minWidth: 0, position: 'relative' }}>
          <Box sx={{ position: 'absolute', inset: 0 }}>{map}</Box>
        </Box>

        {sheets}
      </Box>
    );
  }

  return (
    <Box sx={{ position: 'relative', height: '100dvh', overflow: 'hidden', bgcolor: 'background.default' }}>
      {/* نقشه‌ی تمام‌صفحه */}
      <Box sx={{ position: 'absolute', inset: 0 }}>{map}</Box>

      {/* مأموریت جاری: برگه‌ی کوچک روی نقشه؛ لمس ⇐ جزئیات مأموریت */}
      {activeMission && (
        <Paper
          elevation={3}
          onClick={() => navigate(`/driver/missions/${activeMission.id}`)}
          sx={{
            position: 'absolute', top: 12, left: 12, right: 12, zIndex: 1000,
            p: 1.25, borderRadius: 2, cursor: 'pointer',
          }}
        >
          <Stack direction="row" alignItems="center" spacing={1}>
            <Typography variant="subtitle2" fontWeight={700}>{activeMission.missionCode}</Typography>
            <Chip size="small" label={missionLabel(activeMission.status)} />
            <Typography variant="caption" color="text.secondary" sx={{ flexGrow: 1 }} noWrap>
              {formatMissionRoute(activeMission.originLocationName, activeMission.destinationLocationName, activeMission.tripType)}
            </Typography>
            {/* ✅ مسیریابی تا مقصد با برنامه‌ی مسیریاب گوشی (ترافیک و مسیر جایگزین با خود آن برنامه) */}
            <NavigateButton variant="icon" label="مسیریابی تا مقصد" target={destinationTarget} />
          </Stack>
          {remainingText && (
            <Typography variant="caption" color="primary" fontWeight={700} component="div" sx={{ mt: 0.5 }}>
              {remainingText}
            </Typography>
          )}
        </Paper>
      )}

      {/* نوار پایین روی نقشه */}
      <Paper
        square
        elevation={8}
        sx={{ position: 'absolute', bottom: 0, left: 0, right: 0, zIndex: 1100, pb: 'env(safe-area-inset-bottom)' }}
      >
        <BottomNavigation
          showLabels
          value={sheet ?? ''}
          onChange={(_, value) => setSheet(value)}
          sx={{ height: 64 }}
        >
          {navItems.map((n) => (
            <BottomNavigationAction key={n.value} value={n.value} label={n.label} icon={n.icon} sx={{ minWidth: 0, px: 0.5 }} />
          ))}
        </BottomNavigation>
      </Paper>

      {sheets}
    </Box>
  );
};

export default memo(DriverMissionsPage);
