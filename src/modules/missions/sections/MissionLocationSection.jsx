import { memo, useEffect } from 'react';
import { useTranslation } from 'react-i18next';

import Grid from '@mui/material/Grid';
import { Alert, Stack, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import SyncAltIcon from '@mui/icons-material/SyncAlt';
import ArrowRightAltIcon from '@mui/icons-material/ArrowRightAlt';

import useMissionLocation from '../hooks/useMissionLocation';
import RoutePlanner from '../components/RoutePlanner';
import { AppFormSection, AppAutocompleteform } from '@/components';
import { MISSION_TRIP_TYPE, formatMissionRoute, isRoundTrip } from '../constants';

const MissionLocationSection = ({ values, errors, setFieldValue }) => {
  const { t } = useTranslation();
  const { locations, loading: locationsLoading, getLocations } = useMissionLocation();

  useEffect(() => {
    getLocations();
  }, [getLocations]);

  const roundTrip = isRoundTrip(values.tripType);
  const origin = locations.find((location) => location.id === values.originLocationId) || null;
  const destination = locations.find((location) => location.id === values.destinationLocationId) || null;

  return (
    <AppFormSection title="مبدا و مقصد">
      <Stack spacing={2}>
        <Stack spacing={1}>
          <Typography variant="body2" fontWeight={700}>
            {t('نوع مأموریت')}
          </Typography>
          <ToggleButtonGroup
            exclusive
            color="primary"
            value={values.tripType}
            onChange={(_, value) => value && setFieldValue('tripType', value)}
            aria-label={t('نوع مأموریت')}
            sx={{ flexWrap: 'wrap' }}
          >
            <ToggleButton value={MISSION_TRIP_TYPE.ROUND_TRIP} sx={{ gap: 1, px: 2 }}>
              <SyncAltIcon fontSize="small" />
              {t('رفت و برگشت')}
            </ToggleButton>
            <ToggleButton value={MISSION_TRIP_TYPE.ONE_WAY} sx={{ gap: 1, px: 2 }}>
              <ArrowRightAltIcon fontSize="small" sx={{ transform: 'scaleX(-1)' }} />
              {t('رفت')}
            </ToggleButton>
          </ToggleButtonGroup>
        </Stack>

        <Grid container spacing={2}>
          <Grid size={{ xs: 12, md: 6 }}>
            <AppAutocompleteform
              fullWidth
              required
              label="مبدا"
              name="originLocationId"
              options={locations}
              loading={locationsLoading}
              value={origin}
              getOptionLabel={(option) => option?.name || ''}
              isOptionEqualToValue={(option, value) => option?.id === value?.id}
              onChange={(event, value) => setFieldValue('originLocationId', value?.id || null)}
              error={!!errors?.originLocationId}
              helperText={errors?.originLocationId}
            />
          </Grid>
          <Grid size={{ xs: 12, md: 6 }}>
            <AppAutocompleteform
              fullWidth
              required
              label={roundTrip ? 'مقصد (نقطه‌ی برگشت)' : 'مقصد'}
              name="destinationLocationId"
              options={locations}
              loading={locationsLoading}
              value={destination}
              getOptionLabel={(option) => option?.name || ''}
              isOptionEqualToValue={(option, value) => option?.id === value?.id}
              onChange={(event, value) => setFieldValue('destinationLocationId', value?.id || null)}
              error={!!errors?.destinationLocationId}
              helperText={errors?.destinationLocationId}
            />
          </Grid>
        </Grid>

        <Alert severity="info" icon={roundTrip ? <SyncAltIcon /> : <ArrowRightAltIcon sx={{ transform: 'scaleX(-1)' }} />}>
          {origin && destination && (
            <Typography component="span" fontWeight={700} sx={{ display: 'block' }}>
              {formatMissionRoute(origin.name, destination.name, values.tripType)}
            </Typography>
          )}
          {roundTrip
            ? t('مأموریت با بازگشت خودرو به مبدأ پایان می‌یابد؛ تاریخ، زمان و کیلومتر پایان را هنگام بازگشت به مبدأ وارد کنید.')
            : t('مأموریت با رسیدن خودرو به مقصد پایان می‌یابد.')}
        </Alert>

        {/* ✅ مسیرهای پیشنهادی موتور مسیریابی داخلی */}
        <RoutePlanner values={values} setFieldValue={setFieldValue} />
      </Stack>
    </AppFormSection>
  );
};

export default memo(MissionLocationSection);
