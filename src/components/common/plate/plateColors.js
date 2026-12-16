// ✅ رنگ‌بندی پلاک ایران — مقدارها با enum سمت سرور (Domain/Enums/PlateColor.cs) یکی است.
// bg: زمینه‌ی پلاک | fg: رنگ حروف و اعداد
export const PLATE_COLOR = {
  WHITE: 1, // شخصی
  YELLOW: 2, // عمومی / باری
  RED: 3, // دولتی
  GREEN: 4, // نیروی انتظامی
  BLUE: 5, // ستاد کل نیروهای مسلح / وزارت دفاع
  SAND: 6, // ارتش
  DARK_GREEN: 7, // سپاه
};

export const PLATE_PALETTE = {
  [PLATE_COLOR.WHITE]: { bg: '#FFFFFF', fg: '#111111' },
  [PLATE_COLOR.YELLOW]: { bg: '#FFD600', fg: '#111111' },
  [PLATE_COLOR.RED]: { bg: '#C62828', fg: '#FFFFFF' },
  [PLATE_COLOR.GREEN]: { bg: '#1B5E20', fg: '#FFFFFF' },
  [PLATE_COLOR.BLUE]: { bg: '#1565C0', fg: '#FFFFFF' },
  [PLATE_COLOR.SAND]: { bg: '#D9C49A', fg: '#111111' },
  [PLATE_COLOR.DARK_GREEN]: { bg: '#16241A', fg: '#FFFFFF' },
};

// برچسب‌ها کلید ترجمه‌اند (متن فارسی = کلید)
export const plateColorOptions = [
  { value: PLATE_COLOR.WHITE, label: 'سفید — شخصی' },
  { value: PLATE_COLOR.YELLOW, label: 'زرد — عمومی / باری' },
  { value: PLATE_COLOR.RED, label: 'قرمز — دولتی' },
  { value: PLATE_COLOR.GREEN, label: 'سبز — نیروی انتظامی' },
  { value: PLATE_COLOR.BLUE, label: 'آبی — ستاد کل نیروهای مسلح / وزارت دفاع' },
  { value: PLATE_COLOR.SAND, label: 'نخودی — ارتش' },
  { value: PLATE_COLOR.DARK_GREEN, label: 'سبز تیره — سپاه' },
];

export const getPlatePalette = (color) =>
  PLATE_PALETTE[Number(color)] ?? PLATE_PALETTE[PLATE_COLOR.WHITE];

const PERSIAN_DIGITS = '۰۱۲۳۴۵۶۷۸۹';
export const toPersianDigits = (text) =>
  String(text ?? '').replace(/\d/g, (d) => PERSIAN_DIGITS[d]);

// قالب ذخیره: «24ع315-11» (دو رقم، حرف، سه رقم، خط تیره، کد شهر). ارقام فارسی/عربی هم پذیرفته می‌شود.
export const parsePlateNumber = (value) => {
  const normalized = String(value ?? '')
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(/[٠-٩]/g, (d) => String('٠١٢٣٤٥٦٧٨٩'.indexOf(d)))
    .replace(/\s+/g, '');
  const match = /^(\d{2})([^\d-]+)(\d{3})-?(\d{2})$/.exec(normalized);
  if (!match) return null;
  const [, part1, letter, part2, region] = match;
  return { part1, letter, part2, region };
};
