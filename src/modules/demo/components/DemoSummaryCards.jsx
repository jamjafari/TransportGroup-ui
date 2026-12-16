import { memo } from 'react';

import { Grid, Skeleton } from '@mui/material';

import { KpiCard } from '@/components/common/cards';
import { formatNumber } from '@/utils';

// ✅ کارت‌های خلاصه‌ی سازمان نمونه (از /overview)
const DemoSummaryCards = ({ overview, loading }) => {
  const cards = [
    { title: 'کل خودروها', value: overview?.totalVehicles, color: 'primary', icon: 'vehicle' },
    { title: 'خودروهای آماده', value: overview?.availableVehicles, color: 'success', icon: 'check' },
    { title: 'خودروهای در مأموریت', value: overview?.vehiclesOnMission, color: 'info', icon: 'report' },
    { title: 'خودروهای در تعمیر', value: overview?.vehiclesUnderMaintenance, color: 'warning', icon: 'service' },
    { title: 'کل رانندگان', value: overview?.totalDrivers, color: 'secondary', icon: 'report' },
    { title: 'مأموریت‌های فعال', value: overview?.activeMissions, color: 'info', icon: 'report' },
  ];

  return (
    <Grid container spacing={2}>
      {cards.map((card) => (
        <Grid key={card.title} size={{ xs: 6, sm: 4, lg: 2 }}>
          {loading ? (
            <Skeleton variant="rounded" height={112} />
          ) : (
            <KpiCard
              title={card.title}
              value={card.value == null ? '—' : formatNumber(card.value)}
              color={card.color}
              icon={card.icon}
            />
          )}
        </Grid>
      ))}
    </Grid>
  );
};

export default memo(DemoSummaryCards);
