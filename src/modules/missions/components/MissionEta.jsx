import { memo, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button, CircularProgress, Stack, Typography } from '@mui/material';
import ScheduleIcon from '@mui/icons-material/Schedule';

import { formatNumber } from '@/utils';

import { ROUTE_REASON_TEXT, getMissionEta } from '../api/routingApi';
import { formatDuration } from '../utils/polyline';

// پاسخ‌ها یک دقیقه نگه داشته می‌شوند تا باز و بسته کردن پاپ‌آپ درخواست تازه نفرستد
const CACHE_MS = 60_000;
const cache = new Map();

const loadEta = async (missionId) => {
  const hit = cache.get(missionId);
  if (hit && Date.now() - hit.at < CACHE_MS) return hit.data;
  const data = await getMissionEta(missionId);
  cache.set(missionId, { at: Date.now(), data });
  return data;
};

const formatClock = (value, language) => {
  if (!value) return '';
  return new Date(value).toLocaleTimeString(language?.startsWith('fa') ? 'fa-IR' : 'en-GB', { hour: '2-digit', minute: '2-digit' });
};

// ✅ زمان رسیدن تقریبی مأموریت در حال اجرا از آخرین موقعیت خودرو (با ترافیک زنده اگر روشن باشد).
// auto=false ⇐ فقط با دکمه بارگذاری می‌شود (فهرست اعزام: هزینه‌ی سرویس ترافیک برای هر ردیف)
const MissionEta = ({ missionId, auto = true }) => {
  const { t, i18n } = useTranslation();
  const [state, setState] = useState({ loading: auto, data: null, error: null });
  const [requested, setRequested] = useState(auto);

  useEffect(() => {
    if (!requested || !missionId) return undefined;
    let active = true;
    loadEta(missionId)
      .then((data) => active && setState({ loading: false, data, error: null }))
      .catch((error) => active && setState({ loading: false, data: null, error: error.message }));
    return () => { active = false; };
  }, [missionId, requested]);

  if (!requested) {
    return (
      <Button size="small" startIcon={<ScheduleIcon fontSize="small" />} onClick={() => { setState({ loading: true, data: null, error: null }); setRequested(true); }}>
        {t('زمان رسیدن')}
      </Button>
    );
  }
  if (state.loading) return <CircularProgress size={14} />;
  if (state.error) return <Typography variant="caption" color="error">{state.error}</Typography>;

  const eta = state.data;
  if (!eta?.available) {
    return (
      <Typography variant="caption" color="text.secondary">
        {t(ROUTE_REASON_TEXT[eta?.reason] ?? 'زمان رسیدن در دسترس نیست.')}
      </Typography>
    );
  }

  const time = formatDuration(eta.durationMinutes, t, formatNumber);
  const delay = eta.trafficDelayMinutes > 0 ? `+${formatNumber(eta.trafficDelayMinutes)}` : null;
  return (
    <Stack direction="row" spacing={0.5} alignItems="center">
      <ScheduleIcon fontSize="inherit" color={delay ? 'warning' : 'primary'} />
      <Typography variant="caption" fontWeight={700} component="span">
        {t(eta.target === 'origin' ? 'رسیدن به مبدأ حدود ساعت {{clock}} ({{time}})' : 'رسیدن به مقصد حدود ساعت {{clock}} ({{time}})', {
          clock: formatClock(eta.arrivalAt, i18n.language), time,
        })}
        {delay ? ` · ${t('{{delay}} دقیقه تأخیر ترافیک', { delay })}` : ''}
        {eta.source === 'traffic' && !delay ? ` · ${t('با ترافیک فعلی')}` : ''}
      </Typography>
    </Stack>
  );
};

export default memo(MissionEta);
