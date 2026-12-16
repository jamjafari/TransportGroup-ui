import { memo } from 'react';

import { Box, Chip, LinearProgress, Stack, Typography } from '@mui/material';
import MyLocationIcon from '@mui/icons-material/MyLocation';

import i18n from '@/i18n';
import { formatDateTime } from '@/utils';

import { MISSION_STATUS, statusOf } from '../utils/demoUtils';

// ✅ فهرست مأموریت‌های فعال — پیشرفت و زمان رسیدن با هر دریافت موقعیت به‌روز می‌شود
const MissionDetails = ({ missions, colors, onLocate, onOpenVehicle }) => {
  const arrow = i18n.dir() === 'rtl' ? '←' : '→';

  if (!missions.length) {
    return (
      <Typography variant="body2" color="text.secondary" sx={{ p: 2 }}>
        {i18n.t('در حال دریافت مأموریت‌ها...')}
      </Typography>
    );
  }

  return (
    <Stack spacing={1.25}>
      {missions.map((m) => {
        const status = statusOf(MISSION_STATUS, m.status);
        return (
          <Box
            key={m.missionCode}
            sx={{ p: 1.5, border: '1px solid', borderColor: 'divider', borderRadius: 1.5, borderInlineStart: '4px solid', borderInlineStartColor: colors[m.fleetCode] }}
          >
            <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 0.5 }}>
              <Typography variant="subtitle2" fontWeight={700} sx={{ flexGrow: 1 }}>
                {m.origin?.name} {arrow} {m.destination?.name}
              </Typography>
              <Chip size="small" color={status.color} label={i18n.t(status.label)} />
            </Stack>

            <Typography variant="caption" color="text.secondary" component="div">
              {m.missionCode} · {m.cargo}
            </Typography>
            <Typography variant="body2" component="div">
              <Box
                component="button"
                type="button"
                onClick={() => onOpenVehicle(m.fleetCode)}
                sx={{ all: 'unset', cursor: 'pointer', color: 'primary.main', fontWeight: 600 }}
              >
                {m.fleetCode}
              </Box>{' '}
              · {m.driverName}
            </Typography>

            <Stack direction="row" alignItems="center" spacing={1} sx={{ mt: 0.75 }}>
              <LinearProgress
                variant="determinate"
                value={m.progressPercentage}
                sx={{ flexGrow: 1, height: 6, borderRadius: 3 }}
              />
              <Typography variant="caption" fontWeight={700}>
                {m.progressPercentage}%
              </Typography>
            </Stack>

            <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ mt: 0.5 }}>
              <Typography variant="caption" color="text.secondary">
                {m.estimatedArrival
                  ? i18n.t('زمان تخمینی رسیدن: {{time}}', { time: formatDateTime(m.estimatedArrival) })
                  : i18n.t('مأموریت به مقصد رسید')}
              </Typography>
              <Chip
                size="small"
                variant="outlined"
                icon={<MyLocationIcon />}
                label={i18n.t('روی نقشه')}
                onClick={() => onLocate(m.fleetCode)}
              />
            </Stack>
          </Box>
        );
      })}
    </Stack>
  );
};

export default memo(MissionDetails);
