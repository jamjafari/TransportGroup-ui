import { memo } from 'react';
import { useTranslation } from 'react-i18next';

import { Grid } from '@mui/material';

import KpiCard from '@/components/common/cards/KpiCard';

import { BASIS_LABEL } from '../utils/analytics';
import { formatMetric } from '../utils/format';

// ✅ کارت‌های شاخص. items: [{ title, value, unit, icon, color, basis, subtitle, trend }]

const AnalyticsSummaryCards = ({ items = [], columns = 4 }) => {
  const { t } = useTranslation();

  return (
    <Grid container spacing={2}>
      {items.map((item) => (
        <Grid key={item.title} size={{ xs: 12, sm: 6, md: 12 / columns }}>
          <KpiCard
            title={item.title}
            value={formatMetric(t, item.value, item.unit)}
            icon={item.icon}
            color={item.color || 'primary'}
            subtitle={item.subtitle ?? (item.basis && item.basis !== 'Actual' ? BASIS_LABEL[item.basis] : undefined)}
            trend={item.trend}
          />
        </Grid>
      ))}
    </Grid>
  );
};

export default memo(AnalyticsSummaryCards);
