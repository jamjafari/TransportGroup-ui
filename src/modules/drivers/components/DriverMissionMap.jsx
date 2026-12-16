import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Box, Chip, Dialog, IconButton, Tooltip, Typography } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import OpenInFullIcon from '@mui/icons-material/OpenInFull';
import GpsFixedIcon from '@mui/icons-material/GpsFixed';
import { Circle, CircleMarker, MapContainer, Marker, Polyline, Popup, TileLayer, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

import { useMapTileProvider } from '@/config/mapTiles';
import { decodePolyline } from '@/modules/missions/utils/polyline';
import RotatableMapFrame from '@/components/common/map/rotation/RotatableMapFrame';
import RotationController from '@/components/common/map/rotation/RotationController';
import MapCompass from '@/components/common/map/rotation/MapCompass';
import MapViewController from '@/components/common/map/rotation/MapViewController';
import MapViewToggle from '@/components/common/map/rotation/MapViewToggle';
import { currentHeading, shortestDelta } from '@/components/common/map/rotation/mapRotation';

const DEFAULT_CENTER = [35.6892, 51.389];

const toPoint = (value) => {
  if (!value) return null;
  const latitude = Number(value.latitude);
  const longitude = Number(value.longitude);
  return Number.isFinite(latitude) && Number.isFinite(longitude) ? [latitude, longitude] : null;
};

// پوسته‌ی بیرونی با مبدأ چرخش در نوک سنجاق: با چرخش نقشه سنجاق سرپا می‌ماند و نوکش روی همان نقطه
const pin = (letter, color) => L.divIcon({
  className: '',
  html: `<div style="width:26px;height:26px;--tg-counter-origin:50% 100%"><span style="display:flex;align-items:center;justify-content:center;width:26px;height:26px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:${color};border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,.35)"><b style="transform:rotate(45deg);color:#fff;font:700 12px/1 Tahoma">${letter}</b></span></div>`,
  iconSize: [26, 26],
  iconAnchor: [13, 26],
});

// ✅ پیکان موقعیت راننده در جهت حرکت (با نقشه می‌چرخد؛ در حالت «جهت حرکت» همیشه رو به بالاست)
const arrowIcon = (heading) => L.divIcon({
  className: 'tg-keep-rotation',
  html: `<svg width="30" height="30" viewBox="0 0 30 30" style="transform:rotate(${heading}deg);filter:drop-shadow(0 1px 2px rgba(0,0,0,.45))"><circle cx="15" cy="15" r="11" fill="#1565C0" stroke="#fff" stroke-width="3"/><path d="M15 7 L20.5 19 L15 16 L9.5 19 Z" fill="#fff"/></svg>`,
  iconSize: [30, 30],
  iconAnchor: [15, 15],
});

// سمت فیزیکی با هر جهت صفحه (افزونه‌ی RTL مقدار left/right را در فارسی جابه‌جا می‌کند)
const physical = (theme, side) => (theme.direction === 'rtl' ? (side === 'left' ? 'right' : 'left') : side);

const HEADING_DEADBAND = 4;   // درجه؛ لرزش جهت GPS نقشه را مدام تکان ندهد

// ✅ Leaflet اندازه را فقط هنگام ساخت می‌خواند؛ در دیالوگ تمام‌صفحه (با انیمیشن) و چرخش گوشی باید دوباره بخواند
const InvalidateSize = () => {
  const map = useMap();
  useEffect(() => {
    const observer = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => map.invalidateSize()) : null;
    observer?.observe(map.getContainer());
    const timer = setTimeout(() => map.invalidateSize(), 300);
    return () => {
      observer?.disconnect();
      clearTimeout(timer);
    };
  }, [map]);
  return null;
};

// یک نمونه‌ی نقشه (در صفحه یا تمام‌صفحه)؛ هر نمونه نما و جهت خودش را دارد
const MissionMapView = ({ coords, track, planned = [], here, start, end, origin, destination, current, fullscreen, onToggleFullscreen, sx, overlay, overlayBottom = 8 }) => {
  const { t } = useTranslation();
  const { provider, checking, available } = useMapTileProvider();
  const frameRef = useRef(null);

  // ✅ نما: «road» زوم روی جاده و دنبال‌کردن خودرو (پیش‌فرض)، «overview» کل مسیر (مبدأ و مقصد)، «free» پس از کشیدن نقشه
  const [viewState, setViewState] = useState({ view: 'road', seq: 0 });
  const chooseView = (view) => setViewState((prev) => ({ view, seq: prev.seq + 1 }));
  const onUserMove = useCallback(() => setViewState((prev) => (prev.view === 'free' ? prev : { view: 'free', seq: prev.seq })), []);
  // کل مسیر: مبدأ، مقصد و مسیر برنامه‌ریزی‌شده؛ بدون آن‌ها همه‌ی نقاط شناخته‌شده (موقعیت فعلی جدا اضافه می‌شود)
  const overview = useMemo(() => {
    const ends = [start, end, ...planned].filter(Boolean);
    return ends.length > 0 ? ends : coords.filter((p) => p !== here);
  }, [start, end, planned, coords, here]);

  // ✅ جهت نقشه: «heading» (پیش‌فرض اپ: خودکار در جهت حرکت)، «north» (شمال بالا) یا «free» (چرخانده با دو انگشت)
  const [mode, setMode] = useState('heading');
  const [manualBearing, setManualBearing] = useState(0);
  const measured = useMemo(() => currentHeading(current, track), [current, track]);
  // آخرین جهت معتبر می‌ماند (در توقف GPS جهت نمی‌دهد)؛ تغییرهای ریز نادیده گرفته می‌شوند
  const [heading, setHeading] = useState(null);
  if (measured != null && (heading == null || Math.abs(shortestDelta(heading, measured)) >= HEADING_DEADBAND)) setHeading(measured);
  const bearing = mode === 'heading' ? (heading ?? 0) : mode === 'north' ? 0 : manualBearing;

  const onBearingChange = useCallback((value) => {
    setMode('free');
    setManualBearing(value);
  }, []);

  const originIcon = useMemo(() => pin('A', '#2E7D32'), []);
  const destinationIcon = useMemo(() => pin('B', '#D32F2F'), []);
  const hereIcon = useMemo(() => (heading == null ? null : arrowIcon(Math.round(heading))), [heading]);

  return (
    <RotatableMapFrame
      bearing={bearing}
      active={mode === 'heading' || bearing !== 0}
      frameRef={frameRef}
      sx={sx}
      map={
      <MapContainer
        center={here || start || coords[0] || DEFAULT_CENTER}
        zoom={13}
        style={{ height: '100%', width: '100%' }}
      >
        <RotationController
          bearing={bearing}
          active={mode === 'heading' || bearing !== 0}
          frameRef={frameRef}
          onBearingChange={onBearingChange}
        />
        <InvalidateSize />
        {!checking && available && (
          <TileLayer
            key={provider.id}
            url={provider.url}
            attribution={provider.attribution}
            maxZoom={provider.maxZoom}
            subdomains={provider.subdomains || 'abc'}
          />
        )}

        {/* در «جهت حرکت» خودرو پایین‌تر از مرکز تا جلوی راه بیشتر دیده شود */}
        <MapViewController
          view={viewState.view}
          seq={viewState.seq}
          here={here}
          bearing={bearing}
          overview={overview}
          frameRef={frameRef}
          lookAhead={mode === 'heading'}
          insetBottom={overlay ? 110 : 0}
          onUserMove={onUserMove}
        />

        {/* ✅ مسیر برنامه‌ریزی‌شده (موتور مسیریابی) خط‌چین، زیر مسیر طی‌شده */}
        {planned.length > 1 && (
          <Polyline positions={planned} pathOptions={{ color: '#7B1FA2', weight: 4, opacity: 0.6, dashArray: '8 8' }} />
        )}
        {track.length > 1 && (
          <Polyline positions={track} pathOptions={{ color: '#1565C0', weight: 4, opacity: 0.75 }} />
        )}
        {track.map((point, index) => (
          <CircleMarker key={`p-${index}`} center={point} radius={3}
            pathOptions={{ color: '#26A69A', fillColor: '#26A69A', fillOpacity: 1, weight: 1 }} />
        ))}

        {start && (
          <Marker position={start} icon={originIcon}>
            <Popup>{t('مبدأ')}: {origin?.name ?? ''}</Popup>
          </Marker>
        )}
        {end && (
          <Marker position={end} icon={destinationIcon}>
            <Popup>{t('مقصد')}: {destination?.name ?? ''}</Popup>
          </Marker>
        )}

        {here && (
          <>
            {Number(current?.accuracy) > 0 && (
              <Circle center={here} radius={Number(current.accuracy)}
                pathOptions={{ color: '#1565C0', fillColor: '#1565C0', fillOpacity: 0.08, weight: 1 }} />
            )}
            {hereIcon ? (
              <Marker position={here} icon={hereIcon} zIndexOffset={1000}>
                <Popup>{t('موقعیت فعلی شما')}</Popup>
              </Marker>
            ) : (
              <CircleMarker center={here} radius={8}
                pathOptions={{ color: '#fff', weight: 3, fillColor: '#1565C0', fillOpacity: 1 }}>
                <Popup>{t('موقعیت فعلی شما')}</Popup>
              </CircleMarker>
            )}
          </>
        )}
      </MapContainer>
      }
    >

      {/* سمت‌ها فیزیکی‌اند (افزونه‌ی RTL left/right را برمی‌گرداند): دکمه‌های بزرگ‌نمایی Leaflet بالا-چپ، پس نما کنارشان.
          کشیدن نقشه ⇒ هیچ‌کدام (آزاد)؛ لمس «زوم روی جاده» دوباره روی خودرو برمی‌گردد */}
      <MapViewToggle
        value={viewState.view}
        onChange={chooseView}
        sx={(theme) => ({ position: 'absolute', top: 8, [physical(theme, 'left')]: 52, zIndex: 500 })}
      />

      {/* ✅ تمام‌صفحه / بستن */}
      <Tooltip title={fullscreen ? t('بستن تمام صفحه') : t('تمام صفحه')}>
        <IconButton
          onClick={onToggleFullscreen}
          aria-label={fullscreen ? t('بستن تمام صفحه') : t('تمام صفحه')}
          sx={(theme) => ({
            position: 'absolute', top: 8, [physical(theme, 'right')]: 8, zIndex: 500,
            bgcolor: 'background.paper', boxShadow: 2, '&:hover': { bgcolor: 'background.paper' },
          })}
        >
          {fullscreen ? <CloseIcon /> : <OpenInFullIcon fontSize="small" />}
        </IconButton>
      </Tooltip>

      {/* ✅ جهت نقشه: لمس ⇐ «جهت حرکت» ↔ «شمال بالا»؛ پیچاندن با دو انگشت ⇐ چرخش آزاد */}
      <MapCompass
        bearing={bearing}
        mode={mode}
        title={mode === 'heading' ? undefined : 'لمس: چرخش خودکار در جهت حرکت'}
        onCompass={() => setMode((value) => (value === 'heading' ? 'north' : 'heading'))}
        sx={(theme) => ({ position: 'absolute', top: 60, [physical(theme, 'right')]: 8, zIndex: 500 })}
      />

      {!checking && !available && (
        <Chip size="small" color="warning" label={t('کاشی نقشه در دسترس نیست؛ مسیر روی زمینه خالی')}
          sx={{ position: 'absolute', zIndex: 500, left: 8, ...(overlay ? { top: 52 } : { bottom: 8 }) }} />
      )}

      {/* ✅ لایه‌ی روی نقشه (مثلاً زمان سپری‌شده، میانگین سرعت و زمان باقی‌مانده) در همه‌ی حالت‌ها، از جمله تمام‌صفحه */}
      {overlay && (
        <Box sx={{ position: 'absolute', left: 8, right: 8, bottom: fullscreen ? 'calc(8px + env(safe-area-inset-bottom))' : overlayBottom, zIndex: 500, pointerEvents: 'none', '& > *': { pointerEvents: 'auto' } }}>
          {overlay}
        </Box>
      )}
    </RotatableMapFrame>
  );
};

// ✅ نقشه‌ی مأموریت راننده: موقعیت زنده، مسیر ثبت‌شده، مبدأ و مقصد؛ با دکمه‌ی تمام‌صفحه
// fullscreenOverlay: لایه‌ی نقشه‌ی تمام‌صفحه (پیش‌فرض همان overlay) — صفحه‌های راننده نسخه‌ی شفاف سه‌عددی می‌دهند
const DriverMissionMap = ({ points = [], current = null, origin = null, destination = null, plannedRoute = null, height = 280, fill = false, overlay = null, overlayBottom = 8, fullscreenOverlay }) => {
  const { t } = useTranslation();
  const [fullscreen, setFullscreen] = useState(false);

  // ✅ در گوشی دکمه‌ی «بازگشت» تمام‌صفحه را می‌بندد، نه اینکه از صفحه‌ی مأموریت خارج شود
  useEffect(() => {
    if (!fullscreen) return undefined;
    window.history.pushState({ ...window.history.state, driverMapFullscreen: true }, '');
    const onPop = () => setFullscreen(false);
    window.addEventListener('popstate', onPop);
    return () => window.removeEventListener('popstate', onPop);
  }, [fullscreen]);

  const closeFullscreen = () => {
    if (window.history.state?.driverMapFullscreen) window.history.back();
    else setFullscreen(false);
  };

  const track = useMemo(() => points.map(toPoint).filter(Boolean), [points]);
  const here = toPoint(current);
  const start = toPoint(origin);
  const end = toPoint(destination);
  const coords = useMemo(() => [here, start, end, ...track].filter(Boolean), [here, start, end, track]);
  const planned = useMemo(() => decodePolyline(plannedRoute), [plannedRoute]);

  // حالت پرکردن کل صفحه (اپ راننده): حتی بدون مأموریت/موقعیت هم نقشه نمایش داده می‌شود
  if (coords.length === 0 && !fill) {
    return (
      <Box sx={{ p: 3, borderRadius: 2, border: '1px dashed', borderColor: 'divider', textAlign: 'center' }}>
        <GpsFixedIcon color="disabled" />
        <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
          {t('مختصات مبدأ و مقصد این مأموریت ثبت نشده است. با فعال‌کردن موقعیت، مسیر شما روی نقشه دیده می‌شود.')}
        </Typography>
      </Box>
    );
  }

  const shared = { coords, track, planned, here, start, end, origin, destination, current, overlay };

  return (
    <>
      <MissionMapView
        {...shared}
        fullscreen={false}
        onToggleFullscreen={() => setFullscreen(true)}
        overlayBottom={overlayBottom}
        sx={fill
          ? { height: '100%', borderRadius: 0, border: 'none' }
          : { height, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}
      />
      {/* تمام‌صفحه‌ی واقعی روی کل پنجره؛ بستن با دکمه، Esc یا دکمه‌ی بازگشت گوشی */}
      <Dialog fullScreen open={fullscreen} onClose={closeFullscreen} aria-label={t('نقشه‌ی مأموریت')}>
        {fullscreen && (
          <MissionMapView
            {...shared}
            fullscreen
            overlay={fullscreenOverlay === undefined ? overlay : fullscreenOverlay}
            onToggleFullscreen={closeFullscreen}
            sx={{ height: '100%' }}
          />
        )}
      </Dialog>
    </>
  );
};

export default DriverMissionMap;
