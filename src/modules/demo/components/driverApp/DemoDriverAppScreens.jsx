import { memo, useMemo } from 'react';

import { Alert, Box, Button, Chip, Divider, IconButton, LinearProgress, Paper, Stack, Tooltip, Typography } from '@mui/material';
import OpenInFullIcon from '@mui/icons-material/OpenInFull';
import LockIcon from '@mui/icons-material/Lock';
import MicIcon from '@mui/icons-material/Mic';
import NavigationIcon from '@mui/icons-material/Navigation';
import PhotoCameraIcon from '@mui/icons-material/PhotoCamera';
import EditNoteIcon from '@mui/icons-material/EditNote';
import RecordVoiceOverIcon from '@mui/icons-material/RecordVoiceOver';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import CreditCardIcon from '@mui/icons-material/CreditCard';

import i18n from '@/i18n';
import { formatDate, formatDateTime, formatMoney, formatMoneyExact, formatNumber } from '@/utils';
import { IranPlate } from '@/components/common/plate';
import { parseFuelSpeech } from '@/modules/drivers/utils/fuelSpeech';
import { WAYBILL_STATUS_COLOR, waybillStatusLabel } from '@/modules/waybills/constants';

import DemoMap from '../DemoMap';
import { DEMO_MAP_MODES } from '../../config/demoMapConfig';
import MissionPaceOverlay from '@/modules/drivers/components/MissionPaceOverlay';
import FuelGapAlerts from '@/modules/drivers/components/FuelGapAlerts';

import { demoLivePace, routeArrow, shortTime } from '../../utils/display';


// دکمه‌ای که در اپ واقعی کار می‌کند ولی در دموی فقط‌خواندنی غیرفعال است
const DemoOnlyButton = ({ children, ...props }) => (
  <Tooltip title={i18n.t('در دمو غیرفعال است؛ در اپ واقعی راننده کار می‌کند.')}>
    <span style={{ display: 'block' }}>
      <Button fullWidth size="small" variant="outlined" disabled {...props}>
        {children}
      </Button>
    </span>
  </Tooltip>
);

const SectionTitle = ({ children }) => (
  <Typography variant="caption" color="text.secondary" fontWeight={700} component="div" sx={{ mt: 1.5, mb: 0.75 }}>
    {children}
  </Typography>
);

// ---------------- مأموریت‌ها ----------------
export const MissionsScreen = memo(({ app, live, color, mapMode, animationMs, onOpenWaybill, onFullMap }) => {
  const vehicles = useMemo(() => (live ? [live] : []), [live]);
  const colors = useMemo(() => (live ? { [live.fleetCode]: color } : {}), [live, color]);
  // همان لایه‌ی اپ واقعی: زمان سپری‌شده، میانگین سرعت و باقی‌مانده (به مقیاس سفر واقعی)
  const pace = demoLivePace(live);

  return (
    <Box>
      <Box sx={{ height: pace ? 280 : 190, mx: -1.5, mt: -1.5, mb: 1.5, position: 'relative' }}>
        <DemoMap compact mode={mapMode} vehicles={vehicles} colors={colors} selectedCode={live?.fleetCode} headingCode={live?.fleetCode} overlayInset={pace ? 110 : 0} animationMs={animationMs} />
        {live && onFullMap && (
          <Tooltip title={i18n.t('نقشه‌ی کامل')}>
            <IconButton
              size="small"
              onClick={onFullMap}
              aria-label={i18n.t('نقشه‌ی کامل')}
              // سمت چپ فیزیکی (راست زیر برچسب «شبیه‌سازی‌شده»، قطب‌نما و نماها پر است)؛ نقشه‌ی آنلاین زیر دکمه‌های بزرگ‌نمایی
              sx={(theme) => ({
                position: 'absolute', top: mapMode === DEMO_MAP_MODES.ONLINE ? 78 : 6, [theme.direction === 'rtl' ? 'right' : 'left']: 10, zIndex: 1000,
                bgcolor: 'background.paper', boxShadow: 2, '&:hover': { bgcolor: 'background.paper' },
              })}
            >
              <OpenInFullIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        )}
        {pace && (
          <Box sx={{ position: 'absolute', left: 6, right: 6, bottom: 6, zIndex: 1000 }}>
            <MissionPaceOverlay
              pace={pace}
              note={i18n.t('زمان دمو فشرده است؛ اعداد به مقیاس سفر واقعی‌اند.')}
            />
          </Box>
        )}
      </Box>

      {live ? (
        <Paper variant="outlined" sx={{ p: 1.25, borderRadius: 2 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1}>
            <Typography variant="subtitle2" fontWeight={800} sx={{ direction: 'ltr' }}>
              {live.missionCode}
            </Typography>
            <Chip size="small" color="primary" label={i18n.t('در حال اجرا')} />
          </Stack>
          <Typography variant="body2" sx={{ mt: 0.5 }}>
            {live.origin?.name} {routeArrow()} {live.destination?.name}
          </Typography>
          <Typography variant="caption" color="text.secondary" component="div">
            {i18n.t('بار: {{cargo}}', { cargo: live.cargo })}
          </Typography>
          <LinearProgress variant="determinate" value={live.progressPercentage ?? 0} sx={{ my: 1, height: 6, borderRadius: 3 }} />
          <Stack direction="row" justifyContent="space-between">
            <Typography variant="caption">{i18n.t('{{p}}٪ از مسیر', { p: formatNumber(live.progressPercentage ?? 0) })}</Typography>
            <Typography variant="caption" fontWeight={700}>
              {i18n.t('رسیدن تقریبی: {{time}}', { time: shortTime(live.estimatedArrival) })}
            </Typography>
          </Stack>
          <Stack direction="row" spacing={1} sx={{ mt: 1.25 }}>
            <Box sx={{ flex: 1 }}>
              <DemoOnlyButton startIcon={<NavigationIcon />}>{i18n.t('مسیریابی')}</DemoOnlyButton>
            </Box>
            <Box sx={{ flex: 1 }}>
              <Button fullWidth size="small" variant="contained" startIcon={<ReceiptLongIcon />} onClick={onOpenWaybill}>
                {i18n.t('بارنامه')}
              </Button>
            </Box>
          </Stack>
        </Paper>
      ) : (
        <Alert severity="info">{i18n.t('این راننده الان مأموریت در حال اجرا ندارد.')}</Alert>
      )}

      <SectionTitle>{i18n.t('مأموریت‌های اخیر')}</SectionTitle>
      <Stack spacing={0.75}>
        {app.recentMissions.map((m) => (
          <Paper key={m.missionCode} variant="outlined" sx={{ p: 1, borderRadius: 2, opacity: 0.7 }}>
            <Stack direction="row" spacing={1} alignItems="center">
              <LockIcon fontSize="small" color="disabled" />
              <Box sx={{ minWidth: 0, flex: 1 }}>
                <Typography variant="body2" noWrap>
                  {m.origin} {routeArrow()} {m.destination}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {formatDate(m.endDate ?? m.startDate)}
                  {m.distanceKm ? ` · ${i18n.t('{{km}} کیلومتر', { km: formatNumber(m.distanceKm) })}` : ''}
                </Typography>
              </Box>
              <Chip size="small" variant="outlined" label={i18n.t('تمام‌شده')} />
            </Stack>
          </Paper>
        ))}
      </Stack>
    </Box>
  );
});

// ---------------- پیام‌ها ----------------
export const MessagesScreen = memo(({ app }) => (
  <Box>
    {app.messages.length === 0 && <Alert severity="info">{i18n.t('پیامی نیست. پیام‌های دیسپچ این‌جا نمایش داده می‌شوند.')}</Alert>}
    <Stack spacing={1}>
      {app.messages.map((m) => (
        <Box key={`${m.sentAt}-${m.text}`} sx={{ display: 'flex', justifyContent: m.fromDispatch ? 'flex-start' : 'flex-end' }}>
          <Box
            sx={(theme) => {
              const palette = (theme.vars || theme).palette;
              return {
                maxWidth: '85%',
                px: 1.25,
                py: 0.75,
                borderRadius: 2,
                bgcolor: m.fromDispatch ? palette.action.hover : palette.primary.main,
                color: m.fromDispatch ? palette.text.primary : palette.primary.contrastText,
              };
            }}
          >
            {m.fromDispatch && (
              <Typography variant="caption" fontWeight={700} component="div">
                {i18n.t('دیسپچ')}
              </Typography>
            )}
            <Typography variant="body2">{m.text}</Typography>
            <Typography variant="caption" sx={{ opacity: 0.75 }} component="div">
              {shortTime(m.sentAt)}
            </Typography>
          </Box>
        </Box>
      ))}
    </Stack>
    {app.messages.length > 0 && (
      <>
        <SectionTitle>{i18n.t('پاسخ‌های آماده')}</SectionTitle>
        <Stack direction="row" spacing={0.75} flexWrap="wrap" useFlexGap>
          {['رسیدم', 'در مسیرم', 'تأخیر دارم', 'بارگیری شد'].map((q) => (
            <Chip key={q} size="small" variant="outlined" label={i18n.t(q)} disabled />
          ))}
        </Stack>
      </>
    )}
  </Box>
));

// ---------------- سوخت‌گیری ----------------
// قیمت محاوره‌ای («لیتری سه تومن» = ۳٬۰۰۰ تومان): مبلغ در ثبت همیشه تومانِ دقیق است، در نمایش‌ها میلیون تومان
const FUEL_SAMPLE = 'دویست و بیست لیتر گازوئیل زدم، لیتری سه تومن، کیلومتر دویست و شصت و هشت هزار و چهارصد، باک پر، جایگاه ساوه';
const FUEL_SAMPLE_EN = 'two hundred twenty litres of diesel, “three toman” a litre (colloquial for three thousand), odometer two hundred sixty-eight thousand four hundred, full tank, Saveh station';

export const FuelScreen = memo(({ app }) => {
  const parsed = useMemo(() => parseFuelSpeech(FUEL_SAMPLE), []);
  const english = i18n.language?.startsWith('en');
  return (
    <Box>
      {app.consumption?.gap && (
        <Box sx={{ mb: 1.5 }}>
          <FuelGapAlerts gaps={[app.consumption.gap]} readOnly />
        </Box>
      )}
      <Paper variant="outlined" sx={{ p: 1.25, borderRadius: 2 }}>
        <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 0.75 }}>
          <MicIcon color="secondary" fontSize="small" />
          <Typography variant="body2" fontWeight={700}>
            {i18n.t('ثبت سوخت‌گیری با صدا (نمونه)')}
          </Typography>
        </Stack>
        <Typography variant="body2" dir="rtl" lang="fa">
          «{FUEL_SAMPLE}»
        </Typography>
        {english && (
          <Typography variant="caption" color="text.secondary" component="div">
            {FUEL_SAMPLE_EN}
          </Typography>
        )}
        <Stack direction="row" spacing={0.5} flexWrap="wrap" useFlexGap sx={{ mt: 1 }}>
          <Chip size="small" color="success" variant="outlined" label={i18n.t('{{l}} لیتر', { l: formatNumber(parsed.fuelAmount) })} />
          {parsed.unitPrice !== undefined && (
            <Chip size="small" color="success" variant="outlined" label={`${i18n.t('قیمت هر لیتر')}: ${formatMoneyExact(parsed.unitPrice)}`} />
          )}
          <Chip size="small" color="success" variant="outlined" label={i18n.t('{{km}} کیلومتر', { km: formatNumber(parsed.odometerKM) })} />
          {parsed.fullTank && <Chip size="small" color="success" variant="outlined" label={i18n.t('باک پر')} />}
          {parsed.fuelStationName && <Chip size="small" color="success" variant="outlined" label={i18n.t(parsed.fuelStationName)} />}
        </Stack>
        <Typography variant="caption" color="text.secondary" component="div" sx={{ mt: 0.75 }}>
          {i18n.t('برنامه گفته‌ی راننده را در گوشی به خانه‌های فرم تبدیل می‌کند و راننده پیش از ثبت آن را می‌بیند.')}
          {' '}{i18n.t('مبلغ با هر ضریبی (هزار، میلیون، تومان، ریال یا «تومن» محاوره‌ای) به تومانِ دقیق ثبت می‌شود و در گزارش‌ها به میلیون تومان نمایش داده می‌شود.')}
        </Typography>
      </Paper>

      <SectionTitle>{i18n.t('سوخت‌گیری‌های اخیر')}</SectionTitle>
      <Stack spacing={0.75}>
        {app.fuelRecords.length === 0 && <Typography variant="body2">{i18n.t('سوخت‌گیری ثبت نشده است.')}</Typography>}
        {app.fuelRecords.map((f) => (
          <Paper key={f.fuelDate} variant="outlined" sx={{ p: 1, borderRadius: 2 }}>
            <Stack direction="row" justifyContent="space-between" alignItems="center">
              <Typography variant="body2" fontWeight={700}>
                {i18n.t('{{l}} لیتر', { l: formatNumber(f.liters) })}
              </Typography>
              {f.paidWithCard && <Chip size="small" icon={<CreditCardIcon />} label={i18n.t('کارت سوخت')} />}
            </Stack>
            <Typography variant="caption" color="text.secondary" component="div">
              {formatDateTime(f.fuelDate)} · {i18n.t('{{km}} کیلومتر', { km: formatNumber(f.odometerKm) })}
            </Typography>
            <Typography variant="caption" color="text.secondary" component="div">
              {formatMoney(f.totalCost)}
              {f.station ? ` · ${f.station}` : ''}
            </Typography>
          </Paper>
        ))}
      </Stack>
    </Box>
  );
});

// ---------------- بارنامه ----------------
export const WaybillScreen = memo(({ app, onOpenConversation }) => (
  <Box>
    <Chip size="small" color="secondary" variant="outlined" label={i18n.t('امکان انتخابی، مناسب باربری‌ها')} sx={{ mb: 1 }} />
    <Paper variant="outlined" sx={{ p: 1.25, borderRadius: 2 }}>
      <Typography variant="body2" fontWeight={700} sx={{ mb: 1 }}>
        {i18n.t('ثبت بارنامه‌ی تازه')}
      </Typography>
      <Stack spacing={0.75}>
        <Button size="small" variant="contained" color="secondary" startIcon={<RecordVoiceOverIcon />} onClick={onOpenConversation}>
          {i18n.t('با گفتگو (دیدن نمونه)')}
        </Button>
        <DemoOnlyButton startIcon={<PhotoCameraIcon />}>{i18n.t('با عکس بارنامه')}</DemoOnlyButton>
        <DemoOnlyButton startIcon={<EditNoteIcon />}>{i18n.t('با فرم')}</DemoOnlyButton>
      </Stack>
    </Paper>

    <SectionTitle>{i18n.t('بارنامه‌های من')}</SectionTitle>
    <Stack spacing={0.75}>
      {app.waybills.length === 0 && <Typography variant="body2">{i18n.t('بارنامه‌ای ثبت نشده است.')}</Typography>}
      {app.waybills.map((w) => (
        <Paper key={w.waybillNumber} variant="outlined" sx={{ p: 1, borderRadius: 2 }}>
          <Stack direction="row" justifyContent="space-between" alignItems="center" spacing={1}>
            <Typography variant="body2" fontWeight={700} sx={{ direction: 'ltr' }}>
              {w.waybillNumber}
            </Typography>
            <Chip size="small" color={WAYBILL_STATUS_COLOR[w.status] ?? 'default'} label={i18n.t(waybillStatusLabel(w.status))} />
          </Stack>
          <Typography variant="caption" color="text.secondary" component="div">
            {w.origin} {routeArrow()} {w.destination} · {w.cargoType}
          </Typography>
          <Typography variant="caption" color="text.secondary" component="div">
            {formatDate(w.issueDate)}
            {w.weightKg ? ` · ${i18n.t('{{t}} تن', { t: formatNumber(Math.round(w.weightKg / 100) / 10) })}` : ''}
          </Typography>
          {w.status === 'InTransit' && (
            <Box sx={{ mt: 0.75 }}>
              <DemoOnlyButton>{i18n.t('تحویل شد')}</DemoOnlyButton>
            </Box>
          )}
        </Paper>
      ))}
    </Stack>
  </Box>
));

// ---------------- خودروی من ----------------
const l100 = (v) => (v == null ? '—' : i18n.t('{{v}} لیتر/۱۰۰ک‌م', { v: formatNumber(v, { maximumFractionDigits: 1 }) }));

const MiniStat = ({ label, value, hint, color }) => (
  <Paper variant="outlined" sx={{ p: 1, borderRadius: 2, flex: 1, minWidth: 0 }}>
    <Typography variant="caption" color="text.secondary" component="div" noWrap>{label}</Typography>
    <Typography variant="subtitle2" fontWeight={800} color={color} noWrap>{value}</Typography>
    {hint && <Typography variant="caption" color="text.secondary" component="div" noWrap sx={{ fontSize: 10.5 }}>{hint}</Typography>}
  </Paper>
);

// همان ارقام «خودروی من» اپ واقعی: مصرف دو سوخت‌گیری آخر، میانگین بدون بازه‌ی مشکوک و هشدار سوخت‌گیری جاافتاده
const ConsumptionCard = ({ consumption }) => (
  <Box sx={{ mt: 1.5 }}>
    {consumption.gap && (
      <Box sx={{ mb: 1 }}>
        <FuelGapAlerts gaps={[consumption.gap]} readOnly />
      </Box>
    )}
    <Stack direction="row" spacing={1}>
      <MiniStat
        label={i18n.t('مصرف دو سوخت‌گیری آخر')}
        value={l100(consumption.lastIntervalL100)}
        color={consumption.lastIntervalExcluded ? 'warning.main' : undefined}
        hint={consumption.lastIntervalExcluded
          ? i18n.t('در میانگین حساب نمی‌شود (هشدار)')
          : consumption.lastIntervalKm != null
            ? i18n.t('{{km}} کیلومتر · {{liters}} لیتر', {
              km: formatNumber(consumption.lastIntervalKm),
              liters: formatNumber(consumption.lastIntervalLiters, { maximumFractionDigits: 1 }),
            })
            : null}
      />
      <MiniStat label={i18n.t('میانگین مصرف')} value={l100(consumption.avgConsumptionL100)} />
    </Stack>
  </Box>
);

export const VehicleScreen = memo(({ app, live }) => (
  <Box>
    {app.plateNumber ? (
      <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, textAlign: 'center' }}>
        <Box sx={{ display: 'flex', justifyContent: 'center', mb: 1 }}>
          <IranPlate value={app.plateNumber} color={app.plateColor || 1} size="medium" />
        </Box>
        <Typography variant="subtitle2" fontWeight={800}>
          {app.vehicleTitle}
        </Typography>
        <Typography variant="caption" color="text.secondary" component="div" sx={{ direction: 'ltr' }}>
          {app.fleetCode}
        </Typography>
        <Divider sx={{ my: 1.5 }} />
        <Typography variant="body2">
          {live ? i18n.t('در مأموریت {{code}}', { code: live.missionCode }) : i18n.t('در مأموریت نیست')}
        </Typography>
      </Paper>
    ) : (
      <Alert severity="info">{i18n.t('خودرویی به این راننده تحویل نشده است.')}</Alert>
    )}
    {app.consumption && <ConsumptionCard consumption={app.consumption} />}
    <Typography variant="caption" color="text.secondary" component="div" sx={{ mt: 1.5 }}>
      {i18n.t('در اپ واقعی، راننده کیلومتر خودرو، مصرف و هزینه‌ی سوخت در مقایسه با میانگین ناوگان و تاریخ انقضای بیمه و معاینه‌ی فنی را این‌جا می‌بیند.')}
    </Typography>
  </Box>
));
