import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';

import { ThemeProvider, useColorScheme } from '@mui/material/styles';

import { scaleTypography } from '@/components/common/utility/largerText';

import { CarDisplayContext } from './carDisplayContext';
import {
  AUTO_MEDIA_QUERY, RESTORE_MODE_KEY, desiredColorMode, isCarModeActive, isNight, loadSettings,
  saveSettings, textScale,
} from './carDisplaySettings';

const matchesAuto = () => {
  try {
    return !!window.matchMedia?.(AUTO_MEDIA_QUERY).matches;
  } catch {
    return false;
  }
};

const readRestore = () => {
  try { return window.localStorage.getItem(RESTORE_MODE_KEY); } catch { return null; }
};
const writeRestore = (value) => {
  try { window.localStorage.setItem(RESTORE_MODE_KEY, value); } catch { /* مسدود */ }
};
const clearRestore = () => {
  try { window.localStorage.removeItem(RESTORE_MODE_KEY); } catch { /* مسدود */ }
};

// ✅ حالت «مانیتور خودرو» برای همه‌ی صفحه‌های اپ راننده:
// - فعال بودن: همیشه، هرگز، یا خودکار وقتی صفحه افقی و پهن است (مانیتور اندرویدی یا گوشیِ قرینه‌شده)
// - اندازه‌ی متن: با همان سازوکار LargerTextScope (تم داخلی)، پس دیالوگ‌ها و پایین‌کش‌ها هم بزرگ می‌شوند
// - رنگ: روز روشن / شب تیره یا ثابت؛ حالت قبلی اپ نگه داشته و با خاموش شدن حالت خودرو برگردانده می‌شود
const CarDisplayProvider = ({ children }) => {
  const [settings, setSettings] = useState(loadSettings);
  const [landscapeWide, setLandscapeWide] = useState(matchesAuto);
  const [night, setNight] = useState(() => isNight());
  const { mode, setMode } = useColorScheme();

  useEffect(() => {
    let query;
    try { query = window.matchMedia?.(AUTO_MEDIA_QUERY); } catch { query = null; }
    if (!query) return undefined;
    const onChange = (event) => setLandscapeWide(event.matches);
    query.addEventListener?.('change', onChange);
    return () => query.removeEventListener?.('change', onChange);
  }, []);

  useEffect(() => {
    const timer = setInterval(() => setNight(isNight()), 60 * 1000);
    return () => clearInterval(timer);
  }, []);

  const active = isCarModeActive(settings.mode, landscapeWide);
  const wantedMode = active ? desiredColorMode(settings.theme, night) : null;

  useEffect(() => {
    if (!mode) return; // MUI هنوز حالت ذخیره‌شده را نخوانده است
    if (wantedMode) {
      if (readRestore() == null) writeRestore(mode);
      if (mode !== wantedMode) setMode(wantedMode);
      return;
    }
    const previous = readRestore();
    if (previous != null) {
      clearRestore();
      if (previous !== mode) setMode(previous);
    }
  }, [wantedMode, mode, setMode]);

  // خروج از اپ راننده (مثلاً خروج از حساب): حالت رنگ قبلی برگردانده می‌شود
  const setModeRef = useRef(setMode);
  useEffect(() => { setModeRef.current = setMode; }, [setMode]);
  useEffect(() => () => {
    const previous = readRestore();
    if (previous != null) {
      clearRestore();
      setModeRef.current?.(previous);
    }
  }, []);

  const update = useCallback((patch) => {
    setSettings((prev) => saveSettings({ ...prev, ...patch }));
  }, []);

  const scale = active ? textScale(settings.textSize) : 1;
  // ThemeProvider همیشه هست (حتی با مقیاس ۱) تا چرخاندن صفحه درخت را دوباره نسازد و وضعیت صفحه از دست نرود
  const extend = useCallback((outer) => (scale === 1 ? outer : scaleTypography(outer, scale)), [scale]);

  const value = useMemo(() => ({ settings, active, landscapeWide, update }), [settings, active, landscapeWide, update]);

  return (
    <CarDisplayContext.Provider value={value}>
      <ThemeProvider theme={extend}>{children}</ThemeProvider>
    </CarDisplayContext.Provider>
  );
};

export default memo(CarDisplayProvider);
