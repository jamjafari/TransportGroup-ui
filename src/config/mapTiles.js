import { useEffect, useState } from 'react';

// ✅ ارائه‌دهنده‌های کاشی نقشه‌ی آنلاین، به ترتیب اولویت.
// در بعضی شبکه‌ها (مثلاً DNS داخلی) tile.openstreetmap.org باز نمی‌شود؛ آن‌وقت ارائه‌دهنده‌ی بعدی امتحان می‌شود.
// (Esri از ایران 403 می‌دهد، برای همین در فهرست نیست.)
// با VITE_MAP_TILE_PROVIDERS (فهرست id با کاما، مثل "osm-de,osm") می‌توان ترتیب یا فهرست را عوض کرد.

const PROVIDERS = {
  osm: {
    id: 'osm',
    url: 'https://tile.openstreetmap.org/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors',
    maxZoom: 19,
  },
  // سرورهای جایگزین OpenStreetMap (فرانسه — سبک Humanitarian، و آلمان)
  'osm-hot': {
    id: 'osm-hot',
    url: 'https://{s}.tile.openstreetmap.fr/hot/{z}/{x}/{y}.png',
    subdomains: 'abc',
    attribution: '&copy; OpenStreetMap contributors, tiles: Humanitarian OSM Team / OSM France',
    maxZoom: 19,
  },
  'osm-de': {
    id: 'osm-de',
    url: 'https://tile.openstreetmap.de/{z}/{x}/{y}.png',
    attribution: '&copy; OpenStreetMap contributors, tiles: OSM Germany',
    maxZoom: 18,
  },
  opentopo: {
    id: 'opentopo',
    url: 'https://{s}.tile.opentopomap.org/{z}/{x}/{y}.png',
    subdomains: 'abc',
    attribution: '&copy; OpenStreetMap contributors, SRTM | style: &copy; OpenTopoMap (CC-BY-SA)',
    maxZoom: 17,
  },
};

const ORDER = (import.meta.env.VITE_MAP_TILE_PROVIDERS || 'osm,osm-hot,osm-de,opentopo')
  .split(',')
  .map((id) => PROVIDERS[id.trim()])
  .filter(Boolean);

export const MAP_TILE_PROVIDERS = ORDER.length
  ? ORDER
  : [PROVIDERS.osm, PROVIDERS['osm-hot'], PROVIDERS['osm-de'], PROVIDERS.opentopo];

// ✅ اینترانت بدون اینترنت (VITE_MAP_OFFLINE=true در .env.intranet): کاشی آنلاین امتحان نمی‌شود
// و نقشه فقط نشانگرها و مسیرها را روی زمینه‌ی خالی نشان می‌دهد
export const MAP_OFFLINE = import.meta.env.VITE_MAP_OFFLINE === 'true';

let resolvedProvider = null;
let probeDone = MAP_OFFLINE;

// کاشی آزمایشی: تهران در zoom 11
const PROBE = { z: 11, x: 1316, y: 806 };
const PROBE_TIMEOUT_MS = 5000;

const tileUrl = (provider, { z, x, y }) =>
  provider.url
    .replace('{s}', (provider.subdomains || 'a')[0])
    .replace('{z}', z)
    .replace('{x}', x)
    .replace('{y}', y);

// بارگذاری یک تصویر (بدون نیاز به CORS)
const canLoad = (src) =>
  new Promise((resolve) => {
    const img = new Image();
    const timer = setTimeout(() => resolve(false), PROBE_TIMEOUT_MS);
    img.onload = () => {
      clearTimeout(timer);
      resolve(true);
    };
    img.onerror = () => {
      clearTimeout(timer);
      resolve(false);
    };
    img.src = src;
  });

// ✅ هوک: { provider, checking, available }
// تا پایان بررسی checking=true است؛ اگر هیچ‌کدام در دسترس نبود provider همان اولی و available=false است.
export const useMapTileProvider = () => {
  const [state, setState] = useState(() =>
    probeDone
      ? { provider: resolvedProvider ?? MAP_TILE_PROVIDERS[0], checking: false, available: !!resolvedProvider }
      : { provider: MAP_TILE_PROVIDERS[0], checking: true, available: false },
  );
  useEffect(() => {
    if (!state.checking) return undefined;
    let active = true;
    findMapTileProvider().then((found) => {
      if (active) setState({ provider: found ?? MAP_TILE_PROVIDERS[0], checking: false, available: !!found });
    });
    return () => {
      active = false;
    };
  }, [state.checking]);
  return state;
};

// ✅ اولین ارائه‌دهنده‌ی در دسترس، یا null اگر هیچ‌کدام بارگذاری نشد. نتیجه یک‌بار نگه داشته می‌شود.
let probe = null;
export const findMapTileProvider = () => {
  if (MAP_OFFLINE) return Promise.resolve(null);
  if (!probe) {
    probe = (async () => {
      for (const provider of MAP_TILE_PROVIDERS) {
        if (await canLoad(tileUrl(provider, PROBE))) {
          resolvedProvider = provider;
          probeDone = true;
          return provider;
        }
      }
      probeDone = true;
      return null;
    })();
  }
  return probe;
};
