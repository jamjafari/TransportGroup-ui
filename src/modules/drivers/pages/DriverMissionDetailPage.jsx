import { memo, useCallback, useEffect, useState } from "react";

import { useNavigate, useParams } from "react-router-dom";
import { Box, Typography, Stack, Alert, Chip } from "@mui/material";
import MyLocationIcon from "@mui/icons-material/MyLocation";
import PlayArrowIcon from "@mui/icons-material/PlayArrow";
import StopIcon from "@mui/icons-material/Stop";
import SmsIcon from "@mui/icons-material/Sms";
import LocalGasStationIcon from "@mui/icons-material/LocalGasStation";
import ReceiptLongIcon from "@mui/icons-material/ReceiptLong";
import useTenantContext from "@/context/tenant/useTenantContext";
import MapIcon from "@mui/icons-material/Map";
import { missionStatusOptions } from "../constants";
import { isRoundTrip, tripTypeLabel } from "@/modules/missions/constants";

import { AppCard, AppButton, StatusChip, AppSelect } from "@/components";

import useDriverMissions from "../hooks/useDriverMissions";
import useGeolocation from "../hooks/useGeolocation";
import useAutoGpsTracking from "../hooks/useAutoGpsTracking";
import useLivePosition from "../hooks/useLivePosition";
import DriverMissionMap from "../components/DriverMissionMap";
import useRemainingRoute from "../hooks/useRemainingRoute";
import useMissionPace from "../hooks/useMissionPace";
import MissionPaceOverlay from "../components/MissionPaceOverlay";
import { formatDuration } from "@/modules/missions/utils/polyline";
import NavigateButton from '@/modules/missions/components/NavigateButton';
import i18n from '@/i18n';
import { formatDateTime, formatNumber, getDateLocale } from '@/utils';
import { useCarDisplay } from '../carDisplay/carDisplayContext';
import useWakeLock from '../carDisplay/useWakeLock';
const ENDED_STATUSES = [3, 4]; // Completed, Canceled

const INTERVAL_OPTIONS = [
  { id: 1, title: "هر ۱ دقیقه" },
  { id: 5, title: "هر ۵ دقیقه" },
  { id: 10, title: "هر ۱۰ دقیقه" },
  { id: 15, title: "هر ۱۵ دقیقه" },
  { id: 30, title: "هر ۳۰ دقیقه" },
];

const DriverMissionDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { tenant } = useTenantContext();
  const waybillsEnabled = !!tenant?.waybillsEnabled;
  const { missions, points, pendingGps, getMyMissions, recordGpsPoint, getGpsPoints, flushQueue } =
    useDriverMissions();
  const missionLabel = useCallback(
    (value) =>
      missionStatusOptions.find((option) => option.value === value)?.label ??
      "—",
    [],
  );
  const {
    getCurrentPosition,
    loading: geoLoading,
    error: geoError,
  } = useGeolocation();

  // ✅ موقعیت زنده برای نقشه؛ ثبت نقاط همچنان با دکمه/ثبت خودکار انجام می‌شود
  const { position: livePosition } = useLivePosition();

  const [submitting, setSubmitting] = useState(false);
  // ✅ نوع پیام جدا از متن نگه داشته می‌شود؛ قبلاً رنگ از وجود کلمه‌ی «موفقیت» در متن
  // حدس زده می‌شد که با ترجمه‌ی پیام‌ها در انگلیسی پیام موفقیت را قرمز نشان می‌داد.
  const [message, setMessage] = useState(null); // { severity: 'success' | 'error', text }
  const [intervalMinutes, setIntervalMinutes] = useState(5); // ✅ اضافه شد

  const mission = missions.find((m) => String(m.id) === String(id));

  useEffect(() => {
    if (missions.length === 0) {
      getMyMissions();
    }
    getGpsPoints(id);
  }, [id, missions.length, getMyMissions, getGpsPoints]);

  // ✅ اضافه شد
  const {
    isTracking,
    lastRecordedAt,
    error: autoError,
    start: startAutoTracking,
    stop: stopAutoTracking,
  } = useAutoGpsTracking({
    missionId: id,
    intervalMinutes,
    getCurrentPosition,
    recordGpsPoint,
  });
  // ✅ اضافه شد — هشدار قبل از بستن/ترک صفحه وقتی ثبت خودکار فعال است
  useEffect(() => {
    if (!isTracking && autoError) {
      setMessage({ severity: "error", text: autoError });
    }
  }, [isTracking, autoError]);

  useEffect(() => {
    if (!isTracking) return;

    const handleBeforeUnload = (event) => {
      event.preventDefault();
      event.returnValue = ""; // مرورگرهای مدرن پیام سفارشی رو نادیده می‌گیرن و متن پیش‌فرض خودشون رو نشون می‌دن
      return "";
    };

    window.addEventListener("beforeunload", handleBeforeUnload);

    return () => {
      window.removeEventListener("beforeunload", handleBeforeUnload);
    };
  }, [isTracking]);

  // ✅ هر بار که یک نقطه‌ی جدید (چه دستی، چه خودکار) ثبت شد، تاریخچه رو رفرش کن
  useEffect(() => {
    if (lastRecordedAt) {
      getGpsPoints(id);
    }
  }, [lastRecordedAt, id, getGpsPoints]);

  // ✅ مسیر ثبت‌شده هر ۳۰ ثانیه تازه می‌شود (مثلاً نقاط ردیاب خودرو یا گوشی دیگر)، فقط وقتی برگه دیده می‌شود
  useEffect(() => {
    const timer = setInterval(() => {
      if (document.visibilityState === "visible") getGpsPoints(id);
    }, 30 * 1000);
    return () => clearInterval(timer);
  }, [id, getGpsPoints]);

  // ✅ صف آفلاین: در شروع صفحه و هر بار بازگشت اینترنت ارسال می‌شود
  useEffect(() => {
    flushQueue();
    const onOnline = () => flushQueue();
    window.addEventListener('online', onOnline);
    return () => window.removeEventListener('online', onOnline);
  }, [flushQueue]);

  const handleRecord = useCallback(async () => {
    setMessage(null);
    setSubmitting(true);

    try {
      const coords = await getCurrentPosition();
      const result = await recordGpsPoint(id, coords);
      if (result?.queued) {
        setMessage({
          severity: "warning",
          text: i18n.t("اینترنت در دسترس نیست؛ موقعیت در صف آفلاین ذخیره شد و با اتصال دوباره ارسال می‌شود."),
        });
      } else {
        setMessage({ severity: "success", text: i18n.t("موقعیت با موفقیت ثبت شد.") });
        getGpsPoints(id);
      }
    } catch (err) {
      setMessage({ severity: "error", text: err.message || i18n.t("خطا در ثبت موقعیت") });
    } finally {
      setSubmitting(false);
    }
  }, [id, getCurrentPosition, recordGpsPoint, getGpsPoints]);
  const isEnded = mission ? ENDED_STATUSES.includes(mission.status) : false;
  // ✅ باقی‌مانده تا مقصد / بازگشت به مبدأ (موتور مسیریابی داخلی)
  const [remainingTarget, setRemainingTarget] = useState('destination');
  const remaining = useRemainingRoute(mission?.id, livePosition, remainingTarget, !!mission && !isEnded); // ✅ اضافه شد
  // ✅ زمان سپری‌شده، میانگین سرعت و زمان باقی‌مانده بر اساس میانگین سرعت (هر ۵ دقیقه)
  const pace = useMissionPace({ mission, points, live: livePosition, remaining, target: remainingTarget, enabled: !!mission && !isEnded });
  // ✅ حالت مانیتور خودرو: نقشه کنار اطلاعات؛ و روشن ماندن صفحه در طول مأموریت
  const { active: carMode, settings: display } = useCarDisplay();
  useWakeLock(display.keepAwake && !!mission && !isEnded);

  const map = (
    <DriverMissionMap
      fill={carMode}
      points={points}
      current={livePosition}
      origin={mission ? {
        latitude: mission.originLatitude,
        longitude: mission.originLongitude,
        name: mission.originLocationName,
      } : null}
      destination={mission ? {
        latitude: mission.destinationLatitude,
        longitude: mission.destinationLongitude,
        name: mission.destinationLocationName,
      } : null}
      plannedRoute={mission?.plannedRoutePolyline}
      height={pace ? 380 : 280}
      overlay={pace ? <MissionPaceOverlay pace={pace} target={remainingTarget} large={!!carMode} /> : null}
      fullscreenOverlay={pace ? <MissionPaceOverlay pace={pace} target={remainingTarget} variant="minimal" /> : null}
    />
  );

  const body = (
    <>
      <Stack direction="row" alignItems="center" spacing={1} mb={2}>
        <Typography variant="h6" fontWeight={700} sx={{ flexGrow: 1 }}>
          {mission?.missionCode || i18n.t("مأموریت")}
        </Typography>
        {carMode && (
          <AppButton
            variant="outlined"
            startIcon={<MapIcon />}
            onClick={() => navigate("/driver/missions")}
            labelKey="بازگشت به نقشه"
          />
        )}
      </Stack>

      {mission && (
        <AppCard sx={{ p: 2, mb: 2 }}>
          <Stack direction="row" justifyContent="space-between" mb={1}>
            <Typography variant="body2">{i18n.t('مبدا')}</Typography>
            <Typography variant="body2" fontWeight={600}>
              {mission.originLocationName}
            </Typography>
          </Stack>
          <Stack direction="row" justifyContent="space-between" mb={1}>
            <Typography variant="body2">{i18n.t('مقصد')}</Typography>
            <Typography variant="body2" fontWeight={600}>
              {mission.destinationLocationName}
            </Typography>
          </Stack>
          <Stack direction="row" justifyContent="space-between" mb={1}>
            <Typography variant="body2">{i18n.t('نوع مأموریت')}</Typography>
            <Typography variant="body2" fontWeight={600}>
              {i18n.t(tripTypeLabel(mission.tripType))}
            </Typography>
          </Stack>
          {isRoundTrip(mission.tripType) && (
            <Typography variant="caption" color="text.secondary" component="p" mb={1}>
              {i18n.t('پایان مأموریت با بازگشت به «{{origin}}» است.', { origin: mission.originLocationName })}
            </Typography>
          )}
          <Stack direction="row" justifyContent="space-between">
            <Typography variant="body2">{i18n.t('وضعیت')}</Typography>
            <StatusChip status={missionLabel(mission.status)} />
          </Stack>
        </AppCard>
      )}

      {/* ✅ پیام به دیسپچر (پیامک سامانه یا گوشی، با امکان گفتن به‌جای تایپ) */}
      <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
        <AppButton
          fullWidth
          variant="outlined"
          startIcon={<SmsIcon />}
          onClick={() => navigate(`/driver/messages?missionId=${id}`)}
          labelKey="ارسال پیام"
        />
        {/* ✅ ثبت سوخت‌گیری با فرم یا گفتار */}
        <AppButton
          fullWidth
          variant="outlined"
          startIcon={<LocalGasStationIcon />}
          onClick={() => navigate(`/driver/fuel?missionId=${id}`)}
          labelKey="ثبت سوخت‌گیری"
        />
        {/* ✅ بارنامه (افزونه‌ی سازمان): گفتگو، عکس یا فرم */}
        {waybillsEnabled && (
          <AppButton
            fullWidth
            variant="outlined"
            startIcon={<ReceiptLongIcon />}
            onClick={() => navigate(`/driver/waybills?missionId=${id}`)}
            labelKey="ثبت بارنامه"
          />
        )}
      </Stack>

      {/* ✅ مسیریابی با برنامه‌ی مسیریاب گوشی؛ در رفت و برگشت، دکمه‌ی جدا برای بازگشت به مبدأ */}
      {mission && !isEnded && (
        <Stack direction="row" spacing={1} sx={{ mb: 2 }}>
          <NavigateButton
            fullWidth
            buttonVariant="contained"
            size="medium"
            label={isRoundTrip(mission.tripType) ? 'مسیریابی تا مقصد' : 'مسیریابی'}
            target={{ latitude: mission.destinationLatitude, longitude: mission.destinationLongitude, name: mission.destinationLocationName }}
          />
          {isRoundTrip(mission.tripType) && (
            <NavigateButton
              fullWidth
              size="medium"
              label="بازگشت به مبدأ"
              target={{ latitude: mission.originLatitude, longitude: mission.originLongitude, name: mission.originLocationName }}
            />
          )}
        </Stack>
      )}

      {/* ✅ مسیر برنامه‌ریزی‌شده و باقی‌مانده (بدون ترافیک) */}
      {mission && (mission.plannedDistanceKm != null || remaining?.available) && (
        <AppCard sx={{ p: 1.5, mb: 2 }}>
          {mission.plannedDistanceKm != null && (
            <Typography variant="body2">
              {i18n.t('مسیر برنامه‌ریزی‌شده: {{km}} کیلومتر، {{time}}', {
                km: formatNumber(mission.plannedDistanceKm, { maximumFractionDigits: 1 }),
                time: formatDuration(mission.plannedDurationMinutes, i18n.t.bind(i18n), formatNumber),
              })}
              {isRoundTrip(mission.tripType) ? ` ${i18n.t('(با بازگشت)')}` : ''}
            </Typography>
          )}
          {remaining?.available && (
            <Typography variant="body2" color="primary" fontWeight={700}>
              {i18n.t(remaining.target === 'origin' ? 'باقی‌مانده تا مبدأ: {{km}} کیلومتر، {{time}}' : 'باقی‌مانده تا مقصد: {{km}} کیلومتر، {{time}}', {
                km: formatNumber(remaining.distanceKm, { maximumFractionDigits: 1 }),
                time: formatDuration(remaining.durationMinutes, i18n.t.bind(i18n), formatNumber),
              })}
              {remaining.trafficDelayMinutes > 0
                ? ` · ${i18n.t('{{delay}} دقیقه تأخیر ترافیک', { delay: `+${formatNumber(remaining.trafficDelayMinutes)}` })}`
                : ''}
              {remaining.source === 'traffic' ? ` (${i18n.t('با ترافیک فعلی')})` : ''}
            </Typography>
          )}
          {!isEnded && isRoundTrip(mission.tripType) && (
            <Stack direction="row" spacing={1} sx={{ mt: 0.5 }}>
              <Chip size="small" label={i18n.t('تا مقصد')} color={remainingTarget === 'destination' ? 'primary' : 'default'} onClick={() => setRemainingTarget('destination')} />
              <Chip size="small" label={i18n.t('تا مبدأ')} color={remainingTarget === 'origin' ? 'primary' : 'default'} onClick={() => setRemainingTarget('origin')} />
            </Stack>
          )}
          {remaining?.source !== 'traffic' && (
            <Typography variant="caption" color="text.secondary">{i18n.t('بدون ترافیک؛ برای ترافیک زنده از «مسیریابی» استفاده کنید.')}</Typography>
          )}
        </AppCard>
      )}

      {/* ✅ نقشه‌ی مأموریت: موقعیت زنده، مسیر ثبت‌شده و مبدأ/مقصد (در حالت خودرو کنار صفحه) */}
      {!carMode && <Box sx={{ mb: 2 }}>{map}</Box>}

      {isEnded ? (
        <Alert severity="info" sx={{ mb: 3 }}>
          {i18n.t('این مأموریت به پایان رسیده است. امکان ثبت موقعیت جدید برای آن وجود ندارد.')}
        </Alert>
      ) : (
        <>
          {pendingGps > 0 && (
            <Alert severity="info" sx={{ mb: 2 }}>
              {i18n.t('{{count}} نقطه در صف آفلاین است و با اتصال اینترنت خودکار ارسال می‌شود.', {
                count: formatNumber(pendingGps),
              })}
            </Alert>
          )}
          {message && (
            <Alert severity={message.severity} sx={{ mb: 2 }}>
              {message.text}
            </Alert>
          )}
          {geoError && !message && (
            <Alert severity="error" sx={{ mb: 2 }}>
              {geoError}
            </Alert>
          )}

          <AppButton
            fullWidth
            size="large"
            startIcon={<MyLocationIcon />}
            loading={submitting || geoLoading}
            onClick={handleRecord}
            sx={{ mb: 3 }}
            labelKey="ثبت موقعیت فعلی (دستی)"
          />

          {/* ✅ بخش جدید: ثبت خودکار */}
          <AppCard sx={{ p: 2, mb: 3 }}>
            <Typography variant="subtitle2" fontWeight={700} mb={2}>
              {i18n.t('ثبت خودکار موقعیت')}
            </Typography>

            {isTracking ? (
              <Stack spacing={1.5}>
                <Chip
                  color="success"
                  label={i18n.t('ثبت خودکار فعال — {{minutes}} دقیقه یک‌بار', { minutes: intervalMinutes })}
                />

                {lastRecordedAt && (
                  <Typography variant="caption" color="text.secondary">
                    {i18n.t("آخرین ثبت: {{time}}", {
                      time: lastRecordedAt.toLocaleTimeString(getDateLocale().numberLocale),
                    })}
                  </Typography>
                )}

                {autoError && <Alert severity="warning">{autoError}</Alert>}

                <AppButton
                  fullWidth
                  color="error"
                  variant="outlined"
                  startIcon={<StopIcon />}
                  onClick={stopAutoTracking}
                  labelKey="توقف ثبت خودکار"
                ></AppButton>

                <Alert severity="info" sx={{ fontSize: 12 }}>
                  {i18n.t('توجه: تا وقتی این صفحه باز و روشن باشد، ثبت خودکار ادامه دارد. با قفل کردن صفحه‌ی گوشی، ممکن است متوقف شود.')}
                </Alert>
              </Stack>
            ) : (
              <Stack spacing={1.5}>
                <AppSelect
                  label="بازه‌ی زمانی ثبت"
                  items={INTERVAL_OPTIONS}
                  value={intervalMinutes}
                  onChange={(value) => setIntervalMinutes(value)}
                />

                <AppButton
                  fullWidth
                  variant="contained"
                  color="success"
                  startIcon={<PlayArrowIcon />}
                  onClick={startAutoTracking}
                  labelKey="شروع ثبت خودکار"
                ></AppButton>
              </Stack>
            )}
          </AppCard>
        </>
      )}
      <Typography variant="subtitle2" fontWeight={700} mb={1}>
        {i18n.t("تاریخچه‌ی موقعیت‌های ثبت‌شده ({{total}})", { total: formatNumber(points.length) })}
      </Typography>

      <Stack spacing={1}>
        {points.map((point) => (
          <AppCard key={point.id} sx={{ p: 1.5 }}>
            <Typography variant="caption" color="text.secondary">
              {formatDateTime(point.recordedAt)}
            </Typography>
            <Typography variant="body2">
              {point.latitude.toFixed(5)}, {point.longitude.toFixed(5)}
            </Typography>
          </AppCard>
        ))}
      </Stack>
    </>
  );

  if (carMode) {
    return (
      <Box sx={{ display: "flex", height: "100dvh", overflow: "hidden", bgcolor: "background.default" }}>
        <Box sx={{ width: "clamp(320px, 42vw, 560px)", flexShrink: 0, overflow: "auto", p: 2 }}>
          {body}
        </Box>
        <Box sx={{ flexGrow: 1, minWidth: 0, position: "relative" }}>
          <Box sx={{ position: "absolute", inset: 0 }}>{map}</Box>
        </Box>
      </Box>
    );
  }

  return <Box sx={{ maxWidth: 480, mx: "auto", p: 2 }}>{body}</Box>;
};

export default memo(DriverMissionDetailPage);
