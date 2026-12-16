import { memo, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import { Box, Button, CircularProgress, Divider, IconButton, Popover, Stack, Tooltip, Typography } from '@mui/material';
import ChangeCircleIcon from '@mui/icons-material/ChangeCircle';

import { useAuth } from '@/hooks';
import { formatNumber } from '@/utils';

import { getRotation } from '../api/rotationApi';
import { IranPlate } from '@/components/common/plate';

const List = ({ title, rows, t, plate = false }) => (
  <Box>
    <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 0.5 }}>{title}</Typography>
    {rows.length === 0 ? (
      <Typography variant="caption" color="text.secondary">{t('موردی آماده نیست.')}</Typography>
    ) : (
      <Stack spacing={0.5}>
        {rows.map((r) => (
          <Stack key={r.id} direction="row" spacing={1} alignItems="center">
            <Typography variant="caption" sx={{ minWidth: 18, fontWeight: 700, color: r.rank === 1 ? 'primary.main' : 'text.secondary' }}>
              {formatNumber(r.rank)}
            </Typography>
            {plate
              ? <Box sx={{ flexGrow: 1 }}><IranPlate value={r.title} /></Box>
              : <Typography variant="body2" sx={{ flexGrow: 1 }} noWrap>{r.title}</Typography>}
            <Typography variant="caption" color="text.secondary">{t('{{km}} کیلومتر', { km: formatNumber(r.distanceKm) })}</Typography>
          </Stack>
        ))}
      </Stack>
    )}
  </Box>
);

// ✅ دسترسی سریع مدیر نقلیه/اپراتور از نوار بالا: سه نوبت بعدی رانندگان و خودروها (سه ماه اخیر)
const RotationHeaderButton = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { can } = useAuth();
  const [anchor, setAnchor] = useState(null);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(false);

  if (!can('Rotation.View') || can('Tenant.ManageAll')) return null;

  const open = async (event) => {
    setAnchor(event.currentTarget);
    setLoading(true);
    try {
      setData(await getRotation(3));
    } catch {
      setData(null);
    } finally {
      setLoading(false);
    }
  };

  const top = (rows) => (rows ?? []).filter((r) => r.rank).slice(0, 3);

  return (
    <>
      <Tooltip title={t('نوبت‌دهی مأموریت')}>
        <IconButton color="inherit" onClick={open} aria-label={t('نوبت‌دهی مأموریت')}>
          <ChangeCircleIcon />
        </IconButton>
      </Tooltip>
      <Popover
        open={!!anchor}
        anchorEl={anchor}
        onClose={() => setAnchor(null)}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'center' }}
        transformOrigin={{ vertical: 'top', horizontal: 'center' }}
        slotProps={{ paper: { sx: { width: { xs: 'calc(100vw - 32px)', sm: 340 }, p: 2, borderRadius: 3 } } }}
      >
        <Typography variant="subtitle1" fontWeight={700}>{t('نوبت بعدی')}</Typography>
        <Typography variant="caption" color="text.secondary">{t('بر اساس کمترین مسافت سه ماه اخیر')}</Typography>
        <Divider sx={{ my: 1 }} />
        {loading ? (
          <Box sx={{ textAlign: 'center', py: 2 }}><CircularProgress size={22} /></Box>
        ) : (
          <Stack spacing={1.5}>
            <List title={t('رانندگان')} rows={top(data?.drivers)} t={t} />
            <List title={t('خودروها')} rows={top(data?.vehicles)} t={t} plate />
          </Stack>
        )}
        <Button
          fullWidth
          variant="outlined"
          size="small"
          sx={{ mt: 1.5 }}
          onClick={() => {
            setAnchor(null);
            navigate('/missions/rotation');
          }}
        >
          {t('صفحه‌ی کامل نوبت‌دهی')}
        </Button>
      </Popover>
    </>
  );
};

export default memo(RotationHeaderButton);
