import { afterEach, beforeEach, describe, expect, it } from 'vitest';

import { setDateLocale } from './dateLocale';
import {
  CURRENCY_DEFAULTS, currencyName, formatCurrency, formatMoney, formatMoneyExact, formatScaled, getCurrencyVersion,
  moneyUnit, setCurrency, subscribeCurrency, toScaled,
} from './currency';
import { chartTickFormatter, formatChartNumber, formatChartValue, moneyKeys } from '@/components/common/charts/hooks/chartValueFormat';

describe('currency display', () => {
  beforeEach(() => {
    setDateLocale({ calendar: 'gregorian', numberLocale: 'en-US' });
    setCurrency(CURRENCY_DEFAULTS);
  });
  afterEach(() => setDateLocale({ calendar: 'persian', numberLocale: 'fa-IR' }));

  it('shows aggregate amounts in million toman by default', () => {
    expect(moneyUnit()).toBe('million Toman');
    expect(formatScaled(1_250_000)).toBe('1.25');
    expect(formatMoney(248_650_000)).toBe('248.65 million Toman');
    expect(formatCurrency(3_456_789)).toBe('3.46');
    expect(toScaled(3_456_789)).toBe(3.46);
  });

  it('keeps small amounts from turning into zero', () => {
    expect(formatScaled(20_000)).toBe('0.02');
    expect(formatScaled(3_000)).toBe('0.003');
    expect(formatScaled(0)).toBe('0');
    expect(formatScaled(null)).toBe('—');
  });

  it('shows exact amounts with the currency name only', () => {
    expect(formatMoneyExact(3000.4)).toBe('3,000 Toman');
    expect(currencyName()).toBe('Toman');
  });

  it('applies a new setting and notifies listeners', () => {
    let calls = 0;
    const off = subscribeCurrency(() => { calls += 1; });
    const before = getCurrencyVersion();
    expect(setCurrency({ nameFa: 'ریال', nameEn: 'Rial', displayScale: 1000, displayDecimals: 0 })).toBe(true);
    expect(getCurrencyVersion()).toBe(before + 1);
    expect(calls).toBe(1);
    expect(formatMoney(2_500_400)).toBe('2,500 thousand Rial');
    // same value again ⇒ no change event
    expect(setCurrency({ nameFa: 'ریال', nameEn: 'Rial', displayScale: 1000, displayDecimals: 0 })).toBe(false);
    expect(calls).toBe(1);
    off();
  });

  it('falls back to defaults for invalid settings and drops the scale word for 1', () => {
    setCurrency({ nameFa: '', displayScale: 7, displayDecimals: 9 });
    expect(moneyUnit()).toBe('million Toman');
    setCurrency({ ...CURRENCY_DEFAULTS, displayScale: 1, displayDecimals: 0 });
    expect(formatMoney(1234.6)).toBe('1,235 Toman');
  });

  it('uses the Persian name and digits in Persian', () => {
    setDateLocale({ calendar: 'persian', numberLocale: 'fa-IR' });
    expect(moneyUnit()).toBe('میلیون تومان');
    expect(formatMoney(1_500_000)).toBe('۱٫۵ میلیون تومان');
  });
});

describe('chart numbers', () => {
  beforeEach(() => {
    setDateLocale({ calendar: 'gregorian', numberLocale: 'en-US' });
    setCurrency(CURRENCY_DEFAULTS);
  });
  afterEach(() => setDateLocale({ calendar: 'persian', numberLocale: 'fa-IR' }));

  it('rounds chart values', () => {
    expect(formatChartNumber(12.3456)).toBe('12.3');
    expect(formatChartNumber(1234.567)).toBe('1,235');
    expect(formatChartValue(47.891, false)).toBe('47.9');
    expect(formatChartValue(12_345_678.9, true)).toBe('12.35 million Toman');
    expect(chartTickFormatter(true)(25_000_000)).toBe('25');
    expect(chartTickFormatter(false)(250_000)).toBe('250K');
    expect(chartTickFormatter(false)('Jan')).toBe('Jan');
  });

  it('marks money series by chart or series flag', () => {
    expect([...moneyKeys([{ name: 'a' }, { name: 'b', money: true }])]).toEqual(['b']);
    expect([...moneyKeys([{ name: 'a' }, { name: 'b' }], true)]).toEqual(['a', 'b']);
  });
});
