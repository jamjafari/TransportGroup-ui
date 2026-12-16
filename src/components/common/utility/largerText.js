// ✅ بزرگ‌تر کردن یک درجه‌ای متن‌ها (برای فونت فارسی B Mitra که در اندازه‌های پیش‌فرض MUI ریز دیده می‌شود)
// منطق خالص؛ تست‌ها در largerText.test.js

export const LARGER_TEXT_FACTOR = 1.15;

const VARIANTS = ['body1', 'body2', 'caption', 'button', 'subtitle1', 'subtitle2', 'overline', 'h6', 'h5', 'h4'];

const scaleSize = (size, factor) => {
  if (typeof size === 'number') return Math.round(size * factor * 10) / 10;
  const rem = /^([\d.]+)rem$/.exec(size ?? '');
  if (rem) return `${Math.round(parseFloat(rem[1]) * factor * 1000) / 1000}rem`;
  return size;
};

// تم داخلی: اندازه‌ی گونه‌های متن و pxToRem (که Chip، Tooltip، Alert، فیلدها و ... از آن استفاده می‌کنند) بزرگ‌تر می‌شود.
// بقیه‌ی تم (رنگ‌ها، CSS variables حالت تیره، جهت) دست‌نخورده می‌ماند.
export const scaleTypography = (theme, factor = LARGER_TEXT_FACTOR) => {
  const typography = { ...theme.typography };
  VARIANTS.forEach((variant) => {
    if (typography[variant]) typography[variant] = { ...typography[variant], fontSize: scaleSize(typography[variant].fontSize, factor) };
  });

  const basePxToRem = theme.typography.pxToRem;
  typography.pxToRem = (px) => basePxToRem(px * factor);

  return { ...theme, typography };
};
