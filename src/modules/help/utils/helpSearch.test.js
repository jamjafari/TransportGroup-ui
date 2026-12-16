import { describe, expect, it } from 'vitest';

import { filterTopicsByAccess, findTopicForPath, highlightRanges, normalize, searchTopics, topicText } from './helpSearch';

const make = (id, extra = {}) => {
  const topic = {
    id,
    title: { fa: `عنوان ${id}`, en: `Title ${id}` },
    summary: { fa: '', en: '' },
    sections: [],
    ...extra,
  };
  return { ...topic, _text: topicText(topic) };
};

const drivers = make('drivers', {
  title: { fa: 'فهرست رانندگان', en: 'Drivers list' },
  paths: ['/drivers'],
  permission: 'Driver.View',
  sections: [{ kind: 'buttons', items: [{ label: { fa: 'افزودن راننده', en: 'Add Driver' }, text: { fa: 'فرم راننده‌ی جدید', en: 'Opens the form' } }] }],
});
const driverForm = make('driver-form', { paths: ['/drivers/create', '/drivers/edit/:id'], permission: 'Driver.Create' });
const ai = make('ai', { feature: 'aiAnalytics' });

describe('normalize', () => {
  it('unifies Arabic letters, Persian digits and half-spaces', () => {
    expect(normalize('كيك ۱۲')).toBe('کیک 12');
    expect(normalize('سوخت‌گیری')).toBe('سوخت گیری');
  });
});

describe('searchTopics', () => {
  it('matches button labels in either language', () => {
    expect(searchTopics([drivers, ai], 'افزودن راننده', 'fa')[0].id).toBe('drivers');
    expect(searchTopics([drivers, ai], 'add driver', 'fa')[0].id).toBe('drivers');
  });
  it('requires every word to match', () => {
    expect(searchTopics([drivers], 'راننده سوخت', 'fa')).toHaveLength(0);
  });
  it('returns all topics for an empty query', () => {
    expect(searchTopics([drivers, ai], '  ', 'en')).toHaveLength(2);
  });
});

describe('filterTopicsByAccess', () => {
  it('hides topics without permission or with a disabled feature', () => {
    const can = (p) => p === 'Driver.View';
    const visible = filterTopicsByAccess([drivers, driverForm, ai], can, () => false);
    expect(visible.map((t) => t.id)).toEqual(['drivers']);
  });
});

describe('findTopicForPath', () => {
  it('matches exact and parameterised paths', () => {
    expect(findTopicForPath([drivers, driverForm], '/drivers')?.id).toBe('drivers');
    expect(findTopicForPath([drivers, driverForm], '/drivers/edit/42')?.id).toBe('driver-form');
    expect(findTopicForPath([drivers, driverForm], '/vehicles')).toBeNull();
  });
});

describe('highlightRanges', () => {
  it('keeps indexes aligned with the original text', () => {
    const text = 'ثبت سوخت‌گیری جدید';
    const [[start, end]] = highlightRanges(text, 'جدید');
    expect(text.slice(start, end)).toBe('جدید');
  });
});
