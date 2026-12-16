import { memo, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Button, IconButton, ListItemText, Menu, MenuItem, Tooltip } from '@mui/material';
import DirectionsIcon from '@mui/icons-material/Directions';

import {
  NAV_APPS,
  appsForPlatform,
  buildNavigationUrl,
  detectPlatform,
  loadPreferredApp,
  orderApps,
  savePreferredApp,
  toPoint,
} from '../utils/navigationLinks';

const APP_LABELS = {
  [NAV_APPS.DEVICE]: { title: 'برنامه‌ی مسیریاب گوشی', hint: 'نشان، بلد، Google Maps یا هر مسیریاب نصب‌شده' },
  [NAV_APPS.GOOGLE]: { title: 'Google Maps', hint: 'ترافیک و مسیرهای جایگزین' },
  [NAV_APPS.APPLE]: { title: 'Apple Maps', hint: 'مسیریاب آیفون' },
  [NAV_APPS.OSM]: { title: 'OpenStreetMap', hint: 'مسیر روی نقشه‌ی باز (بدون ترافیک)' },
};

// ✅ دکمه‌ی «مسیریابی»: برنامه‌ی مسیریاب را با مقصد باز می‌کند (ترافیک و مسیر جایگزین با خود آن برنامه).
//   target: مقصد { latitude, longitude, name } | from (اختیاری): مبدأ برای نمایش کل مسیر
//   variant: 'button' (دکمه با متن) | 'icon' (دکمه‌ی آیکنی برای جدول/فهرست)
const NavigateButton = ({ target, from = null, label = 'مسیریابی', variant = 'button', size = 'small', fullWidth = false, buttonVariant = 'outlined', sx }) => {
  const { t } = useTranslation();
  const [anchor, setAnchor] = useState(null);
  const hasTarget = !!toPoint(target);
  // ترتیب هنگام باز شدن منو حساب می‌شود تا آخرین انتخاب (حتی از دکمه‌ی دیگر) اول بیاید
  const [apps, setApps] = useState([]);

  const open = (event) => {
    event.stopPropagation();
    setApps(orderApps(appsForPlatform(detectPlatform()), loadPreferredApp()));
    setAnchor(event.currentTarget);
  };

  const choose = (app) => (event) => {
    event.stopPropagation();
    setAnchor(null);
    const url = buildNavigationUrl(app, target, from);
    if (!url) return;
    savePreferredApp(app);
    if (url.startsWith('geo:')) window.location.href = url;          // اندروید: انتخاب برنامه‌ی مسیریاب
    else window.open(url, '_blank', 'noopener,noreferrer');           // در گوشی، برنامه‌ی نصب‌شده باز می‌شود
  };

  const disabledHint = t('مختصات مقصد ثبت نشده است');
  const text = t(label);

  const trigger = variant === 'icon' ? (
    <IconButton size={size} onClick={open} disabled={!hasTarget} aria-label={hasTarget ? text : disabledHint} sx={sx}>
      <DirectionsIcon fontSize="small" />
    </IconButton>
  ) : (
    <Button
      size={size}
      variant={buttonVariant}
      startIcon={<DirectionsIcon />}
      onClick={open}
      disabled={!hasTarget}
      fullWidth={fullWidth}
      sx={sx}
    >
      {text}
    </Button>
  );

  return (
    <>
      <Tooltip title={hasTarget ? text : disabledHint}>
        <span style={fullWidth ? { display: 'block', width: '100%' } : undefined}>{trigger}</span>
      </Tooltip>
      <Menu
        anchorEl={anchor}
        open={!!anchor}
        onClose={(event) => { event?.stopPropagation?.(); setAnchor(null); }}
        onClick={(event) => event.stopPropagation()}
      >
        {apps.map((app) => (
          <MenuItem key={app} onClick={choose(app)}>
            <ListItemText primary={t(APP_LABELS[app].title)} secondary={t(APP_LABELS[app].hint)} />
          </MenuItem>
        ))}
      </Menu>
    </>
  );
};

export default memo(NavigateButton);
