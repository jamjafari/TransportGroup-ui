import { memo, useEffect, useState } from 'react';

import { Box, Divider, Drawer, IconButton, Stack, Typography } from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import MenuIcon from '@mui/icons-material/Menu';
import { Link as RouterLink, NavLink, useLocation } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { BatoroCar } from '@/components/layout/BatoroLogo';
import LanguageToggle from '@/components/layout/LanguageToggle';

import { CONTACT_TOPICS, contactHref } from '../config/marketingConfig';
import { NAV_LINKS } from '../content/navigation';
import { CONTENT_MAX, MK } from '../theme/marketingPalette';
import MarketingButton from './MarketingButton';
import { scrollToTop } from '../utils/scrollToTop';

const linkSx = {
  color: MK.text,
  textDecoration: 'none',
  fontSize: 18,
  fontWeight: 700,
  px: 1.25,
  py: 1,
  borderRadius: 1.5,
  '&:hover': { color: MK.blue, bgcolor: 'rgba(37,99,166,.06)' },
  '&.active': { color: MK.blue },
  '&:focus-visible': { outline: `3px solid ${MK.focus}`, outlineOffset: 2 },
};

// ✅ سربرگ صفحات عمومی: لوگو، منو، تغییر زبان، ورود و درخواست دمو. در موبایل منوی کشویی.
const MarketingHeader = () => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const { pathname } = useLocation();

  // انتخاب یک صفحه، منوی موبایل را می‌بندد
  useEffect(() => {
    const id = setTimeout(() => setOpen(false), 0);
    return () => clearTimeout(id);
  }, [pathname]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <Box
      component="header"
      sx={{
        position: 'sticky',
        top: 0,
        zIndex: 1100,
        bgcolor: 'rgba(255,255,255,.94)',
        backdropFilter: 'saturate(160%) blur(10px)',
        borderBottom: '1px solid',
        borderColor: scrolled ? MK.border : 'transparent',
        transition: 'border-color .2s ease',
      }}
    >
      <Stack
        direction="row"
        alignItems="center"
        spacing={2}
        sx={{ maxWidth: CONTENT_MAX, mx: 'auto', px: { xs: 2, sm: 3, md: 4 }, height: 76 }}
      >
        <Box
          component={RouterLink}
          to="/"
          onClick={scrollToTop('/')}
          aria-label={t('باتورو — صفحه‌ی اصلی')}
          sx={{ display: 'flex', alignItems: 'center', gap: 1.25, textDecoration: 'none', borderRadius: 1.5, '&:focus-visible': { outline: `3px solid ${MK.focus}`, outlineOffset: 3 } }}
        >
          <BatoroCar height={38} />
          <Typography component="span" sx={{ fontSize: 28, fontWeight: 800, color: MK.navy, lineHeight: 1 }}>
            {t('باتورو')}
          </Typography>
        </Box>

        <Box component="nav" aria-label={t('منوی اصلی')} sx={{ display: { xs: 'none', lg: 'flex' }, gap: 0.5, flexGrow: 1, justifyContent: 'center' }}>
          {NAV_LINKS.map((link) => (
            <Box key={link.to} component={NavLink} to={link.to} onClick={scrollToTop(link.to)} sx={linkSx}>
              {t(link.label)}
            </Box>
          ))}
        </Box>
        <Box sx={{ flexGrow: { xs: 1, lg: 0 } }} />

        <Box sx={{ color: MK.navy }}>
          <LanguageToggle />
        </Box>

        <Stack direction="row" spacing={1} sx={{ display: { xs: 'none', md: 'flex' } }}>
          <MarketingButton to="/login" tone="ghost" size="medium">
            {/* «ورود» در فهرست ترجمه «Import» (ورود اطلاعات) است؛ اینجا ورود به حساب */}
            {t('ورود به حساب')}
          </MarketingButton>
          <MarketingButton to={contactHref(CONTACT_TOPICS.DEMO)} size="medium">
            {t('درخواست دمو')}
          </MarketingButton>
        </Stack>

        <IconButton
          onClick={() => setOpen(true)}
          aria-label={t('باز کردن منو')}
          aria-expanded={open}
          aria-controls="marketing-mobile-menu"
          sx={{ display: { xs: 'inline-flex', lg: 'none' }, color: MK.navy }}
        >
          <MenuIcon />
        </IconButton>
      </Stack>

      <Drawer
        id="marketing-mobile-menu"
        anchor="right"
        open={open}
        onClose={() => setOpen(false)}
        PaperProps={{ sx: { width: 300, maxWidth: '85vw', bgcolor: MK.white, color: MK.text } }}
      >
        <Stack direction="row" alignItems="center" justifyContent="space-between" sx={{ px: 2, height: 76 }}>
          <Typography component="span" sx={{ fontSize: 24, fontWeight: 800, color: MK.navy }}>
            {t('باتورو')}
          </Typography>
          <IconButton onClick={() => setOpen(false)} aria-label={t('بستن منو')} sx={{ color: MK.navy }}>
            <CloseIcon />
          </IconButton>
        </Stack>
        <Divider />
        <Stack component="nav" aria-label={t('منوی اصلی')} sx={{ p: 1.5 }}>
          {NAV_LINKS.map((link) => (
            <Box key={link.to} component={NavLink} to={link.to} onClick={(e) => { scrollToTop(link.to)(e); setOpen(false); }} sx={{ ...linkSx, py: 1.5 }}>
              {t(link.label)}
            </Box>
          ))}
        </Stack>
        <Divider />
        <Stack spacing={1.5} sx={{ p: 2 }}>
          <MarketingButton to={contactHref(CONTACT_TOPICS.DEMO)} fullWidth onClick={() => setOpen(false)}>
            {t('درخواست دمو')}
          </MarketingButton>
          <MarketingButton to="/login" tone="secondary" fullWidth onClick={() => setOpen(false)}>
            {t('ورود به سامانه')}
          </MarketingButton>
        </Stack>
      </Drawer>
    </Box>
  );
};

export default memo(MarketingHeader);
