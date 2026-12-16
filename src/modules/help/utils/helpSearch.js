// ✅ جستجو و فیلتر موضوعات راهنما — بدون وابستگی به React تا تست‌پذیر باشد.

// یکسان‌سازی متن برای جستجو: ی/ک عربی، نیم‌فاصله، اعراب، ارقام فارسی و حروف بزرگ
const DIGITS = { '۰': '0', '۱': '1', '۲': '2', '۳': '3', '۴': '4', '۵': '5', '۶': '6', '۷': '7', '۸': '8', '۹': '9' };

export const normalize = (text) =>
  String(text ?? '')
    .toLowerCase()
    .replace(/[يى]/g, 'ی')
    .replace(/ك/g, 'ک')
    .replace(/[أإآ]/g, 'ا')
    .replace(/ة/g, 'ه')
    .replace(/[ً-ٰٟ]/g, '')
    .replace(/[۰-۹]/g, (d) => DIGITS[d])
    .replace(/[‌‏‎]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

const pick = (value, lang) => (value && typeof value === 'object' ? value[lang] ?? '' : value ?? '');

// هر دو زبان را ایندکس می‌کنیم تا کاربر بتواند با هر کدام جستجو کند
const both = (value) => (value && typeof value === 'object' ? [value.fa, value.en] : [value]);

export const topicText = (topic) => {
  const parts = [...both(topic.title), ...both(topic.summary)];
  for (const section of topic.sections ?? []) {
    parts.push(...both(section.title));
    for (const item of section.items ?? []) parts.push(...both(item.label), ...both(item.text));
  }
  parts.push(...(topic.keywords?.fa ?? []), ...(topic.keywords?.en ?? []));
  return normalize(parts.filter(Boolean).join(' '));
};

// امتیاز: تطابق در عنوان بیشترین وزن را دارد؛ همه‌ی کلمات جستجو باید پیدا شوند
export const scoreTopic = (topic, query, lang) => {
  const words = normalize(query).split(' ').filter(Boolean);
  if (words.length === 0) return 1;
  const title = normalize(`${pick(topic.title, 'fa')} ${pick(topic.title, 'en')}`);
  const full = topic._text ?? topicText(topic);
  let score = 0;
  for (const word of words) {
    if (!full.includes(word)) return 0;
    score += title.includes(word) ? 10 : 1;
  }
  if (normalize(pick(topic.title, lang)).startsWith(normalize(query))) score += 5;
  return score;
};

export const searchTopics = (topics, query, lang) =>
  topics
    .map((topic) => ({ topic, score: scoreTopic(topic, query, lang) }))
    .filter((entry) => entry.score > 0)
    .sort((a, b) => b.score - a.score)
    .map((entry) => entry.topic);

// موضوعاتی که کاربر اجازه‌ی دیدن صفحه‌شان را ندارد، نمایش داده نمی‌شوند (همان قاعده‌ی منو)
export const filterTopicsByAccess = (topics, can, isFeatureEnabled = () => true) =>
  topics.filter(
    (topic) =>
      (!topic.feature || isFeatureEnabled(topic.feature)) &&
      (!topic.permission || can(topic.permission)),
  );

const pathToRegex = (pattern) =>
  new RegExp(`^${pattern.replace(/[.*+?^${}()|[\]\\]/g, '\\$&').replace(/:[^/]+/g, '[^/]+')}/?$`, 'i');

// موضوع صفحه‌ی فعلی برای دکمه‌ی «؟» نوار بالا
export const findTopicForPath = (topics, pathname) =>
  topics.find((topic) => (topic.paths ?? []).some((p) => pathToRegex(p).test(pathname))) ?? null;

// برجسته‌سازی: بازه‌های متن که با کلمات جستجو تطابق دارند
export const highlightRanges = (text, query) => {
  const words = normalize(query).split(' ').filter((w) => w.length > 1);
  if (!text || words.length === 0) return [];
  // نگاشت حرف‌به‌حرف (طول ثابت) تا ایندکس‌ها با متن اصلی یکی بمانند
  const lower = Array.from(String(text), (ch) => (normalize(ch) || ' ')).join('');
  const ranges = [];
  for (const word of words) {
    let index = lower.indexOf(word);
    while (index !== -1) {
      ranges.push([index, index + word.length]);
      index = lower.indexOf(word, index + word.length);
    }
  }
  return ranges.sort((a, b) => a[0] - b[0]);
};
