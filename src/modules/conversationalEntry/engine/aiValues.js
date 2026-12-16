import { formatDisplayDate, parsePlateNumber } from './parseFormText';

// ✅ مقدارهای برگشتی موتور هوش مصنوعی (همه رشته؛ سرور پیش‌تر نوع و گزینه‌ها را بررسی کرده) ⇒ مقدار خانه‌های فرم
// خروجی هم‌شکل parseFormText: { values, filled, unread }
export const applyAiValues = (raw, spec, optionLists = {}, translate = (x) => x, language = 'fa') => {
  const values = {};
  const filled = [];
  spec.fields.forEach((field) => {
    const input = raw[field.name];
    if (input === undefined || input === null || String(input).trim() === '') return;
    const text = String(input).trim();
    let value = null;
    let display = null;
    switch (field.type) {
      case 'number':
      case 'km':
      case 'money': {
        const n = Number(text.replace(/,/g, ''));
        if (Number.isFinite(n)) value = String(field.type === 'number' ? n : Math.round(n));
        break;
      }
      case 'date': {
        const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text);
        if (m) {
          value = new Date(Date.UTC(Number(m[1]), Number(m[2]) - 1, Number(m[3])));
          display = formatDisplayDate(value, language);
        }
        break;
      }
      case 'platenumber':
        value = parsePlateNumber(text.split(/\s+/));
        break;
      case 'time':
        if (/^\d{2}:\d{2}$/.test(text)) value = text;
        break;
      case 'plate':
      case 'choice': {
        const list = Array.isArray(field.options) ? field.options : optionLists[field.options] ?? [];
        const option = list.find((o) => String(o.value) === text);
        if (option) {
          value = option.value;
          display = translate(option.label);
        }
        break;
      }
      case 'bool':
        value = text === 'true';
        display = translate(value ? 'بله' : 'خیر');
        break;
      default:
        value = text;
    }
    if (value === null || value === '') return;
    values[field.name] = value;
    filled.push({ name: field.name, label: field.label, display: display ?? String(value) });
  });
  return { values, filled, unread: [] };
};

export default applyAiValues;

// ✅ ترکیب دو موتور: مقدار تجزیه‌گر داخل مرورگر (قطعی) مقدم است و هوش مصنوعی فقط خانه‌هایی را پر می‌کند که
// تجزیه‌گر نخواند (مثلاً «آقای محمدی» بدون واژه‌ی «راننده»). پس مدل کوچک هیچ‌وقت مقدار درست را خراب نمی‌کند.
export const mergeEngines = (local, ai, spec) => {
  const values = { ...ai.values, ...local.values };
  const filled = [...local.filled, ...ai.filled.filter((f) => !(f.name in local.values))];
  const labelOf = Object.fromEntries(spec.fields.map((f) => [f.label, f.name]));
  const unread = local.unread.filter((label) => !(labelOf[label] in values));
  return { values, filled, unread, aiFilled: filled.filter((f) => !(f.name in local.values)).map((f) => f.name) };
};
