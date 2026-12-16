import { memo, useState } from 'react';

import { Box, ButtonBase, IconButton, Paper, Stack, Tooltip, Typography } from '@mui/material';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import ExpandLessIcon from '@mui/icons-material/ExpandLess';
import MapOutlinedIcon from '@mui/icons-material/MapOutlined';
import OpenInFullIcon from '@mui/icons-material/OpenInFull';
import { useTranslation } from 'react-i18next';

import ActiveVehiclesMapPanel from './ActiveVehiclesMapPanel';

// ✅ نقشه در داشبورد به‌طور پیش‌فرض جمع است (یک نوار باریک)؛ با کلیک باز می‌شود.
// تا باز نشود، نقشه ساخته و موقعیت‌ها خوانده نمی‌شوند. انتخاب کاربر در همین مرورگر به خاطر سپرده می‌شود.
const OPEN_KEY = 'dashboard_map_open';

const readOpen = () => {
  try {
    return localStorage.getItem(OPEN_KEY) === '1';
  } catch {
    return false;
  }
};

const saveOpen = (open) => {
  try {
    localStorage.setItem(OPEN_KEY, open ? '1' : '0');
  } catch {
    // ذخیره نشد (مثلاً حالت خصوصی مرورگر)؛ فقط تا بارگذاری بعدی یادش نمی‌ماند
  }
};

const BAR_HEIGHT = 32;

const CollapsibleMapCard = ({ onExpand }) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(readOpen);

  const toggle = () => {
    setOpen((prev) => {
      saveOpen(!prev);
      return !prev;
    });
  };

  const title = t('نقشه‌ی خودروهای در مأموریت');

  if (!open) {
    return (
      <Paper variant="outlined" sx={{ borderRadius: 2, overflow: 'hidden' }}>
        <ButtonBase
          onClick={toggle}
          aria-expanded={false}
          aria-label={`${t('باز کردن نقشه')}: ${title}`}
          sx={{
            width: '100%',
            height: BAR_HEIGHT,
            px: 1.5,
            justifyContent: 'space-between',
            '&:hover': { bgcolor: 'action.hover' },
          }}
        >
          <Stack direction="row" alignItems="center" spacing={1}>
            <MapOutlinedIcon fontSize="small" color="action" />
            <Typography variant="body2" fontWeight={600}>
              {title}
            </Typography>
          </Stack>
          <Stack direction="row" alignItems="center" spacing={0.5}>
            <Typography variant="caption" color="text.secondary">
              {t('باز کردن نقشه')}
            </Typography>
            <ExpandMoreIcon fontSize="small" />
          </Stack>
        </ButtonBase>
      </Paper>
    );
  }

  return (
    <Paper
      variant="outlined"
      sx={{
        height: { xs: 420, md: '62vh' },
        minHeight: 380,
        borderRadius: 3,
        overflow: 'hidden',
        display: 'flex',
        flexDirection: 'column',
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        spacing={0.5}
        sx={{ px: 1.5, height: BAR_HEIGHT + 8, borderBottom: '1px solid', borderColor: 'divider' }}
      >
        <Stack direction="row" alignItems="center" spacing={1} sx={{ flexGrow: 1, minWidth: 0 }}>
          <MapOutlinedIcon fontSize="small" color="action" />
          <Typography variant="body2" fontWeight={600} noWrap>
            {title}
          </Typography>
        </Stack>
        {onExpand && (
          <Tooltip title={t('تمام صفحه')}>
            <IconButton size="small" onClick={onExpand} aria-label={t('تمام صفحه')}>
              <OpenInFullIcon fontSize="small" />
            </IconButton>
          </Tooltip>
        )}
        <Tooltip title={t('جمع کردن نقشه')}>
          <IconButton size="small" onClick={toggle} aria-expanded aria-label={t('جمع کردن نقشه')}>
            <ExpandLessIcon fontSize="small" />
          </IconButton>
        </Tooltip>
      </Stack>

      <Box sx={{ flexGrow: 1, minHeight: 0 }}>
        <ActiveVehiclesMapPanel embedded hideHeader />
      </Box>
    </Paper>
  );
};

export default memo(CollapsibleMapCard);
