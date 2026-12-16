import { memo, useEffect, useMemo, useRef, useState } from 'react';

import { Box, Button, LinearProgress, Stack, Typography } from '@mui/material';
import OpenInNewIcon from '@mui/icons-material/OpenInNew';
import InfoOutlinedIcon from '@mui/icons-material/InfoOutlined';

import { Marker, Popup } from 'react-leaflet';
import L from 'leaflet';

import i18n from '@/i18n';
import { formatDateTime } from '@/utils';

import { googleMapsUrl, lerpPosition, MISSION_STATUS, statusOf, toLatLng } from '../utils/demoUtils';

const prefersReducedMotion = () =>
  typeof window !== 'undefined' && window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;

const vehicleIcon = (color, selected) => {
  const size = selected ? 38 : 30;
  return L.divIcon({
    className: '',
    html: `<div style="width:${size}px;height:${size}px;border-radius:50% 50% 50% 0;transform:rotate(-45deg);background:${color};border:${selected ? 3 : 2}px solid #fff;box-shadow:0 0 ${selected ? 8 : 4}px rgba(0,0,0,.55);display:flex;align-items:center;justify-content:center"><span style="transform:rotate(45deg);font-size:${selected ? 18 : 15}px">🚚</span></div>`,
    iconSize: [size, size],
    iconAnchor: [size / 2, size],
    popupAnchor: [0, -size],
  });
};

// ✅ نشانگر خودرو: بین دو موقعیت دریافتی به‌نرمی حرکت می‌کند (نه پرش ناگهانی).
// موقعیت مستقیم با setLatLng به‌روز می‌شود تا هر فریم باعث رندر دوباره‌ی React نشود.
const VehicleMarker = ({ vehicle, color, selected, online, animationMs, onSelect, registerMarker }) => {
  const markerRef = useRef(null);
  const frameRef = useRef(null);
  const lastProgressRef = useRef(vehicle.progressPercentage);
  const target = useMemo(() => toLatLng(vehicle.currentPosition), [vehicle.currentPosition]);
  const [initialPosition] = useState(target);

  const icon = useMemo(() => vehicleIcon(color, selected), [color, selected]);

  useEffect(() => {
    const marker = markerRef.current;
    if (!marker || !target) return undefined;

    const from = marker.getLatLng();
    const start = [from.lat, from.lng];
    // بعد از شروع دوباره (پیشرفت کمتر شد) یا با ترجیح «حرکت کمتر»، پرش مستقیم
    const jumped = vehicle.progressPercentage < lastProgressRef.current;
    lastProgressRef.current = vehicle.progressPercentage;

    if (jumped || prefersReducedMotion() || animationMs <= 0) {
      marker.setLatLng(target);
      return undefined;
    }

    const began = performance.now();
    const step = (now) => {
      const t = (now - began) / animationMs;
      marker.setLatLng(lerpPosition(start, target, t));
      if (t < 1) frameRef.current = requestAnimationFrame(step);
    };
    frameRef.current = requestAnimationFrame(step);

    return () => cancelAnimationFrame(frameRef.current);
  }, [target, animationMs, vehicle.progressPercentage]);

  useEffect(() => {
    registerMarker?.(vehicle.fleetCode, markerRef.current);
    return () => registerMarker?.(vehicle.fleetCode, null);
  }, [registerMarker, vehicle.fleetCode]);

  const status = statusOf(MISSION_STATUS, vehicle.status);
  const arrow = i18n.dir() === 'rtl' ? '←' : '→';

  return (
    <Marker
      ref={markerRef}
      position={initialPosition}
      icon={icon}
      zIndexOffset={selected ? 2000 : 1000}
      eventHandlers={{ click: () => onSelect?.(vehicle.fleetCode) }}
    >
      <Popup>
        <Stack spacing={0.4} sx={{ minWidth: 210 }}>
          <Typography variant="subtitle2" fontWeight={700}>
            {vehicle.fleetCode} — {vehicle.plateNumber}
          </Typography>
          <Typography variant="body2">
            {i18n.t('راننده: {{name}}', { name: vehicle.driverName || '—' })}
          </Typography>
          <Typography variant="body2">
            {vehicle.origin?.name} {arrow} {vehicle.destination?.name}
          </Typography>
          <Box>
            <Typography variant="caption" color="text.secondary">
              {i18n.t(status.label)} · {vehicle.progressPercentage}%
            </Typography>
            <LinearProgress variant="determinate" value={vehicle.progressPercentage} sx={{ height: 5, borderRadius: 3 }} />
          </Box>
          {vehicle.estimatedArrival && (
            <Typography variant="caption">
              {i18n.t('زمان تخمینی رسیدن: {{time}}', { time: formatDateTime(vehicle.estimatedArrival) })}
            </Typography>
          )}
          <Typography variant="caption" color="warning.main" fontWeight={600}>
            {i18n.t('موقعیت شبیه‌سازی‌شده — GPS واقعی نیست')}
          </Typography>
          <Stack direction="row" spacing={1} sx={{ pt: 0.5 }}>
            <Button size="small" variant="contained" startIcon={<InfoOutlinedIcon />} onClick={() => onSelect?.(vehicle.fleetCode, true)}>
              {i18n.t('جزئیات')}
            </Button>
            {/* در اینترانت گوگل‌مپ در دسترس نیست، پس دکمه فقط در حالت آنلاین نمایش داده می‌شود */}
            {online && (
              <Button
                size="small"
                variant="outlined"
                startIcon={<OpenInNewIcon />}
                href={googleMapsUrl(vehicle.currentPosition)}
                target="_blank"
                rel="noopener noreferrer"
              >
                {i18n.t('گوگل‌مپ')}
              </Button>
            )}
          </Stack>
        </Stack>
      </Popup>
    </Marker>
  );
};

export default memo(VehicleMarker);
