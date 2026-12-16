import React, { memo, useMemo, useState } from 'react';

import {
  Box,
  Chip,
  CircularProgress,
  IconButton,
  List,
  ListItem,
  Stack,
  Tooltip,
  Typography,
} from '@mui/material';
import EditNoteIcon from '@mui/icons-material/EditNote';
import { useTranslation } from 'react-i18next';

import { StatusChip } from '@/components';
import { IranPlate } from '@/components/common/plate';
import { formatJalaliDate, formatNumber } from '@/utils';

import { MISSION_STATUS, missionStatusChipKey, formatMissionRoute } from '../constants';

const FILTERS = [
  { value: 'all', label: 'همه' },
  { value: MISSION_STATUS.RUNNING, label: 'در حال انجام' },
  { value: MISSION_STATUS.PLANNED, label: 'برنامه ریزی شده' },
  { value: MISSION_STATUS.PENDING, label: 'در انتظار' },
];

// ✅ فهرست فشرده‌ی مأموریت‌های باز با فیلتر وضعیت و دکمه‌ی «به‌روزرسانی سریع».
// در نوار بالا (Popover) و کارت داشبورد مشترک است.
const OpenMissionsList = ({ missions, loading, canUpdate, onQuickUpdate, maxHeight }) => {
  const { t } = useTranslation();
  const [filter, setFilter] = useState('all');

  const counts = useMemo(() => {
    const result = { all: missions.length };
    missions.forEach((m) => {
      result[m.status] = (result[m.status] ?? 0) + 1;
    });
    return result;
  }, [missions]);

  const visible = filter === 'all' ? missions : missions.filter((m) => m.status === filter);

  return (
    <Stack spacing={1.5}>
      <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
        {FILTERS.map((option) => (
          <Chip
            key={option.value}
            size="small"
            clickable
            color={filter === option.value ? 'primary' : 'default'}
            variant={filter === option.value ? 'filled' : 'outlined'}
            label={`${t(option.label)} (${formatNumber(counts[option.value] ?? 0)})`}
            onClick={() => setFilter(option.value)}
          />
        ))}
      </Stack>

      {loading && missions.length === 0 ? (
        <Box sx={{ display: 'flex', justifyContent: 'center', py: 3 }}>
          <CircularProgress size={28} />
        </Box>
      ) : visible.length === 0 ? (
        <Typography color="text.secondary" sx={{ py: 2, textAlign: 'center' }}>
          {t('مأموریت بازی وجود ندارد')}
        </Typography>
      ) : (
        <List dense disablePadding sx={{ maxHeight, overflowY: maxHeight ? 'auto' : 'visible' }}>
          {visible.map((mission) => (
            <ListItem
              key={mission.id}
              disableGutters
              divider
              secondaryAction={
                canUpdate ? (
                  <Tooltip title={t('به‌روزرسانی سریع')}>
                    <IconButton
                      edge="end"
                      color="primary"
                      aria-label={`${t('به‌روزرسانی سریع')} ${mission.missionCode ?? ''}`}
                      onClick={(event) => {
                        event.stopPropagation();
                        onQuickUpdate?.(mission);
                      }}
                    >
                      <EditNoteIcon />
                    </IconButton>
                  </Tooltip>
                ) : null
              }
              sx={{
                py: 1,
                pr: canUpdate ? 6 : 0,
                cursor: canUpdate ? 'pointer' : 'default',
              }}
              onClick={canUpdate ? () => onQuickUpdate?.(mission) : undefined}
            >
              <Stack spacing={0.5} sx={{ minWidth: 0, width: '100%' }}>
                <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                  <StatusChip status={missionStatusChipKey[mission.status]} />
                  {mission.vehicleName && <IranPlate value={mission.vehicleName} />}
                  <Typography variant="body2" fontWeight={600} noWrap>
                    {mission.driverName?.trim() || '—'}
                  </Typography>
                </Stack>
                <Typography variant="body2" noWrap>
                  {formatMissionRoute(mission.originLocationName, mission.destinationLocationName, mission.tripType)}
                </Typography>
                <Typography variant="caption" color="text.secondary">
                  {mission.missionCode} · {formatJalaliDate(mission.startDate)}
                  {mission.startTime ? ` · ${String(mission.startTime).slice(0, 5)}` : ''}
                </Typography>
              </Stack>
            </ListItem>
          ))}
        </List>
      )}
    </Stack>
  );
};

export default memo(OpenMissionsList);
