// ✅ Google encoded polyline (دقت ۵ رقم) — همان قالبی که سرور برای مسیر برنامه‌ریزی‌شده می‌فرستد.
// خروجی: آرایه‌ی [lat, lng] برای react-leaflet
export const decodePolyline = (encoded) => {
  const points = [];
  if (!encoded || typeof encoded !== 'string') return points;
  let index = 0;
  let lat = 0;
  let lng = 0;
  const read = () => {
    let result = 0;
    let shift = 0;
    let b;
    do {
      b = encoded.charCodeAt(index++) - 63;
      result |= (b & 0x1f) << shift;
      shift += 5;
    } while (b >= 0x20 && index < encoded.length);
    return result & 1 ? ~(result >> 1) : result >> 1;
  };
  while (index < encoded.length) {
    lat += read();
    if (index >= encoded.length) break;
    lng += read();
    points.push([lat / 1e5, lng / 1e5]);
  }
  return points;
};

// «۴۵٫۳ کیلومتر · حدود ۳۷ دقیقه» (اعداد با قالب زبان فعال، بیرون از این تابع)
export const formatDuration = (minutes, t, formatNumber) => {
  if (minutes == null) return '';
  if (minutes < 60) return t('حدود {{m}} دقیقه', { m: formatNumber(minutes) });
  const h = Math.floor(minutes / 60);
  const m = minutes % 60;
  return m ? t('حدود {{h}} ساعت و {{m}} دقیقه', { h: formatNumber(h), m: formatNumber(m) }) : t('حدود {{h}} ساعت', { h: formatNumber(h) });
};
