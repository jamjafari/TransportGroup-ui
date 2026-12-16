import React, { memo, useState } from 'react';

import { Badge, Box, Button, IconButton, Popover, Stack, Tooltip, Typography } from '@mui/material';
import AltRouteIcon from '@mui/icons-material/AltRoute';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { useAuth } from '@/hooks';
import { formatNumber } from '@/utils';

import useOpenMissions from '../hooks/useOpenMissions';
import { MISSION_STATUS } from '../constants';
import OpenMissionsList from './OpenMissionsList';
import MissionQuickUpdateDialog from './MissionQuickUpdateDialog';

// ✅ دکمه‌ی «مأموریت‌های باز» در نوار بالا برای اپراتور:
// شمارنده = مأموریت‌های در حال انجام/برنامه‌ریزی‌شده/در انتظار؛ با کلیک فهرست و به‌روزرسانی سریع باز می‌شود.
// سوپرادمین (بدون سازمان) آن را نمی‌بیند.
const OpenMissionsHeaderButton = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { can } = useAuth();

  const visible = can('Mission.View') && !can('Tenant.ManageAll');
  const canUpdate = can('Mission.Edit');

  const { missions, loading } = useOpenMissions({ enabled: visible });
  const [anchor, setAnchor] = useState(null);
  const [selected, setSelected] = useState(null);

  if (!visible) return null;

  const count = missions.length;
  const running = missions.filter((m) => m.status === MISSION_STATUS.RUNNING).length;
  const label = t('مأموریت‌های باز');
  const hint = count
    ? `${label}: ${formatNumber(count)} — ${t('در حال انجام')}: ${formatNumber(running)}`
    : label;

  return (
    <>
      <Tooltip title={hint}>
        <IconButton onClick={(event) => setAnchor(event.currentTarget)} aria-label={hint} color="inherit">
          <Badge
            color="error"
            invisible={count === 0}
            badgeContent={count > 99 ? `${formatNumber(99)}+` : formatNumber(count)}
          >
            <AltRouteIcon />
          </Badge>
        </IconButton>
      </Tooltip>

      <Popover
        open={!!anchor}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        transformOrigin={{ vertical: 'top', horizontal: 'center' }}
        slotProps={{ paper: { sx: { width: { xs: 'calc(100vw - 32px)', sm: 440 }, p: 2, borderRadius: 3 } } }}
      >
        <Stack spacing={1.5}>
          <Stack direction="row" alignItems="center" justifyContent="space-between">
            <Typography variant="subtitle1" fontWeight={700}>
              {label}
            </Typography>
            <Button
              size="small"
              onClick={() => {
                setAnchor(null);
                navigate('/missions');
              }}
            >
              {t('همه‌ی ماموریت‌ها')}
            </Button>
          </Stack>

          <Box>
            <OpenMissionsList
              missions={missions}
              loading={loading}
              canUpdate={canUpdate}
              maxHeight={420}
              onQuickUpdate={(mission) => {
                setAnchor(null);
                setSelected(mission);
              }}
            />
          </Box>
        </Stack>
      </Popover>

      <MissionQuickUpdateDialog open={!!selected} mission={selected} onClose={() => setSelected(null)} />
    </>
  );
};

export default memo(OpenMissionsHeaderButton);
