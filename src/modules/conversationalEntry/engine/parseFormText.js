import moment from 'jalali-moment';

import { normalizeSpeech, tokenize } from '@/modules/drivers/utils/fuelSpeech';

// ✅ تجزیه‌گر عمومی «ورود با گفتگو» (داخل مرورگر، رایگان، قطعی) برای همه‌ی فرم‌ها.
// جمله را به کلمه تقسیم می‌کند، نام/مترادف خانه‌های فرم (spec.fields[].labels) را پیدا می‌کند و
// مقدار بعد از هر نام را بر اساس نوع خانه می‌خواند:
//   text | number | km | money | date | time | plate | choice | bool | digits
// نمونه: «خودرو ۱۲ب۳۴۵ ایران ۶۷ راننده رضا محمدی تاریخ امروز کیلومتر صد و بیست هزار»
// هر چیزی که خوانده نشود خالی می‌ماند؛ کاربر همیشه فرم را پیش از ذخیره می‌بیند.

const lower = (word) => String(word ?? '').toLowerCase();
// «مأموریت» = «ماموریت»، اعراب و تطویل حذف
const prep = (text) => String(text ?? '')
  .replace(/[أإآ]/g, (c) => (c === 'آ' ? 'آ' : 'ا'))
  .replace(/ؤ/g, 'و')
  .replace(/[ةۀ]/g, 'ه')
  .replace(/[\u064B-\u0652\u0640]/g, '')
  // \u062A\u0627\u0631\u06CC\u062E \u0628\u0627 \u062E\u0637 \u062A\u06CC\u0631\u0647 (2029-03-19\u060C \u06F1\u06F4\u06F0\u06F5-\u06F0\u06F9-\u06F1\u06F5) \u0645\u062B\u0644 \u062A\u0627\u0631\u06CC\u062E \u0628\u0627 \u00AB/\u00BB
  .replace(/(^|[^\d\u06F0-\u06F9])([\d\u06F0-\u06F9]{4})-([\d\u06F0-\u06F9]{1,2})-([\d\u06F0-\u06F9]{1,2})(?![\d\u06F0-\u06F9])/g, '$1$2/$3/$4');
export const words = (text) => normalizeSpeech(prep(text)).map(lower);

// کلمه‌های ربط ابتدای مقدار («کیلومتر برابر با ۱۲۰»، «تاریخ: امروز»، "date is today")
const LEAD = new Set(['است', 'هست', 'برابر', 'با', 'را', 'رو', 'میشه', 'می‌شه', 'شد', 'بود', 'هم', 'is', 'was', 'of', '=', '-', 'the']);
const TRAIL = new Set(['و', 'and', 'است', 'هست', 'بود', 'شد', 'یا', 'هر', 'or', 'every']);

// بله‌ی پیش‌فرض: گفتن نام خانه‌ی بله/خیر («فعال»، «باک پر») یعنی بله، مگر یکی از این واژه‌ها بیاید
const NO = new Set(['نه', 'غیر', 'خیر', 'نیست', 'ندارد', 'نداره', 'نداشت', 'نشد', 'نشده', 'نبود', 'نیستش', 'غیرفعال', 'خاموش', 'no', 'not', 'false', 'off', 'inactive']);

const CURRENCY = { تومان: 1, تومن: 1, تومانی: 1, تومنی: 1, ریال: 0.1, ریالی: 0.1, toman: 1, tomans: 1, rial: 0.1, rials: 0.1 };

const FA_MONTHS = {
  فروردین: 1, اردیبهشت: 2, خرداد: 3, تیر: 4, مرداد: 5, امرداد: 5, شهریور: 6,
  مهر: 7, آبان: 8, آذر: 9, دی: 10, بهمن: 11, اسفند: 12,
};
const EN_MONTHS = {
  january: 1, jan: 1, february: 2, feb: 2, march: 3, mar: 3, april: 4, apr: 4, may: 5, june: 6, jun: 6,
  july: 7, jul: 7, august: 8, aug: 8, september: 9, sep: 9, sept: 9, october: 10, oct: 10, november: 11, nov: 11,
  december: 12, dec: 12,
};
const PM = new Set(['بعدازظهر', 'بعدازظهر', 'ظهر', 'عصر', 'شب', 'pm']);

// تاریخ تقویمی ⇒ نیمه‌شب UTC (همان قرارداد AppJalaliDatePicker)
const utcDate = (year, month, day) => new Date(Date.UTC(year, month - 1, day));
const fromLocal = (date) => utcDate(date.getFullYear(), date.getMonth() + 1, date.getDate());
const fromJalali = (jy, jm, jd) => {
  const m = moment.from(`${jy}/${jm}/${jd}`, 'fa', 'YYYY/M/D');
  if (!m.isValid()) return null;
  const g = m.locale('en');
  return utcDate(g.year(), g.month() + 1, g.date());
};

const numbersOf = (segment) => tokenize(segment.join(' ')).filter((t) => t.number !== undefined);
const firstNumber = (segment) => numbersOf(segment)[0];

const parseDate = (segment, now = new Date()) => {
  const text = segment.join(' ');
  const shift = (days) => fromLocal(new Date(now.getFullYear(), now.getMonth(), now.getDate() + days));
  if (/پس\s?فردا|day after tomorrow/.test(text)) return shift(2);
  if (/پریروز/.test(text)) return shift(-2);
  if (/امروز|today/.test(text)) return shift(0);
  if (/دیروز|yesterday/.test(text)) return shift(-1);
  if (/فردا|tomorrow/.test(text)) return shift(1);

  const numeric = segment.find((w) => /^\d{2,4}\.\d{1,2}\.\d{1,2}$/.test(w));
  if (numeric) {
    const [a, b, c] = numeric.split('.').map(Number);
    if (a > 1700) return utcDate(a, b, c);
    return fromJalali(a < 100 ? 1400 + a : a, b, c);
  }

  const tokens = tokenize(text);
  // «سه روز پیش»، «یک سال بعد»، "2 weeks later"
  const UNITS = { روز: 'd', day: 'd', days: 'd', هفته: 'w', week: 'w', weeks: 'w', ماه: 'M', month: 'M', months: 'M', سال: 'y', year: 'y', years: 'y' };
  const relative = tokens.findIndex((t, i) => t.number !== undefined && tokens[i + 1]?.word in UNITS);
  if (relative >= 0) {
    const after = tokens[relative + 2]?.word;
    const n = tokens[relative].number;
    const unit = UNITS[tokens[relative + 1].word];
    const sign = ['پیش', 'قبل', 'ago'].includes(after) ? -1 : ['بعد', 'دیگه', 'دیگر', 'later', 'after'].includes(after) ? 1 : 0;
    if (sign) {
      const base = new Date(now.getFullYear(), now.getMonth(), now.getDate());
      if (unit === 'd') base.setDate(base.getDate() + sign * n);
      if (unit === 'w') base.setDate(base.getDate() + sign * n * 7);
      if (unit === 'M') base.setMonth(base.getMonth() + sign * n);
      if (unit === 'y') base.setFullYear(base.getFullYear() + sign * n);
      return fromLocal(base);
    }
  }

  const faMonth = tokens.findIndex((t) => t.word in FA_MONTHS);
  if (faMonth >= 0) {
    const day = tokens[faMonth - 1]?.number;
    const year = tokens[faMonth + 1]?.number;
    if (day >= 1 && day <= 31) {
      const currentJy = Number(moment(now).locale('fa').format('YYYY'));
      const jy = year ? (year < 100 ? 1400 + year : year) : currentJy;
      return fromJalali(jy, FA_MONTHS[tokens[faMonth].word], day);
    }
  }
  const enMonth = tokens.findIndex((t) => t.word in EN_MONTHS);
  if (enMonth >= 0) {
    const before = tokens[enMonth - 1]?.number;
    const after = tokens[enMonth + 1]?.number;
    const day = before && before <= 31 ? before : after <= 31 ? after : null;
    const year = [tokens[enMonth + 1]?.number, tokens[enMonth + 2]?.number].find((n) => n > 1900) ?? now.getFullYear();
    if (day) return utcDate(year, EN_MONTHS[tokens[enMonth].word], day);
  }
  return null;
};

const parseTime = (segment) => {
  const tokens = tokenize(segment.join(' '));
  const nums = tokens.filter((t) => t.number !== undefined).map((t) => t.number);
  if (!nums.length) return null;
  let hour = Math.floor(nums[0]);
  let minute = nums[0] % 1 ? Math.round((nums[0] % 1) * 60) : Math.round(nums[1] ?? 0);
  if (/ربع/.test(segment.join(' ')) && nums.length === 1) minute = 15;
  if (tokens.some((t) => PM.has(t.word)) && hour < 12) hour += 12;
  if (hour > 23 || minute > 59) return null;
  return `${String(hour).padStart(2, '0')}:${String(minute).padStart(2, '0')}`;
};

const parseMoney = (segment) => {
  const tokens = tokenize(segment.join(' '));
  const index = tokens.findIndex((t) => t.number !== undefined);
  if (index < 0) return null;
  const token = tokens[index];
  const factor = CURRENCY[tokens[index + 1]?.word] ?? 1;
  let value = token.number * factor;
  // «سه تومن» / «پونصد تومن» در گفتار محاوره‌ای = هزار تومان (مثل ثبت سوخت)
  if (!token.scaled && factor === 1 && value > 0 && value < 1000) value *= 1000;
  return Math.round(value);
};

const toLatinDigits = (text) => String(text ?? '').replace(/[۰-۹]/g, (d) => '۰۱۲۳۴۵۶۷۸۹'.indexOf(d)).replace(/[٠-٩]/g, (d) => '٠١٢٣٤٥٦٧٨٩'.indexOf(d));
const digitsOf = (text) => toLatinDigits(text).replace(/\D/g, '');

const spokenDigits = (segment) => tokenize(segment.join(' '))
  .filter((t) => t.number !== undefined)
  .map((t) => t.raw ?? String(Math.round(t.number)))
  .join('');

const parsePlate = (segment, options = []) => {
  const spoken = spokenDigits(segment);
  if (spoken.length < 2) return null;
  const exact = options.filter((o) => digitsOf(o.label) === spoken);
  if (exact.length === 1) return exact[0];
  if (spoken.length < 3) return null;
  const partial = options.filter((o) => digitsOf(o.label).includes(spoken));
  return partial.length === 1 ? partial[0] : null;
};

const HONORIFICS = new Set(['آقای', 'آقا', 'خانم', 'جناب', 'mr', 'mrs', 'ms', 'miss']);
const optionWords = (label) => words(label).filter((w) => w.length > 1 || /\d/.test(w));

// گزینه‌ی فهرست (راننده، تأمین‌کننده، نوع، وضعیت…): بیشترین هم‌پوشانی کلمه‌ها؛ تساوی ⇒ نامعلوم
// partial: تطبیق بخشی (یک کلمه از «رضا محمدی») فقط وقتی بیشتر گفته‌ها همان گزینه است؛
// پس «تعمیرگاه ایران‌خودرو» به «بیمه ایران» نمی‌خورد. در جست‌وجوی کل جمله (scan) فقط عبارت کامل.
const parseChoice = (segment, options = [], translate = (x) => x, { partial = true } = {}) => {
  const text = ` ${segment.join(' ')} `;
  const spoken = segment.filter((w) => (w.length > 1 || /\d/.test(w)) && !HONORIFICS.has(w)).length || 1;
  let best = null;
  let bestScore = 0;
  let tie = false;
  options.forEach((option) => {
    const labels = [option.label, translate(option.label), ...(option.aliases ?? [])].filter(Boolean);
    let score = 0;
    labels.forEach((label) => {
      const ws = optionWords(label);
      if (!ws.length) return;
      const phrase = ` ${ws.join(' ')} `;
      if (text.includes(phrase)) score = Math.max(score, 2 + ws.length);
      else {
        const hit = ws.filter((w) => segment.includes(w)).length;
        if (partial && hit / ws.length >= 0.5 && (hit >= 2 || hit / spoken > 0.5)) score = Math.max(score, hit / ws.length + hit * 0.1);
      }
    });
    if (score > bestScore) {
      best = option;
      bestScore = score;
      tie = false;
    } else if (score > 0 && score === bestScore) tie = true;
  });
  return best && !tie ? best : null;
};

const parseBool = (segment) => {
  if (segment.some((w) => NO.has(w))) return false;
  return true;
};

const parseText = (segment) => {
  const out = [...segment];
  while (out.length && TRAIL.has(out[out.length - 1])) out.pop();
  return out.join(' ').trim() || null;
};

// موقعیت همه‌ی نام‌های خانه‌ها در جمله؛ نام بلندتر (مثل «کیلومتر پایان») بر نام کوتاه‌تر («کیلومتر») مقدم است
const findLabels = (ws, fields) => {
  const hits = [];
  fields.forEach((field) => {
    (field.labels ?? []).forEach((label) => {
      const lw = words(label);
      if (!lw.length) return;
      for (let i = 0; i + lw.length <= ws.length; i += 1) {
        if (lw.every((w, k) => ws[i + k] === w)) hits.push({ field, start: i, end: i + lw.length });
      }
    });
  });
  hits.sort((a, b) => a.start - b.start || (b.end - b.start) - (a.end - a.start));
  const taken = [];
  const used = new Set();
  hits.forEach((hit) => {
    if (used.has(hit.field.name)) return;
    if (taken.some((t) => hit.start < t.end && t.start < hit.end)) return;
    taken.push(hit);
    used.add(hit.field.name);
  });
  return taken.sort((a, b) => a.start - b.start);
};

const NUMERIC = new Set(['number', 'km', 'money']);

// شماره پلاک خودروی تازه («پلاک ۱۲ب۳۴۵ ایران ۶۷»، «دوازده ب سیصد و چهل و پنج ایران شصت و هفت»، "12B345-67")
// ⇒ همان قالب فرم خودرو: 12ب345-67. حرف لاتین تایپ‌شده به حرف پلاک فارسی برگردانده می‌شود.
const LATIN_PLATE_LETTERS = { b: 'ب', p: 'پ', t: 'ت', j: 'ج', d: 'د', z: 'ز', s: 'س', q: 'ق', k: 'ک', g: 'گ', l: 'ل', m: 'م', n: 'ن', v: 'و', h: 'ه', y: 'ی', a: 'الف', e: 'ع' };
const plateLetter = (word) => {
  const w = String(word ?? '');
  if (/^[a-z]$/i.test(w)) return LATIN_PLATE_LETTERS[w.toLowerCase()] ?? null;
  if (w === 'الف' || w === 'معلولین' || /^[؀-ۿ]$/.test(w)) return w;
  return null;
};
export const parsePlateNumber = (segment) => {
  const joined = segment.join(' ');
  const direct = /(\d{2})\s*([^\d\s-]+)\s*(\d{3})\s*(?:-|ایران|iran)?\s*(\d{2})(?!\d)/i.exec(joined);
  if (direct) {
    const letter = plateLetter(direct[2]);
    if (letter) return `${direct[1]}${letter}${direct[3]}-${direct[4]}`;
  }
  const tokens = tokenize(joined).filter((t) => !['ایران', 'iran', '-'].includes(t.word));
  for (let i = 0; i + 3 < tokens.length; i += 1) {
    const [a, b, c, d] = tokens.slice(i, i + 4);
    const letter = plateLetter(b.word);
    if (a.number >= 10 && a.number <= 99 && letter && c.number >= 100 && c.number <= 999 && d.number >= 10 && d.number <= 99) {
      return `${a.number}${letter}${c.number}-${d.number}`;
    }
  }
  return null;
};

/**
 * @param {string} text جمله‌ی گفته‌شده یا نوشته‌شده
 * @param {{ fields: Array }} spec شرح خانه‌های فرم
 * @param {Record<string, Array<{value:any,label:string}>>} optionLists فهرست‌های گزینه (خودروها، راننده‌ها…)
 * @returns {{ values: Record<string, any>, filled: Array<{name:string,label:string,display:string}>, unread: string[] }}
 */
// کدهای لاتین‌ـعددی (شاسی NAAM11CA8KK123456، مدل P640، سایز 205/60R15) نباید از هم جدا شوند
const CODE_TOKEN = /[^\s،,؛;«»()]*(?:[A-Za-z][^\s،,؛;«»()]*[0-9۰-۹]|[0-9۰-۹][^\s،,؛;«»()]*[A-Za-z])[^\s،,؛;«»()]*/g;
const UNIT_TOKEN = /^[0-9۰-۹]+([.,/][0-9۰-۹]+)?(km|kg|l|lit|k|m)$/i;
const placeholder = (i) => `qzxcode${String.fromCharCode(97 + (i % 26)).repeat(Math.floor(i / 26) + 1)}`;

const protectCodes = (text) => {
  const codes = [];
  const out = text.replace(CODE_TOKEN, (token) => {
    if (UNIT_TOKEN.test(token) || /@/.test(token)) return token;
    codes.push(toLatinDigits(token.replace(/[.]+$/, '')));
    return ` ${placeholder(codes.length - 1)} `;
  });
  return { out, codes };
};

// تاریخ نمایش: انگلیسی میلادی، فارسی شمسی (همان تقویم فعال برنامه)
export const formatDisplayDate = (value, language = 'fa') => (language === 'en'
  ? value.toISOString().slice(0, 10)
  : moment(value).locale('fa').format('YYYY/MM/DD'));

export const parseFormText = (text, spec, optionLists = {}, { translate = (x) => x, now = new Date(), language = 'fa' } = {}) => {
  const { out: protectedText, codes } = protectCodes(prep(text));
  const orig = normalizeSpeech(protectedText).map((w) => {
    const index = codes.findIndex((_, i) => placeholder(i) === w);
    return index >= 0 ? codes[index] : w;
  });
  const ws = orig.map(lower);
  const hits = findLabels(ws, spec.fields);
  const segments = hits.map((hit, i) => ({ ...hit, from: hit.end, to: hits[i + 1]?.start ?? ws.length }));

  // «صد و بیست هزار کیلومتر»: عدد پیش از نام خانه‌ی عددی که بعدش عددی نیامده
  // از آخر جمله: «هر ده هزار کیلومتر یا هر صد و هشتاد روز» ⇒ هر عدد به نام بعدی خودش
  [...segments.keys()].reverse().forEach((i) => {
    const seg = segments[i];
    if (!NUMERIC.has(seg.field.type)) return;
    if (numbersOf(ws.slice(seg.from, seg.to)).length) return;
    const prevEnd = seg.start;
    const prevStart = i > 0 ? segments[i - 1].from : 0;
    let k = prevEnd;
    while (k > prevStart && (/\d/.test(ws[k - 1]) || tokenize(ws[k - 1])[0]?.number !== undefined || ws[k - 1] === 'و')) k -= 1;
    while (k < prevEnd && ws[k] === 'و') k += 1;
    if (k < prevEnd) {
      seg.borrowed = ws.slice(k, prevEnd);
      if (i > 0) segments[i - 1].to = Math.min(segments[i - 1].to, k);
    }
  });

  const values = {};
  const filled = [];
  const unread = [];
  segments.forEach((seg) => {
    const { field } = seg;
    // تاریخ: خود نام هم جزو مقدار است («امروز»، «دیروز» به‌عنوان نام خانه)
    let segment = seg.borrowed ?? ws.slice(field.type === 'date' || field.type === 'bool' ? seg.start : seg.from, seg.to);
    let skip = 0;
    while (segment.length && LEAD.has(segment[0])) {
      segment = segment.slice(1);
      skip += 1;
    }
    const options = Array.isArray(field.options) ? field.options : optionLists[field.options] ?? [];
    let value = null;
    let display = null;
    switch (field.type) {
      case 'number': {
        const n = firstNumber(segment);
        if (n) value = String(n.number);
        break;
      }
      case 'km': {
        const n = firstNumber(segment);
        if (n) value = String(Math.round(n.number));
        break;
      }
      case 'money': {
        const n = parseMoney(segment);
        if (n !== null) value = String(n);
        break;
      }
      case 'digits': {
        const d = spokenDigits(segment) || digitsOf(segment.join(''));
        if (d) value = d;
        break;
      }
      case 'date': {
        value = parseDate(segment, now);
        if (value) display = formatDisplayDate(value, language);
        break;
      }
      case 'time':
        value = parseTime(segment);
        break;
      case 'platenumber':
        value = parsePlateNumber(orig.slice(seg.from, seg.to));
        break;
      case 'plate': {
        const option = parsePlate(segment, options);
        if (option) {
          value = option.value;
          display = option.label;
        }
        break;
      }
      case 'choice': {
        // نام گزینه گاهی با نام خانه شروع می‌شود («مرکز معاینه فنی شماره ۳»، «تعمیرگاه نگین»)
        const option = parseChoice(segment, options, translate)
          ?? (seg.borrowed ? null : parseChoice(ws.slice(seg.start, seg.to), options, translate, { partial: false }));
        if (option) {
          value = option.value;
          display = translate(option.label);
        }
        break;
      }
      case 'bool':
        value = parseBool(segment);
        display = translate(value ? 'بله' : 'خیر');
        break;
      case 'email': {
        const match = String(text).match(/[^\s@،,]+@[^\s@،,]+\.[a-z]{2,}/i);
        if (match) value = match[0];
        break;
      }
      default:
        // متن آزاد با همان حروف بزرگ/کوچک جمله
        value = parseText(seg.borrowed ? segment : orig.slice(seg.from + skip, seg.to));
    }
    if (value === null || value === undefined || value === '') {
      unread.push(field.label);
      return;
    }
    values[field.name] = value;
    filled.push({ name: field.name, label: field.label, display: display ?? String(value) });
  });

  // خانه‌ی گزینه‌ای با scan: اگر نامش گفته نشد، خود گزینه در جمله جستجو می‌شود («بنزین زدم»، «قبول شد»)
  const labelled = new Set(segments.map((seg) => seg.field.name));
  spec.fields.filter((field) => field.scan && !labelled.has(field.name)).forEach((field) => {
    const options = Array.isArray(field.options) ? field.options : optionLists[field.options] ?? [];
    const option = parseChoice(ws, options, translate, { partial: false });
    if (!option) return;
    values[field.name] = option.value;
    filled.push({ name: field.name, label: field.label, display: translate(option.label) });
  });

  return { values, filled, unread };
};

// تبدیل فهرست‌های فرم به { value, label } برای تجزیه‌گر
export const toOptions = (list, valueKey = 'id', label = (item) => item.label ?? item.name ?? item.title) =>
  (list ?? []).map((item) => ({ value: item[valueKey], label: String(typeof label === 'function' ? label(item) ?? '' : item[label] ?? '') }));
