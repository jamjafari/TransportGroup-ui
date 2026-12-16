import React, { memo, useEffect, useMemo, useRef, useState } from 'react';

import { Box, Dialog, IconButton, Typography, Stack, Alert } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import OpenInFullIcon from '@mui/icons-material/OpenInFull';

import {
  MapContainer,
  TileLayer,
  Marker,
  Popup,
  Polyline,
  CircleMarker,
  useMap,
} from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

import markerIcon2x from 'leaflet/dist/images/marker-icon-2x.png';
import markerIcon from 'leaflet/dist/images/marker-icon.png';
import markerShadow from 'leaflet/dist/images/marker-shadow.png';

import useActiveVehiclesLocations from './useActiveVehiclesLocations';
import useDashboardRefresh from '../../hooks/useDashboardRefresh';
import { useMapTileProvider } from '@/config/mapTiles';
import RotatableMapFrame from '@/components/common/map/rotation/RotatableMapFrame';
import RotationController from '@/components/common/map/rotation/RotationController';
import MapCompass from '@/components/common/map/rotation/MapCompass';
import { normalizeDeg } from '@/components/common/map/rotation/mapRotation';
import i18n from '@/i18n';
import { formatDateTime, formatNumber } from '@/utils';
import { formatMissionRoute, isRoundTrip } from '@/modules/missions/constants';
import { IranPlate } from '@/components/common/plate';
import NavigateButton from '@/modules/missions/components/NavigateButton';
import MissionEta from '@/modules/missions/components/MissionEta';
import { decodePolyline } from '@/modules/missions/utils/polyline';
import { averageSpeedKmh, currentSpeedKmh } from '@/modules/drivers/utils/missionPace';

// ✅ رفع یک مشکل شناخته‌شده: آیکون پیش‌فرض Leaflet با Vite/Bundlerها درست لود نمی‌شود
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: markerIcon2x,
  iconUrl: markerIcon,
  shadowUrl: markerShadow,
});

const DEFAULT_CENTER = [35.6892, 51.389]; // تهران — مرکز پیش‌فرض وقتی هیچ نقطه‌ای نیست

// ✅ هر مأموریت یک رنگ — اگر تعداد مأموریت‌ها بیشتر شد، رنگ‌ها از اول تکرار می‌شوند
const MISSION_COLORS = [
  '#e6194b',
  '#3cb44b',
  '#4363d8',
  '#f58231',
  '#911eb4',
  '#42a5a6',
  '#f032e6',
  '#9a6324',
  '#800000',
  '#000075',
];

// ✅ مختصات خالی یا خارج از محدوده‌ی معتبر نادیده گرفته می‌شود تا نقشه به‌هم نریزد
const toLatLng = (lat, lng) => {
  if (lat == null || lng == null) return null;
  const latNum = Number(lat);
  const lngNum = Number(lng);
  if (Math.abs(latNum) > 90 || Math.abs(lngNum) > 180) return null;
  return [latNum, lngNum];
};

// مبدا: دایره‌ی توخالی | مقصد: مربع توپر | خودرو: سنجاق با آیکون خودرو
const createIcons = (color) => ({
  origin: L.divIcon({
    className: '',
    html: `<div style="width:16px;height:16px;border-radius:50%;background:#fff;border:4px solid ${color};box-shadow:0 0 3px rgba(0,0,0,.5)"></div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    popupAnchor: [0, -12],
  }),
  destination: L.divIcon({
    className: '',
    html: `<div style="width:18px;height:18px;background:${color};border:3px solid #fff;box-shadow:0 0 3px rgba(0,0,0,.5)"></div>`,
    iconSize: [24, 24],
    iconAnchor: [12, 12],
    popupAnchor: [0, -12],
  }),
  vehicle: L.divIcon({
    className: '',
    // پوسته با مبدأ چرخش در نوک سنجاق: با چرخاندن نقشه سنجاق سرپا می‌ماند
    html: `<div style="width:30px;height:30px;--tg-counter-origin:50% 100%"><div style="width:30px;height:30px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:${color};border:2px solid #fff;box-shadow:0 0 4px rgba(0,0,0,.5);display:flex;align-items:center;justify-content:center"><span style="transform:rotate(45deg);font-size:15px">🚚</span></div></div>`,
    iconSize: [30, 30],
    iconAnchor: [15, 30],
    popupAnchor: [0, -30],
  }),
});

// ✅ بزرگ‌نمایی خودکار فقط بار اول که نقطه‌ای هست؛ به‌روزرسانی خودکار بعدی بزرگ‌نمایی/جابه‌جایی کاربر را به هم نمی‌زند
const FitBounds = ({ points }) => {
  const map = useMap();
  const done = useRef(false);

  useEffect(() => {
    if (done.current || points.length === 0) return;
    done.current = true;
    if (points.length === 1) {
      map.setView(points[0], 13);
    } else {
      map.fitBounds(points, { padding: [40, 40] });
    }
  }, [map, points]);

  return null;
};

// ✅ Leaflet اندازه‌ی ظرف را فقط هنگام ساخت می‌خواند؛ در دیالوگ تمام‌صفحه (با انیمیشن باز شدن) یا با
// تغییر اندازه‌ی پنجره، بدون این کاشی‌ها نیمه‌خاکستری می‌مانند و نقشه فقط بخشی از صفحه را پر می‌کند
const InvalidateSize = () => {
  const map = useMap();

  useEffect(() => {
    const container = map.getContainer();
    const observer = typeof ResizeObserver !== 'undefined'
      ? new ResizeObserver(() => map.invalidateSize())
      : null;
    observer?.observe(container);
    const timer = setTimeout(() => map.invalidateSize(), 300);
    return () => {
      observer?.disconnect();
      clearTimeout(timer);
    };
  }, [map]);

  return null;
};

// به‌روزرسانی خودکار موقعیت‌ها وقتی نقشه باز و برگه‌ی مرورگر دیده می‌شود
const AUTO_REFRESH_MS = 30 * 1000;

const MissionPopup = ({ mission, title }) => (
  <Popup>
    <Typography variant="subtitle2" fontWeight={700}>
      {mission.missionCode}
      {title ? ` — ${title}` : ''}
    </Typography>
    {mission.vehiclePlate ? (
      <div style={{ display: 'flex', alignItems: 'center', gap: 6, margin: '4px 0' }}>
        <IranPlate value={mission.vehiclePlate} />
        {mission.vehicleTitle && <Typography variant="body2">{mission.vehicleTitle}</Typography>}
      </div>
    ) : (
      <Typography variant="body2">{mission.vehicleName}</Typography>
    )}
    {mission.driverName && (
      <Typography variant="body2">
        {i18n.t('راننده: {{name}}', { name: mission.driverName })}
      </Typography>
    )}
    <Typography variant="body2">
      {/* مسیر؛ در رفت و برگشت بازگشت به مبدأ هم نمایش داده می‌شود */}
      {formatMissionRoute(mission.originLocationName, mission.destinationLocationName, mission.tripType)}
    </Typography>
    <Typography variant="caption" color="text.secondary">
      {i18n.t('آخرین به‌روزرسانی: {{time}}', {
        time: mission.recordedAt ? formatDateTime(mission.recordedAt) : '—',
      })}
    </Typography>
    {/* زمان رسیدن فقط وقتی پاپ‌آپ باز می‌شود بارگذاری می‌شود */}
    {mission.latitude != null && (
      <div style={{ marginTop: 4 }}>
        <MissionEta missionId={mission.missionId} />
      </div>
    )}
    <div style={{ marginTop: 6 }}>
      <NavigateButton
        label="مسیر تا مقصد"
        target={{ latitude: mission.destinationLatitude, longitude: mission.destinationLongitude, name: mission.destinationLocationName }}
        from={mission.latitude != null
          ? { latitude: mission.latitude, longitude: mission.longitude }
          : { latitude: mission.originLatitude, longitude: mission.originLongitude }}
      />
    </div>
  </Popup>
);

const speedText = (kmh) => (kmh == null ? '—' : formatNumber(Math.round(kmh)));

// ✅ «میانگین ۶۲ · لحظه‌ای ۵۸ کیلومتر بر ساعت» زیر کد مأموریت در کادر مأموریت‌های فعال
const SpeedLine = ({ mission }) => {
  if (mission.averageKmh == null && mission.currentKmh == null) return null;
  return (
    <Typography
      variant="caption"
      color="text.secondary"
      component="div"
      sx={{ whiteSpace: 'nowrap' }}
      title={i18n.t('میانگین از اولین نقطه‌ی ثبت‌شده تا اکنون؛ لحظه‌ای از دو نقطه‌ی آخر (اگر آخرین نقطه کمتر از ۱۰ دقیقه پیش است)')}
    >
      {i18n.t('میانگین {{avg}} · لحظه‌ای {{now}} کیلومتر بر ساعت', {
        avg: speedText(mission.averageKmh),
        now: speedText(mission.currentKmh),
      })}
    </Typography>
  );
};

const LegendShape = ({ type }) => {
  const base = { width: 12, height: 12, flexShrink: 0 };
  if (type === 'planned') {
    return <Box sx={{ ...base, height: 0, borderTop: '3px dashed', borderColor: 'text.secondary', mt: '5px' }} />;
  }
  if (type === 'track') {
    return (
      <Box sx={{ ...base, display: 'flex', alignItems: 'center' }}>
        <Box sx={{ width: '100%', height: 3, bgcolor: '#555' }} />
      </Box>
    );
  }
  const sx =
    type === 'origin'
      ? {
          ...base,
          borderRadius: '50%',
          border: '3px solid #555',
          bgcolor: '#fff',
        }
      : type === 'destination'
        ? { ...base, bgcolor: '#555' }
        : {
            ...base,
            borderRadius: '50% 50% 50% 0',
            transform: 'rotate(-45deg)',
            bgcolor: '#555',
          };

  return <Box sx={sx} />;
};

// embedded: نقشه داخل متن داشبورد (همیشه نمایش، به‌روزرسانی با دکمه‌ی بروزرسانی داشبورد)
// در غیر این صورت: پنل تمام‌صفحه که با open باز می‌شود
// hideHeader: عنوان و دکمه‌ها را کارت بیرونی (CollapsibleMapCard) نشان می‌دهد
// loadLocations: منبع داده‌ی جایگزین (اپ دیسپچ)؛ onLocations: داده‌ی دریافتی برای فهرست زیر نقشه
const ActiveVehiclesMapPanel = ({ open, onClose, embedded = false, onExpand, hideHeader = false, loadLocations, onLocations }) => {
  const { locations, loadedAt, loading, getLocations } = useActiveVehiclesLocations(loadLocations);
  const { refreshKey } = useDashboardRefresh();
  const [failed, setFailed] = useState(false);
  const { provider: tileProvider, checking: tilesChecking, available: tilesAvailable } = useMapTileProvider();
  // ✅ جهت نقشه (۰ = شمال بالا)
  const [bearing, setBearing] = useState(0);
  const frameRef = useRef(null);

  useEffect(() => {
    if (!open && !embedded) return;
    getLocations().then(() => setFailed(false)).catch(() => setFailed(true));
  }, [open, embedded, refreshKey, getLocations]);

  useEffect(() => {
    if (!open && !embedded) return undefined;
    const timer = setInterval(() => {
      if (document.visibilityState === 'visible') getLocations().catch(() => {});
    }, AUTO_REFRESH_MS);
    return () => clearInterval(timer);
  }, [open, embedded, getLocations]);

  useEffect(() => {
    onLocations?.(locations);
  }, [locations, onLocations]);

  const missions = useMemo(
    () =>
      [...locations]
        .sort((a, b) => a.missionId - b.missionId)
        .map((loc, index) => {
          const color = MISSION_COLORS[index % MISSION_COLORS.length];
          return {
            ...loc,
            color,
            icons: createIcons(color),
            current: toLatLng(loc.latitude, loc.longitude),
            // ✅ مسیر طی‌شده: همه‌ی نقاط ثبت‌شده‌ی معتبر به ترتیب زمان
            track: (loc.points || [])
              .map((p) => ({
                id: p.id,
                recordedAt: p.recordedAt,
                position: toLatLng(p.latitude, p.longitude),
              }))
              .filter((p) => p.position),
            // ✅ مسیر برنامه‌ریزی‌شده (موتور مسیریابی) برای خط‌چین
            planned: decodePolyline(loc.plannedRoutePolyline),
            // ✅ میانگین سرعت از شروع حرکت و سرعت لحظه‌ای (دو نقطه‌ی آخر) — با هر بارگذاری (۳۰ ثانیه) دوباره
            averageKmh: averageSpeedKmh(loc.points, loadedAt),
            currentKmh: currentSpeedKmh(loc.points, loadedAt),
            origin: toLatLng(loc.originLatitude, loc.originLongitude),
            destination: toLatLng(
              loc.destinationLatitude,
              loc.destinationLongitude,
            ),
          };
        })
        .filter(
          (m) => m.current || m.origin || m.destination || m.track.length > 0,
        ),
    [locations, loadedAt],
  );

  const allPoints = useMemo(
    () =>
      missions.flatMap((m) =>
        [
          m.origin,
          m.destination,
          m.current,
          ...m.track.map((p) => p.position),
        ].filter(Boolean),
      ),
    [missions],
  );

  if (!open && !embedded) return null;

  const content = (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column', bgcolor: 'background.paper' }}>
      {!hideHeader && <Stack
        direction="row"
        justifyContent="space-between"
        alignItems="center"
        sx={{
          px: embedded ? 2 : 3,
          py: embedded ? 1 : 2,
          borderBottom: '1px solid',
          borderColor: 'divider',
        }}
      >
        <Typography variant="cardTitle">
          {i18n.t('نقشه‌ی خودروهای در مأموریت')}
        </Typography>

        {embedded ? (
          onExpand && (
            <IconButton onClick={onExpand} aria-label={i18n.t('تمام صفحه')} title={i18n.t('تمام صفحه')}>
              <OpenInFullIcon fontSize="small" />
            </IconButton>
          )
        ) : (
          <IconButton onClick={onClose} aria-label={i18n.t('بستن')}>
            <CloseIcon />
          </IconButton>
        )}
      </Stack>}

      {failed && (
        <Alert severity="warning" sx={{ m: 2 }}>
          {i18n.t('دریافت موقعیت خودروها ممکن نشد.')}
        </Alert>
      )}

      {!failed && !loading && missions.length === 0 && (
        <Alert severity="info" sx={{ m: 2 }}>
          {i18n.t('هیچ موقعیت مکانی ثبت‌شده‌ای برای خودروهای در مأموریت وجود ندارد.')}
        </Alert>
      )}

      {/* ✅ نقشه‌ی چرخان: قطب‌نما و دکمه‌های چرخش، پیچاندن دو انگشتی و Shift + کشیدن */}
      <RotatableMapFrame
        bearing={bearing}
        frameRef={frameRef}
        dir={null}
        sx={{ flexGrow: 1 }}
        map={
        <MapContainer
          center={DEFAULT_CENTER}
          zoom={12}
          style={{ height: '100%', width: '100%' }}
        >
          <RotationController bearing={bearing} active={bearing !== 0} frameRef={frameRef} onBearingChange={setBearing} />
          {!tilesChecking && tilesAvailable && <TileLayer
            key={tileProvider.id}
            attribution={tileProvider.attribution}
            url={tileProvider.url}
            maxZoom={tileProvider.maxZoom}
            subdomains={tileProvider.subdomains || "abc"}
          />}

          <InvalidateSize />
          <FitBounds points={allPoints} />

          {missions.map((mission) => (
            <React.Fragment key={mission.missionId}>
              {mission.origin && mission.destination && (
                <Polyline
                  positions={[mission.origin, mission.destination]}
                  pathOptions={{
                    color: mission.color,
                    weight: 3,
                    dashArray: '8 8',
                  }}
                />
              )}

              {mission.origin && (
                <Marker position={mission.origin} icon={mission.icons.origin}>
                  <MissionPopup
                    mission={mission}
                    title={
                      isRoundTrip(mission.tripType)
                        ? i18n.t('مبدا و پایان: {{name}}', { name: mission.originLocationName || '' })
                        : i18n.t('مبدا: {{name}}', { name: mission.originLocationName || '' })
                    }
                  />
                </Marker>
              )}

              {mission.destination && (
                <Marker
                  position={mission.destination}
                  icon={mission.icons.destination}
                >
                  <MissionPopup
                    mission={mission}
                    title={i18n.t('مقصد: {{name}}', { name: mission.destinationLocationName || '' })}
                  />
                </Marker>
              )}

              {mission.planned.length > 1 && (
                <Polyline
                  positions={mission.planned}
                  pathOptions={{ color: mission.color, weight: 3, opacity: 0.55, dashArray: '8 8' }}
                />
              )}
              {mission.track.length > 1 && (
                <Polyline
                  positions={mission.track.map((p) => p.position)}
                  pathOptions={{ color: mission.color, weight: 4 }}
                />
              )}

              {/* نقطه‌ی آخر با سنجاق خودرو نمایش داده می‌شود */}
              {mission.track.slice(0, -1).map((point) => (
                <CircleMarker
                  key={point.id}
                  center={point.position}
                  radius={5}
                  pathOptions={{
                    color: '#fff',
                    weight: 1.5,
                    fillColor: mission.color,
                    fillOpacity: 1,
                  }}
                >
                  <Popup>
                    <Typography variant="subtitle2" fontWeight={700}>
                      {mission.missionCode}
                    </Typography>
                    <Typography variant="caption" color="text.secondary">
                      {formatDateTime(point.recordedAt)}
                    </Typography>
                  </Popup>
                </CircleMarker>
              ))}

              {mission.current && (
                <Marker
                  position={mission.current}
                  icon={mission.icons.vehicle}
                  zIndexOffset={1000}
                >
                  <MissionPopup mission={mission} title={i18n.t('موقعیت فعلی')} />
                </Marker>
              )}
            </React.Fragment>
          ))}
        </MapContainer>
        }
      >
        <MapCompass
          bearing={bearing}
          showRotateButtons
          onCompass={() => setBearing(0)}
          onRotate={(_, delta) => setBearing((value) => normalizeDeg(value + delta))}
          // گوشه‌ی پایین-چپ فیزیکی (زیر دکمه‌های بزرگ‌نمایی)؛ افزونه‌ی RTL «left» را برمی‌گرداند، پس سمت با جهت صفحه انتخاب می‌شود
          sx={(theme) => ({ position: 'absolute', bottom: 28, [theme.direction === 'rtl' ? 'right' : 'left']: 10, zIndex: 1000 })}
        />

        {missions.length > 0 && (
          <Box
            sx={{
              position: 'absolute',
              top: 12,
              right: 12,
              zIndex: 1000,
              bgcolor: 'background.paper',
              borderRadius: 1,
              boxShadow: 2,
              p: 1.5,
              maxHeight: '60%',
              overflowY: 'auto',
              minWidth: 180,
            }}
          >
            <Stack spacing={0.75}>
              {missions.map((mission) => (
                <Stack
                  key={mission.missionId}
                  direction="row"
                  alignItems="center"
                  spacing={1}
                >
                  <Box
                    sx={{
                      width: 14,
                      height: 14,
                      borderRadius: '50%',
                      bgcolor: mission.color,
                      flexShrink: 0,
                    }}
                  />
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="body2" fontWeight={600}>
                      {mission.missionCode}
                    </Typography>
                    <SpeedLine mission={mission} />
                  </Box>
                  {!mission.current && (
                    <Typography variant="caption" color="text.secondary">
                      {i18n.t('(بدون موقعیت)')}
                    </Typography>
                  )}
                </Stack>
              ))}
            </Stack>

            <Stack
              spacing={0.5}
              sx={{
                mt: 1.5,
                pt: 1,
                borderTop: '1px solid',
                borderColor: 'divider',
              }}
            >
              {[
                ['origin', 'مبدا'],
                ['destination', 'مقصد'],
                ['track', 'مسیر ثبت‌شده توسط راننده'],
                ['planned', 'مسیر برنامه‌ریزی‌شده (خط‌چین)'],
                ['vehicle', 'موقعیت فعلی خودرو'],
              ].map(([type, label]) => (
                <Stack
                  key={type}
                  direction="row"
                  alignItems="center"
                  spacing={1}
                >
                  <LegendShape type={type} />
                  <Typography variant="caption">{i18n.t(label)}</Typography>
                </Stack>
              ))}
            </Stack>
          </Box>
        )}
      </RotatableMapFrame>
    </Box>
  );

  if (embedded) return content;

  // ✅ تمام‌صفحه‌ی واقعی: دیالوگ روی کل پنجره (بالای نوار بالا و منو)، بستن با Esc یا دکمه‌ی بستن.
  // قبلاً position:absolute بود و فقط به اندازه‌ی نزدیک‌ترین ظرف دارای position باز می‌شد.
  return (
    <Dialog
      fullScreen
      open={!!open}
      onClose={onClose}
      aria-label={i18n.t('نقشه‌ی خودروهای در مأموریت')}
      PaperProps={{ sx: { display: 'flex', flexDirection: 'column' } }}
    >
      {content}
    </Dialog>
  );
};

export default memo(ActiveVehiclesMapPanel);
