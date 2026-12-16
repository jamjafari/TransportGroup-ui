import { describe, expect, it } from 'vitest';

import { HELP_TOPICS } from '../content';
import { cleanVoiceQuery, searchByVoice } from './voiceQuery';

describe('cleanVoiceQuery', () => {
  it('drops question and filler words', () => {
    expect(cleanVoiceQuery('چطور یک راننده جدید ثبت کنم؟')).toBe('راننده جدید ثبت');
    expect(cleanVoiceQuery('How do I add a new driver?')).toBe('add new driver');
  });
});

describe('searchByVoice', () => {
  it('finds the driver topics from a spoken Persian question', () => {
    const { results } = searchByVoice(HELP_TOPICS, 'چطور راننده جدید اضافه کنم', 'fa');
    expect(results.map((t) => t.id)).toContain('drivers-list');
  });

  it('finds topics from an English question', () => {
    const { results } = searchByVoice(HELP_TOPICS, 'how do I change my password', 'en');
    expect(results[0].id).toBe('change-password');
  });

  it('falls back to partial matches instead of nothing', () => {
    const { results, partial } = searchByVoice(HELP_TOPICS, 'بیمه xyzqq', 'fa');
    expect(partial).toBe(true);
    expect(results.length).toBeGreaterThan(0);
  });

  it('returns nothing for only filler words', () => {
    expect(searchByVoice(HELP_TOPICS, 'چطور میشه لطفا', 'fa').results).toHaveLength(0);
  });
});
