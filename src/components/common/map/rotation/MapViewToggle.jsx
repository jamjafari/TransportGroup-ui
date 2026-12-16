import { memo } from 'react';
import { useTranslation } from 'react-i18next';
import { ToggleButton, ToggleButtonGroup } from '@mui/material';
import NavigationIcon from '@mui/icons-material/Navigation';
import ZoomOutMapIcon from '@mui/icons-material/ZoomOutMap';

// ✅ انتخاب نمای نقشه‌ی مسیر: «زوم روی جاده» (دنبال‌کردن خودرو) یا «کل مسیر» (مبدأ و مقصد)
// value: 'road' | 'overview' | 'free' (هیچ‌کدام انتخاب نیست). onChange(نما) — لمس دوباره‌ی همان نما هم صدا زده می‌شود
// iconsOnly: فقط نماد (نقشه‌های کوچک) | orientation: 'horizontal' | 'vertical'
const MapViewToggle = ({ value, onChange, iconsOnly = false, orientation = 'horizontal', hasRoad = true, sx }) => {
  const { t } = useTranslation();
  const items = [
    ...(hasRoad ? [{ value: 'road', label: t('زوم روی جاده'), icon: <NavigationIcon fontSize="small" /> }] : []),
    { value: 'overview', label: t('کل مسیر'), icon: <ZoomOutMapIcon fontSize="small" /> },
  ];

  return (
    <ToggleButtonGroup
      className="tg-map-overlay"
      size="small"
      exclusive
      orientation={orientation}
      value={value === 'free' ? null : value}
      // لمس همان نمای فعال (null) ⇒ اعمال دوباره (مثلاً برگشت روی خودرو)
      onChange={(_, next) => onChange?.(next ?? value)}
      aria-label={t('نمای نقشه')}
      sx={[{ bgcolor: 'background.paper', boxShadow: 2, '& .MuiToggleButton-root': { textTransform: 'none', gap: 0.5, py: 0.5, px: iconsOnly ? 0.75 : 1 } }, ...(Array.isArray(sx) ? sx : [sx])]}
    >
      {items.map((item) => (
        // بدون Tooltip دور دکمه (گروه باید خود ToggleButton ها را ببیند)؛ title راهنمای مرورگر است
        <ToggleButton key={item.value} value={item.value} aria-label={item.label} title={item.label}>
          {item.icon}
          {!iconsOnly && item.label}
        </ToggleButton>
      ))}
    </ToggleButtonGroup>
  );
};

export default memo(MapViewToggle);
