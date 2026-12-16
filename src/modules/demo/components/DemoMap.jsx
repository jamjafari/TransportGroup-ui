import React, { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { Chip, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';

import { ImageOverlay, MapContainer, Marker, Polygon, Polyline, TileLayer, useMap, ZoomControl } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

import i18n from '@/i18n';

import {
  DEMO_MAP_IMAGE_BOUNDS,
  DEMO_MAP_IMAGE_URL,
  DEMO_MAP_MODES,
  DEMO_REGION_BOUNDS,
  ONLINE_TILE_MAX_ERRORS,
  ONLINE_TILE_TIMEOUT_MS,
  TEHRAN_CENTER,
  TEHRAN_ZOOM,
} from '../config/demoMapConfig';
import { useMapTileProvider } from '@/config/mapTiles';
import RotatableMapFrame from '@/components/common/map/rotation/RotatableMapFrame';
import RotationController from '@/components/common/map/rotation/RotationController';
import MapCompass from '@/components/common/map/rotation/MapCompass';
import MapViewController from '@/components/common/map/rotation/MapViewController';
import MapViewToggle from '@/components/common/map/rotation/MapViewToggle';
import { bearingBetween, distanceMeters, normalizeDeg, routeHeadingAt } from '@/components/common/map/rotation/mapRotation';
import { DEMO_CITIES, DEMO_TERRAIN } from '../data/demoGeography';
import { toLatLng } from '../utils/demoUtils';
import VehicleMarker from './VehicleMarker';

const OFFLINE_COLORS = {
  land: '#f1ece0',
  mountains: '#cdbf9f',
  lake: '#a9cbe0',
  roadCasing: '#ffffff',
};

const labelIcon = (text, style) =>
  L.divIcon({
    className: '',
    html: `<div style="transform:translate(-50%,-50%);white-space:nowrap;${style}">${text}</div>`,
    iconSize: [0, 0],
  });

// نام شهر کمی پایین‌تر از نقطه، تا نشانگر مبدأ/مقصد روی آن نیفتد
const cityIcon = (name) =>
  L.divIcon({
    className: '',
    html: `<div style="transform:translate(-50%,12px);font-weight:700;font-size:13px;line-height:1.2;color:#263238;text-shadow:0 0 3px #fff,0 0 3px #fff,0 0 3px #fff;white-space:nowrap">${name}</div>`,
    iconSize: [0, 0],
  });

// مبدأ: دایره‌ی توخالی | مقصد: مربع توپر (مثل نقشه‌ی داشبورد) — هر آیکون یک بار برای هر رنگ ساخته می‌شود
const iconCache = new Map();
const cachedIcon = (key, html) => {
  if (!iconCache.has(key)) {
    iconCache.set(key, L.divIcon({ className: '', html, iconSize: [22, 22], iconAnchor: [11, 11] }));
  }
  return iconCache.get(key);
};

const originIcon = (color) =>
  cachedIcon(
    `o-${color}`,
    `<div style="width:14px;height:14px;border-radius:50%;background:#fff;border:4px solid ${color};box-shadow:0 0 3px rgba(0,0,0,.5)"></div>`,
  );

const destinationIcon = (color) =>
  cachedIcon(
    `d-${color}`,
    `<div style="width:16px;height:16px;background:${color};border:3px solid #fff;box-shadow:0 0 3px rgba(0,0,0,.5)"></div>`,
  );

// ✅ کل محدوده‌ی دمو همیشه در کادر جا شود (با تغییر اندازه‌ی پنجره هم)
// نقشه‌ی چرخان: ظرف از قاب دیدنی بزرگ‌تر است ⇒ حاشیه‌ی اضافه تا محدوده در بخش دیدنی بماند
const FitRegion = ({ frameRef }) => {
  const map = useMap();

  useEffect(() => {
    const fit = () => {
      map.invalidateSize();
      const size = map.getSize();
      const frame = frameRef?.current;
      const px = frame ? Math.max(0, (size.x - frame.clientWidth) / 2) + 12 : 12;
      const py = frame ? Math.max(0, (size.y - frame.clientHeight) / 2) + 12 : 12;
      map.fitBounds(DEMO_REGION_BOUNDS, { paddingTopLeft: [px, py], paddingBottomRight: [px, py] });
    };
    fit();
    const observer = new ResizeObserver(fit);
    observer.observe(map.getContainer());
    return () => observer.disconnect();
  }, [map, frameRef]);

  return null;
};

// ✅ «نمایش روی نقشه»: در حالت آنلاین بزرگ‌نمایی روی خودرو، در هر دو حالت باز کردن پنجره‌ی خودرو
const FocusVehicle = ({ focus, markers, online }) => {
  const map = useMap();

  useEffect(() => {
    if (!focus?.fleetCode) return;
    const marker = markers.current[focus.fleetCode];
    if (!marker) return;
    if (online) map.flyTo(marker.getLatLng(), Math.max(map.getZoom(), 10), { duration: 0.8 });
    marker.openPopup();
  }, [focus, markers, map, online]);

  return null;
};

// ✅ کاشی‌های آنلاین؛ اگر بارگذاری نشدند (مثلاً اینترانت) onUnavailable صدا زده می‌شود
const OnlineTiles = ({ onUnavailable }) => {
  // ارائه‌دهنده‌ی در دسترس (OSM، Esri، ...) — src/config/mapTiles.js
  const { provider, checking, available } = useMapTileProvider();
  const loadedRef = useRef(false);
  const errorsRef = useRef(0);

  useEffect(() => {
    if (checking) return undefined;
    if (!available) {
      onUnavailable();
      return undefined;
    }
    const timer = setTimeout(() => {
      if (!loadedRef.current) onUnavailable();
    }, ONLINE_TILE_TIMEOUT_MS);
    return () => clearTimeout(timer);
  }, [checking, available, onUnavailable]);

  const eventHandlers = useMemo(
    () => ({
      tileload: () => {
        loadedRef.current = true;
      },
      tileerror: () => {
        errorsRef.current += 1;
        if (!loadedRef.current && errorsRef.current >= ONLINE_TILE_MAX_ERRORS) onUnavailable();
      },
    }),
    [onUnavailable],
  );

  if (checking || !available) return null;

  return (
    <TileLayer
      // با عوض شدن ارائه‌دهنده لایه از نو ساخته می‌شود
      key={provider.id}
      attribution={provider.attribution}
      url={provider.url}
      maxZoom={provider.maxZoom}
      subdomains={provider.subdomains || "abc"}
      eventHandlers={eventHandlers}
    />
  );
};

// ✅ آیا تصویر واقعی نقشه (public/demo/demo-region-map.png) در دسترس است؟ یک‌بار بررسی می‌شود.
let realMapState = 'unknown'; // unknown | available | missing
const useRealMapImage = () => {
  const [state, setState] = useState(realMapState);

  useEffect(() => {
    if (realMapState !== 'unknown') return undefined;
    let alive = true;
    const img = new Image();
    img.onload = () => {
      realMapState = 'available';
      if (alive) setState(realMapState);
    };
    img.onerror = () => {
      realMapState = 'missing';
      if (alive) setState(realMapState);
    };
    img.src = DEMO_MAP_IMAGE_URL;
    return () => {
      alive = false;
    };
  }, []);

  return state;
};

// ✅ پس‌زمینه‌ی آفلاین: تصویر واقعی نقشه (OpenStreetMap) بدون بزرگ‌نمایی؛
// اگر تصویر هنوز در پروژه نیست، نقشه‌ی شماتیک رسم‌شده
const OfflineBackground = ({ imageState }) => {
  if (imageState === 'available') {
    return <ImageOverlay url={DEMO_MAP_IMAGE_URL} bounds={DEMO_MAP_IMAGE_BOUNDS} interactive={false} />;
  }
  if (imageState === 'unknown') return null;

  const fill = (color, opacity) => ({ stroke: false, fillColor: color, fillOpacity: opacity, interactive: false });

  return (
    <>
      <Polygon positions={DEMO_TERRAIN.mountains.polygon} pathOptions={fill(OFFLINE_COLORS.mountains, 0.75)} />
      <Marker
        position={DEMO_TERRAIN.mountains.labelPosition}
        icon={labelIcon(i18n.t(DEMO_TERRAIN.mountains.name), 'font-weight:600;font-size:13px;color:#6d5d3f;letter-spacing:2px')}
        interactive={false}
      />
      {DEMO_TERRAIN.lakes.map((lake) => (
        <React.Fragment key={lake.id}>
          <Polygon positions={lake.polygon} pathOptions={fill(OFFLINE_COLORS.lake, 0.9)} />
          <Marker
            position={lake.labelPosition}
            icon={labelIcon(i18n.t(lake.name), 'font-style:italic;font-weight:600;font-size:12px;color:#2f6f94')}
            interactive={false}
          />
        </React.Fragment>
      ))}
    </>
  );
};

const DemoMap = ({
  mode,
  onModeChange,
  vehicles,
  colors,
  selectedCode,
  focus,
  onSelect,
  onOnlineUnavailable,
  animationMs,
  compact = false, // داخل قاب گوشی (پیش‌نمایش اپ راننده): بدون انتخاب نوع نقشه
  headingCode, // اپ راننده: نقشه به‌طور خودکار در جهت حرکت همین خودرو می‌چرخد (مثل اپ واقعی)
  viewToggleTop = 72, // اپ راننده (آنلاین): جای عمودی دکمه‌های «زوم روی جاده / کل مسیر» در گوشه‌ی راست
  overlayInset = 0, // اپ راننده: ارتفاع لایه‌ی زمان/سرعت پایین نقشه؛ «کل مسیر» بالای آن جا داده می‌شود
}) => {
  const online = mode === DEMO_MAP_MODES.ONLINE;
  const frameRef = useRef(null);

  // ✅ جهت نقشه: «heading» (اپ راننده: جهت حرکت خودرو)، «north» یا «free» (چرخانده با دکمه/دو انگشت)
  const [rotation, setRotation] = useState({ mode: headingCode ? 'heading' : 'north', manual: 0 });
  const rotationMode = rotation.mode;
  const setRotationMode = (update) =>
    setRotation((prev) => ({ ...prev, mode: typeof update === 'function' ? update(prev.mode) : update }));
  const followed = headingCode ? vehicles.find((v) => v.fleetCode === headingCode) : null;
  const followedPos = toLatLng(followed?.currentPosition);
  // جهت از جابه‌جایی واقعی بین دو به‌روزرسانی؛ پیش از اولین جابه‌جایی از جهت مسیر در همان نقطه
  const [motion, setMotion] = useState({ pos: null, heading: null });
  if (followedPos && (!motion.pos || distanceMeters(motion.pos, followedPos) >= 30)) {
    // پرش بزرگ (شروع دوباره‌ی شبیه‌سازی/سفر تازه) جهت حرکت نیست ⇒ دوباره از جهت مسیر
    const jump = motion.pos && distanceMeters(motion.pos, followedPos) > 20000;
    const moved = motion.pos && !jump ? bearingBetween(motion.pos, followedPos) : null;
    setMotion({ pos: followedPos, heading: jump ? null : moved ?? motion.heading });
  }
  const routeHeading = followedPos ? routeHeadingAt((followed.route || []).map(toLatLng), followedPos) : null;
  const heading = motion.heading ?? routeHeading;
  const bearing = rotationMode === 'heading' ? (heading ?? 0) : rotationMode === 'north' ? 0 : rotation.manual;
  const rotationActive = rotationMode === 'heading' || bearing !== 0;
  const onBearingChange = useCallback((value) => setRotation({ mode: 'free', manual: normalizeDeg(value) }), []);
  // دکمه‌های ۱۵ درجه: چند لمس پشت سر هم روی هم جمع می‌شود
  const rotateBy = (delta) =>
    setRotation((prev) => {
      const from = prev.mode === 'free' ? prev.manual : prev.mode === 'north' ? 0 : heading ?? 0;
      return { mode: 'free', manual: normalizeDeg(from + delta) };
    });
  // ✅ اپ راننده در نقشه‌ی آنلاین: «زوم روی جاده» (دنبال‌کردن خودرو، پیش‌فرض) یا «کل مسیر» (مبدأ و مقصد)
  // نقشه‌ی آفلاین نمای ثابت کل محدوده است و این دکمه‌ها را ندارد
  const viewModes = !!headingCode && online;
  const [viewState, setViewState] = useState({ view: 'road', seq: 0 });
  const chooseView = (view) => setViewState((prev) => ({ view, seq: prev.seq + 1 }));
  const onUserMove = useCallback(() => setViewState((prev) => (prev.view === 'free' ? prev : { view: 'free', seq: prev.seq })), []);
  const followedRoute = followed?.route;
  const followedOrigin = followed?.origin;
  const followedDestination = followed?.destination;
  const overview = useMemo(
    () => [toLatLng(followedOrigin), toLatLng(followedDestination), ...(followedRoute || []).map(toLatLng)].filter(Boolean),
    [followedOrigin, followedDestination, followedRoute],
  );
  const markers = useRef({});
  const imageState = useRealMapImage();
  // تصویر واقعی خودش نام شهرها و جاده‌ها را دارد؛ برچسب و حاشیه‌ی سفید رسم‌شده فقط برای نقشه‌ی شماتیک است
  const realImage = !online && imageState === 'available';

  const registerMarker = useCallback((code, marker) => {
    if (marker) markers.current[code] = marker;
    else delete markers.current[code];
  }, []);

  const cityIcons = useMemo(
    () => Object.fromEntries(DEMO_CITIES.map((c) => [c.id, cityIcon(i18n.t(c.name))])),
    [],
  );

  const routes = vehicles.map((v) => ({
    code: v.fleetCode,
    color: colors[v.fleetCode],
    points: (v.route || []).map(toLatLng),
    origin: toLatLng(v.origin),
    destination: toLatLng(v.destination),
  }));

  return (
    <RotatableMapFrame
      bearing={bearing}
      active={rotationActive}
      frameRef={frameRef}
      dir={null}
      sx={{ height: '100%', width: '100%' }}
      map={
      <MapContainer
        // ویژگی‌های MapContainer بعد از ساخت تغییر نمی‌کنند؛ با عوض شدن حالت، نقشه از نو ساخته می‌شود
        key={mode}
        // آنلاین: نمای اولیه روی تهران | آفلاین: کل محدوده‌ی دمو
        {...(online
          ? { center: TEHRAN_CENTER, zoom: TEHRAN_ZOOM }
          : { bounds: DEMO_REGION_BOUNDS })}
        zoomSnap={online ? 1 : 0}
        // داشبورد: دکمه‌های بزرگ‌نمایی پایین-راست (بالای نقشه جای انتخاب نوع نقشه و برچسب شبیه‌سازی است)
        zoomControl={online && compact}
        scrollWheelZoom={online}
        doubleClickZoom={online}
        touchZoom={online}
        boxZoom={online}
        keyboard={online}
        dragging={online}
        attributionControl={online}
        // نقشه‌ی کوچک داخل قاب گوشی با عوض شدن زبانه برداشته می‌شود؛ برداشتن نقشه وسط انیمیشن Leaflet
        // خطای «_leaflet_pos» می‌دهد ⇒ در حالت compact انیمیشن‌های بزرگ‌نمایی/محو خاموش است
        zoomAnimation={!compact}
        fadeAnimation={!compact}
        markerZoomAnimation={!compact}
        style={{ height: '100%', width: '100%', background: OFFLINE_COLORS.land }}
      >
        {online && !compact && <ZoomControl position="bottomright" />}
        <RotationController
          bearing={bearing}
          active={rotationActive}
          frameRef={frameRef}
          onBearingChange={onBearingChange}
          pannable={online}
        />
        {viewModes && (
          // انیمیشن خاموش: نقشه‌ی کوچک قاب گوشی با عوض شدن زبانه برداشته می‌شود (خطای _leaflet_pos)
          <MapViewController
            view={viewState.view}
            seq={viewState.seq}
            here={followedPos}
            bearing={bearing}
            overview={overview}
            frameRef={frameRef}
            roadZoom={15}
            lookAhead={rotationMode === 'heading'}
            animate={false}
            insetBottom={overlayInset}
            onUserMove={onUserMove}
          />
        )}
        {online ? <OnlineTiles onUnavailable={onOnlineUnavailable} /> : <OfflineBackground imageState={imageState} />}
        {!online && <FitRegion frameRef={frameRef} />}
        <FocusVehicle focus={focus} markers={markers} online={online} />

        {routes.map((route) => (
          <React.Fragment key={route.code}>
            {!online && (
              <Polyline
                positions={route.points}
                pathOptions={{ color: OFFLINE_COLORS.roadCasing, weight: realImage ? 7 : 8, opacity: realImage ? 0.8 : 1, interactive: false }}
              />
            )}
            <Polyline
              positions={route.points}
              pathOptions={{ color: route.color, weight: 4, opacity: online ? 0.7 : 0.9, interactive: false }}
            />
          </React.Fragment>
        ))}

        {!realImage &&
          DEMO_CITIES.map((city) => (
            <Marker key={city.id} position={city.position} icon={cityIcons[city.id]} interactive={false} />
          ))}

        {routes.map((route) => (
          <React.Fragment key={`${route.code}-ends`}>
            {route.origin && <Marker position={route.origin} icon={originIcon(route.color)} interactive={false} />}
            {route.destination && <Marker position={route.destination} icon={destinationIcon(route.color)} interactive={false} />}
          </React.Fragment>
        ))}

        {vehicles.map((vehicle) => (
          <VehicleMarker
            key={vehicle.fleetCode}
            vehicle={vehicle}
            color={colors[vehicle.fleetCode]}
            selected={vehicle.fleetCode === selectedCode}
            online={online}
            animationMs={animationMs}
            onSelect={onSelect}
            registerMarker={registerMarker}
          />
        ))}
      </MapContainer>
      }
    >
      {/* ✅ جهت نقشه: اپ راننده ⇐ لمس بین «جهت حرکت» و «شمال بالا»؛ داشبورد ⇐ قطب‌نما + چرخش ۱۵ درجه‌ای */}
      <MapCompass
        bearing={bearing}
        mode={rotationMode}
        showRotateButtons={!compact}
        title={headingCode && rotationMode !== 'heading' ? 'لمس: چرخش خودکار در جهت حرکت' : undefined}
        onCompass={() =>
          headingCode
            ? setRotationMode((value) => (value === 'heading' ? 'north' : 'heading'))
            : setRotationMode('north')
        }
        onRotate={(_, delta) => rotateBy(delta)}
        // سمت‌ها فیزیکی (افزونه‌ی RTL چپ/راست را برعکس می‌کند). compact: راست، زیر برچسب «شبیه‌سازی‌شده»؛
        // داشبورد: پایین-چپ، بالای توضیح نقشه (دکمه‌های بزرگ‌نمایی و منبع نقشه پایین-راست‌اند)
        sx={(theme) => (compact
          ? { position: 'absolute', top: 34, [theme.direction === 'rtl' ? 'left' : 'right']: 6, zIndex: 1000, transform: 'scale(0.85)', transformOrigin: 'top right' }
          : { position: 'absolute', bottom: 40, [theme.direction === 'rtl' ? 'right' : 'left']: 10, zIndex: 1000 })}
      />

      {viewModes && (
        <MapViewToggle
          value={viewState.view}
          onChange={chooseView}
          iconsOnly
          orientation="vertical"
          sx={(theme) => ({ position: 'absolute', top: viewToggleTop, [theme.direction === 'rtl' ? 'left' : 'right']: 6, zIndex: 1000 })}
        />
      )}

      {!compact && (
        <ToggleButtonGroup
          size="small"
          exclusive
          value={mode}
          onChange={(_, value) => value && onModeChange?.(value)}
          aria-label={i18n.t('نوع نقشه')}
          sx={{ position: 'absolute', top: 10, insetInlineEnd: 10, zIndex: 1000, bgcolor: 'background.paper', boxShadow: 2 }}
        >
          <ToggleButton value={DEMO_MAP_MODES.OFFLINE}>{i18n.t('نقشه‌ی آفلاین')}</ToggleButton>
          <ToggleButton value={DEMO_MAP_MODES.ONLINE}>{i18n.t('نقشه‌ی آنلاین')}</ToggleButton>
        </ToggleButtonGroup>
      )}

      <Chip
        size="small"
        color="warning"
        label={i18n.t(compact ? 'شبیه‌سازی‌شده' : 'همه‌ی موقعیت‌ها شبیه‌سازی‌شده هستند')}
        // compact: همیشه گوشه‌ی راست فیزیکی (دکمه‌های بزرگ‌نمایی Leaflet سمت چپ‌اند)؛ افزونه‌ی RTL «left/right» را برعکس می‌کند
        sx={(theme) => ({
          position: 'absolute', top: compact ? 6 : 10, zIndex: 1000, boxShadow: 2, fontWeight: 600,
          ...(compact ? { [theme.direction === 'rtl' ? 'left' : 'right']: 6 } : { insetInlineStart: 10 }),
        })}
      />

      {!online && !compact && (
        <Typography
          variant="caption"
          sx={{
            position: 'absolute',
            bottom: 8,
            insetInlineStart: 8,
            zIndex: 1000,
            px: 1,
            py: 0.25,
            borderRadius: 1,
            bgcolor: 'rgba(255,255,255,.85)',
            color: '#455a64',
          }}
        >
          {realImage
            ? `${i18n.t('نقشه‌ی آفلاین')} — © OpenStreetMap contributors`
            : i18n.t('نقشه‌ی شماتیک آفلاین — مختصات تقریبی')}
        </Typography>
      )}
    </RotatableMapFrame>
  );
};

export default memo(DemoMap);
