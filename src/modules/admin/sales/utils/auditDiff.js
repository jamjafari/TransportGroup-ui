// ✅ مقایسه‌ی مقدار قبل و بعد یک ردیف AuditLog (JSON ذخیره‌شده در سرور) برای نمایش در جدول تغییرات.

const parse = (json) => {
  if (!json) return null;
  try {
    return JSON.parse(json);
  } catch {
    return { value: json };
  }
};

const show = (value) => {
  if (value === undefined) return '—';
  if (value === null) return 'null';
  return typeof value === 'object' ? JSON.stringify(value) : String(value);
};

// فهرست فیلدها با مقدار قبل/بعد؛ changed برای فیلدهایی که مقدارشان عوض شده
export const diffAudit = (beforeJson, afterJson) => {
  const before = parse(beforeJson);
  const after = parse(afterJson);
  const isObject = (v) => v && typeof v === 'object' && !Array.isArray(v);

  if (!isObject(before) && !isObject(after)) {
    if (before === null && after === null) return [];
    return [{ field: 'value', before: show(before ?? undefined), after: show(after ?? undefined), changed: show(before) !== show(after) }];
  }

  const b = isObject(before) ? before : {};
  const a = isObject(after) ? after : {};
  const fields = [...new Set([...Object.keys(b), ...Object.keys(a)])];

  return fields.map((field) => {
    const beforeText = before == null ? '—' : show(b[field]);
    const afterText = after == null ? '—' : show(a[field]);
    return { field, before: beforeText, after: afterText, changed: beforeText !== afterText };
  });
};

// تاریخ انتخاب‌شده (Date در نیمه‌شب UTC، مثل خروجی AppJalaliDatePicker) ⇐ YYYY-MM-DD برای پارامتر API.
// addDays برای «تا تاریخ» است چون سرور شرط CreatedAt < To دارد.
export const toQueryDate = (value, addDays = 0) => {
  if (!value) return undefined;
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return undefined;
  date.setUTCDate(date.getUTCDate() + addDays);
  return date.toISOString().slice(0, 10);
};
