import { describe, expect, it } from 'vitest';

import { countParsedFields, parseFuelSpeech, tokenize } from './fuelSpeech';

const numbers = (text) => tokenize(text).filter((t) => t.number !== undefined).map((t) => t.number);

describe('tokenize', () => {
  it.each([
    ['چهل و پنج', 45],
    ['سه هزار و پانصد', 3500],
    ['صد و بیست هزار و پانصد', 120500],
    ['یک میلیون و دویست هزار', 1200000],
    ['۱۲۰ هزار', 120000],
    ['چهل و نیم', 40.5],
    ['۴۰٫۵', 40.5],
    ['120,500', 120500],
    ['یک صد', 100],
  ])('reads %s', (text, expected) => {
    expect(numbers(text)).toEqual([expected]);
  });

  it('keeps separate numbers apart', () => {
    expect(numbers('۴۰ لیتر ۳۰۰۰ تومان')).toEqual([40, 3000]);
  });
});

describe('parseFuelSpeech', () => {
  it('reads a full spoken sentence in words', () => {
    const parsed = parseFuelSpeech(
      'چهل و پنج لیتر گازوئیل زدم لیتری سه هزار تومان کیلومتر صد و بیست هزار و پانصد باک پر شد جایگاه آزادی',
    );
    expect(parsed).toMatchObject({
      fuelAmount: 45,
      unitPrice: 3000,
      odometerKM: 120500,
      fullTank: true,
      fuelStationName: 'جایگاه آزادی',
    });
    expect(countParsedFields(parsed)).toBe(5);
  });

  it('reads Persian digits from a speech model', () => {
    expect(parseFuelSpeech('۶۰ لیتر بنزین، قیمت هر لیتر ۱۵۰۰ تومان، ۸۵۴۳۲ کیلومتر، شماره فاکتور ۷۷۱۲')).toMatchObject({
      fuelAmount: 60,
      unitPrice: 1500,
      odometerKM: 85432,
      invoiceNumber: '7712',
    });
  });

  it('derives the unit price from the total and converts rial to toman', () => {
    expect(parseFuelSpeech('۴۰ لیتر زدم جمعا یک میلیون و دویست هزار ریال')).toMatchObject({
      fuelAmount: 40,
      totalCost: 120000,
      unitPrice: 3000,
    });
    expect(parseFuelSpeech('سی لیتر گرفتم نود هزار تومان دادم')).toMatchObject({ fuelAmount: 30, totalCost: 90000, unitPrice: 3000 });
  });

  it('accepts kilometre said in two words and decimals', () => {
    expect(parseFuelSpeech('سی و دو و نیم لیتر، کیلو متر ۱۲۳۴۵۶')).toMatchObject({ fuelAmount: 32.5, odometerKM: 123456 });
  });

  it('returns nothing for unrelated speech', () => {
    const parsed = parseFuelSpeech('سلام امروز هوا خوب است');
    expect(countParsedFields(parsed)).toBe(0);
    expect(parsed.unmatched).toEqual([]);
  });

  it('reports numbers without context instead of guessing', () => {
    expect(parseFuelSpeech('عدد ۴۲').unmatched).toEqual([42]);
  });
});

describe('amounts said with any multiplier (always stored in exact toman)', () => {
  it.each([
    ['لیتری سه هزار تومان', 3000],
    ['لیتری سه تومن', 3000],
    ['لیتری ۳ تومنی', 3000],
    ['قیمت هر لیتر سه هزار و پونصد', 3500],
    ['لیتری سی هزار ریال', 3000],
    ['لیتری ۳۰۰۰۰ ریالی', 3000],
    ['لیتری ۱۵۰۰ تومن', 1500],
    ['لیتری سیصد تومان', 300],
  ])('unit price: %s', (text, expected) => {
    expect(parseFuelSpeech(`چهل لیتر ${text}`).unitPrice).toBe(expected);
  });

  it.each([
    ['جمعا یک و نیم میلیون تومان', 1500000],
    ['جمعا دو میلیون و نیم', 2500000],
    ['جمعا یک میلیون و دویست هزار ریال', 120000],
    ['جمعا صد و بیست هزار تومن', 120000],
    ['جمعا ۱۲۰ تومن', 120000],
    ['جمعا ۱٫۲ میلیون', 1200000],
  ])('total: %s', (text, expected) => {
    expect(parseFuelSpeech(`چهل لیتر زدم ${text}`).totalCost).toBe(expected);
  });

  it('flags an assumed thousand and keeps the price consistent', () => {
    const parsed = parseFuelSpeech('سی لیتر گرفتم نود تومن دادم');
    expect(parsed).toMatchObject({ totalCost: 90000, unitPrice: 3000, assumedThousands: true });
    expect(parseFuelSpeech('سی لیتر نود هزار تومان دادم').assumedThousands).toBeUndefined();
  });

  it('reads a bare amount after litres as the price per litre', () => {
    const parsed = parseFuelSpeech('۴۰ لیتر ۳۰۰۰ تومان');
    expect(parsed.unitPrice).toBe(3000);
    expect(parsed.totalCost).toBeUndefined();
  });

  it('does not touch the odometer or litres', () => {
    expect(parseFuelSpeech('دویست لیتر، کیلومتر دو میلیون و نیم')).toMatchObject({ fuelAmount: 200, odometerKM: 2500000 });
  });
});
