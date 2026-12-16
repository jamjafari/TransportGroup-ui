import { memo } from 'react';
import { useTranslation } from 'react-i18next';

import { ButtonBase, Typography } from '@mui/material';
import KeyboardArrowDownRoundedIcon from '@mui/icons-material/KeyboardArrowDownRounded';
import KeyboardArrowUpRoundedIcon from '@mui/icons-material/KeyboardArrowUpRounded';

import scrollToBand from '../../utils/scrollToBand';

// ✅ نشانه‌ی رفتن به بخش بعد (پیکان تپنده پایین هر صفحه) یا بازگشت به بالا در آخرین بخش
const NextCue = ({ nextId, label }) => {
  const { t } = useTranslation();
  const toTop = !nextId;
  const text = toTop ? t('بازگشت به بالا') : t(label ?? 'بخش بعد');
  const Icon = toTop ? KeyboardArrowUpRoundedIcon : KeyboardArrowDownRoundedIcon;
  return (
    <ButtonBase
      onClick={() => scrollToBand(nextId)}
      aria-label={text}
      sx={{
        position: 'absolute', insetInline: 0, mx: 'auto', bottom: 'calc(var(--strip-height) + 10px)', width: 'fit-content',
        display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 0.25, px: 1.5, py: 0.5, borderRadius: 3,
        color: 'var(--fg)', opacity: 0.9, zIndex: 2,
        '&:hover, &:focus-visible': { opacity: 1, bgcolor: 'var(--card)' },
        '&:focus-visible': { outline: '3px solid #F5B83D', outlineOffset: 2 },
      }}
    >
      <Typography component="span" sx={{ fontSize: 13, fontWeight: 700, color: 'var(--muted)' }}>{text}</Typography>
      <Icon className={toTop ? undefined : 'mk-cue'} sx={{ fontSize: 34 }} />
    </ButtonBase>
  );
};

export default memo(NextCue);
