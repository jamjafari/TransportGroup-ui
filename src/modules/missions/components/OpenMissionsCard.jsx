import React, { memo, useState } from 'react';

import { Paper, Stack, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

import { useAuth } from '@/hooks';

import useOpenMissions from '../hooks/useOpenMissions';
import OpenMissionsList from './OpenMissionsList';
import MissionQuickUpdateDialog from './MissionQuickUpdateDialog';

// ✅ کارت «مأموریت‌های باز» در ستون کناری داشبورد، با به‌روزرسانی سریع
const OpenMissionsCard = () => {
  const { t } = useTranslation();
  const { can } = useAuth();

  const visible = can('Mission.View') && !can('Tenant.ManageAll');
  const { missions, loading } = useOpenMissions({ enabled: visible });
  const [selected, setSelected] = useState(null);

  if (!visible) return null;

  return (
    <Paper variant="outlined" sx={{ p: 2, borderRadius: 3, mb: 2 }}>
      <Stack spacing={1.5}>
        <Typography variant="subtitle1" fontWeight={700}>
          {t('مأموریت‌های باز')}
        </Typography>

        <OpenMissionsList
          missions={missions}
          loading={loading}
          canUpdate={can('Mission.Edit')}
          maxHeight={380}
          onQuickUpdate={setSelected}
        />
      </Stack>

      <MissionQuickUpdateDialog open={!!selected} mission={selected} onClose={() => setSelected(null)} />
    </Paper>
  );
};

export default memo(OpenMissionsCard);
