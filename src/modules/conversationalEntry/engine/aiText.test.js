import { describe, expect, it } from 'vitest';
import { prepareForAi } from './aiText';

const NOW = new Date(2026, 11, 13);

describe('prepareForAi', () => {
  it('turns number words into digits and annotates relative dates', () => {
    const out = prepareForAi('دیروز با خودروی ۱۲ب۳۴۵ ایران ۶۷ آقای محمدی چهل لیتر زد، لیتری سه هزار تومن، کیلومتر صد و بیست هزار بود', NOW);
    console.log(out);
    expect(out).toContain('دیروز (2026-12-12)');
    expect(out).toContain('40 لیتر');
    expect(out).toContain('3000');
    expect(out).toContain('120000');
    expect(out).toContain('محمدی');
  });

  it('keeps English text and dates', () => {
    const out = prepareForAi('driver Sara Ahmadi today forty litres', NOW);
    expect(out).toContain('today (2026-12-13)');
    expect(out).toContain('Sara');
  });
});
