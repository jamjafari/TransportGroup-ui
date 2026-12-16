import React, { memo, useEffect, useRef, useState } from 'react';

import { Box, Tooltip } from '@mui/material';

import abbreviateHeader from '../utils/abbreviateHeader';
import { SORT_ICON_SPACE } from '../utils/headerMinWidth';



// ✅ عنوان ستون جدول: اگر در یک خط جا نشود، به حروف اول خلاصه و کامل آن در tooltip نشان داده می‌شود.
// با maxLines > 1 (داشبورد و دمو) اول شکستن عنوان کامل در حداکثر همان تعداد خط امتحان می‌شود؛
// فقط اگر باز هم جا نشد (یا یک کلمه از ستون پهن‌تر بود) خلاصه می‌شود.
// اندازه‌گیری با ResizeObserver (اجرای اول هنگام observe) تا با تغییر عرض ستون/صفحه به‌روز بماند.
const GridHeaderLabel = ({ text, maxLines = 1 }) => {
  const containerRef = useRef(null);
  const measureRef = useRef(null);
  const wrapRef = useRef(null);
  const [overflows, setOverflows] = useState(false);
  const [wraps, setWraps] = useState(false);

  useEffect(() => {
    // ✅ فضای واقعی ستون (data-header-slot در GridHeader با flex: 1 و minWidth: 0)،
    // نه containerRef که هم‌اندازه‌ی خودِ متن کوچک و بزرگ می‌شد و تقریباً همه را «جا نشده» نشان می‌داد
    const slot = containerRef.current?.closest('[data-header-slot]') ?? containerRef.current;
    const measure = measureRef.current;
    if (!slot || !measure || typeof ResizeObserver === 'undefined') return undefined;

    const observer = new ResizeObserver(() => {
      const room = slot.clientWidth - SORT_ICON_SPACE;
      const oneLine = measure.scrollWidth <= room + 1;
      let fitsWrapped = false;
      const wrap = wrapRef.current;
      if (!oneLine && maxLines > 1 && wrap && room > 0) {
        wrap.style.width = `${room}px`;
        const lineHeight = parseFloat(getComputedStyle(wrap).lineHeight) || measure.offsetHeight || 1;
        // هیچ کلمه‌ای از ستون پهن‌تر نباشد و تعداد خط‌ها از حد نگذرد
        fitsWrapped = wrap.scrollWidth <= room + 1 && wrap.offsetHeight <= lineHeight * maxLines + 1;
      }
      setWraps(fitsWrapped);
      setOverflows(!oneLine && !fitsWrapped);
    });
    observer.observe(slot);
    return () => observer.disconnect();
  }, [text, maxLines]);

  const short = overflows ? abbreviateHeader(text) : null;

  const label = (
    <Box
      component="span"
      sx={
        overflows
          ? { whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', display: 'block' }
          : wraps
            ? { whiteSpace: 'normal', overflowWrap: 'normal', textAlign: 'center', display: 'block' }
            : undefined
      }
    >
      {short ?? text}
    </Box>
  );

  return (
    <Box ref={containerRef} sx={{ position: 'relative', minWidth: 0, maxWidth: '100%', display: 'flex', justifyContent: 'center' }}>
      {/* متن کامل در یک خط و نامرئی، فقط برای اندازه‌گیری */}
      <Box
        ref={measureRef}
        component="span"
        aria-hidden
        sx={{ position: 'absolute', visibility: 'hidden', whiteSpace: 'nowrap', pointerEvents: 'none', insetInlineStart: 0 }}
      >
        {text}
      </Box>
      {maxLines > 1 && (
        // همان متن با شکستن خط در عرض ستون، فقط برای اندازه‌گیری
        <Box
          ref={wrapRef}
          component="span"
          aria-hidden
          sx={{ position: 'absolute', visibility: 'hidden', whiteSpace: 'normal', overflowWrap: 'normal', display: 'block', pointerEvents: 'none', insetInlineStart: 0, top: 0 }}
        >
          {text}
        </Box>
      )}

      {overflows ? (
        <Tooltip
          title={text}
          arrow
          placement="top"
          // ✅ متن پیش‌فرض tooltip در MUI حدود ۱۱px است و با B Mitra خوانا نیست
          slotProps={{ tooltip: { sx: { typography: 'bodyText', fontWeight: 600, px: 1.5, py: 1 } } }}
        >
          <Box component="span" aria-label={text} sx={{ minWidth: 0, cursor: 'help' }}>
            {label}
          </Box>
        </Tooltip>
      ) : (
        label
      )}
    </Box>
  );
};

export default memo(GridHeaderLabel);
