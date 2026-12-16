// ✅ برداشت فیلدهای سوخت‌گیری از جمله‌ی گفتاری فارسی (خروجی تبدیل گفتار به متن)، کاملاً در گوشی و قطعی.
// نمونه: «چهل و پنج لیتر گازوئیل زدم لیتری سه هزار تومان کیلومتر صد و بیست هزار و پانصد باک پر شد جایگاه آزادی»
// ارقام فارسی/عربی/لاتین و عدد با حروف (تا میلیارد، «و نیم») پشتیبانی می‌شود. ریال به تومان تبدیل می‌شود.
// ✅ مبلغ همیشه به تومانِ دقیق برداشت می‌شود (نه با ضریب نمایش): راننده ممکن است با هر ضریبی بگوید —
// «سه هزار تومان»، «لیتری سه تومن» (محاوره‌ای = سه هزار)، «یک و نیم میلیون»، «دو میلیون و نیم»، «سی هزار ریال».
// هر چیزی که برداشت نشود خالی می‌ماند؛ راننده همیشه فرم را پیش از ثبت می‌بیند.

const DIGITS = { '۰': '0', '۱': '1', '۲': '2', '۳': '3', '۴': '4', '۵': '5', '۶': '6', '۷': '7', '۸': '8', '۹': '9',
  '٠': '0', '١': '1', '٢': '2', '٣': '3', '٤': '4', '٥': '5', '٦': '6', '٧': '7', '٨': '8', '٩': '9' };

const WORDS = {
  صفر: 0, یک: 1, یه: 1, دو: 2, سه: 3, چهار: 4, پنج: 5, شش: 6, شیش: 6, هفت: 7, هشت: 8, نه: 9,
  ده: 10, یازده: 11, دوازده: 12, سیزده: 13, چهارده: 14, پانزده: 15, پونزده: 15, شانزده: 16, شونزده: 16,
  هفده: 17, هیفده: 17, هجده: 18, هیجده: 18, نوزده: 19,
  بیست: 20, سی: 30, چهل: 40, پنجاه: 50, شصت: 60, هفتاد: 70, هشتاد: 80, نود: 90,
  صد: 100, یکصد: 100, دویست: 200, سیصد: 300, چهارصد: 400, پانصد: 500, پونصد: 500, ششصد: 600,
  هفتصد: 700, هشتصد: 800, نهصد: 900,
};
const SCALES = { هزار: 1000, هزاری: 1000, هزارتومن: 1000, میلیون: 1000000, ملیون: 1000000, میلیونی: 1000000, میلیارد: 1000000000, ملیارد: 1000000000 };
const HALF = 'نیم';

const LITER = new Set(['لیتر', 'لیتره', 'لیترو', 'لیتر،']);
const PRICE_MARKERS = new Set(['لیتری', 'فی', 'قیمت', 'نرخ', 'قیمتش', 'نرخش']);
const TOTAL_MARKERS = new Set(['جمع', 'کل', 'مبلغ', 'پرداخت', 'پرداختی', 'جمعا', 'جمعاً', 'مجموع']);
const KM_MARKERS = new Set(['کیلومتر', 'کیلومترشمار', 'کارکرد', 'کیلومتری', 'کیلومترش']);
const INVOICE_MARKERS = new Set(['فاکتور', 'رسید', 'قبض']);
const CURRENCY = {
  تومان: 1, تومن: 1, تومانی: 1, تومنی: 1, تومانه: 1, تومنه: 1, تومنش: 1, تومانش: 1,
  ریال: 0.1, ریالی: 0.1, ریاله: 0.1,
};
// قیمت هر لیتر کمتر از این ⇒ عدد محاوره‌ای به هزار تومان گفته شده («لیتری سه تومن» = ۳٬۰۰۰ تومان)
export const MIN_PLAUSIBLE_PRICE_PER_LITER = 100;
const STATION_MARKERS = new Set(['جایگاه', 'پمپ']);

export const normalizeSpeech = (text) => String(text ?? '')
  .replace(/[۰-۹٠-٩]/g, (d) => DIGITS[d])
  .replace(/ي/g, 'ی')
  .replace(/ك/g, 'ک')
  .replace(/‌/g, ' ')
  .replace(/(\d)[٫/.](\d)/g, '$1.$2')
  .replace(/(\d)[,٬](?=\d{3}\b)/g, '$1')
  .replace(/(\d)([^\d\s.])/g, '$1 $2')
  .replace(/([^\d\s.])(\d)/g, '$1 $2')
  .replace(/کیلو\s+متر/g, 'کیلومتر')
  .replace(/[،؛,;:!?؟()«»"]/g, ' ')
  .replace(/(^|\s)\.(\s|$)/g, ' ')
  .trim()
  .split(/\s+/)
  .filter(Boolean);

const isDigitToken = (token) => /^\d+(\.\d+)?$/.test(token);
const isNumberWord = (token) => token in WORDS || token in SCALES;

// عدد با حروف/ارقام ⇒ توکن عددی. «و» فقط بین دو بخش عدد جزو عدد است.
export const tokenize = (text) => {
  const raw = normalizeSpeech(text);
  const out = [];
  let i = 0;
  while (i < raw.length) {
    const token = raw[i];
    if (!isDigitToken(token) && !isNumberWord(token)) {
      out.push({ word: token });
      i += 1;
      continue;
    }

    let total = 0;
    let current = 0;
    let digitsOnly = '';
    let lastScale = 0;
    let j = i;
    const add = (part) => {
      if (isDigitToken(part)) {
        current += Number(part);
        digitsOnly += part;
      } else if (part in SCALES) {
        total += (current || 1) * SCALES[part];
        current = 0;
        digitsOnly = null;
        lastScale = SCALES[part];
      } else if (part === HALF) {
        // «دو میلیون و نیم» = ۲٫۵ میلیون؛ «چهل و نیم» = ۴۰٫۵
        if (current === 0 && lastScale) total += lastScale / 2;
        else current += 0.5;
        digitsOnly = null;
      } else if (part === 'صد' && current > 0 && current < 10) {
        current *= 100;
        digitsOnly = null;
      } else {
        current += WORDS[part];
        digitsOnly = null;
      }
    };

    add(token);
    j += 1;
    while (j < raw.length) {
      const next = raw[j];
      if (next in SCALES || (next === 'صد' && current > 0 && current < 10)) {
        add(next);
        j += 1;
      } else if (next === 'و' && j + 1 < raw.length
        && (isNumberWord(raw[j + 1]) || raw[j + 1] === HALF || isDigitToken(raw[j + 1]))) {
        add(raw[j + 1]);
        j += 2;
      } else {
        break;
      }
    }
    out.push({ number: total + current, raw: digitsOnly, scaled: lastScale > 0 });
    i = j;
  }
  return out;
};

const previousWords = (tokens, index, count = 3) => {
  const words = [];
  for (let k = index - 1; k >= 0 && words.length < count; k -= 1) {
    if (tokens[k].number !== undefined) break;
    words.push(tokens[k].word);
  }
  return words;
};

const round2 = (value) => Math.round(value * 100) / 100;

export const parseFuelSpeech = (text) => {
  const tokens = tokenize(text);
  const result = {};
  const unmatched = [];
  const moneyScaled = {};
  let bareTotal = false;

  tokens.forEach((token, index) => {
    if (token.number === undefined) return;
    const value = token.number;
    const next = tokens[index + 1]?.word;
    const prev = previousWords(tokens, index);
    const currency = next in CURRENCY ? CURRENCY[next] : null;
    const money = (amount) => Math.round(amount * (currency ?? 1));
    if (currency !== null || prev.some((w) => PRICE_MARKERS.has(w) || TOTAL_MARKERS.has(w))) moneyScaled[index] = token.scaled;
    const perLiter = prev.some((w) => PRICE_MARKERS.has(w)) || (prev[0] === 'لیتر' && prev[1] === 'هر');

    if (prev.some((w) => TOTAL_MARKERS.has(w))) result.totalCost ??= money(value);
    else if (perLiter) result.unitPrice ??= money(value);
    else if (LITER.has(next)) result.fuelAmount ??= round2(value);
    else if (prev.some((w) => INVOICE_MARKERS.has(w))) result.invoiceNumber ??= token.raw ?? String(value);
    else if (KM_MARKERS.has(next) || prev.slice(0, 2).some((w) => KM_MARKERS.has(w))) result.odometerKM ??= Math.round(value);
    else if (currency !== null && result.totalCost === undefined) {
      result.totalCost = money(value);
      bareTotal = true;   // مبلغ بدون «جمع/کل/لیتری»: ممکن است قیمت هر لیتر باشد
    }
    else unmatched.push(value);
  });

  // ✅ عدد کوچک بدون «هزار/میلیون» برای مبلغ ⇒ محاوره‌ای به هزار تومان («لیتری سه تومن»، «نود تومن دادم» برای ۳۰ لیتر)
  const anyScale = Object.values(moneyScaled).some(Boolean);
  if (!anyScale && result.unitPrice > 0 && result.unitPrice < MIN_PLAUSIBLE_PRICE_PER_LITER) {
    result.unitPrice *= 1000;
    result.assumedThousands = true;
  }
  if (result.totalCost > 0 && result.fuelAmount) {
    const perLiter = result.totalCost / result.fuelAmount;
    if (perLiter < MIN_PLAUSIBLE_PRICE_PER_LITER) {
      if (bareTotal && result.unitPrice === undefined && result.totalCost >= MIN_PLAUSIBLE_PRICE_PER_LITER) {
        // «۴۰ لیتر ۳۰۰۰ تومان» ⇒ قیمت هر لیتر، نه جمع
        result.unitPrice = result.totalCost;
        delete result.totalCost;
      } else if (!anyScale) {
        // «سی لیتر نود تومن دادم» ⇒ نود هزار تومان
        result.totalCost *= 1000;
        result.assumedThousands = true;
      }
    }
  } else if (!anyScale && result.totalCost > 0 && result.totalCost < MIN_PLAUSIBLE_PRICE_PER_LITER) {
    result.totalCost *= 1000;
    result.assumedThousands = true;
  }

  if (result.unitPrice === undefined && result.totalCost && result.fuelAmount) {
    result.unitPrice = Math.round(result.totalCost / result.fuelAmount);
  }

  const words = tokens.map((t) => t.word);
  const tank = words.findIndex((w) => w === 'باک');
  if (words.includes('فول') || (tank >= 0 && words.slice(tank + 1, tank + 4).some((w) => w === 'پر' || w === 'فول'))) {
    result.fullTank = true;
  }

  const station = words.findIndex((w) => STATION_MARKERS.has(w));
  if (station >= 0) {
    const name = [];
    let k = station + 1;
    if (words[station] === 'پمپ' && words[k] === 'بنزین') k += 1;
    for (; k < tokens.length && name.length < 3; k += 1) {
      const w = tokens[k].word;
      if (!w || w === 'و' || KM_MARKERS.has(w) || LITER.has(w) || PRICE_MARKERS.has(w) || TOTAL_MARKERS.has(w)
        || INVOICE_MARKERS.has(w) || w in CURRENCY || w === 'باک') break;
      name.push(w);
    }
    if (name.length) result.fuelStationName = `${words[station] === 'پمپ' ? 'پمپ بنزین' : 'جایگاه'} ${name.join(' ')}`;
  }

  return { ...result, unmatched };
};

// تعداد فیلدهایی که از گفتار پر شد (برای پیام به راننده)
export const countParsedFields = (parsed) =>
  ['fuelAmount', 'unitPrice', 'odometerKM', 'fullTank', 'invoiceNumber', 'fuelStationName']
    .filter((key) => parsed[key] !== undefined).length;
