import React, { memo, useState } from 'react';

import { Box, Paper, Tab, Tabs, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

// ✅ کارت تب‌دار داشبورد: فقط محتوای تب فعال mount می‌شود تا داده‌ها با باز شدن تب گرفته شوند
const DashboardTabsCard = ({ title, tabs }) => {
  const { t } = useTranslation();
  const [active, setActive] = useState(tabs[0]?.value);
  const current = tabs.find((tab) => tab.value === active) ?? tabs[0];

  return (
    <Paper
      elevation={1}
      sx={{
        p: { xs: 2, md: 3 },
        borderRadius: 3,
        border: '1px solid',
        borderColor: 'divider',
        minWidth: 0,
      }}
    >
      {title && (
        <Typography variant="sectionTitle" sx={{ mb: 1 }}>
          {t(title)}
        </Typography>
      )}

      <Tabs
        value={current?.value}
        onChange={(_, value) => setActive(value)}
        variant="scrollable"
        scrollButtons="auto"
        allowScrollButtonsMobile
        sx={{ mb: 2, borderBottom: '1px solid', borderColor: 'divider' }}
      >
        {tabs.map((tab) => (
          <Tab key={tab.value} value={tab.value} label={t(tab.label)} />
        ))}
      </Tabs>

      <Box sx={{ minWidth: 0 }}>{current?.render()}</Box>
    </Paper>
  );
};

export default memo(DashboardTabsCard);
