import { memo } from 'react';

import { Box } from '@mui/material';

import { toneOf } from '../../theme/marketingPalette';
import NextCue from './NextCue';
import './bands.css';

// ✅ بخش معمولی صفحه‌ی اول (تعرفه، همکاری) در قالب یک صفحه‌ی کامل با نشانه‌ی بخش بعد
const FullScreen = ({ id, background = 'white', nextId, children }) => {
  const tone = toneOf(background);
  return (
    <Box
      id={id}
      sx={{
        position: 'relative', minHeight: 'calc(100svh - 76px)', display: 'flex', flexDirection: 'column', justifyContent: 'center',
        bgcolor: tone.bg, scrollMarginTop: 76, pb: 10,
        '--fg': tone.fg, '--muted': tone.muted, '--card': 'rgba(0,0,0,.06)', '--strip-height': '0px',
      }}
    >
      {children}
      <NextCue nextId={nextId} />
    </Box>
  );
};

export default memo(FullScreen);
