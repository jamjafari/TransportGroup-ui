import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

import { VazirFontBase64 } from '@/assets/fonts/vazirFont';
import { VazirFontBoldBase64 } from '@/assets/fonts/vazirFontBold';
import i18n from '@/i18n';
import { currencyName, formatDate, formatMoneyExact, formatNumber } from '@/utils';

import { invoiceStatus, LINE_KIND, PAYMENT_METHOD } from './invoiceLabels';

// فاکتور فروش به PDF: مبلغ‌ها دقیق با نام واحد پول از تنظیم «واحد پول» (نه با ضریب میلیون).
const shape = (doc, value) => {
  const text = value == null ? '' : String(value);
  return /[؀-ۿ]/.test(text) ? doc.processArabic(text) : text;
};

export const buildInvoicePdf = (invoice) => {
  const t = (key, values) => i18n.t(key, values);
  const rtl = i18n.dir() === 'rtl';
  const halign = rtl ? 'right' : 'left';
  const doc = new jsPDF();
  doc.addFileToVFS('Vazirmatn-Regular.ttf', VazirFontBase64);
  doc.addFont('Vazirmatn-Regular.ttf', 'Vazir', 'normal');
  doc.addFileToVFS('Vazirmatn-Bold.ttf', VazirFontBoldBase64);
  doc.addFont('Vazirmatn-Bold.ttf', 'Vazir', 'bold');

  const width = doc.internal.pageSize.getWidth();
  const edge = rtl ? width - 14 : 14;
  const row = (cells) => (rtl ? [...cells].reverse() : cells).map((c) => shape(doc, c));
  const money = (v) => formatMoneyExact(v);

  doc.setFont('Vazir', 'bold');
  doc.setFontSize(16);
  doc.text(shape(doc, t('فاکتور {{number}}', { number: invoice.number })), width / 2, 18, { align: 'center' });

  doc.setFont('Vazir', 'normal');
  doc.setFontSize(10);
  const info = [
    `${t('سازمان')}: ${invoice.tenantName ?? ''}`,
    `${t('صدور')}: ${formatDate(invoice.issueDate)}    ${t('سررسید')}: ${formatDate(invoice.dueDate)}`,
    `${t('وضعیت')}: ${t(invoiceStatus(invoice.status).label)}    ${t('واحد پول')}: ${currencyName()}`,
  ];
  info.forEach((line, i) => doc.text(shape(doc, line), edge, 30 + i * 6, { align: rtl ? 'right' : 'left' }));

  const body = (invoice.lines ?? []).map((line) => row([
    line.description,
    t(LINE_KIND[line.kind] ?? line.kind),
    formatNumber(line.quantity),
    money(line.unitPrice),
    money(line.amount),
  ]));
  const totals = [[t('جمع'), money(invoice.subtotal)]];
  if (invoice.discountAmount > 0) totals.push([t('تخفیف'), `-${money(invoice.discountAmount)}`]);
  if (invoice.vatAmount > 0) totals.push([t('مالیات'), money(invoice.vatAmount)]);
  totals.push([t('مبلغ نهایی'), money(invoice.total)]);
  totals.push([t('پرداخت‌شده'), money(invoice.paidAmount)]);
  totals.push([t('مانده'), money((invoice.total ?? 0) - (invoice.paidAmount ?? 0))]);

  const foot = totals.map(([label, value]) => {
    const cells = [{ content: shape(doc, label), colSpan: 4 }, shape(doc, value)];
    return rtl ? [cells[1], cells[0]] : cells;
  });

  autoTable(doc, {
    startY: 50,
    head: [row([t('شرح'), t('نوع'), t('تعداد'), t('مبلغ واحد'), t('مبلغ')])],
    body,
    foot,
    theme: 'grid',
    showFoot: 'lastPage',
    styles: { font: 'Vazir', halign, fontSize: 9 },
    headStyles: { font: 'Vazir', fontStyle: 'bold', halign },
    footStyles: { font: 'Vazir', fontStyle: 'bold', halign, fillColor: [240, 240, 240], textColor: 20 },
  });

  const payments = invoice.payments ?? [];
  if (payments.length > 0) {
    autoTable(doc, {
      startY: doc.lastAutoTable.finalY + 8,
      head: [row([t('روش'), t('مبلغ'), t('تاریخ'), t('مرجع')])],
      body: payments.map((p) => row([
        t(PAYMENT_METHOD[p.method] ?? p.method),
        money(p.amount),
        p.paidAt ? formatDate(p.paidAt) : '—',
        p.referenceNumber || p.gatewayRefId || p.trackingNumber || '—',
      ])),
      theme: 'grid',
      styles: { font: 'Vazir', halign, fontSize: 9 },
      headStyles: { font: 'Vazir', fontStyle: 'bold', halign },
    });
  }

  doc.setFontSize(7);
  doc.text(shape(doc, t('مبلغ‌ها به {{unit}} است.', { unit: currencyName() })), width / 2,
    doc.internal.pageSize.getHeight() - 8, { align: 'center' });

  return doc;
};

export const downloadInvoicePdf = (invoice) => buildInvoicePdf(invoice).save(`invoice-${invoice.number}.pdf`);
