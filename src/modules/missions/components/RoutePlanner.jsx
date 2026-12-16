import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Alert, Button, Card, CardActionArea, CircularProgress, Stack, Typography } from '@mui/material';
import RouteIcon from '@mui/icons-material/Route';
import TrafficIcon from '@mui/icons-material/Traffic';
import HistoryIcon from '@mui/icons-material/History';
import { CircleMarker, MapContainer, Polyline, TileLayer } from 'react-leaflet';
import 'leaflet/dist/leaflet.css';

import { useMapTileProvider } from '@/config/mapTiles';
import RotatableMapFrame from '@/components/common/map/rotation/RotatableMapFrame';
import RotationController from '@/components/common/map/rotation/RotationController';
import MapCompass from '@/components/common/map/rotation/MapCompass';
import MapViewController from '@/components/common/map/rotation/MapViewController';
import MapViewToggle from '@/components/common/map/rotation/MapViewToggle';
import { normalizeDeg } from '@/components/common/map/rotation/mapRotation';
import { formatNumber } from '@/utils';

import { ROUTE_REASON_TEXT, getRoute } from '../api/routingApi';
import { isRoundTrip } from '../constants';
import { decodePolyline, formatDuration } from '../utils/polyline';

const COLORS = ['#1565C0', '#7B1FA2', '#EF6C00'];

// سمت فیزیکی با هر جهت صفحه (افزونه‌ی RTL مقدار left/right را در فارسی جابه‌جا می‌کند)
const physical = (theme, side) => (theme.direction === 'rtl' ? (side === 'left' ? 'right' : 'left') : side);

// ✅ فرم مأموریت: مسیرهای پیشنهادی موتور داخلی بین مبدأ و مقصد (تا ۳ مسیر، با مسافت و زمان بدون ترافیک).
// مسیر انتخابی در plannedRouteIndex ذخیره می‌شود؛ «مسافت» (distanceKm) فقط با دکمه پر می‌شود.
const RoutePlanner = ({ values, setFieldValue }) => {
  const { t } = useTranslation();
  const { provider, checking, available } = useMapTileProvider();
  // پاسخ با کلید «مبدأ-مقصد» نگه داشته می‌شود تا پاسخ قدیمی برای جفت جدید نمایش داده نشود
  const [state, setState] = useState({ key: null, result: null, error: null });
  const from = values.originLocationId;
  const to = values.destinationLocationId;
  const selected = values.plannedRouteIndex ?? 0;
  const roundTrip = isRoundTrip(values.tripType);
  const key = from && to && from !== to ? `${from}-${to}` : null;

  useEffect(() => {
    if (!key) return undefined;
    let active = true;
    const timer = setTimeout(() => {
      getRoute(from, to)
        .then((result) => active && setState({ key, result, error: null }))
        .catch((error) => active && setState({ key, result: null, error: error.message }));
    }, 300);
    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [key, from, to]);

  const current = state.key === key ? state : { result: null, error: null };
  const loading = !!key && state.key !== key;
  const routes = useMemo(() => (current.result?.available ? current.result.routes : []), [current.result]);
  const lines = useMemo(() => routes.map((r) => decodePolyline(r.polyline)), [routes]);
  const allPoints = useMemo(() => lines.flat(), [lines]);

  // ✅ چرخش نقشه (شمال بالا به‌طور پیش‌فرض) و نمای «کل مسیر» (همه‌ی مسیرها با مبدأ و مقصد در قاب، با هر چرخشی)
  const frameRef = useRef(null);
  const [bearing, setBearing] = useState(0);
  const [view, setView] = useState({ view: 'overview', seq: 0 });
  const showAll = () => setView((prev) => ({ view: 'overview', seq: prev.seq + 1 }));
  const onUserMove = useCallback(() => setView((prev) => (prev.view === 'free' ? prev : { view: 'free', seq: prev.seq })), []);
  const onBearingChange = useCallback((value) => setBearing(normalizeDeg(value)), []);
  // مسیرهای تازه (مبدأ/مقصد دیگر) ⇒ دوباره کل مسیر
  const [shownKey, setShownKey] = useState(state.key);
  if (shownKey !== state.key) {
    setShownKey(state.key);
    setView((prev) => ({ view: 'overview', seq: prev.seq + 1 }));
  }

  if (!from || !to || from === to) return null;

  const km = (value) => t('{{km}} کیلومتر', { km: formatNumber(value, { maximumFractionDigits: 1 }) });
  const chosen = routes[selected] ?? routes[0];
  const traffic = current.result?.traffic;
  const history = current.result?.history;
  const minutes = (value) => formatDuration(value, t, formatNumber);

  return (
    <Stack spacing={1.5}>
      <Stack direction="row" spacing={1} alignItems="center">
        <RouteIcon color="primary" fontSize="small" />
        <Typography variant="body2" fontWeight={700}>{t('مسیر پیشنهادی')}</Typography>
        {loading && <CircularProgress size={16} />}
      </Stack>

      {current.error && <Alert severity="warning">{current.error}</Alert>}
      {current.result && !current.result.available && (
        <Alert severity="info">{t(ROUTE_REASON_TEXT[current.result.reason] ?? 'مسیر پیشنهادی در دسترس نیست.')}</Alert>
      )}

      {routes.length > 0 && (
        <>
          <RotatableMapFrame
            bearing={bearing}
            frameRef={frameRef}
            dir={null}
            sx={{ height: 260, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}
            map={
            <MapContainer center={lines[0]?.[0] ?? [35.69, 51.39]} zoom={10} style={{ height: '100%', width: '100%' }}>
              <RotationController bearing={bearing} active={bearing !== 0} frameRef={frameRef} onBearingChange={onBearingChange} />
              {!checking && available && (
                <TileLayer key={provider.id} url={provider.url} attribution={provider.attribution} maxZoom={provider.maxZoom} subdomains={provider.subdomains || 'abc'} />
              )}
              <MapViewController view={view.view} seq={view.seq} bearing={bearing} overview={allPoints} frameRef={frameRef} maxFitZoom={15} onUserMove={onUserMove} />
              {/* مسیرهای دیگر کم‌رنگ، مسیر انتخابی پررنگ و روی آن‌ها */}
              {lines.map((line, i) => (i === selected ? null : (
                <Polyline key={i} positions={line} pathOptions={{ color: COLORS[i % COLORS.length], weight: 4, opacity: 0.45, dashArray: '6 6' }}
                  eventHandlers={{ click: () => setFieldValue('plannedRouteIndex', i) }} />
              )))}
              {lines[selected] && <Polyline positions={lines[selected]} pathOptions={{ color: COLORS[selected % COLORS.length], weight: 6, opacity: 0.9 }} />}
              {lines[0]?.length > 0 && <CircleMarker center={lines[0][0]} radius={7} pathOptions={{ color: '#2E7D32', fillOpacity: 1 }} />}
              {lines[0]?.length > 0 && <CircleMarker center={lines[0][lines[0].length - 1]} radius={7} pathOptions={{ color: '#D32F2F', fillOpacity: 1 }} />}
            </MapContainer>
            }
          >
            {/* سمت‌ها فیزیکی: بزرگ‌نمایی بالا-چپ و منبع نقشه پایین-راست ⇒ «کل مسیر» بالا-راست، قطب‌نما پایین-چپ */}
            <MapViewToggle value={view.view} onChange={showAll} hasRoad={false}
              sx={(theme) => ({ position: 'absolute', top: 8, [physical(theme, 'right')]: 8, zIndex: 1000 })} />
            <MapCompass
              bearing={bearing}
              mode={bearing === 0 ? 'north' : 'free'}
              showRotateButtons
              onCompass={() => setBearing(0)}
              onRotate={(_, delta) => setBearing((value) => normalizeDeg(value + delta))}
              sx={(theme) => ({ position: 'absolute', bottom: 22, [physical(theme, 'left')]: 8, zIndex: 1000 })}
            />
          </RotatableMapFrame>

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1}>
            {routes.map((route, i) => (
              <Card key={route.index} variant="outlined" sx={{ flex: 1, borderWidth: 2, borderColor: i === selected ? COLORS[i % COLORS.length] : 'divider' }}>
                <CardActionArea onClick={() => setFieldValue('plannedRouteIndex', i)} sx={{ p: 1.25 }}>
                  <Typography variant="body2" fontWeight={700} sx={{ color: COLORS[i % COLORS.length] }}>
                    {i === 0 ? t('مسیر ۱ (پیشنهادی)') : t('مسیر {{n}}', { n: formatNumber(i + 1) })}
                  </Typography>
                  <Typography variant="body2">{km(route.distanceKm)}</Typography>
                  <Typography variant="caption" color="text.secondary">{formatDuration(route.durationMinutes, t, formatNumber)}</Typography>
                </CardActionArea>
              </Card>
            ))}
          </Stack>

          {traffic && (
            <Stack direction="row" spacing={1} alignItems="flex-start">
              <TrafficIcon fontSize="small" color={traffic.delayMinutes >= 5 ? 'warning' : 'success'} sx={{ mt: 0.25 }} />
              <Typography variant="body2">
                {traffic.delayMinutes > 0
                  ? t('با ترافیک همین حالا: {{time}} برای سریع‌ترین مسیر ({{delay}} دقیقه تأخیر ترافیک)', {
                    time: minutes(traffic.durationMinutes), delay: `+${formatNumber(traffic.delayMinutes)}`,
                  })
                  : t('با ترافیک همین حالا: {{time}} برای سریع‌ترین مسیر (بدون تأخیر ترافیک)', { time: minutes(traffic.durationMinutes) })}
              </Typography>
            </Stack>
          )}
          {history && (
            <Stack direction="row" spacing={1} alignItems="flex-start">
              <HistoryIcon fontSize="small" color="action" sx={{ mt: 0.25 }} />
              <Typography variant="body2">
                {history.delayMinutes > 0
                  ? t('در {{count}} مأموریت قبلی ناوگان در همین مسیر، رفت معمولاً {{time}} طول کشیده ({{percent}}٪ بیشتر از برآورد).', {
                    count: formatNumber(history.sampleCount), time: minutes(history.typicalMinutes),
                    percent: formatNumber(Math.round((history.ratio - 1) * 100)),
                  })
                  : t('در {{count}} مأموریت قبلی ناوگان در همین مسیر، رفت معمولاً در همان زمان برآوردی انجام شده است.', {
                    count: formatNumber(history.sampleCount),
                  })}
              </Typography>
            </Stack>
          )}

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} alignItems={{ sm: 'center' }}>
            {!roundTrip && chosen && (
              <Button size="small" variant="outlined" onClick={() => setFieldValue('distanceKm', Math.round(chosen.distanceKm))}>
                {t('استفاده به‌عنوان مسافت')}
              </Button>
            )}
            {roundTrip && values.plannedDistanceKm != null && (
              <Button size="small" variant="outlined" onClick={() => setFieldValue('distanceKm', Math.round(values.plannedDistanceKm))}>
                {t('استفاده به‌عنوان مسافت ({{km}}، با بازگشت)', { km: km(values.plannedDistanceKm) })}
              </Button>
            )}
            <Typography variant="caption" color="text.secondary">
              {roundTrip
                ? t('مسافت و زمان بالا فقط رفت است؛ مسافت کل با بازگشت پس از ذخیره محاسبه می‌شود.')
                : t('زمان‌ها بدون ترافیک و بر اساس نوع راه و سرعت مجاز است.')}
            </Typography>
          </Stack>
        </>
      )}
    </Stack>
  );
};

export default memo(RoutePlanner);
