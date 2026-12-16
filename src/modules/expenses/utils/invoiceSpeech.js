// ✅ برداشت ریز اقلام فاکتور خرید از گفتار یا متن چت فارسی/انگلیسی — کاملاً در مرورگر و قطعی (بدون هزینه‌ی هوش مصنوعی).
// نمونه: «فاکتور شماره ۴۵۲؛ دو تا فیلتر روغن هر کدوم سیصد و پنجاه هزار تومن، لنت ترمز جلو یک میلیون و دویست، اجرت پانصد تومن»
// - ردیف‌ها با «،» / «؛» / خط تازه / «بعدی» / «و» پیش از عدد + واحد شمارش («و یک دست لنت») جدا می‌شوند.
// - تعداد: عدد پیش از «تا / عدد / دست / جفت / حلقه / لیتر / ...» (پیش‌فرض ۱).
// - قیمت: «هر کدام / عددی / فی / قیمت واحد ...» ⇒ قیمت واحد؛ «جمعاً / کلاً / مجموع ...» یا مبلغ بدون نشانه ⇒ جمع ردیف.
//   مبلغ همیشه تومانِ دقیق است با هر ضریبی: «سیصد و پنجاه هزار»، «یک و نیم میلیون»، «یک میلیون و دویست» (= ۱٬۲۰۰٬۰۰۰)،
//   «سیصد تومن» محاوره‌ای (= ۳۰۰ هزار)، ریال ÷ ۱۰. اپراتور همیشه جدول را پیش از ذخیره می‌بیند و اصلاح می‌کند.
import { tokenize } from '@/modules/drivers/utils/fuelSpeech';

export const ITEM_CATEGORIES = [
  { value: 'EnginePart', label: 'قطعات موتوری' },
  { value: 'Accessory', label: 'لوازم جانبی و متعلقات' },
  { value: 'Lubricant', label: 'روغن، فیلتر و مایعات' },
  { value: 'Brake', label: 'ترمز، جلوبندی و تعلیق' },
  { value: 'Electrical', label: 'برق و باتری' },
  { value: 'Body', label: 'بدنه و تزئینات' },
  { value: 'Tire', label: 'لاستیک' },
  { value: 'Labor', label: 'اجرت و دستمزد' },
  { value: 'Other', label: 'سایر' },
];

export const categoryLabel = (value) => ITEM_CATEGORIES.find((c) => c.value === value)?.label ?? 'سایر';

const CATEGORY_WORDS = [
  ['Labor', ['اجرت', 'دستمزد', 'سرویس کاری', 'نصب', 'تعمیر', 'تراشکاری', 'صافکاری', 'نقاشی', 'labor', 'labour', 'service fee']],
  ['Lubricant', ['روغن', 'فیلتر', 'ضدیخ', 'ضد یخ', 'گریس', 'واسکازین', 'مایع', 'آب رادیات', 'oil', 'filter', 'coolant']],
  ['Brake', ['لنت', 'دیسک', 'کاسه', 'ترمز', 'کمک فنر', 'کمک', 'فنر', 'سیبک', 'طبق', 'بلبرینگ', 'بوش', 'جلوبندی', 'brake', 'shock']],
  ['Electrical', ['باتری', 'لامپ', 'دینام', 'استارت', 'سیم', 'فیوز', 'رله', 'شمع', 'کوئل', 'سنسور', 'چراغ', 'battery', 'bulb', 'sensor', 'spark']],
  ['Tire', ['لاستیک', 'تایر', 'رینگ', 'تیوب', 'tire', 'tyre']],
  ['EnginePart', ['پیستون', 'رینگ موتور', 'واشر', 'سرسیلندر', 'تسمه', 'تایم', 'پمپ', 'واتر پمپ', 'کلاچ', 'دیسک و صفحه', 'انژکتور', 'میل لنگ', 'سوپاپ', 'یاتاقان', 'رادیاتور', 'گیربکس', 'موتور', 'piston', 'gasket', 'belt', 'pump', 'clutch', 'injector', 'engine']],
  ['Body', ['گلگیر', 'سپر', 'آینه', 'شیشه', 'درب', 'دستگیره', 'برف پاک کن', 'برفپاک کن', 'bumper', 'mirror', 'wiper']],
  ['Accessory', ['کفپوش', 'روکش', 'ضبط', 'دوربین', 'جک', 'زاپاس', 'کپسول', 'جعبه کمک', 'چادر', 'بکسل', 'زنجیر', 'لوازم', 'mat', 'cover', 'camera', 'jack', 'extinguisher']],
];

export const guessCategory = (name) => {
  const text = ` ${String(name ?? '').toLowerCase()} `;
  for (const [category, words] of CATEGORY_WORDS) {
    if (words.some((w) => text.includes(w))) return category;
  }
  return 'Other';
};

const UNITS = {
  تا: null, عدد: 'عدد', دونه: 'عدد', دانه: 'عدد', دست: 'دست', جفت: 'جفت', حلقه: 'حلقه', ست: 'ست', لیتر: 'لیتر',
  متر: 'متر', کیلو: 'کیلو', بسته: 'بسته', قوطی: 'قوطی', گالن: 'گالن', شیشه: 'شیشه', بشکه: 'بشکه', ساعت: 'ساعت',
  pcs: 'عدد', pc: 'عدد', x: null, pieces: 'عدد', piece: 'عدد', set: 'ست', pair: 'جفت', liters: 'لیتر', litres: 'لیتر',
};
const CURRENCY = {
  تومان: 1, تومن: 1, تومانی: 1, تومنی: 1, تومنه: 1, تومانه: 1, toman: 1, tomans: 1,
  ریال: 0.1, ریالی: 0.1, rial: 0.1, rials: 0.1,
};
const UNIT_PRICE_MARKERS = new Set(['کدام', 'کدوم', 'کدومش', 'عددی', 'دونه‌ای', 'دانه‌ای', 'دونه ای', 'فی', 'واحد', 'تایی', 'each', 'per']);
const TOTAL_MARKERS = new Set(['جمعا', 'جمعاً', 'جمع', 'کلا', 'کلاً', 'کل', 'مجموع', 'مجموعا', 'total', 'altogether']);
const PRICE_WORDS = new Set(['قیمت', 'به', 'مبلغ', 'هم', 'شد', 'شده', 'دادم', 'دادیم', 'خریدم', 'خریدیم', 'گرفتم', 'گرفتیم',
  'زدیم', 'زدم', 'عوض', 'کردیم', 'کردم', 'هر', 'price', 'for', 'at', 'cost', 'costs', 'paid', 'bought', 'and']);
const SCALE_WORDS = new Set(['هزار', 'هزاری', 'میلیون', 'ملیون', 'میلیونی', 'میلیارد', 'ملیارد', 'thousand', 'million', 'billion']);
const INVOICE_WORDS = new Set(['فاکتور', 'شماره', 'invoice', 'number', 'no']);
const SPLIT_WORDS = /(?:^|\s)(?:بعدی|بعدش|بعد|همچنین|ردیف\s+بعد|next|then)(?=\s|$)/g;

const EN_NUMBERS = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10, a: 1, an: 1 };
const EN_SCALE = { thousand: 'هزار', million: 'میلیون', billion: 'میلیارد' };

// «یک میلیون و دویست» = ۱٬۲۰۰٬۰۰۰ (محاوره‌ای)؛ «دو میلیون و سیصد هزار» دست نمی‌خورد
const colloquialRemainder = (text) => text.replace(
  /(میلیون|ملیون)\s+و\s+((?:(?:صد|یکصد|دویست|سیصد|چهارصد|پانصد|پونصد|ششصد|هفتصد|هشتصد|نهصد|بیست|سی|چهل|پنجاه|شصت|هفتاد|هشتاد|نود|ده|یازده|دوازده|پانزده|یک|دو|سه|چهار|پنج|شش|هفت|هشت|نه|\d{1,3})(?=\s|$)(?:\s+و\s+)?)+)(?!\s*(?:هزار|میلیون|ملیون))/g,
  (all, scale, rest) => `${scale} و ${rest.replace(/\s+و\s*$/, '').trim()} هزار `,
);

const englishToPersianNumbers = (text) => text
  .replace(/\b(\d+(?:\.\d+)?)\s*k\b/gi, '$1 هزار')
  .replace(/\b(\d+(?:\.\d+)?)\s*m\b/gi, '$1 میلیون')
  .replace(/\b(thousand|million|billion)\b/gi, (w) => EN_SCALE[w.toLowerCase()])
  .replace(/\b(one|two|three|four|five|six|seven|eight|nine|ten)\b/gi, (w) => String(EN_NUMBERS[w.toLowerCase()]));

// متن ⇒ ردیف‌های خام
export const splitSegments = (text) => {
  const prepared = englishToPersianNumbers(String(text ?? ''))
    .replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)))
    .replace(SPLIT_WORDS, '\n');
  const parts = prepared.split(/[\n،؛;]+|,(?!\d{3})/);
  // «… و دو تا لنت» / «… و یک دست …» ⇒ ردیف تازه
  const unitAlternation = Object.keys(UNITS).filter((u) => /^[؀-ۿ]+$/.test(u)).join('|');
  const numberWord = '(?:\\d+|یک|یه|دو|سه|چهار|پنج|شش|شیش|هفت|هشت|نه|ده|دوازده|بیست)';
  const andNewItem = new RegExp(`\\s+و\\s+(?=${numberWord}\\s+(?:${unitAlternation})(?:\\s|$))`, 'g');
  return parts.flatMap((p) => p.split(andNewItem)).map((p) => p.trim()).filter(Boolean);
};

const parseSegment = (segment) => {
  const tokens = tokenize(colloquialRemainder(segment));
  let quantity;
  let unit = null;
  let unitPrice;
  let total;
  let invoiceNumber;
  let assumedThousands = false;
  const nameWords = [];

  tokens.forEach((token, index) => {
    if (token.number === undefined) return;
    const next = tokens[index + 1]?.word;
    const prev = tokens[index - 1]?.word;
    const prev2 = tokens[index - 2]?.word;
    if (prev && INVOICE_WORDS.has(prev) && (prev2 === 'فاکتور' || prev === 'فاکتور' || prev2 === 'invoice' || prev === 'invoice')) {
      invoiceNumber = token.raw ?? String(token.number);
      token.used = true;
      if (next && INVOICE_WORDS.has(next)) tokens[index + 1].used = true;
      return;
    }
    if (next !== undefined && next in UNITS && quantity === undefined && !(next in CURRENCY)) {
      quantity = token.number;
      unit = UNITS[next];
      token.used = true;
      tokens[index + 1].used = true;
      return;
    }
    const currency = next in CURRENCY ? CURRENCY[next] : null;
    const back = [prev, prev2, tokens[index - 3]?.word].filter(Boolean);
    // نشانه‌ی قیمت واحد پیش یا پس از مبلغ («هر کدوم ۳۵۰ هزار» / «۳۵۰ هزار تومن هر کدوم» / "350k each")
    const ahead = [1, 2, 3].map((k) => tokens[index + k]).filter((t) => t && t.number === undefined).map((t) => t.word);
    const aheadStop = ahead.findIndex((w) => !(w in CURRENCY) && !UNIT_PRICE_MARKERS.has(w) && w !== 'هر');
    const near = aheadStop < 0 ? ahead : ahead.slice(0, aheadStop);
    const isUnitPrice = back.some((w) => UNIT_PRICE_MARKERS.has(w)) || near.some((w) => UNIT_PRICE_MARKERS.has(w))
      || (prev === 'هر' && next !== undefined && !(next in CURRENCY));
    const isTotal = back.some((w) => TOTAL_MARKERS.has(w));
    const looksLikeMoney = currency !== null || token.scaled || isUnitPrice || isTotal || back.includes('قیمت') || back.includes('مبلغ');
    if (!looksLikeMoney && quantity === undefined && index === 0 && tokens.length > 1) {
      // «۳ فیلتر …» ⇒ تعداد
      quantity = token.number;
      token.used = true;
      return;
    }
    if (!looksLikeMoney) return;
    let amount = token.number * (currency ?? 1);
    // «سیصد تومن» بدون هزار/میلیون ⇒ محاوره‌ای به هزار تومان
    if (!token.scaled && currency === 1 && amount < 1000) {
      amount *= 1000;
      assumedThousands = true;
    }
    amount = Math.round(amount);
    if (isUnitPrice && unitPrice === undefined) unitPrice = amount;
    else if (total === undefined) total = amount;
    token.used = true;
    if (currency !== null) tokens[index + 1].used = true;
  });

  tokens.forEach((token) => {
    if (token.used || token.number !== undefined) return;
    const w = token.word;
    if (w in CURRENCY || SCALE_WORDS.has(w) || UNIT_PRICE_MARKERS.has(w) || TOTAL_MARKERS.has(w) || PRICE_WORDS.has(w)
      || w === 'و' || w === 'هر' || w === 'یکی' || INVOICE_WORDS.has(w.toLowerCase())) return;
    nameWords.push(w);
  });
  // «و» آخر/اول نام حذف شود
  const name = nameWords.join(' ').replace(/^(و\s+)+|(\s+و)+$/g, '').trim();
  const qty = quantity && quantity > 0 ? quantity : 1;
  if (unitPrice === undefined && total !== undefined) unitPrice = Math.round(total / qty);
  return {
    name, quantity: qty, unit, unitPrice, invoiceNumber, assumedThousands,
    category: guessCategory(name),
  };
};

// متن کامل ⇒ { items, invoiceNumber, assumedThousands }
export const parseInvoiceText = (text) => {
  const items = [];
  let invoiceNumber;
  let assumedThousands = false;
  splitSegments(text).forEach((segment) => {
    const parsed = parseSegment(segment);
    invoiceNumber ??= parsed.invoiceNumber;
    if (!parsed.name && parsed.unitPrice === undefined) return;
    if (!parsed.name && parsed.invoiceNumber) return;
    assumedThousands ||= parsed.assumedThousands;
    items.push({
      name: parsed.name || '—',
      category: parsed.category,
      quantity: parsed.quantity,
      unit: parsed.unit ?? '',
      unitPrice: parsed.unitPrice ?? 0,
    });
  });
  return { items, invoiceNumber, assumedThousands };
};

// دستورهای چت: «حذف ردیف ۲»، «حذف آخری»، «پاک کن همه» ⇒ { type, index }
export const parseChatCommand = (text) => {
  const t = String(text ?? '').trim().replace(/[۰-۹]/g, (d) => String('۰۱۲۳۴۵۶۷۸۹'.indexOf(d)));
  if (/^(همه\s*(را|رو)?\s*پاک\s*کن|پاک\s*کردن\s*همه|پاک\s*کن\s*همه|clear(\s+all)?)$/i.test(t)) return { type: 'clear' };
  if (/^(حذف|پاک)\s*(کن)?\s*(ردیف)?\s*(آخری|آخر|last)$|^(remove|delete)\s+(the\s+)?last$/i.test(t)) return { type: 'removeLast' };
  const row = t.match(/^(?:حذف|پاک\s*کن|remove|delete)\s*(?:ردیف|row|line)?\s*(\d+)$/i);
  if (row) return { type: 'remove', index: Number(row[1]) - 1 };
  return null;
};

export const lineTotal = (item) => Math.round((Number(item.quantity) || 0) * (Number(item.unitPrice) || 0));
export const invoiceTotal = (items) => items.reduce((sum, item) => sum + lineTotal(item), 0);
