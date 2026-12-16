// ✅ کمترین پهنای ستونی که عنوانش در حداکثر maxLines خط کامل جا شود (بی‌خلاصه‌سازی به حروف اول).
// اندازه‌گیری با canvas (همان قلم و وزن عنوان)؛ ۱۰٪ حاشیه برای قلمی که هنوز بار نشده و گردکردن‌ها.
// chrome: پهنای غیرمتنی خانه‌ی عنوان (حاشیه‌ها، فلش مرتب‌سازی، آیکون فیلتر).
// فضای فلش مرتب‌سازی TableSortLabel که کنار متن جا می‌گیرد (آیکون ۱۸px + فاصله‌ها)
export const SORT_ICON_SPACE = 26;

let context = null;

const measure = (text, font) => {
  if (typeof document === 'undefined') return text.length * 9;
  if (!context) context = document.createElement('canvas').getContext('2d');
  if (!context) return text.length * 9;
  context.font = font;
  return context.measureText(text).width;
};

const headerMinWidth = (text, { fontSize, fontFamily, fontWeight = 600, maxLines = 3, chrome = 0 }) => {
  const label = String(text ?? '').trim();
  if (!label) return chrome;
  const font = `${fontWeight} ${fontSize}px ${fontFamily}`;
  const widths = label.split(/\s+/).map((word) => measure(word, font));
  const space = measure(' ', font);
  // شکستن حریصانه‌ی خط مثل مرورگر: کمترین پهنایی که متن در آن حداکثر maxLines خط شود
  const linesAt = (room) => {
    let lines = 1;
    let used = 0;
    widths.forEach((width) => {
      if (used === 0) used = width;
      else if (used + space + width <= room) used += space + width;
      else {
        lines += 1;
        used = width;
      }
    });
    return lines;
  };
  let room = Math.max(...widths, measure(label, font) / Math.max(1, maxLines));
  while (linesAt(room) > maxLines) room += 4;
  // ۱۰٪ برای قلمی که هنوز بار نشده و گردکردن‌های مرورگر
  return Math.ceil(room * 1.1 + chrome);
};

export default headerMinWidth;
