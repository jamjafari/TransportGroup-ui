import { memo } from 'react';

import { Box, Stack, Typography } from '@mui/material';
import HandshakeOutlinedIcon from '@mui/icons-material/HandshakeOutlined';
import { useTranslation } from 'react-i18next';

import { CONTACT_TOPICS, contactHref } from '../config/marketingConfig';
import MarketingButton from '../components/MarketingButton';
import Reveal from '../components/Reveal';
import { Eyebrow, Lead, MarketingSection, SectionHeading } from '../components/MarketingSection';
import { PARTNER_WAYS } from '../content/partners';
import { MK } from '../theme/marketingPalette';

// ✅ بخش ۱۱ — برنامه‌ی همکاری در فروش
const PartnersSection = ({ withDetailsLink = true }) => {
  const { t } = useTranslation();

  return (
    <MarketingSection id="partners" background="paleGreen" labelledBy="partners-title">
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: '5fr 6fr' },
          gap: { xs: 5, md: 8 },
          alignItems: 'center',
        }}
      >
        <Reveal>
          <Eyebrow color={MK.teal}>همکاری در فروش</Eyebrow>
          <SectionHeading id="partners-title" sx={{ color: MK.navy }}>
            با Batoro، شریک رشد کسب‌وکارها شوید
          </SectionHeading>
          <Lead color={MK.textMuted}>
            اگر با شرکت‌هایی کار می‌کنید که ناوگان خودرو دارند، می‌توانید با معرفی باتورو به آن‌ها، شریک رشد ما باشید.
          </Lead>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mt: 4 }}>
            <MarketingButton to={contactHref(CONTACT_TOPICS.PARTNER)}>{t('درخواست همکاری')}</MarketingButton>
            {withDetailsLink && (
              <MarketingButton to="/partners" tone="secondary">
                {t('جزئیات برنامه')}
              </MarketingButton>
            )}
          </Stack>
        </Reveal>

        <Reveal delay={120}>
          <Box
            component="ul"
            sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}
          >
            {PARTNER_WAYS.map((way) => (
              <Box component="li" key={way.title} sx={{ p: 3, borderRadius: 3, bgcolor: MK.white }}>
                <HandshakeOutlinedIcon aria-hidden sx={{ color: MK.teal, fontSize: 30, mb: 1 }} />
                <Typography component="h3" sx={{ fontSize: 20, fontWeight: 800, color: MK.navy, mb: 0.75 }}>
                  {t(way.title)}
                </Typography>
                <Typography sx={{ fontSize: 17, lineHeight: 1.65, color: MK.textMuted }}>{t(way.text)}</Typography>
              </Box>
            ))}
          </Box>
        </Reveal>
      </Box>
    </MarketingSection>
  );
};

export default memo(PartnersSection);
