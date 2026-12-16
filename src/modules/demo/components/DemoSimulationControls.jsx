import { memo } from 'react';

import { Button, Stack, Tooltip } from '@mui/material';
import PauseIcon from '@mui/icons-material/Pause';
import PlayArrowIcon from '@mui/icons-material/PlayArrow';
import RestartAltIcon from '@mui/icons-material/RestartAlt';

import i18n from '@/i18n';

import { useDemoSession } from '../context/useDemoSession';

// ✅ توقف/ادامه و شروع دوباره — فقط شبیه‌سازی همین بازدیدکننده را کنترل می‌کند
const DemoSimulationControls = ({ compact = false }) => {
  const { paused, busy, restart, togglePause } = useDemoSession();

  return (
    <Stack direction="row" spacing={1}>
      <Tooltip title={paused ? i18n.t('ادامه‌ی شبیه‌سازی') : i18n.t('توقف شبیه‌سازی')}>
        <span>
          <Button
            size="small"
            variant="outlined"
            color="inherit"
            disabled={busy}
            onClick={togglePause}
            startIcon={paused ? <PlayArrowIcon /> : <PauseIcon />}
            aria-label={paused ? i18n.t('ادامه‌ی شبیه‌سازی') : i18n.t('توقف شبیه‌سازی')}
          >
            {!compact && (paused ? i18n.t('ادامه') : i18n.t('توقف'))}
          </Button>
        </span>
      </Tooltip>
      <Tooltip title={i18n.t('بازگرداندن هر چهار مأموریت به نقطه‌ی شروع')}>
        <span>
          <Button
            size="small"
            variant="outlined"
            color="inherit"
            disabled={busy}
            onClick={restart}
            startIcon={<RestartAltIcon />}
            aria-label={i18n.t('شروع دوباره‌ی دمو')}
          >
            {!compact && i18n.t('شروع دوباره')}
          </Button>
        </span>
      </Tooltip>
    </Stack>
  );
};

export default memo(DemoSimulationControls);
