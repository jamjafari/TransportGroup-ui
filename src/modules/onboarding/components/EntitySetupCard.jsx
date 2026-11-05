import { memo } from 'react';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { Box, Card, CardContent, Chip, Stack, Typography } from '@mui/material';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import EditNoteOutlinedIcon from '@mui/icons-material/EditNoteOutlined';

import { AppButton } from '@/components';
import { useAuth } from '@/hooks';
import { ImportExcelButton } from '@/modules/dataImport';

// ✅ کارت یک نوع اطلاعات در ویزارد: تعداد ثبت‌شده + ورود از اکسل + ثبت دستی
const EntitySetupCard = ({ title, description, count, entityType, createPath, createPermission, onImported }) => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { can } = useAuth();

  return (
    <Card variant="outlined">
      <CardContent>
        <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
          <Typography variant="h6" fontWeight={700}>
            {t(title)}
          </Typography>
          <Chip
            size="small"
            color={count > 0 ? 'success' : 'default'}
            icon={count > 0 ? <CheckCircleIcon /> : undefined}
            label={t('{{count}} مورد ثبت شده', { count })}
          />
        </Stack>

        <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
          {t(description)}
        </Typography>

        <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
          <ImportExcelButton entityType={entityType} onImported={onImported} variant="contained" />
          {createPath && (!createPermission || can(createPermission)) && (
            <AppButton
              variant="outlined"
              startIcon={<EditNoteOutlinedIcon />}
              onClick={() => navigate(createPath)}
              labelKey="ثبت دستی"
            />
          )}
        </Box>
      </CardContent>
    </Card>
  );
};

export default memo(EntitySetupCard);
