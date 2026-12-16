import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

import { createPoller, googleMapsUrl, lerpPosition, statusOf, toLatLng, VEHICLE_STATUS } from './demoUtils';

describe('createPoller', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('fetches immediately, then every interval with a single timer', async () => {
    const fetch = vi.fn().mockResolvedValue({ ok: true });
    const onData = vi.fn();
    const poller = createPoller({ fetch, onData, intervalMs: 10_000 });

    poller.start();
    poller.start(); // دوباره شروع کردن تایمر دوم نمی‌سازد
    await vi.advanceTimersByTimeAsync(0);
    expect(fetch).toHaveBeenCalledTimes(1);
    expect(vi.getTimerCount()).toBe(1);

    await vi.advanceTimersByTimeAsync(10_000);
    expect(fetch).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(9_999);
    expect(fetch).toHaveBeenCalledTimes(2);
    await vi.advanceTimersByTimeAsync(1);
    expect(fetch).toHaveBeenCalledTimes(3);
    expect(vi.getTimerCount()).toBe(1);
    expect(onData).toHaveBeenCalledTimes(3);

    poller.stop();
    expect(vi.getTimerCount()).toBe(0);
    await vi.advanceTimersByTimeAsync(60_000);
    expect(fetch).toHaveBeenCalledTimes(3);
  });

  it('keeps polling after an API failure', async () => {
    const fetch = vi.fn().mockRejectedValueOnce(new Error('down')).mockResolvedValue({});
    const onError = vi.fn();
    const onData = vi.fn();
    const poller = createPoller({ fetch, onData, onError, intervalMs: 10_000 });

    poller.start();
    await vi.advanceTimersByTimeAsync(0);
    expect(onError).toHaveBeenCalledTimes(1);

    await vi.advanceTimersByTimeAsync(10_000);
    expect(onData).toHaveBeenCalledTimes(1);
    poller.stop();
  });

  it('skips requests while the tab is hidden and uses the server interval', async () => {
    let hidden = true;
    const fetch = vi.fn().mockResolvedValue({});
    const poller = createPoller({ fetch, onData: () => 5_000, intervalMs: 10_000, isHidden: () => hidden });

    poller.start();
    await vi.advanceTimersByTimeAsync(30_000);
    expect(fetch).not.toHaveBeenCalled();

    hidden = false;
    poller.refresh();
    await vi.advanceTimersByTimeAsync(0);
    expect(fetch).toHaveBeenCalledTimes(1);
    await vi.advanceTimersByTimeAsync(5_000);
    expect(fetch).toHaveBeenCalledTimes(2);
    poller.stop();
  });

  it('ignores results that arrive after stop', async () => {
    let resolve;
    const fetch = vi.fn(() => new Promise((r) => { resolve = r; }));
    const onData = vi.fn();
    const poller = createPoller({ fetch, onData, intervalMs: 10_000 });

    poller.start();
    poller.stop();
    resolve({});
    await vi.advanceTimersByTimeAsync(0);
    expect(onData).not.toHaveBeenCalled();
    expect(vi.getTimerCount()).toBe(0);
  });
});

describe('demo helpers', () => {
  it('interpolates and clamps positions', () => {
    expect(lerpPosition([35, 51], [36, 52], 0.5)).toEqual([35.5, 51.5]);
    expect(lerpPosition([35, 51], [36, 52], 2)).toEqual([36, 52]);
    expect(lerpPosition([35, 51], [36, 52], -1)).toEqual([35, 51]);
  });

  it('converts API points and builds the Google Maps link', () => {
    expect(toLatLng({ latitude: 35.1, longitude: 51.2 })).toEqual([35.1, 51.2]);
    expect(toLatLng(null)).toBeNull();
    expect(googleMapsUrl({ latitude: 35.123456, longitude: 51.654321 })).toBe(
      'https://www.google.com/maps?q=35.12346,51.65432',
    );
  });

  it('falls back for unknown statuses', () => {
    expect(statusOf(VEHICLE_STATUS, 'OnMission').color).toBe('info');
    expect(statusOf(VEHICLE_STATUS, 'Unknown')).toEqual({ label: 'Unknown', color: 'default' });
  });
});
