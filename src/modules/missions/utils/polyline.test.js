import { describe, expect, it } from 'vitest';

import { decodePolyline, formatDuration } from './polyline';

const t = (key, vars = {}) => Object.entries(vars).reduce((s, [k, v]) => s.replace(`{{${k}}}`, v), key);
const fmt = (n) => String(n);

describe('polyline', () => {
  it('decodes the reference example of the encoding algorithm', () => {
    expect(decodePolyline('_p~iF~ps|U_ulLnnqC_mqNvxq`@')).toEqual([[38.5, -120.2], [40.7, -120.95], [43.252, -126.453]]);
  });

  it('returns no points for empty input', () => {
    expect(decodePolyline('')).toEqual([]);
    expect(decodePolyline(null)).toEqual([]);
  });

  it('formats durations in minutes and hours', () => {
    expect(formatDuration(37, t, fmt)).toBe('حدود 37 دقیقه');
    expect(formatDuration(120, t, fmt)).toBe('حدود 2 ساعت');
    expect(formatDuration(273, t, fmt)).toBe('حدود 4 ساعت و 33 دقیقه');
  });
});
