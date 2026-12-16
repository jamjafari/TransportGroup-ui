import { memo } from 'react';

import { Box, Stack, Typography } from '@mui/material';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';
import { useTranslation } from 'react-i18next';

import { MK, toneOf } from '../theme/marketingPalette';
import MarketingButton from './MarketingButton';
import ProductScreenshot from './ProductScreenshot';
import Reveal from './Reveal';
import { Eyebrow, Lead, MarketingSection, SectionHeading } from './MarketingSection';

// ✅ بخش معرفی قابلیت با تصویر و متن متناوب (الزام اصلی سند).
//
// imagePosition (منطقی، مستقل از زبان):
//   'end'   ⇒ متن در ابتدای خواندن، تصویر در انتها (فارسی: تصویر چپ | انگلیسی: تصویر راست)
//   'start' ⇒ تصویر در ابتدا، متن در انتها
//   'left' / 'right' هم پذیرفته می‌شوند (فیزیکی؛ در هر دو زبان همان سمت).
// در موبایل تصویر زیر متن قرار می‌گیرد.
const isImageFirst = (position, dir) => {
  if (position === 'start') return true;
  if (position === 'end') return false;
  // فیزیکی: در RTL «راست» ابتدای خواندن است
  return dir === 'rtl' ? position === 'right' : position === 'left';
};

const FeatureShowcaseSection = ({
  id,
  eyebrow,
  title,
  description,
  bullets = [],
  note,
  image,
  imagePosition = 'end',
  background = 'white',
  ctaLabel,
  ctaHref,
}) => {
  const { t, i18n } = useTranslation();
  const tone = toneOf(background);
  const imageFirst = isImageFirst(imagePosition, i18n.dir());
  const headingId = `${id}-title`;
  const accent = tone.dark ? '#7FC4B8' : MK.teal;

  const text = (
    <Box sx={{ minWidth: 0 }}>
      {eyebrow && <Eyebrow color={accent}>{eyebrow}</Eyebrow>}
      <SectionHeading id={headingId}>{title}</SectionHeading>
      <Lead color={tone.muted}>{description}</Lead>

      {bullets.length > 0 && (
        <Stack component="ul" spacing={1.5} sx={{ listStyle: 'none', p: 0, m: 0, mt: 3.5 }}>
          {bullets.map((bullet) => (
            <Stack key={bullet} component="li" direction="row" spacing={1.5} alignItems="flex-start">
              <CheckCircleRoundedIcon aria-hidden sx={{ color: accent, fontSize: 24, mt: '3px', flexShrink: 0 }} />
              <Typography component="span" sx={{ fontSize: 19, lineHeight: 1.6 }}>
                {t(bullet)}
              </Typography>
            </Stack>
          ))}
        </Stack>
      )}

      {note && (
        <Typography
          component="p"
          sx={{
            mt: 3,
            display: 'inline-block',
            fontSize: 16,
            fontWeight: 700,
            px: 1.5,
            py: 0.75,
            borderRadius: 1.5,
            bgcolor: tone.dark ? 'rgba(255,255,255,.1)' : 'rgba(20,44,69,.07)',
          }}
        >
          {t(note)}
        </Typography>
      )}

      {ctaLabel && ctaHref && (
        <Box sx={{ mt: 4 }}>
          <MarketingButton to={ctaHref} tone={tone.dark ? 'light' : 'primary'}>
            {t(ctaLabel)}
          </MarketingButton>
        </Box>
      )}
    </Box>
  );

  const picture = image ? <ProductScreenshot image={image} dark={tone.dark} /> : null;

  return (
    <MarketingSection id={id} background={background} labelledBy={headingId}>
      <Box
        sx={{
          display: 'grid',
          gridTemplateColumns: { xs: '1fr', md: picture ? '5fr 6fr' : '1fr' },
          gap: { xs: 5, md: 8 },
          alignItems: 'center',
          // ترتیب نمایش؛ در موبایل همیشه متن اول
          ...(picture && imageFirst ? { gridTemplateColumns: { xs: '1fr', md: '6fr 5fr' } } : null),
        }}
      >
        <Reveal sx={{ order: { xs: 1, md: imageFirst ? 2 : 1 } }}>{text}</Reveal>
        {picture && (
          <Reveal delay={120} sx={{ order: { xs: 2, md: imageFirst ? 1 : 2 }, minWidth: 0 }}>
            {picture}
          </Reveal>
        )}
      </Box>
    </MarketingSection>
  );
};

export default memo(FeatureShowcaseSection);
