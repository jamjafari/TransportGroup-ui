// ✅ پیوندهای داخلی سایت همیشه از بالای صفحه‌ی مقصد شروع می‌شوند:
//   • پیوند به همان صفحه‌ای که در آن هستید (مثلاً «تعرفه‌ها» در پانویس صفحه‌ی تعرفه‌ها) ⇐ برگشت به بالا
//   • صفحه‌هایی بیرون از چیدمان سایت (مثل دموی تعاملی /demo) ⇐ با موقعیت اسکرول صفحه‌ی قبل باز نمی‌شوند
// پیوندهای # (بخشی از صفحه) دست‌نخورده می‌مانند.
export const scrollToTop = (to) => (event) => {
  if (event?.defaultPrevented || event?.button > 0 || event?.metaKey || event?.ctrlKey || event?.shiftKey || event?.altKey) return;
  if (typeof to === 'string' && to.includes('#')) return;
  window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
};
