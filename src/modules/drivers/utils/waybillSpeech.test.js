import { describe, expect, it } from 'vitest';

import { isNoAnswer, parseAmountToman, parseAnswer, parseCount, parseIdentifier, parseWeightKg } from './waybillSpeech';

describe('waybill guided speech', () => {
  it('reads waybill numbers spoken digit by digit or as digits', () => {
    expect(parseIdentifier('۴۵۸۲۱۷۳')).toBe('4582173');
    expect(parseIdentifier('چهار پنج هشت ۲۱۷۳')).toBe('4582173');
  });

  it('converts weights to kilograms', () => {
    expect(parseWeightKg('بیست و چهار تن')).toBe('24000');
    expect(parseWeightKg('۸۵۰۰ کیلو')).toBe('8500');
    expect(parseWeightKg('دوازده و نیم تن')).toBe('12500');
  });

  it('reads freight in toman and converts rial', () => {
    expect(parseAmountToman('نه میلیون و پانصد هزار تومان')).toBe('9500000');
    expect(parseAmountToman('۹۵ میلیون ریال')).toBe('9500000');
    expect(parseAmountToman('دو میلیون و نیم')).toBe('2500000');
    expect(parseAmountToman('یک و نیم میلیون تومن')).toBe('1500000');
    expect(parseAmountToman('پونصد تومن')).toBe('500000');
    expect(parseAmountToman('۲۵۰۰ هزار')).toBe('2500000');
    expect(parseAmountToman('یک میلیارد و دویست میلیون')).toBe('1200000000');
  });

  it('treats «ندارد» as an empty answer', () => {
    expect(isNoAnswer('ندارد')).toBe(true);
    expect(parseCount('ندارد')).toBe('');
    expect(parseCount('چهارصد و هشتاد')).toBe('480');
    expect(parseAnswer('text', 'کنسرو مواد غذایی.')).toBe('کنسرو مواد غذایی');
  });
});
