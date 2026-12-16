import { memo, useCallback, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { Box, Button, Divider, IconButton, Stack, Tooltip, Typography } from '@mui/material';
import ChatIcon from '@mui/icons-material/Chat';
import OpenInFullIcon from '@mui/icons-material/OpenInFull';

import ActiveVehiclesMapPanel from '@/pages/dashboard/components/ActiveVehiclesMap/ActiveVehiclesMapPanel';
import { dispatchMessaging } from '@/modules/messaging/api/messagingApi';
import { formatDateTime } from '@/utils';
import { IranPlate } from '@/components/common/plate';
import NavigateButton from '@/modules/missions/components/NavigateButton';
import MissionEta from '@/modules/missions/components/MissionEta';

// ✅ نقشه‌ی زنده‌ی خودروهای در مأموریت (همان نقشه‌ی داشبورد، هر ۳۰ ثانیه تازه) + فهرست با دکمه‌ی پیام به راننده
const DispatchMapPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [fullscreen, setFullscreen] = useState(false);
  const [locations, setLocations] = useState([]);
  const onLocations = useCallback((list) => setLocations(list ?? []), []);

  return (
    <Box sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
      <Box sx={{ flexGrow: 1, minHeight: 260, position: 'relative' }}>
        <ActiveVehiclesMapPanel
          embedded
          hideHeader
          loadLocations={dispatchMessaging.activeLocations}
          onLocations={onLocations}
        />
        <Tooltip title={t('تمام صفحه')}>
          <IconButton
            onClick={() => setFullscreen(true)}
            aria-label={t('تمام صفحه')}
            sx={{
              position: 'absolute', bottom: 12, left: 12, zIndex: 1000,
              bgcolor: 'background.paper', boxShadow: 2, '&:hover': { bgcolor: 'background.paper' },
            }}
          >
            <OpenInFullIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Box>

      <Box sx={{ maxHeight: '38%', overflowY: 'auto', bgcolor: 'background.paper', borderTop: '1px solid', borderColor: 'divider' }}>
        <Typography variant="subtitle2" fontWeight={700} sx={{ px: 2, pt: 1.5, pb: 0.5 }}>
          {t('خودروهای در مأموریت ({{count}})', { count: locations.length })}
        </Typography>
        <Stack divider={<Divider flexItem />}>
          {locations.map((item) => (
            <Stack key={item.missionId} direction="row" alignItems="center" spacing={1} sx={{ px: 2, py: 1 }}>
              <Box sx={{ flexGrow: 1, minWidth: 0 }}>
                <Typography variant="body2" fontWeight={600} noWrap>
                  {item.driverName ?? '—'} · {item.missionCode}
                </Typography>
                {item.vehiclePlate ? (
                  <Stack direction="row" spacing={0.75} alignItems="center">
                    <IranPlate value={item.vehiclePlate} />
                    {item.vehicleTitle && <Typography variant="caption" color="text.secondary" noWrap>{item.vehicleTitle}</Typography>}
                  </Stack>
                ) : (
                  <Typography variant="caption" color="text.secondary" noWrap component="div">{item.vehicleName}</Typography>
                )}
                <Typography variant="caption" color="text.secondary">
                  {item.recordedAt
                    ? t('آخرین موقعیت: {{time}}', { time: formatDateTime(item.recordedAt) })
                    : t('(بدون موقعیت)')}
                </Typography>
                {/* زمان رسیدن با دکمه (هر درخواست ممکن است از سرویس ترافیک هزینه داشته باشد) */}
                {item.latitude != null && <MissionEta key={item.missionId} missionId={item.missionId} auto={false} />}
              </Box>
              {/* ✅ مسیر از موقعیت فعلی خودرو (یا مبدأ) تا مقصد، با ترافیک در برنامه‌ی مسیریاب */}
              <NavigateButton
                variant="icon"
                label="مسیر تا مقصد"
                target={{ latitude: item.destinationLatitude, longitude: item.destinationLongitude, name: item.destinationLocationName }}
                from={item.latitude != null
                  ? { latitude: item.latitude, longitude: item.longitude }
                  : { latitude: item.originLatitude, longitude: item.originLongitude }}
              />
              {item.driverId && (
                <Button
                  size="small"
                  variant="outlined"
                  startIcon={<ChatIcon />}
                  onClick={() => navigate(`/dispatch/messages/${item.driverId}`)}
                >
                  {t('پیام')}
                </Button>
              )}
            </Stack>
          ))}
        </Stack>
      </Box>

      <ActiveVehiclesMapPanel
        open={fullscreen}
        onClose={() => setFullscreen(false)}
        loadLocations={dispatchMessaging.activeLocations}
      />
    </Box>
  );
};

export default memo(DispatchMapPage);
