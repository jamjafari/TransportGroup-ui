import React, { memo } from 'react';
import { useTranslation } from 'react-i18next';

import { Card, CardContent, CardHeader, Chip, Divider, List, ListItem, ListItemIcon, ListItemText, Stack, Typography } from '@mui/material';
import InsightsIcon from '@mui/icons-material/Insights';
import TipsAndUpdatesIcon from '@mui/icons-material/TipsAndUpdates';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';
import ErrorOutlineIcon from '@mui/icons-material/ErrorOutline';
import WarningAmberIcon from '@mui/icons-material/WarningAmber';
import BuildCircleOutlinedIcon from '@mui/icons-material/BuildCircleOutlined';

import { formatDate } from '@/utils';

import { BASIS_LABEL, sortAlerts } from '../utils/analytics';
import { IranPlate } from '@/components/common/plate';

const ListCard = ({ title, icon, color, items, emptyText, dense = true }) => {
  const { t } = useTranslation();
  return (
    <Card elevation={0} sx={{ height: '100%', border: '1px solid', borderColor: 'divider' }}>
      <CardHeader
        avatar={React.cloneElement(icon, { color })}
        title={<Typography variant="cardTitle">{t(title)}</Typography>}
      />
      <Divider />
      <CardContent sx={{ pt: 1 }}>
        {items.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            {t(emptyText)}
          </Typography>
        ) : (
          <List dense={dense} disablePadding>
            {items.map((text, index) => (
              <ListItem key={index} disableGutters alignItems="flex-start">
                <ListItemText primary={text} slotProps={{ primary: { variant: 'body2' } }} />
              </ListItem>
            ))}
          </List>
        )}
      </CardContent>
    </Card>
  );
};

// ✅ یافته‌ها
export const InsightCard = memo(({ title = 'یافته‌های کلیدی', items = [] }) => (
  <ListCard title={title} icon={<InsightsIcon />} color="primary" items={items} emptyText="یافته‌ای وجود ندارد." />
));

// ✅ توصیه‌ها (فقط از هشدارها و مقادیر محاسبه‌شده)
export const RecommendationCard = memo(({ title = 'اقدامات پیشنهادی', items = [] }) => (
  <ListCard title={title} icon={<TipsAndUpdatesIcon />} color="success" items={items} emptyText="اقدام فوری لازم نیست." />
));

// ✅ کمبود داده و محدودیت‌ها
export const LimitationsCard = memo(({ title = 'محدودیت‌ها و داده‌های ناموجود', items = [] }) => {
  const texts = items.map((x) => (typeof x === 'string' ? x : x.message));
  return <ListCard title={title} icon={<InfoOutlinedIcon />} color="action" items={texts} emptyText="محدودیتی گزارش نشد." />;
});

const ALERT_ICON = { error: <ErrorOutlineIcon color="error" />, warning: <WarningAmberIcon color="warning" />, info: <BuildCircleOutlinedIcon color="info" /> };

// ✅ هشدارهای بیمه، معاینه فنی و سرویس (قاعده‌محور، از رکوردهای واقعی)
export const AlertCard = memo(({ title = 'هشدارها', alerts = [], max = 10 }) => {
  const { t } = useTranslation();
  const items = sortAlerts(alerts).slice(0, max);

  return (
    <Card elevation={0} sx={{ height: '100%', border: '1px solid', borderColor: 'divider' }}>
      <CardHeader
        avatar={<WarningAmberIcon color="warning" />}
        title={<Typography variant="cardTitle">{t(title)}</Typography>}
        subheader={t(BASIS_LABEL.RuleBased)}
        action={alerts.length > max ? <Chip size="small" label={`+${alerts.length - max}`} /> : null}
      />
      <Divider />
      <CardContent sx={{ pt: 1 }}>
        {items.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            {t('هشداری وجود ندارد.')}
          </Typography>
        ) : (
          <List dense disablePadding>
            {items.map((a, index) => (
              <ListItem key={`${a.type}-${a.vehicleId}-${index}`} disableGutters alignItems="flex-start">
                <ListItemIcon sx={{ minWidth: 36, mt: 0.5 }}>{ALERT_ICON[a.severity] ?? ALERT_ICON.info}</ListItemIcon>
                <ListItemText
                  primary={
                    <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                      <Typography variant="body2" fontWeight={600}>
                        <IranPlate value={a.plateNumber} />
                      </Typography>
                      <Typography variant="body2">{a.title}</Typography>
                    </Stack>
                  }
                  secondary={[a.detail, a.dueDate ? formatDate(a.dueDate) : null].filter(Boolean).join(' — ')}
                />
              </ListItem>
            ))}
          </List>
        )}
      </CardContent>
    </Card>
  );
});
