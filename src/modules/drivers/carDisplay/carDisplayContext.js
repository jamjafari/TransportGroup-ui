import { createContext, useContext } from 'react';

import { DEFAULT_SETTINGS } from './carDisplaySettings';

// بیرون از CarDisplayProvider (مثلاً در تست یا صفحه‌ای که بدون چیدمان اپ راننده باز شود) حالت گوشی برمی‌گردد
const fallback = {
  settings: DEFAULT_SETTINGS,
  active: false,
  landscapeWide: false,
  update: () => {},
};

export const CarDisplayContext = createContext(fallback);

export const useCarDisplay = () => useContext(CarDisplayContext);
