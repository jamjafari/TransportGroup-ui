import { describe, expect, it } from 'vitest';

import { captureReferral, getReferral, isValidCode } from './referral';

const memoryStorage = () => {
  const map = new Map();
  return {
    getItem: (k) => (map.has(k) ? map.get(k) : null),
    setItem: (k, v) => map.set(k, String(v)),
    removeItem: (k) => map.delete(k),
  };
};

describe('referral capture', () => {
  it('stores a valid ?ref code and returns it later', () => {
    const storage = memoryStorage();
    expect(captureReferral('?ref=ab12cd34&x=1', { now: 1000, storage })).toBe('AB12CD34');
    expect(getReferral({ now: 2000, storage })).toBe('AB12CD34');
  });

  it('ignores missing or malformed codes', () => {
    const storage = memoryStorage();
    expect(captureReferral('?x=1', { storage })).toBeNull();
    expect(captureReferral('?ref=<script>', { storage })).toBeNull();
    expect(getReferral({ storage })).toBeNull();
    expect(isValidCode('ab12')).toBe(true);
    expect(isValidCode('a b')).toBe(false);
  });

  it('forgets the code after 30 days', () => {
    const storage = memoryStorage();
    captureReferral('?ref=AB12CD34', { now: 0, storage });
    expect(getReferral({ now: 31 * 24 * 60 * 60 * 1000, storage })).toBeNull();
  });

  it('works without any storage', () => {
    expect(captureReferral('?ref=AB12CD34', { storage: null })).toBe('AB12CD34');
    expect(getReferral({ storage: null })).toBeNull();
  });
});
