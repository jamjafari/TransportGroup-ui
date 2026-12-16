import { memo, useRef } from 'react';
import { useTranslation } from 'react-i18next';

import { Box, Stack, Typography } from '@mui/material';
import CheckCircleRoundedIcon from '@mui/icons-material/CheckCircleRounded';

import useInView from '../../hooks/useInView';
import FlyIn from './FlyIn';
import NextCue from './NextCue';
import VehicleStrip from './VehicleStrip';
import './bands.css';

// ✅ یک «ردیف» صفحه‌ی اول = یک صفحه‌ی کامل نمایشگر (طرح banners-export): رنگ بخش، تصویر/نمایش در یک سو،
// متنی که با ورود به بخش از بالا/پایین/دو سو وارد می‌شود، نشانه‌ی بخش بعد و نوار خودروها در پایین.
//   tone: navy | sand | teal | wine | slate     strip: pickups | trucks | ambulances | buses | cars | motorcycles | busRun | batoroRun
//   mediaSide: start | end (منطقی)    from: top | bottom | start | end    wide: نمایش افقی (جدول/نمودار) به‌جای مربع
const Band = ({
  id, tone = 'navy', strip, media, mediaSide = 'end', from = 'start', wide = false,
  eyebrow, title, titleAs = 'h2', description, bullets = [], actions, footnote, nextId, nextLabel,
}) => {
  const { t } = useTranslation();
  const ref = useRef(null);
  const inView = useInView(ref, { threshold: 0.3 });
  const headingId = `${id}-title`;

  const text = (
    <Box
      sx={{
        minWidth: 0, flex: 1,
        // لپ‌تاپ‌های کوتاه (مثلاً ۱۳۶۶×۷۶۸): متن کمی کوچک‌تر تا هر ردیف در یک صفحه بماند
        '@media (min-width: 900px) and (max-height: 820px)': {
          '& .mk-title-h1': { fontSize: 40 },
          '& .mk-title-h2': { fontSize: 35, mb: 1.5 },
          '& .mk-desc': { fontSize: 17, lineHeight: 1.6 },
          '& .mk-bullet': { fontSize: 16, lineHeight: 1.5 },
        },
      }}
    >
      {eyebrow && (
        <FlyIn from={from} active={inView} delay={0}>
          <Typography component="p" sx={{ fontSize: { xs: 15, md: 17 }, fontWeight: 800, letterSpacing: 0.3, color: 'var(--accent)', mb: 1.25 }}>
            {t(eyebrow)}
          </Typography>
        </FlyIn>
      )}
      <FlyIn from={from} active={inView} delay={0.15}>
        <Typography
          id={headingId}
          component={titleAs}
          className={titleAs === 'h1' ? 'mk-title-h1' : 'mk-title-h2'}
          sx={{ fontSize: titleAs === 'h1' ? { xs: 34, sm: 42, md: 50 } : { xs: 29, sm: 36, md: 44 }, fontWeight: 800, lineHeight: 1.2, mb: 2 }}
        >
          {t(title)}
        </Typography>
      </FlyIn>
      {description && (
        <FlyIn from={from} active={inView} delay={0.3}>
          <Typography component="p" className="mk-desc" sx={{ fontSize: { xs: 17, md: 19 }, lineHeight: 1.75, color: 'var(--muted)', maxWidth: 620 }}>
            {t(description)}
          </Typography>
        </FlyIn>
      )}
      {bullets.length > 0 && (
        <FlyIn from={from} active={inView} delay={0.45}>
          <Stack component="ul" spacing={0.75} sx={{ listStyle: 'none', p: 0, m: 0, mt: 2.5 }}>
            {bullets.map((bullet) => (
              <Stack key={bullet} component="li" direction="row" spacing={1.25} alignItems="flex-start">
                <CheckCircleRoundedIcon aria-hidden sx={{ color: 'var(--accent)', fontSize: 22, mt: '4px', flexShrink: 0 }} />
                <Typography component="span" className="mk-bullet" sx={{ fontSize: { xs: 16, md: 17.5 }, lineHeight: 1.65 }}>{t(bullet)}</Typography>
              </Stack>
            ))}
          </Stack>
        </FlyIn>
      )}
      {actions && (
        <FlyIn from={from} active={inView} delay={0.6}>
          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} sx={{ mt: 3 }} alignItems={{ xs: 'stretch', sm: 'center' }} flexWrap="wrap" useFlexGap>
            {actions}
          </Stack>
        </FlyIn>
      )}
      {footnote && (
        <FlyIn from={from} active={inView} delay={0.7}>
          <Typography component="p" sx={{ fontSize: 14, lineHeight: 1.7, color: 'var(--muted)', mt: 2.5, maxWidth: 620 }}>{t(footnote)}</Typography>
        </FlyIn>
      )}
    </Box>
  );

  const mediaBox = media && (
    <Box
      sx={{
        flexShrink: 0,
        width: wide
          ? { xs: '100%', md: 'min(56%, 760px)' }
          : { xs: 'min(100%, 460px)', md: 'min(calc((100svh - 76px - var(--strip-height)) * .74), 46vw, 600px)' },
        mx: { xs: 'auto', md: 0 },
      }}
    >
      {media}
    </Box>
  );

  const mediaFirst = mediaSide === 'start';

  return (
    <section id={id} ref={ref} className={`mk-band mk-band--${tone}`} aria-labelledby={headingId}>
      <Box
        sx={{
          flex: 1, display: 'flex', alignItems: 'center', gap: { xs: 3, md: 6 }, width: '100%', maxWidth: 1240, mx: 'auto',
          boxSizing: 'border-box', px: { xs: 2, sm: 3, md: 5 }, pt: { xs: 4, md: 3.5 }, pb: { xs: 11, md: 12 },
          flexDirection: { xs: 'column', md: mediaFirst ? 'row' : 'row-reverse' },
        }}
      >
        {mediaBox}
        {text}
      </Box>
      <NextCue nextId={nextId} label={nextLabel} />
      {strip && <VehicleStrip kind={strip} />}
    </section>
  );
};

export default memo(Band);
