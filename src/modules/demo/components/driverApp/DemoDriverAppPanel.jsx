import { memo, useEffect, useMemo, useState } from 'react';

import {
  Alert,
  BottomNavigation,
  BottomNavigationAction,
  Box,
  Chip,
  IconButton,
  MenuItem,
  Paper,
  Skeleton,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import AssignmentIcon from '@mui/icons-material/Assignment';
import SmsIcon from '@mui/icons-material/Sms';
import LocalGasStationIcon from '@mui/icons-material/LocalGasStation';
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import DirectionsCarIcon from '@mui/icons-material/DirectionsCar';
import PhoneIphoneIcon from '@mui/icons-material/PhoneIphone';
import CheckIcon from '@mui/icons-material/Check';
import CloseFullscreenIcon from '@mui/icons-material/CloseFullscreen';

import i18n from '@/i18n';

import { publicDemoApi } from '../../api/publicDemoApi';
import DemoWaybillConversation from '../DemoWaybillConversation';
import { demoLivePace, shortTime } from '../../utils/display';
import DemoMap from '../DemoMap';
import MissionPaceOverlay from '@/modules/drivers/components/MissionPaceOverlay';
import { FuelScreen, MessagesScreen, MissionsScreen, VehicleScreen, WaybillScreen } from './DemoDriverAppScreens';

const DEFAULT_DRIVER = 'DRV-003';

const TABS = [
  { value: 'missions', label: 'مأموریت‌ها', title: 'مأموریت‌های من', icon: <AssignmentIcon /> },
  { value: 'messages', label: 'پیام‌ها', title: 'پیام‌ها', icon: <SmsIcon /> },
  { value: 'fuel', label: 'سوخت‌گیری', title: 'سوخت‌گیری', icon: <LocalGasStationIcon /> },
  { value: 'waybill', label: 'بارنامه', title: 'بارنامه', icon: <ReceiptLongIcon /> },
  { value: 'vehicle', label: 'خودروی من', title: 'خودروی من', icon: <DirectionsCarIcon /> },
];

const FEATURES = [
  'مأموریت‌های خود راننده با مسیر روی نقشه، زمان رسیدن و دکمه‌ی مسیریابی (نشان، بلد، Google Maps)',
  'ارسال خودکار موقعیت از گوشی، حتی بدون اینترنت (ذخیره و ارسال بعدی)',
  'گفت‌وگو با دیسپچ و پاسخ‌های آماده، با اعلان پیام تازه روی گوشی',
  'ثبت سوخت‌گیری با صدا یا فرم، حتی بدون اینترنت',
  'مصرف سوخت دو سوخت‌گیری آخر و هشدار سوخت‌گیری جاافتاده با مهلت ۲ روزه',
  'روی نقشه: زمان سپری‌شده، میانگین سرعت و زمان باقی‌مانده تا مقصد (هر ۵ دقیقه)؛ در نقشه‌ی کامل به‌صورت یک ردیف شفاف',
  'نقشه خودکار در جهت حرکت می‌چرخد؛ قطب‌نما بین «جهت حرکت» و «شمال بالا» جابه‌جا می‌کند؛ در نقشه‌ی آنلاین «زوم روی جاده» یا «کل مسیر»',
  'ثبت بارنامه در جاده با گفتگو یا عکس (امکان انتخابی برای باربری‌ها)',
  'نصب از مرورگر روی اندروید و آیفون، بدون فروشگاه برنامه',
];

// ✅ پیش‌نمایش اپ موبایل راننده در دمو: داده‌ی واقعی دمو (مأموریت زنده، بارنامه، سوخت‌گیری) در قاب گوشی.
// فقط‌خواندنی: دکمه‌های ثبت غیرفعال‌اند؛ نمونه‌ی گفتگوی بارنامه باز می‌شود.
const DemoDriverAppPanel = ({ drivers, mapVehicles, colors, mapMode, animationMs, restartToken }) => {
  const [code, setCode] = useState(DEFAULT_DRIVER);
  const [tab, setTab] = useState('missions');
  const [result, setResult] = useState({ code: null, data: null, failed: false });
  const [conversationOpen, setConversationOpen] = useState(false);
  // ✅ نقشه‌ی کامل در قاب گوشی: فقط نقشه + یک ردیف شفاف (سپری‌شده | میانگین سرعت | باقی‌مانده)
  const [fullMap, setFullMap] = useState(false);

  useEffect(() => {
    let active = true;
    publicDemoApi
      .driverApp(code)
      .then((data) => active && setResult({ code, data, failed: false }))
      .catch(() => active && setResult({ code, data: null, failed: true }));
    return () => {
      active = false;
    };
  }, [code, restartToken]);

  // رانندگان در مأموریت اول، سپس بقیه
  const options = useMemo(() => {
    const order = { OnMission: 0, Available: 1, OnLeave: 2, OffDuty: 3 };
    return [...(drivers ?? [])].sort((a, b) => (order[a.status] ?? 9) - (order[b.status] ?? 9) || a.personnelCode.localeCompare(b.personnelCode));
  }, [drivers]);

  const loading = result.code !== code;
  const app = loading ? null : result.data;
  const live = app?.currentMissionCode ? mapVehicles.find((v) => v.missionCode === app.currentMissionCode) : null;
  const unread = app?.messages?.length ? 1 : 0;
  const current = TABS.find((t) => t.value === tab);
  const showFullMap = fullMap && tab === 'missions' && !!live;
  const fullMapVehicles = useMemo(() => (live ? [live] : []), [live]);
  const fullMapColors = useMemo(() => (live ? { [live.fleetCode]: colors[live.fleetCode] } : {}), [live, colors]);
  const fullMapPace = showFullMap ? demoLivePace(live) : null;

  const screen = () => {
    if (!app) return null;
    switch (tab) {
      case 'messages':
        return <MessagesScreen app={app} />;
      case 'fuel':
        return <FuelScreen app={app} />;
      case 'waybill':
        return <WaybillScreen app={app} onOpenConversation={() => setConversationOpen(true)} />;
      case 'vehicle':
        return <VehicleScreen app={app} live={live} />;
      default:
        return (
          <MissionsScreen
            app={app}
            live={live}
            color={live ? colors[live.fleetCode] : undefined}
            mapMode={mapMode}
            animationMs={animationMs}
            onOpenWaybill={() => setTab('waybill')}
            onFullMap={() => setFullMap(true)}
          />
        );
    }
  };

  return (
    <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, minWidth: 0 }} id="demo-driver-app">
      <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap sx={{ mb: 1.5 }}>
        <PhoneIphoneIcon color="primary" />
        <Typography variant="subtitle1" fontWeight={800}>
          {i18n.t('اپ موبایل راننده')}
        </Typography>
        <Chip size="small" variant="outlined" color="warning" label={i18n.t('نمایشی و فقط‌خواندنی')} />
      </Stack>

      <Stack direction={{ xs: 'column', md: 'row' }} spacing={3} alignItems={{ xs: 'center', md: 'flex-start' }}>
        {/* ---- قاب گوشی ---- */}
        <Box
          sx={{
            width: { xs: '100%', sm: 360 },
            maxWidth: 360,
            height: 720,
            flexShrink: 0,
            borderRadius: '36px',
            border: '10px solid #1f2933',
            boxShadow: 6,
            overflow: 'hidden',
            position: 'relative',
            display: 'flex',
            flexDirection: 'column',
            bgcolor: 'background.default',
          }}
        >
          <Box sx={{ px: 2, pt: 1, pb: 0.5, display: 'flex', justifyContent: 'space-between', bgcolor: 'primary.main', color: 'primary.contrastText' }}>
            <Typography variant="caption" fontWeight={700}>
              {shortTime(new Date())}
            </Typography>
            <Typography variant="caption">{i18n.t('باتورو · راننده')}</Typography>
          </Box>
          <Box sx={{ px: 2, pb: 1, bgcolor: 'primary.main', color: 'primary.contrastText' }}>
            <Typography variant="subtitle1" fontWeight={800} noWrap>
              {i18n.t(current.title)}
            </Typography>
            <Typography variant="caption" noWrap component="div" sx={{ opacity: 0.85 }}>
              {app?.fullName ?? '…'}
            </Typography>
          </Box>

          <Box sx={{ flex: 1, overflowY: 'auto', p: 1.5 }}>
            {loading && <Skeleton variant="rounded" height={300} />}
            {!loading && result.failed && <Alert severity="warning">{i18n.t('دریافت اطلاعات اپ راننده ممکن نشد.')}</Alert>}
            {screen()}
          </Box>

          <BottomNavigation
            showLabels
            value={tab}
            onChange={(_, value) => {
              setTab(value);
              setFullMap(false);
            }}
            sx={{ borderTop: 1, borderColor: 'divider', height: 60, flexShrink: 0 }}
          >
            {TABS.map((t) => (
              <BottomNavigationAction
                key={t.value}
                value={t.value}
                label={i18n.t(t.label)}
                icon={t.value === 'messages' && unread ? <Box sx={{ position: 'relative', display: 'inline-flex' }}>{t.icon}<Box component="span" sx={{ position: 'absolute', top: -2, insetInlineEnd: -4, width: 8, height: 8, borderRadius: '50%', bgcolor: 'error.main' }} /></Box> : t.icon}
                sx={{ minWidth: 0, px: 0.25, '& .MuiBottomNavigationAction-label': { fontSize: 11 } }}
              />
            ))}
          </BottomNavigation>

          {showFullMap && (
            <Box sx={{ position: 'absolute', inset: 0, zIndex: 1300, bgcolor: 'background.default' }}>
              <DemoMap compact mode={mapMode} vehicles={fullMapVehicles} colors={fullMapColors} selectedCode={live.fleetCode} headingCode={live.fleetCode} viewToggleTop={112} overlayInset={fullMapPace ? 80 : 0} animationMs={animationMs} />
              <IconButton
                size="small"
                onClick={() => setFullMap(false)}
                aria-label={i18n.t('بستن نقشه‌ی کامل')}
                title={i18n.t('بستن نقشه‌ی کامل')}
                // گوشه‌ی راست فیزیکی زیر برچسب «شبیه‌سازی‌شده» (دکمه‌های بزرگ‌نمایی Leaflet سمت چپ‌اند؛ افزونه‌ی RTL چپ/راست را برعکس می‌کند)
                sx={(theme) => ({
                  // زیر قطب‌نما (برچسب «شبیه‌سازی‌شده» ⇐ قطب‌نما ⇐ بستن)
                  position: 'absolute', top: 72, [theme.direction === 'rtl' ? 'left' : 'right']: 6, zIndex: 1000,
                  bgcolor: 'background.paper', boxShadow: 2, '&:hover': { bgcolor: 'background.paper' },
                })}
              >
                <CloseFullscreenIcon fontSize="small" />
              </IconButton>
              {fullMapPace && (
                <Box sx={{ position: 'absolute', left: 8, right: 8, bottom: 24, zIndex: 1000 }}>
                  <MissionPaceOverlay pace={fullMapPace} variant="minimal" />
                </Box>
              )}
            </Box>
          )}
        </Box>

        {/* ---- توضیح ---- */}
        <Box sx={{ flex: 1, minWidth: 0, width: '100%' }}>
          <TextField
            select
            size="small"
            fullWidth
            label={i18n.t('دیدن اپ از چشم کدام راننده؟')}
            value={code}
            onChange={(e) => {
              setCode(e.target.value);
              setTab('missions');
              setFullMap(false);
            }}
            sx={{ mb: 2, maxWidth: 420 }}
          >
            {options.map((d) => (
              <MenuItem key={d.personnelCode} value={d.personnelCode}>
                {d.fullName}
                {d.status === 'OnMission' ? ` — ${i18n.t('در مأموریت')}` : ''}
              </MenuItem>
            ))}
          </TextField>

          <Typography variant="body2" sx={{ mb: 1.5 }}>
            {i18n.t(
              'هر راننده با حسابی که مدیر برایش می‌سازد از گوشی وارد می‌شود و فقط مأموریت‌ها، بارنامه‌ها و سوخت‌گیری‌های خودش را می‌بیند. آنچه راننده ثبت می‌کند همان لحظه در داشبورد مدیر دیده می‌شود.',
            )}
          </Typography>
          <Stack spacing={0.75}>
            {FEATURES.map((f) => (
              <Stack key={f} direction="row" spacing={1} alignItems="flex-start">
                <CheckIcon fontSize="small" color="success" sx={{ mt: 0.25 }} />
                <Typography variant="body2">{i18n.t(f)}</Typography>
              </Stack>
            ))}
          </Stack>
          <Alert severity="info" variant="outlined" sx={{ mt: 2 }}>
            {i18n.t('این پیش‌نمایش با داده‌های همین سازمان نمونه کار می‌کند: موقعیت روی نقشه همان شبیه‌سازی بالای صفحه است. دکمه‌های ثبت در دمو غیرفعال‌اند.')}
          </Alert>
        </Box>
      </Stack>

      <DemoWaybillConversation open={conversationOpen} onClose={() => setConversationOpen(false)} />
    </Paper>
  );
};

export default memo(DemoDriverAppPanel);
