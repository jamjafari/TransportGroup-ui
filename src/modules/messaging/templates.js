// ✅ پیام‌های آماده (کلید همان TemplateKey سرور است). {{code}} = کد مأموریت
export const DRIVER_TEMPLATES = [
  { key: 'started', label: 'شروع مأموریت', text: 'مأموریت {{code}} را شروع کردم.' },
  { key: 'arrived', label: 'رسیدن به مقصد', text: 'به مقصد مأموریت {{code}} رسیدم.' },
  { key: 'delayed', label: 'تأخیر', text: 'در مأموریت {{code}} با تأخیر مواجه هستم.' },
  { key: 'fuel', label: 'سوخت‌گیری', text: 'در مأموریت {{code}} سوخت‌گیری انجام شد.' },
  { key: 'problem', label: 'مشکل خودرو', text: 'در مأموریت {{code}} خودرو دچار مشکل شده است.' },
];

export const DISPATCH_TEMPLATES = [
  { key: 'call', label: 'تماس بگیرید', text: 'لطفاً با دیسپچ تماس بگیرید.' },
  { key: 'ok', label: 'تأیید', text: 'دریافت شد، تأیید است.' },
  { key: 'wait', label: 'منتظر بمانید', text: 'لطفاً تا اطلاع بعدی منتظر بمانید.' },
];

export const templateLabel = (key) =>
  [...DRIVER_TEMPLATES, ...DISPATCH_TEMPLATES].find((x) => x.key === key)?.label;
