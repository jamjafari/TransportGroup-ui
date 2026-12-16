import { describe, expect, it } from 'vitest';

import { HELP_GROUPS, HELP_TOPICS } from './index';

const groupIds = new Set(HELP_GROUPS.map((g) => g.id));
const bilingual = (v) => v && typeof v.fa === 'string' && v.fa && typeof v.en === 'string' && v.en;

describe('help content', () => {
  it('loads topics from every content file', () => {
    expect(HELP_TOPICS.length).toBeGreaterThan(60);
  });

  it('has unique ids and known groups', () => {
    const ids = HELP_TOPICS.map((t) => t.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const t of HELP_TOPICS) expect(groupIds.has(t.group), `${t.id} group ${t.group}`).toBe(true);
  });

  it('is bilingual everywhere', () => {
    for (const t of HELP_TOPICS) {
      expect(bilingual(t.title), `${t.id} title`).toBeTruthy();
      expect(bilingual(t.summary), `${t.id} summary`).toBeTruthy();
      for (const s of t.sections ?? []) {
        for (const i of s.items ?? []) {
          if (i.label) expect(bilingual(i.label), `${t.id} label`).toBeTruthy();
          expect(bilingual(i.text), `${t.id} ${i.label?.fa} text`).toBeTruthy();
        }
      }
    }
  });

  it('does not claim the same path twice', () => {
    const seen = new Map();
    for (const t of HELP_TOPICS) {
      for (const p of t.paths ?? []) {
        expect(seen.has(p), `${p} in ${t.id} and ${seen.get(p)}`).toBe(false);
        seen.set(p, t.id);
      }
    }
  });
});
