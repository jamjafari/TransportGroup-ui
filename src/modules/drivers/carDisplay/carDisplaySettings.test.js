import { describe, expect, it } from 'vitest';

import {
  DEFAULT_SETTINGS, STORAGE_KEY, desiredColorMode, isCarModeActive, isNight, loadSettings,
  normalizeSettings, saveSettings, textScale,
} from './carDisplaySettings';

const memoryStorage = (initial = {}) => {
  const data = { ...initial };
  return {
    data,
    getItem: (k) => (k in data ? data[k] : null),
    setItem: (k, v) => { data[k] = String(v); },
  };
};

describe('car display settings', () => {
  it('falls back to defaults for missing, broken or unknown values', () => {
    expect(loadSettings(memoryStorage())).toEqual(DEFAULT_SETTINGS);
    expect(loadSettings(memoryStorage({ [STORAGE_KEY]: '{not json' }))).toEqual(DEFAULT_SETTINGS);
    expect(normalizeSettings({ mode: 'sideways', textSize: 'huge', theme: 'neon', keepAwake: 'yes' })).toEqual(DEFAULT_SETTINGS);
  });

  it('round-trips valid settings through storage', () => {
    const storage = memoryStorage();
    const saved = saveSettings({ mode: 'on', textSize: 'xlarge', theme: 'dark', keepAwake: false, extra: 1 }, storage);
    expect(saved).toEqual({ mode: 'on', textSize: 'xlarge', theme: 'dark', keepAwake: false });
    expect(loadSettings(storage)).toEqual(saved);
  });

  it('works when storage is unavailable or throws', () => {
    const throwing = { getItem: () => { throw new Error('blocked'); }, setItem: () => { throw new Error('blocked'); } };
    expect(loadSettings(throwing)).toEqual(DEFAULT_SETTINGS);
    expect(saveSettings({ mode: 'off' }, throwing).mode).toBe('off');
    expect(loadSettings(null)).toEqual(DEFAULT_SETTINGS);
  });

  it('activates car mode by mode and screen shape', () => {
    expect(isCarModeActive('on', false)).toBe(true);
    expect(isCarModeActive('off', true)).toBe(false);
    expect(isCarModeActive('auto', true)).toBe(true);
    expect(isCarModeActive('auto', false)).toBe(false);
  });

  it('treats 18:00 to 05:59 as night', () => {
    const at = (h, m = 0) => new Date(2026, 11, 10, h, m);
    expect(isNight(at(17, 59))).toBe(false);
    expect(isNight(at(18))).toBe(true);
    expect(isNight(at(0, 30))).toBe(true);
    expect(isNight(at(5, 59))).toBe(true);
    expect(isNight(at(6))).toBe(false);
  });

  it('chooses the colour mode to apply', () => {
    expect(desiredColorMode('auto', true)).toBe('dark');
    expect(desiredColorMode('auto', false)).toBe('light');
    expect(desiredColorMode('dark', false)).toBe('dark');
    expect(desiredColorMode('light', true)).toBe('light');
    expect(desiredColorMode('app', true)).toBeNull();
  });

  it('maps text sizes to a scale factor', () => {
    expect(textScale('normal')).toBe(1);
    expect(textScale('large')).toBeGreaterThan(1);
    expect(textScale('xlarge')).toBeGreaterThan(textScale('large'));
    expect(textScale('bogus')).toBe(1);
  });
});
