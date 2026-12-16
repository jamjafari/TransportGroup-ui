import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useNavigate } from 'react-router-dom';

import {
  Alert, Box, Chip, CircularProgress, Divider, MenuItem, Paper, Stack, TextField, ToggleButton, ToggleButtonGroup, Typography,
} from '@mui/material';
import LocalGasStationIcon from '@mui/icons-material/LocalGasStation';

import apiClient from '@/core/http/axiosClient';
import { getCurrentLocale } from '@/i18n';
import { fuelTypeOptions } from '@/modules/fleet/vehicles/constants';
import { formatDate, formatMoney, formatNumber, moneyUnit } from '@/utils';

import ComparisonBarChart from './ComparisonBarChart';
import FuelGapAlerts from './FuelGapAlerts';
import { IranPlate } from '@/components/common/plate';

const loadDashboard = async (vehicleId) =>
  (await apiClient.get('/driver/vehicle-dashboard', {
    params: { vehicleId: vehicleId || undefined, calendar: getCurrentLocale().calendar },
  })).data;

const Stat = ({ label, value, hint, color }) => (
  <Paper variant="outlined" sx={{ p: 1.25, borderRadius: 2, flex: '1 1 140px', minWidth: 0 }}>
    <Typography variant="caption" color="text.secondary" display="block">{label}</Typography>
    <Typography variant="subtitle1" fontWeight={700} color={color} noWrap>{value}</Typography>
    {hint && <Typography variant="caption" color="text.secondary" display="block" noWrap>{hint}</Typography>}
  </Paper>
);

// روزهای مانده تا تاریخ؛ منفی یعنی گذشته
const daysUntil = (date) => (date ? Math.ceil((new Date(date).getTime() - Date.now()) / 86400000) : null);

const ExpiryChip = ({ label, date, t }) => {
  if (!date) return <Chip size="small" variant="outlined" label={`${label}: ${t('ثبت نشده')}`} />;
  const days = daysUntil(date);
  const color = days < 0 ? 'error' : days <= 30 ? 'warning' : 'success';
  return (
    <Chip
      size="small"
      color={color}
      variant={days <= 30 ? 'filled' : 'outlined'}
      label={days < 0
        ? `${label}: ${t('منقضی شده')}`
        : `${label}: ${formatDate(date)} (${t('{{days}} روز', { days: formatNumber(days) })})`}
    />
  );
};

// ✅ «خودروی من» در اپ راننده: کارکرد، مصرف سوخت و هزینه در مقایسه با میانگین ناوگان، آخرین سوخت‌گیری‌ها و انقضای مدارک
const DriverVehiclePanel = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [vehicleId, setVehicleId] = useState(null);
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [metric, setMetric] = useState('consumption');

  const load = useCallback(async (id) => {
    setLoading(true);
    setError(null);
    try {
      setData(await loadDashboard(id));
    } catch (err) {
      setError(err?.response?.data?.message || t('اطلاعات خودرو بارگذاری نشد.'));
    } finally {
      setLoading(false);
    }
  }, [t]);

  useEffect(() => { load(vehicleId); }, [load, vehicleId]);

  if (loading && !data) return <Box sx={{ p: 4, textAlign: 'center' }}><CircularProgress size={28} /></Box>;
  if (error) return <Box sx={{ p: 2 }}><Alert severity="error">{error}</Alert></Box>;
  if (!data || data.vehicles.length === 0) {
    return (
      <Box sx={{ p: 2 }}>
        <Alert severity="info">{t('خودرویی به شما تخصیص داده نشده و مأموریت بازی هم ندارید؛ پس از تخصیص خودرو، اطلاعات آن اینجا دیده می‌شود.')}</Alert>
      </Box>
    );
  }

  const fuelLabel = fuelTypeOptions.find((o) => o.value === data.fuelType)?.label;
  const l100 = (v) => (v == null ? '—' : t('{{v}} لیتر/۱۰۰ک‌م', { v: formatNumber(v, { maximumFractionDigits: 1 }) }));
  const better = data.avgConsumptionL100 != null && data.fleetAvgConsumptionL100 != null
    ? data.avgConsumptionL100 <= data.fleetAvgConsumptionL100 : null;
  const points = data.months.map((m) => (metric === 'consumption'
    ? { label: m.name, mine: m.consumptionL100, fleet: m.fleetConsumptionL100 }
    : { label: m.name, mine: m.cost || null, fleet: m.fleetCostPerVehicle }));

  return (
    <Box sx={{ height: '100%', overflow: 'auto', px: 2, py: 1.5 }}>
      <Stack spacing={1.75}>
        {data.vehicles.length > 1 ? (
          <TextField select size="small" label={t('خودرو')} value={String(data.vehicleId)} onChange={(e) => setVehicleId(Number(e.target.value))}>
            {data.vehicles.map((v) => (
              <MenuItem key={v.vehicleId} value={String(v.vehicleId)} sx={{ gap: 1 }}>
                <IranPlate value={v.plateNumber} />{v.title ? <Typography variant="body2">{v.title}</Typography> : null}
              </MenuItem>
            ))}
          </TextField>
        ) : (
          <Paper variant="outlined" sx={{ p: 1.25, borderRadius: 2, display: 'flex', alignItems: 'center', gap: 1.25 }}>
            <LocalGasStationIcon color="primary" />
            <Box sx={{ minWidth: 0 }}>
              <IranPlate value={data.plateNumber} size="medium" />
              <Typography variant="caption" color="text.secondary" display="block">
                {data.title ? `${data.title} · ` : ''}{t(fuelLabel ?? '—')}
              </Typography>
            </Box>
          </Paper>
        )}

        <FuelGapAlerts
          gaps={data.gaps}
          onRecord={(gap) => navigate(`/driver/fuel?gap=${gap.id}`)}
          onChanged={() => load(vehicleId)}
        />

        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          <Stat label={t('کیلومتر فعلی')} value={formatNumber(data.currentKM)} />
          {/* ✅ مصرف بین دو سوخت‌گیری آخر */}
          <Stat
            label={t('مصرف دو سوخت‌گیری آخر')}
            value={l100(data.lastIntervalL100)}
            hint={data.lastIntervalKm == null
              ? t('حداقل دو سوخت‌گیری لازم است')
              : data.lastIntervalExcluded
                ? t('در میانگین حساب نمی‌شود (هشدار)')
                : t('{{km}} کیلومتر · {{liters}} لیتر', {
                  km: formatNumber(data.lastIntervalKm),
                  liters: formatNumber(data.lastIntervalLiters, { maximumFractionDigits: 1 }),
                })}
            color={data.lastIntervalExcluded ? 'warning.main' : undefined}
          />
          <Stat label={t('کیلومتر این ماه')} value={formatNumber(data.kmThisMonth)} />
          <Stat
            label={t('میانگین مصرف (۶ ماه)')}
            value={l100(data.avgConsumptionL100)}
            hint={data.fleetAvgConsumptionL100 != null ? `${t('میانگین ناوگان')}: ${l100(data.fleetAvgConsumptionL100)}` : undefined}
            color={better == null ? undefined : better ? 'success.main' : 'warning.main'}
          />
          <Stat
            label={t('هزینه‌ی سوخت این ماه')}
            value={formatMoney(data.fuelCostThisMonth)}
            hint={data.fleetAvgCostThisMonth != null ? `${t('میانگین هر خودرو')}: ${formatMoney(data.fleetAvgCostThisMonth)}` : `${formatNumber(data.litersThisMonth)} ${t('لیتر')}`}
          />
        </Stack>

        {data.excludedIntervals > 0 && (
          <Typography variant="caption" color="text.secondary">
            {t('{{count}} بازه‌ی دارای هشدار فراموشی ثبت سوخت‌گیری در میانگین مصرف حساب نشده است.', { count: formatNumber(data.excludedIntervals) })}
          </Typography>
        )}

        {better != null && (
          <Alert severity={better ? 'success' : 'warning'} sx={{ py: 0 }}>
            {better
              ? t('مصرف سوخت خودروی شما از میانگین ناوگان کمتر یا برابر است.')
              : t('مصرف سوخت خودروی شما از میانگین ناوگان بیشتر است؛ فشار باد لاستیک‌ها و سبک رانندگی را بررسی کنید.')}
          </Alert>
        )}

        <Paper variant="outlined" sx={{ p: 1.5, borderRadius: 2 }}>
          <Stack direction="row" alignItems="center" spacing={1} sx={{ mb: 1 }}>
            <Typography variant="subtitle2" fontWeight={700} sx={{ flexGrow: 1 }}>{t('مقایسه با میانگین ناوگان (۶ ماه)')}</Typography>
            <ToggleButtonGroup size="small" exclusive value={metric} onChange={(_, v) => v && setMetric(v)}>
              <ToggleButton value="consumption">{t('مصرف')}</ToggleButton>
              <ToggleButton value="cost">{t('هزینه')}</ToggleButton>
            </ToggleButtonGroup>
          </Stack>
          <ComparisonBarChart
            points={points}
            mineLabel={t('خودروی من')}
            fleetLabel={t('میانگین ناوگان')}
            money={metric === 'cost'}
          />
          <Typography variant="caption" color="text.secondary">
            {metric === 'consumption'
              ? t('لیتر در ۱۰۰ کیلومتر، از کیلومتر و لیتر سوخت‌گیری‌ها.')
              : t('هزینه‌ی سوخت ماهانه به {{unit}}؛ میانگین = هزینه‌ی کل ناوگان ÷ خودروهایی که سوخت‌گیری داشته‌اند.', { unit: moneyUnit() })}
          </Typography>
        </Paper>

        <Stack direction="row" spacing={1} flexWrap="wrap" useFlexGap>
          <ExpiryChip label={t('بیمه')} date={data.insuranceEndsAt} t={t} />
          <ExpiryChip label={t('معاینه فنی')} date={data.inspectionExpiresAt} t={t} />
        </Stack>

        <Box>
          <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 0.5 }}>{t('آخرین سوخت‌گیری‌ها')}</Typography>
          {data.recentFuel.length === 0 ? (
            <Typography variant="body2" color="text.secondary">{t('سوخت‌گیری‌ای ثبت نشده است.')}</Typography>
          ) : (
            <Stack divider={<Divider flexItem />} spacing={0.75}>
              {data.recentFuel.map((f, index) => (
                <Stack key={`${f.fuelDate}-${index}`} direction="row" justifyContent="space-between" spacing={1}>
                  <Box sx={{ minWidth: 0 }}>
                    <Typography variant="body2" fontWeight={600}>{t('{{liters}} لیتر', { liters: formatNumber(f.liters) })}</Typography>
                    <Typography variant="caption" color="text.secondary" noWrap>
                      {formatDate(f.fuelDate)} — {t('کیلومتر {{km}}', { km: formatNumber(f.odometerKM) })}{f.station ? ` — ${f.station}` : ''}
                    </Typography>
                  </Box>
                  <Typography variant="body2" sx={{ whiteSpace: 'nowrap' }}>{formatMoney(f.cost)}</Typography>
                </Stack>
              ))}
            </Stack>
          )}
        </Box>
      </Stack>
    </Box>
  );
};

export default DriverVehiclePanel;
