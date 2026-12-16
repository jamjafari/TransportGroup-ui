// ✅ پالت صفحه‌ی تجاری (پیشنهاد سند BatoroBusinessPage، هماهنگ با آبی لوگوی باتورو).
// فقط در صفحات عمومی استفاده می‌شود؛ تم داشبورد تغییر نمی‌کند.
// صفحه‌ی تجاری همیشه روشن است (پس‌زمینه‌های رنگی هر بخش هویت آن بخش‌اند).
export const MK = {
  navy: '#142C45',
  navyDeep: '#0E2033',
  blue: '#2563A6',
  blueHover: '#1E528A',
  teal: '#1F8A78',
  light: '#F3F6F9',
  paleBlue: '#EAF1F7',
  paleGreen: '#E6F2EE',
  palePurple: '#F1EAF5',
  warm: '#FFF3E2',
  white: '#FFFFFF',
  text: '#172B3D',
  textMuted: '#607080',
  textOnDark: '#FFFFFF',
  textOnDarkMuted: '#C5D3E0',
  border: '#D9E2EA',
  focus: '#F5B83D',
};

// پس‌زمینه‌ی هر بخش ⇐ رنگ متن مناسب
export const SECTION_TONES = {
  white: { bg: MK.white, fg: MK.text, muted: MK.textMuted, dark: false },
  light: { bg: MK.light, fg: MK.text, muted: MK.textMuted, dark: false },
  paleBlue: { bg: MK.paleBlue, fg: MK.text, muted: MK.textMuted, dark: false },
  paleGreen: { bg: MK.paleGreen, fg: MK.text, muted: MK.textMuted, dark: false },
  palePurple: { bg: MK.palePurple, fg: MK.text, muted: MK.textMuted, dark: false },
  warm: { bg: MK.warm, fg: MK.text, muted: MK.textMuted, dark: false },
  navy: { bg: MK.navy, fg: MK.textOnDark, muted: MK.textOnDarkMuted, dark: true },
};

export const toneOf = (name) => SECTION_TONES[name] ?? SECTION_TONES.white;

// حداکثر عرض محتوا و عرض پاراگراف (خوانایی)
export const CONTENT_MAX = 1240;
export const PARAGRAPH_MAX = 620;
