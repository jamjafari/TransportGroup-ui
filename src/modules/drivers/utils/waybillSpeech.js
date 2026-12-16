// ✅ برداشت پاسخ‌های گفتاری راننده در «گفتگوی بارنامه» (یک سؤال، یک پاسخ)، کاملاً در گوشی و قطعی.
// همان عددخوانی سوخت‌گیری (ارقام فارسی/لاتین و عدد با حروف تا میلیون) استفاده می‌شود.
import { normalizeSpeech, tokenize } from './fuelSpeech';

const NONE_WORDS = ['ندارد', 'نداره', 'نداریم', 'هیچی', 'هیچ', 'بعدی', 'رد', 'نمیدونم', 'نمی دونم', 'نمی‌دانم'];

const clean = (text) =>
  String(text ?? '')
    .replace(/[.،,؛;!?؟«»"]+$/g, '')
    .replace(/\s+/g, ' ')
    .trim();

// «ندارد» / «بعدی» ⇐ این سؤال خالی می‌ماند
export const isNoAnswer = (text) => {
  const value = clean(text).replace(/‌/g, ' ');
  return !value || NONE_WORDS.some((w) => value === w || value.startsWith(`${w} `));
};

const numbers = (text) => tokenize(text).filter((t) => t.number !== undefined);
const words = (text) => normalizeSpeech(text);

// متن آزاد (نام فرستنده، کالا، مبدأ…)
export const parseText = (text) => (isNoAnswer(text) ? '' : clean(text));

// شماره‌ی بارنامه/تلفن: رقم‌ها پشت سر هم («چهار پنج هشت ۲۱۷۳» ⇐ 4582173)
export const parseIdentifier = (text) => {
  if (isNoAnswer(text)) return '';
  const parts = numbers(text).map((t) => (t.raw != null ? t.raw : String(t.number)));
  return parts.join('').replace(/\.\d+$/, '');
};

// عدد ساده (تعداد بسته)
export const parseCount = (text) => {
  if (isNoAnswer(text)) return '';
  const first = numbers(text)[0];
  return first && Number.isInteger(first.number) && first.number > 0 ? String(first.number) : '';
};

// وزن ⇐ کیلوگرم («بیست و چهار تن» ⇐ 24000، «۸۵۰۰ کیلو» ⇐ 8500)
export const parseWeightKg = (text) => {
  if (isNoAnswer(text)) return '';
  const first = numbers(text)[0];
  if (!first || !(first.number > 0)) return '';
  const tons = words(text).some((w) => w === 'تن' || w === 'تنی');
  const kg = tons ? first.number * 1000 : first.number;
  return String(Math.round(kg * 100) / 100);
};

// مبلغ ⇐ تومانِ دقیق، با هر ضریبی که گفته شود («نه میلیون و پانصد هزار تومان»، «دو میلیون و نیم»، «۲۵۰۰ هزار»؛ ریال ÷ ۱۰).
// عدد کوچک‌تر از ۱۰۰۰ بدون «هزار/میلیون» ⇒ محاوره‌ای به هزار تومان («پونصد تومن» = ۵۰۰٬۰۰۰)
export const parseAmountToman = (text) => {
  if (isNoAnswer(text)) return '';
  const all = numbers(text);
  if (all.length === 0) return '';
  const best = all.reduce((max, t) => (t.number > (max?.number ?? 0) ? t : max), null);
  if (!best || !(best.number > 0)) return '';
  const rial = words(text).some((w) => w === 'ریال' || w === 'ریالی' || w === 'ریاله');
  let value = rial ? best.number / 10 : best.number;
  if (!best.scaled && value < 1000) value *= 1000;
  return String(Math.round(value));
};

// پرسش‌های گفتگو به ترتیب. kind ⇐ تابع برداشت پاسخ
export const WAYBILL_QUESTIONS = [
  { key: 'waybillNumber', question: 'شماره‌ی بارنامه را بگویید.', kind: 'identifier', required: true },
  { key: 'senderName', question: 'فرستنده‌ی بار کیست؟', kind: 'text' },
  { key: 'receiverName', question: 'گیرنده‌ی بار کیست؟', kind: 'text' },
  { key: 'origin', question: 'بار از کجا بارگیری شده؟ (مبدأ)', kind: 'text' },
  { key: 'destination', question: 'مقصد بار کجاست؟', kind: 'text' },
  { key: 'cargoType', question: 'چه باری حمل می‌کنید؟ (نوع کالا)', kind: 'text' },
  { key: 'weightKg', question: 'وزن بار چقدر است؟ (کیلوگرم یا تن)', kind: 'weight' },
  { key: 'packageCount', question: 'چند بسته است؟ اگر بسته ندارد بگویید «ندارد».', kind: 'count' },
  { key: 'freightAmount', question: 'کرایه چقدر است؟ (تومان)', kind: 'amount' },
];

const PARSERS = {
  identifier: parseIdentifier,
  text: parseText,
  count: parseCount,
  weight: parseWeightKg,
  amount: parseAmountToman,
};

export const parseAnswer = (kind, text) => (PARSERS[kind] ?? parseText)(text);
