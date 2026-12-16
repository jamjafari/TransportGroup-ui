import { memo } from 'react';

import { Box, Divider, Stack, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { BatoroCar } from '@/components/layout/BatoroLogo';

import { HAS_SALES_CONTACT, SALES_CONTACT, mailtoHref, telHref } from '../config/marketingConfig';
import { FOOTER_GROUPS } from '../content/navigation';
import { scrollToTop } from '../utils/scrollToTop';
import { CONTENT_MAX, MK } from '../theme/marketingPalette';

const footerLink = {
  color: MK.textOnDarkMuted,
  textDecoration: 'none',
  fontSize: 17,
  '&:hover': { color: MK.white, textDecoration: 'underline' },
  '&:focus-visible': { outline: `3px solid ${MK.focus}`, outlineOffset: 2, borderRadius: 2 },
};

// ✅ پانویس صفحات عمومی. پیوند شبکه‌ی اجتماعی فقط وقتی حساب واقعی وجود دارد اضافه شود (فعلاً هیچ).
const MarketingFooter = () => {
  const { t } = useTranslation();
  const year = new Date().getFullYear();

  return (
    <Box component="footer" sx={{ bgcolor: MK.navyDeep, color: MK.white, pt: { xs: 7, md: 9 }, pb: 4 }}>
      <Box sx={{ maxWidth: CONTENT_MAX, mx: 'auto', px: { xs: 2, sm: 3, md: 4 } }}>
        <Box
          sx={{
            display: 'grid',
            gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: '2fr 1fr 1fr 1fr 1.4fr' },
            gap: { xs: 4, md: 5 },
          }}
        >
          <Box>
            <Stack direction="row" alignItems="center" spacing={1.25} sx={{ mb: 2 }}>
              <BatoroCar height={36} />
              <Typography component="span" sx={{ fontSize: 26, fontWeight: 800 }}>
                {t('باتورو')}
              </Typography>
            </Stack>
            <Typography sx={{ color: MK.textOnDarkMuted, fontSize: 17, lineHeight: 1.7, maxWidth: 320 }}>
              {t('سامانه‌ی یکپارچه‌ی مدیریت ناوگان: خودروها، رانندگان، مأموریت‌ها، هزینه‌ها و نگهداری در یک پلتفرم.')}
            </Typography>
          </Box>

          {FOOTER_GROUPS.map((group) => (
            <Box key={group.title} component="nav" aria-label={t(group.title)}>
              <Typography component="h2" sx={{ fontSize: 18, fontWeight: 800, mb: 2 }}>
                {t(group.title)}
              </Typography>
              <Stack component="ul" spacing={1.25} sx={{ listStyle: 'none', p: 0, m: 0 }}>
                {group.links.map((link) => (
                  <li key={link.to}>
                    <Box component={RouterLink} to={link.to} onClick={scrollToTop(link.to)} sx={footerLink}>
                      {t(link.label)}
                    </Box>
                  </li>
                ))}
              </Stack>
            </Box>
          ))}

          <Box>
            <Typography component="h2" sx={{ fontSize: 18, fontWeight: 800, mb: 2 }}>
              {t('اطلاعات تماس')}
            </Typography>
            {HAS_SALES_CONTACT ? (
              <Stack spacing={1.25}>
                {SALES_CONTACT.phone && (
                  <Box component="a" href={telHref()} sx={{ ...footerLink, direction: 'ltr', textAlign: 'start' }}>
                    {SALES_CONTACT.phone}
                  </Box>
                )}
                {SALES_CONTACT.email && (
                  <Box component="a" href={mailtoHref(t('درخواست اطلاعات باتورو'))} sx={{ ...footerLink, direction: 'ltr', textAlign: 'start' }}>
                    {SALES_CONTACT.email}
                  </Box>
                )}
              </Stack>
            ) : (
              <Box component={RouterLink} to="/contact" onClick={scrollToTop('/contact')} sx={footerLink}>
                {t('صفحه‌ی تماس با ما')}
              </Box>
            )}
          </Box>
        </Box>

        <Divider sx={{ borderColor: 'rgba(255,255,255,.12)', my: 4 }} />

        <Typography sx={{ color: MK.textOnDarkMuted, fontSize: 15 }}>
          {t('© {{year}} باتورو. همه‌ی حقوق محفوظ است.', { year })}
        </Typography>
      </Box>
    </Box>
  );
};

export default memo(MarketingFooter);
