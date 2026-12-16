import { describe, expect, it } from 'vitest';

import { guessCategory, invoiceTotal, parseChatCommand, parseInvoiceText, splitSegments } from './invoiceSpeech';

describe('parseInvoiceText', () => {
  it('reads several Persian lines with quantity, unit price and colloquial amounts', () => {
    const { items, invoiceNumber } = parseInvoiceText(
      'فاکتور شماره ۴۵۲، دو تا فیلتر روغن هر کدوم سیصد و پنجاه هزار تومن، لنت ترمز جلو یک میلیون و دویست، اجرت پانصد تومن',
    );
    expect(invoiceNumber).toBe('452');
    expect(items).toHaveLength(3);
    expect(items[0]).toMatchObject({ name: 'فیلتر روغن', quantity: 2, unitPrice: 350000, category: 'Lubricant' });
    expect(items[1]).toMatchObject({ name: 'لنت ترمز جلو', quantity: 1, unitPrice: 1200000, category: 'Brake' });
    expect(items[2]).toMatchObject({ name: 'اجرت', unitPrice: 500000, category: 'Labor' });
    expect(invoiceTotal(items)).toBe(700000 + 1200000 + 500000);
  });

  it('treats a bare amount as the line total and divides by quantity', () => {
    const { items } = parseInvoiceText('چهار حلقه لاستیک جمعاً دوازده میلیون تومان');
    expect(items[0]).toMatchObject({ name: 'لاستیک', quantity: 4, unit: 'حلقه', unitPrice: 3000000, category: 'Tire' });
  });

  it('splits on «و» before a new counted item and reads rial', () => {
    const segments = splitSegments('یک عدد باتری چهار میلیون و دو عدد لامپ هر کدام پنجاه هزار');
    expect(segments).toHaveLength(2);
    const { items } = parseInvoiceText('تسمه تایم دو و نیم میلیون، واشر سرسیلندر سیصد هزار ریال');
    expect(items[0]).toMatchObject({ name: 'تسمه تایم', unitPrice: 2500000, category: 'EnginePart' });
    expect(items[1]).toMatchObject({ unitPrice: 30000, category: 'EnginePart' });
  });

  it('keeps «دو میلیون و سیصد هزار» exact and reads English chat', () => {
    expect(parseInvoiceText('رادیاتور دو میلیون و سیصد هزار تومان').items[0].unitPrice).toBe(2300000);
    const { items } = parseInvoiceText('2 x oil filter 350k each; floor mat 1.5m');
    expect(items[0]).toMatchObject({ quantity: 2, unitPrice: 350000, category: 'Lubricant' });
    expect(items[1]).toMatchObject({ unitPrice: 1500000, category: 'Accessory' });
  });
});

describe('helpers', () => {
  it('guesses categories and reads chat commands', () => {
    expect(guessCategory('کفپوش سه بعدی')).toBe('Accessory');
    expect(guessCategory('چیز ناشناخته')).toBe('Other');
    expect(parseChatCommand('حذف ردیف ۲')).toEqual({ type: 'remove', index: 1 });
    expect(parseChatCommand('حذف آخری')).toEqual({ type: 'removeLast' });
    expect(parseChatCommand('پاک کن همه')).toEqual({ type: 'clear' });
    expect(parseChatCommand('دو تا فیلتر')).toBeNull();
  });
});

describe('unit price marker after the amount', () => {
  it('reads «… تومن هر کدوم»', () => {
    const { items } = parseInvoiceText('سه تا شمع پانصد هزار تومن هر کدوم');
    expect(items[0]).toMatchObject({ name: 'شمع', quantity: 3, unitPrice: 500000, category: 'Electrical' });
  });
});
