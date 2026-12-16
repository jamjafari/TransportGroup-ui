import { Box } from '@mui/material';

import { highlightRanges } from '../utils/helpSearch';

// متن را با برجسته‌سازی کلمات جستجو نمایش می‌دهد
const Highlight = ({ text, query }) => {
  const ranges = highlightRanges(text, query);
  if (ranges.length === 0) return text ?? null;

  const parts = [];
  let cursor = 0;
  ranges.forEach(([start, end], index) => {
    if (start < cursor) return; // هم‌پوشانی
    if (start > cursor) parts.push(text.slice(cursor, start));
    parts.push(
      <Box
        key={index}
        component="mark"
        sx={(theme) => ({
          bgcolor: (theme.vars || theme).palette.warning.light,
          color: (theme.vars || theme).palette.warning.contrastText,
          borderRadius: 0.5,
          px: 0.25,
        })}
      >
        {text.slice(start, end)}
      </Box>,
    );
    cursor = end;
  });
  if (cursor < text.length) parts.push(text.slice(cursor));
  return parts;
};

export default Highlight;
