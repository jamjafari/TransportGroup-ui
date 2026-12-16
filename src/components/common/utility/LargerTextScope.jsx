import { memo, useCallback } from 'react';

import { ThemeProvider } from '@mui/material/styles';

import useLocale from '@/context/locale/useLocale';

import { scaleTypography } from './largerText';

// ✅ محدوده‌ای با متن یک درجه بزرگ‌تر (فقط فارسی). چون از تم استفاده می‌کند، دیالوگ‌ها، منوها و راهنماهایی
// که در Portal باز می‌شوند هم بزرگ‌تر می‌شوند. در انگلیسی تغییری نمی‌دهد.
const LargerTextScope = ({ children }) => {
  const { isRtl } = useLocale();
  const extend = useCallback((outer) => scaleTypography(outer), []);

  if (!isRtl) return children;
  return <ThemeProvider theme={extend}>{children}</ThemeProvider>;
};

export default memo(LargerTextScope);
