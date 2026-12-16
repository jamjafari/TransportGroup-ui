import { memo, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Box, ButtonBase, Tooltip } from '@mui/material';

import scrollToBand from '../../utils/scrollToBand';

// ✅ نشانه‌های بخش‌ها (نقطه‌های کنار صفحه): بخش فعال پررنگ؛ کلیک = رفتن به آن بخش. فقط در صفحه‌های بزرگ.
const BandNav = ({ items }) => {
  const { t } = useTranslation();
  const [active, setActive] = useState(items[0]?.id);

  useEffect(() => {
    if (typeof IntersectionObserver === 'undefined') return undefined;
    const observer = new IntersectionObserver((entries) => {
      const visible = entries.filter((e) => e.isIntersecting).sort((a, b) => b.intersectionRatio - a.intersectionRatio)[0];
      if (visible) setActive(visible.target.id);
    }, { threshold: [0.35, 0.6] });
    items.forEach((item) => {
      const node = document.getElementById(item.id);
      if (node) observer.observe(node);
    });
    return () => observer.disconnect();
  }, [items]);

  return (
    <Box
      component="nav"
      aria-label={t('بخش‌های صفحه')}
      sx={{
        position: 'fixed', top: '50%', right: 18, transform: 'translateY(-50%)', zIndex: 20,
        display: { xs: 'none', md: 'flex' }, flexDirection: 'column', gap: 1.25, p: 0.75, borderRadius: 4,
        bgcolor: 'rgba(15,25,35,.28)', backdropFilter: 'blur(4px)',
      }}
    >
      {items.map((item) => {
        const current = item.id === active;
        return (
          <Tooltip key={item.id} title={t(item.label)} placement="left">
            <ButtonBase
              onClick={() => scrollToBand(item.id)}
              aria-label={t(item.label)}
              aria-current={current ? 'true' : undefined}
              sx={{
                width: 12, height: current ? 28 : 12, borderRadius: 6, transition: 'height .3s ease, background-color .3s',
                bgcolor: current ? '#FFFFFF' : 'rgba(255,255,255,.55)', boxShadow: '0 0 0 1px rgba(0,0,0,.25)',
                '&:focus-visible': { outline: '3px solid #F5B83D', outlineOffset: 2 },
              }}
            />
          </Tooltip>
        );
      })}
    </Box>
  );
};

export default memo(BandNav);
