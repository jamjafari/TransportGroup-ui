import { normalizeSpeech, tokenize } from '@/modules/drivers/utils/fuelSpeech';

// ✅ آماده‌سازی جمله برای مدل هوش مصنوعی (مدل‌های کوچک محلی در عدد با حروف و تاریخ نسبی خطا می‌کنند):
// «چهل لیتر» ⇒ «40 لیتر»، «صد و بیست هزار» ⇒ «120000»، «دیروز» ⇒ «دیروز (2026-12-12)».
// معنای جمله عوض نمی‌شود؛ فقط شکل عددها و تاریخ‌ها روشن‌تر می‌شود.
const RELATIVE = [
  [/^(امروز|today)$/i, 0],
  [/^(دیروز|yesterday)$/i, -1],
  [/^(پریروز)$/i, -2],
  [/^(فردا|tomorrow)$/i, 1],
];

const iso = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

export const prepareForAi = (text, now = new Date()) => {
  const source = String(text ?? '');
  // کدهای لاتین‌ـعددی و تاریخ‌های عددی همان‌طور می‌مانند؛ فقط واژه‌ها بررسی می‌شوند
  const tokens = tokenize(source);
  if (!tokens.length) return source;
  const out = tokens.map((t) => {
    if (t.number !== undefined) return String(t.number);
    const relative = RELATIVE.find(([rx]) => rx.test(t.word));
    if (relative) {
      const d = new Date(now.getFullYear(), now.getMonth(), now.getDate() + relative[1]);
      return `${t.word} (${iso(d)})`;
    }
    return t.word;
  });
  // اگر توکن‌سازی چیزی را حذف کرده باشد (مثلاً متن فقط علامت بود) متن اصلی فرستاده می‌شود
  return out.join(' ').trim() || normalizeSpeech(source).join(' ');
};
