import { useEffect, useRef, useState } from 'react';

import { Box } from '@mui/material';

// ✅ ورود ملایم هنگام رسیدن به دید (IntersectionObserver، بدون کتابخانه).
// با prefers-reduced-motion هیچ حرکتی ندارد؛ بدون IntersectionObserver هم محتوا فوراً دیده می‌شود.
const reducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const Reveal = ({ children, delay = 0, sx }) => {
  const ref = useRef(null);
  const [visible, setVisible] = useState(
    () => reducedMotion() || typeof IntersectionObserver === 'undefined',
  );

  useEffect(() => {
    if (visible || !ref.current) return undefined;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setVisible(true);
          observer.disconnect();
        }
      },
      { rootMargin: '0px 0px -10% 0px', threshold: 0.12 },
    );
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [visible]);

  return (
    <Box
      ref={ref}
      sx={{
        opacity: visible ? 1 : 0,
        transform: visible ? 'none' : 'translateY(24px)',
        transition: `opacity .6s ease ${delay}ms, transform .6s ease ${delay}ms`,
        '@media (prefers-reduced-motion: reduce)': { transition: 'none', transform: 'none', opacity: 1 },
        ...sx,
      }}
    >
      {children}
    </Box>
  );
};

export default Reveal;
