import { memo } from 'react';
import { useTranslation } from 'react-i18next';
import { Box, IconButton, Paper, Tooltip } from '@mui/material';
import RotateLeftIcon from '@mui/icons-material/RotateLeft';
import RotateRightIcon from '@mui/icons-material/RotateRight';
import NavigationIcon from '@mui/icons-material/Navigation';

const STEP = 15;

// قطب‌نما: سوزن قرمز همیشه شمال واقعی را نشان می‌دهد
const Needle = ({ bearing }) => (
  <Box
    component="svg"
    viewBox="0 0 24 24"
    sx={{ width: 26, height: 26, transform: `rotate(${-bearing}deg)`, transition: 'transform 0.35s ease-out' }}
    aria-hidden
  >
    <polygon points="12,2 16,12 8,12" fill="#D32F2F" />
    <polygon points="12,22 16,12 8,12" fill="currentColor" opacity="0.45" />
    <text x="12" y="10.5" textAnchor="middle" fontSize="5" fontWeight="700" fill="#fff" fontFamily="Tahoma, sans-serif">N</text>
  </Box>
);

// ✅ کنترل جهت نقشه (گوشه‌ی نقشه): قطب‌نما + چرخاندن ۱۵ درجه‌ای (وب)
// mode: 'north' | 'free' | 'heading' (اپ راننده). onCompass: لمس قطب‌نما (وب: شمال بالا؛ اپ: جابه‌جایی حالت)
// در حالت «جهت حرکت» به‌جای قطب‌نما پیکان ناوبری نشان داده می‌شود
// onRotate(مقدار تازه، تغییر): با تغییر (delta) چند لمس پشت سر هم روی هم جمع می‌شود
// title: متن راهنمای قطب‌نما (اگر رفتار لمس فرق دارد)
const MapCompass = ({ bearing = 0, mode = 'free', onCompass, onRotate, showRotateButtons = false, title, sx }) => {
  const { t } = useTranslation();
  const heading = mode === 'heading';
  const compassTitle = t(title ?? (heading ? 'نقشه در جهت حرکت می‌چرخد (لمس: شمال بالا)' : 'چرخاندن به شمال'));

  return (
    <Paper
      className="tg-map-overlay"
      elevation={3}
      sx={[{ display: 'flex', alignItems: 'center', borderRadius: 5, overflow: 'hidden' }, ...(Array.isArray(sx) ? sx : [sx])]}
    >
      {showRotateButtons && (
        <Tooltip title={t('چرخاندن نقشه')}>
          <IconButton size="small" aria-label={t('چرخاندن نقشه به چپ')} onClick={() => onRotate?.(bearing - STEP, -STEP)}>
            <RotateLeftIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      )}
      <Tooltip title={compassTitle}>
        <IconButton size="small" onClick={onCompass} aria-label={compassTitle} color={heading ? 'primary' : 'default'}>
          {heading ? <NavigationIcon /> : <Needle bearing={bearing} />}
        </IconButton>
      </Tooltip>
      {showRotateButtons && (
        <Tooltip title={t('چرخاندن نقشه')}>
          <IconButton size="small" aria-label={t('چرخاندن نقشه به راست')} onClick={() => onRotate?.(bearing + STEP, STEP)}>
            <RotateRightIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      )}
    </Paper>
  );
};

export default memo(MapCompass);
