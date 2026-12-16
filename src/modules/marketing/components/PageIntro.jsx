import { memo } from 'react';

import { Box } from '@mui/material';

import { CONTENT_MAX, MK } from '../theme/marketingPalette';
import { Eyebrow, Lead, SectionHeading } from './MarketingSection';

// ✅ سرآغاز صفحات داخلی (امکانات، تعرفه‌ها، همکاری، تماس)
const PageIntro = ({ eyebrow, title, description, children }) => (
  <Box component="section" aria-labelledby="page-title" sx={{ bgcolor: MK.light, pt: { xs: 6, md: 9 }, pb: { xs: 6, md: 8 } }}>
    <Box sx={{ maxWidth: CONTENT_MAX, mx: 'auto', px: { xs: 2, sm: 3, md: 4 }, textAlign: 'center' }}>
      {eyebrow && <Eyebrow color={MK.teal}>{eyebrow}</Eyebrow>}
      <SectionHeading id="page-title" component="h1" size="hero" sx={{ color: MK.navy, maxWidth: 900, mx: 'auto' }}>
        {title}
      </SectionHeading>
      {description && (
        <Lead color={MK.textMuted} sx={{ mx: 'auto', maxWidth: 720 }}>
          {description}
        </Lead>
      )}
      {children}
    </Box>
  </Box>
);

export default memo(PageIntro);
