import { describe, expect, it } from 'vitest';

import { NAV_APPS, appsForPlatform, buildNavigationUrl, detectPlatform, orderApps, toPoint } from './navigationLinks';

const tehran = { latitude: 35.6892, longitude: 51.389, name: 'دفتر مرکزی' };
const karaj = { latitude: '35.8327', longitude: '50.9915', name: 'انبار کرج' };

describe('navigationLinks', () => {
  it('rejects missing, out-of-range and 0,0 coordinates', () => {
    expect(toPoint(null)).toBeNull();
    expect(toPoint({ latitude: null, longitude: 51 })).toBeNull();
    expect(toPoint({ latitude: 0, longitude: 0 })).toBeNull();
    expect(toPoint({ latitude: 95, longitude: 51 })).toBeNull();
    expect(toPoint(karaj)).toEqual({ lat: 35.8327, lng: 50.9915, name: 'انبار کرج' });
  });

  it('builds an Android geo link to the destination with its name', () => {
    expect(buildNavigationUrl(NAV_APPS.DEVICE, tehran))
      .toBe(`geo:35.6892,51.389?q=35.6892,51.389(${encodeURIComponent('دفتر مرکزی')})`);
  });

  it('builds Google, Apple and OpenStreetMap directions with and without an origin', () => {
    expect(buildNavigationUrl(NAV_APPS.GOOGLE, karaj))
      .toBe('https://www.google.com/maps/dir/?api=1&destination=35.8327%2C50.9915&travelmode=driving');
    expect(buildNavigationUrl(NAV_APPS.GOOGLE, karaj, tehran))
      .toContain('&origin=35.6892%2C51.389');
    expect(buildNavigationUrl(NAV_APPS.APPLE, karaj, tehran))
      .toBe('https://maps.apple.com/?daddr=35.8327%2C50.9915&dirflg=d&saddr=35.6892%2C51.389');
    expect(buildNavigationUrl(NAV_APPS.OSM, karaj, tehran))
      .toBe('https://www.openstreetmap.org/directions?engine=fossgis_osrm_car&route=35.6892,51.389%3B35.8327,50.9915');
    expect(buildNavigationUrl(NAV_APPS.OSM, karaj)).toContain('mlat=35.8327&mlon=50.9915');
  });

  it('returns no link without destination coordinates', () => {
    expect(buildNavigationUrl(NAV_APPS.GOOGLE, { name: 'x' })).toBeNull();
  });

  it('detects the platform and offers suitable apps, preferred first', () => {
    expect(detectPlatform('Mozilla/5.0 (Linux; Android 14)')).toBe('android');
    expect(detectPlatform('Mozilla/5.0 (iPhone; CPU iPhone OS 17_0)')).toBe('ios');
    expect(detectPlatform('Mozilla/5.0 (Macintosh; Intel Mac OS X)', 5)).toBe('ios');
    expect(detectPlatform('Mozilla/5.0 (Windows NT 10.0)')).toBe('desktop');
    expect(appsForPlatform('android')[0]).toBe(NAV_APPS.DEVICE);
    expect(appsForPlatform('desktop')).not.toContain(NAV_APPS.DEVICE);
    expect(orderApps(appsForPlatform('android'), NAV_APPS.GOOGLE)[0]).toBe(NAV_APPS.GOOGLE);
    expect(orderApps(appsForPlatform('desktop'), NAV_APPS.APPLE)[0]).toBe(NAV_APPS.GOOGLE);
  });
});
