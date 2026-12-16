// ✅ رفتن به یک بخش تمام‌صفحه‌ی صفحه‌ی اول (یا بالای صفحه وقتی id نیست)؛ بدون حرکت نرم اگر کاربر حرکت کمتر خواسته است
const scrollToBand = (id) => {
  const target = id ? document.getElementById(id) : null;
  const smooth = !window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
  if (target) target.scrollIntoView({ behavior: smooth ? 'smooth' : 'auto', block: 'start' });
  else window.scrollTo({ top: 0, behavior: smooth ? 'smooth' : 'auto' });
};

export default scrollToBand;
