import { normalize, searchTopics } from '../utils/helpSearch';

// ✅ جمله‌ی گفتاری را به عبارت جستجو تبدیل می‌کند: کلمات پرسشی و پرکننده حذف می‌شوند.
// مثال: «چطور یک راننده جدید ثبت کنم؟» ← «راننده جدید ثبت»
const STOP_WORDS = new Set(
  [
    // فارسی
    'چطور', 'چطوری', 'چگونه', 'چی', 'چه', 'چیه', 'کجا', 'کجاست', 'کدام', 'کدوم', 'آیا', 'لطفا', 'لطفاً',
    'میخوام', 'می', 'خواهم', 'میخواهم', 'باید', 'بکنم', 'کنم', 'کنیم', 'میشه', 'میتونم', 'توانم',
    'را', 'رو', 'به', 'از', 'در', 'با', 'برای', 'که', 'این', 'اون', 'آن', 'یک', 'یه', 'و', 'هست', 'است',
    'من', 'ما', 'دکمه', 'گزینه', 'قسمت', 'بخش', 'راهنما', 'راهنمایی',
    // English
    'how', 'do', 'does', 'i', 'can', 'to', 'a', 'an', 'the', 'what', 'where', 'is', 'are', 'which',
    'please', 'want', 'need', 'my', 'me', 'of', 'for', 'in', 'on', 'button', 'help', 'with', 'should',
  ].map(normalize),
);

export const cleanVoiceQuery = (text) =>
  normalize(text)
    .replace(/[؟?!.,،؛;:«»"']/g, ' ')
    .split(' ')
    .filter((word) => word.length > 1 && !STOP_WORDS.has(word))
    .join(' ');

// اول همه‌ی کلمات باید پیدا شوند؛ اگر نتیجه‌ای نبود، موضوعاتی که بیشترین کلمه را دارند
export const searchByVoice = (topics, spoken, lang, limit = 5) => {
  const query = cleanVoiceQuery(spoken);
  if (!query) return { query, results: [], partial: false };

  const strict = searchTopics(topics, query, lang);
  if (strict.length) return { query, results: strict.slice(0, limit), partial: false };

  const words = query.split(' ');
  const loose = topics
    .map((topic) => ({ topic, hits: words.filter((w) => topic._text.includes(w)).length }))
    .filter((entry) => entry.hits > 0)
    .sort((a, b) => b.hits - a.hits)
    .slice(0, limit)
    .map((entry) => entry.topic);
  return { query, results: loose, partial: loose.length > 0 };
};
