// ✅ برچسب‌های فاکتور و پرداخت
export const INVOICE_STATUS = {
  Issued: { label: 'صادر شده', color: 'info' },
  PartiallyPaid: { label: 'پرداخت جزئی', color: 'warning' },
  Paid: { label: 'پرداخت شده', color: 'success' },
  Void: { label: 'ابطال شده', color: 'default' },
  Overdue: { label: 'سررسید گذشته', color: 'error' },
};

export const INVOICE_SOURCE = {
  Subscription: 'اشتراک',
  AiPackage: 'بسته‌ی اعتبار',
  Manual: 'دستی',
};

export const PAYMENT_STATUS = {
  Pending: { label: 'در انتظار تأیید', color: 'warning' },
  Succeeded: { label: 'تأیید شده', color: 'success' },
  Failed: { label: 'ناموفق', color: 'error' },
  Cancelled: { label: 'لغو شده', color: 'default' },
  Refunded: { label: 'مسترد شده', color: 'secondary' },
};

export const PAYMENT_METHOD = {
  Manual: 'واریز بانکی (دستی)',
  ZarinPal: 'زرین‌پال',
  Zibal: 'زیبال',
};

export const LINE_KIND = {
  Plan: 'پلن',
  AddOn: 'افزونه',
  Onboarding: 'راه‌اندازی',
  Discount: 'تخفیف',
  Vat: 'مالیات',
  AiPackage: 'بسته‌ی اعتبار',
  Other: 'سایر',
};

export const invoiceStatus = (status) => INVOICE_STATUS[status] ?? { label: status, color: 'default' };
export const paymentStatus = (status) => PAYMENT_STATUS[status] ?? { label: status, color: 'default' };
export const isOpenInvoice = (invoice) =>
  ['Issued', 'PartiallyPaid', 'Overdue'].includes(invoice?.status);
