import { memo, useEffect, useRef, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Box, ButtonBase, IconButton, Stack, Tooltip, Typography } from '@mui/material';
import PauseRoundedIcon from '@mui/icons-material/PauseRounded';
import PlayArrowRoundedIcon from '@mui/icons-material/PlayArrowRounded';
import TouchAppRoundedIcon from '@mui/icons-material/TouchAppRounded';

import useInView from '../../hooks/useInView';
import { SHOWCASE_FRAMES } from '../../content/showcaseFrames';
import { formatNumber } from '@/utils';

// ✅ نمایش «گیف‌مانند» جدول‌ها یا نمودارهای دموی عمومی: هر ۳ ثانیه دستی به زبانه‌ی بعدی می‌رود، آن را فشار می‌دهد
// و جدول/نمودار بعدی دیده می‌شود (حلقه‌ی بی‌پایان). تصاویر واقعی‌اند (content/showcaseFrames.js).
// برخلاف فایل GIF: متن تیز، نسخه‌ی فارسی و انگلیسی، توقف وقتی دیده نمی‌شود، دکمه‌ی توقف/پخش و انتخاب دستی.
// با prefers-reduced-motion پخش خودکار ندارد (فقط انتخاب دستی).
// هر گام دقیقاً ۳ ثانیه: مکث روی جدول/نمودار، حرکت دست به زبانه‌ی بعد، فشار، و تعویض در پایان گام
const STEP_MS = 3000;
const MOVE_AT = 900;
const PRESS_AT = STEP_MS - 420;
const SWITCH_AT = STEP_MS;

const reducedMotion = () => typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const DemoShowcase = ({ kind, label }) => {
  const { t, i18n } = useTranslation();
  const locale = i18n.language?.startsWith('en') ? 'en' : 'fa';
  const { aspect, frames: byLocale } = SHOWCASE_FRAMES[kind];
  const frames = byLocale[locale] ?? byLocale.fa;

  const ref = useRef(null);
  const inView = useInView(ref, { threshold: 0.25 });
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState('rest'); // rest | move | press
  const [playing, setPlaying] = useState(() => !reducedMotion());
  const [seen, setSeen] = useState(false);

  useEffect(() => {
    if (inView && !seen) {
      // تصاویر فقط پس از رسیدن به این بخش بارگذاری می‌شوند
      // eslint-disable-next-line react-hooks/set-state-in-effect
      setSeen(true);
    }
  }, [inView, seen]);

  useEffect(() => {
    if (!playing || !inView) return undefined;
    const timers = [
      setTimeout(() => setPhase('move'), MOVE_AT),
      setTimeout(() => setPhase('press'), PRESS_AT),
      setTimeout(() => {
        setIndex((i) => (i + 1) % frames.length);
        setPhase('rest');
      }, SWITCH_AT),
    ];
    return () => timers.forEach(clearTimeout);
    // هر گام با تغییر index دوباره زمان‌بندی می‌شود (۳ ثانیه برای هر زبانه)
  }, [index, playing, inView, frames.length]);

  const frame = frames[index];
  const hand = phase === 'rest' ? frame.self : frame.next;
  const go = (i) => {
    setPlaying(false);
    setPhase('rest');
    setIndex(i);
  };

  return (
    <Box ref={ref} sx={{ width: '100%' }}>
      <Box
        role="img"
        aria-label={t('{{what}}: {{tab}} ({{n}} از {{total}})', { what: t(label), tab: frame.label, n: formatNumber(index + 1), total: formatNumber(frames.length) })}
        sx={{
          position: 'relative', width: '100%', aspectRatio: String(aspect), borderRadius: 3, overflow: 'hidden',
          bgcolor: '#fff', boxShadow: '0 24px 60px rgba(0,0,0,.35)', border: '1px solid rgba(255,255,255,.25)',
          '&::after': { content: '""', position: 'absolute', insetInline: 0, bottom: 0, height: '14%', background: 'linear-gradient(to bottom, rgba(255,255,255,0), #fff)', pointerEvents: 'none' },
        }}
      >
        {seen && frames.map((f, i) => (
          <Box
            key={f.src}
            component="img"
            src={f.src}
            alt=""
            loading={i === 0 ? 'eager' : 'lazy'}
            decoding="async"
            sx={{
              position: 'absolute', inset: 0, width: '100%', height: '100%', objectFit: 'cover', objectPosition: 'top',
              opacity: i === index ? 1 : 0, transition: 'opacity .35s ease',
            }}
          />
        ))}
        {seen && playing && (
          // left/top فیزیکی‌اند (تصویر همان است که گرفته شده)؛ در style تا افزونه‌ی RTL آن‌ها را برنگرداند
          <Box
            aria-hidden
            style={{ left: `${hand.x}%`, top: `${hand.y}%` }}
            sx={{
              position: 'absolute', zIndex: 2, width: { xs: 34, md: 46 }, height: { xs: 34, md: 46 },
              transform: `translate(-42%, -8%) scale(${phase === 'press' ? 0.8 : 1})`,
              transition: 'left 1.1s cubic-bezier(.45,.05,.3,1), top 1.1s cubic-bezier(.45,.05,.3,1), transform .18s ease',
              pointerEvents: 'none',
            }}
          >
            {phase === 'press' && (
              <Box sx={{
                position: 'absolute', left: '42%', top: '8%', width: 44, height: 44, ml: '-22px', mt: '-22px', borderRadius: '50%',
                border: '3px solid rgba(37,99,166,.75)',
                '@keyframes mk-ripple': { from: { transform: 'scale(.3)', opacity: 1 }, to: { transform: 'scale(1.5)', opacity: 0 } },
                animation: 'mk-ripple .45s ease-out forwards',
              }} />
            )}
            <TouchAppRoundedIcon sx={{
              width: '100%', height: '100%', color: '#1d2733',
              filter: 'drop-shadow(0 0 1.5px #fff) drop-shadow(0 0 1.5px #fff) drop-shadow(0 4px 6px rgba(0,0,0,.35))',
            }} />
          </Box>
        )}
      </Box>

      <Stack direction="row" alignItems="center" spacing={1} sx={{ mt: 1.5 }} flexWrap="wrap" useFlexGap>
        <Tooltip title={playing ? t('توقف نمایش') : t('پخش نمایش')}>
          <IconButton
            size="small"
            onClick={() => { setPhase('rest'); setPlaying((p) => !p); }}
            aria-label={playing ? t('توقف نمایش') : t('پخش نمایش')}
            sx={{ color: 'var(--fg)', border: '1px solid', borderColor: 'var(--card)', bgcolor: 'var(--card)' }}
          >
            {playing ? <PauseRoundedIcon fontSize="small" /> : <PlayArrowRoundedIcon fontSize="small" />}
          </IconButton>
        </Tooltip>
        <Stack direction="row" spacing={0.75} role="group" aria-label={t(label)}>
          {frames.map((f, i) => (
            <ButtonBase
              key={f.src}
              onClick={() => go(i)}
              aria-label={f.label}
              aria-current={i === index ? 'true' : undefined}
              sx={{
                width: i === index ? 22 : 9, height: 9, borderRadius: 5, transition: 'width .3s, background-color .3s',
                bgcolor: i === index ? 'var(--accent)' : 'var(--muted)', opacity: i === index ? 1 : 0.55,
                '&:focus-visible': { outline: '3px solid #F5B83D', outlineOffset: 2 },
              }}
            />
          ))}
        </Stack>
        <Typography component="span" aria-live={playing ? 'off' : 'polite'} sx={{ fontSize: 14, fontWeight: 700, color: 'var(--muted)', marginInlineStart: 'auto' }}>
          {formatNumber(index + 1)} / {formatNumber(frames.length)} — {frame.label}
        </Typography>
      </Stack>
    </Box>
  );
};

export default memo(DemoShowcase);
