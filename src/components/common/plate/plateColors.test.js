import { describe, expect, it } from 'vitest';

import {
  PLATE_COLOR,
  getPlatePalette,
  parsePlateNumber,
  toPersianDigits,
} from './plateColors';

describe('parsePlateNumber', () => {
  it('splits the stored format into the plate sections', () => {
    expect(parsePlateNumber('24ع315-11')).toEqual({ part1: '24', letter: 'ع', part2: '315', region: '11' });
  });

  it('accepts the multi-character letter الف', () => {
    expect(parsePlateNumber('52الف689-12')).toEqual({ part1: '52', letter: 'الف', part2: '689', region: '12' });
  });

  it('accepts Persian digits and spaces', () => {
    expect(parsePlateNumber('۱۲ ب ۳۴۵ - ۶۷')).toEqual({ part1: '12', letter: 'ب', part2: '345', region: '67' });
  });

  it('returns null for incomplete or non-standard values', () => {
    expect(parsePlateNumber('')).toBeNull();
    expect(parsePlateNumber('12ب34')).toBeNull();
    expect(parsePlateNumber('ABC-123')).toBeNull();
  });
});

describe('getPlatePalette', () => {
  it('uses white text on dark backgrounds and black text on light ones', () => {
    expect(getPlatePalette(PLATE_COLOR.YELLOW).fg).toBe('#111111');
    expect(getPlatePalette(PLATE_COLOR.RED).fg).toBe('#FFFFFF');
    expect(getPlatePalette(PLATE_COLOR.DARK_GREEN).fg).toBe('#FFFFFF');
  });

  it('falls back to white for unknown values', () => {
    expect(getPlatePalette(undefined)).toEqual(getPlatePalette(PLATE_COLOR.WHITE));
    expect(getPlatePalette(0)).toEqual(getPlatePalette(PLATE_COLOR.WHITE));
  });
});

it('toPersianDigits converts Latin digits', () => {
  expect(toPersianDigits('315')).toBe('۳۱۵');
});
