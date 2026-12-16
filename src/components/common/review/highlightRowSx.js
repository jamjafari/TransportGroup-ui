// ✅ سبک ردیف برجسته‌ی جدول (ثبت راننده که اپراتور هنوز «تکمیل شد» نزده):
// زمینه‌ی کم‌رنگ + نوار رنگی در ابتدای ردیف (در فارسی سمت راست). در حالت روشن/تیره و راست‌به‌چپ/چپ‌به‌راست درست است.
// tone: نام رنگ پالت (warning/info/…)؛ null ⇒ فقط حالت hover عادی
export const highlightRowSx = (tone, { clickable = false } = {}) => (theme) => {
  const color = tone ? (theme.vars || theme).palette[tone]?.main : null;
  return {
    cursor: clickable ? 'pointer' : 'default',
    '&:hover': {
      backgroundColor: color ? `color-mix(in srgb, ${color} 22%, transparent)` : (theme.vars || theme).palette.action.hover,
    },
    ...(color && {
      backgroundColor: `color-mix(in srgb, ${color} 12%, transparent)`,
      '& > td:first-of-type': { borderInlineStart: `4px solid ${color}` },
    }),
  };
};

export default highlightRowSx;
