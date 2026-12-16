import React, { memo, useEffect, useMemo, useState } from 'react';

import {
  Alert,
  Box,
  Divider,
  Grid,
  Stack,
  ToggleButton,
  ToggleButtonGroup,
  Typography,
} from '@mui/material';
import { useTranslation } from 'react-i18next';

import {
  AppButton,
  AppDialog,
  AppJalaliDatePicker,
  AppTextField,
  AppTimePicker,
  StatusChip,
} from '@/components';
import { IranPlate } from '@/components/common/plate';
import { formatJalaliDate, formatNumber } from '@/utils';
import { hasErrors, validate } from '@/validation';

import * as missionApi from '../api/missionApi';
import missionSchema from '../Validation/missionSchema';
import {
  MISSION_STATUS,
  missionStatusChipKey,
  formatMissionRoute,
  isRoundTrip,
  tripTypeLabel,
} from '../constants';

// ترتیب دکمه‌های وضعیت، هم‌جهت با روند معمول مأموریت
const STATUS_BUTTONS = [
  { value: MISSION_STATUS.PLANNED, label: 'برنامه ریزی شده' },
  { value: MISSION_STATUS.PENDING, label: 'در انتظار' },
  { value: MISSION_STATUS.RUNNING, label: 'در حال انجام' },
  { value: MISSION_STATUS.COMPLETED, label: 'به پایان رسیده' },
  { value: MISSION_STATUS.CANCELLED, label: 'لغو شده' },
];

const isEmpty = (value) => value === null || value === undefined || value === '';

const toNumberOrNull = (value) => {
  if (isEmpty(value)) return null;
  const n = Number(value);
  return Number.isNaN(n) ? null : n;
};

// همان قرارداد AppJalaliDatePicker: نیمه‌شب UTC روز محلی
const todayUtc = () => {
  const now = new Date();
  return new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
};

const nowTime = () => {
  const now = new Date();
  return `${String(now.getHours()).padStart(2, '0')}:${String(now.getMinutes()).padStart(2, '0')}`;
};

const shortTime = (value) => (value ? String(value).slice(0, 5) : '—');

const initialForm = (mission) => ({
  status: mission?.status ?? MISSION_STATUS.PLANNED,
  endDate: mission?.endDate ? new Date(mission.endDate) : null,
  endTime: mission?.endTime ?? '',
  endOdometerKm: mission?.endOdometerKm ?? '',
  distanceKm: mission?.distanceKm ?? '',
  description: mission?.description ?? '',
  startTime: '',
  startOdometerKm: '',
});

// یک ردیف «گزارش» فقط‌خواندنی
const ReportItem = ({ label, children }) => {
  const { t } = useTranslation();
  return (
    <Grid size={{ xs: 6, md: 4 }}>
      <Typography variant="caption" color="text.secondary" component="div">
        {t(label)}
      </Typography>
      <Box sx={{ fontWeight: 600, mt: 0.25 }}>{children}</Box>
    </Grid>
  );
};

// ✅ به‌روزرسانی سریع مأموریت برای اپراتور:
// بخش بالا (خودرو، راننده، مسیر، شروع) حالت گزارش دارد و فقط‌خواندنی است؛
// وضعیت و اطلاعات بازگشت/پایان قابل ثبت و اصلاح‌اند؛ ساعت/کیلومتر شروع فقط اگر خالی مانده باشند ورودی می‌گیرند.
const MissionQuickUpdateDialog = ({ open, mission, onClose, onSaved }) => {
  const { t } = useTranslation();
  const [form, setForm] = useState(() => initialForm(mission));
  const [errors, setErrors] = useState({});
  const [saveError, setSaveError] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    // فرم با هر بار باز شدن از روی مأموریت انتخاب‌شده ساخته می‌شود
    const id = setTimeout(() => {
      setForm(initialForm(mission));
      setErrors({});
      setSaveError('');
    }, 0);
    return () => clearTimeout(id);
  }, [open, mission]);

  const roundTrip = isRoundTrip(mission?.tripType);
  const startTimeMissing = isEmpty(mission?.startTime);
  const startKmMissing = isEmpty(mission?.startOdometerKm);

  const effectiveStartKm = startKmMissing ? toNumberOrNull(form.startOdometerKm) : mission?.startOdometerKm;
  const endKm = toNumberOrNull(form.endOdometerKm);
  const odometerDiff =
    effectiveStartKm !== null && effectiveStartKm !== undefined && endKm !== null && endKm >= effectiveStartKm
      ? endKm - effectiveStartKm
      : null;

  const setField = (name, value) => setForm((prev) => ({ ...prev, [name]: value }));

  const handleStatus = (_, value) => {
    if (value === null) return;
    setForm((prev) => {
      const next = { ...prev, status: value };
      // پایان مأموریت: تاریخ و ساعت خالی با «الان» پر می‌شوند (قابل اصلاح)
      if (value === MISSION_STATUS.COMPLETED) {
        if (!next.endDate) next.endDate = todayUtc();
        if (!next.endTime) next.endTime = nowTime();
      }
      return next;
    });
  };

  const missing = useMemo(() => {
    if (!mission) return [];
    const list = [];
    if (startTimeMissing) list.push('ساعت شروع');
    if (startKmMissing) list.push('کیلومتر خودرو در شروع');
    if (isEmpty(mission.endDate)) list.push(roundTrip ? 'تاریخ بازگشت به مبدأ' : 'تاریخ پایان ماموریت');
    if (isEmpty(mission.endTime)) list.push(roundTrip ? 'زمان بازگشت به مبدأ' : 'زمان پایان مأموریت');
    if (isEmpty(mission.endOdometerKm)) list.push(roundTrip ? 'کیلومتر خودرو در بازگشت به مبدأ' : 'کیلومتر خودرو در پایان');
    return list;
  }, [mission, roundTrip, startTimeMissing, startKmMissing]);

  const validateForm = () => {
    // قواعد فرم اصلی روی ترکیب مأموریت ذخیره‌شده و مقادیر این فرم
    const merged = {
      ...mission,
      startDate: mission?.startDate ? new Date(mission.startDate) : null,
      startTime: startTimeMissing ? form.startTime || null : mission.startTime,
      endDate: form.endDate,
      endTime: form.endTime || null,
    };
    const result = { ...validate(missionSchema, merged) };

    if (form.status === MISSION_STATUS.COMPLETED) {
      if (!form.endDate) result.endDate = 'برای پایان مأموریت، تاریخ بازگشت/پایان الزامی است';
      if (endKm === null) result.endOdometerKm = 'برای پایان مأموریت، کیلومتر بازگشت/پایان الزامی است';
    }
    if (endKm !== null && effectiveStartKm !== null && effectiveStartKm !== undefined && endKm < effectiveStartKm) {
      result.endOdometerKm = 'کارکرد پایان نمی‌تواند کمتر از کارکرد شروع باشد';
    }
    ['endOdometerKm', 'distanceKm', 'startOdometerKm'].forEach((field) => {
      const n = toNumberOrNull(form[field]);
      if (n !== null && n < 0 && !result[field]) result[field] = 'مقدار نمی‌تواند منفی باشد';
    });
    return result;
  };

  const handleSave = async () => {
    const validationErrors = validateForm();
    setErrors(validationErrors);
    if (hasErrors(validationErrors)) return;

    setSaving(true);
    setSaveError('');
    const response = await missionApi.updateMissionProgress(mission.id, {
      status: form.status,
      endDate: form.endDate,
      endTime: form.endTime || null,
      endOdometerKm: endKm,
      distanceKm: toNumberOrNull(form.distanceKm),
      description: form.description || null,
      startTime: startTimeMissing ? form.startTime || null : null,
      startOdometerKm: startKmMissing ? toNumberOrNull(form.startOdometerKm) : null,
    });
    setSaving(false);

    if (!response.success) {
      setSaveError(response.errors?.filter(Boolean).join(' — ') || t('خطا در ارتباط با سرور'));
      return;
    }

    missionApi.notifyMissionsChanged();
    onSaved?.();
    onClose?.();
  };

  if (!mission) return null;

  const err = (field) => (errors?.[field] ? t(errors[field]) : undefined);

  return (
    <AppDialog
      open={open}
      onClose={saving ? undefined : onClose}
      title={`${t('به‌روزرسانی سریع ماموریت')} — ${mission.missionCode ?? ''}`}
      maxWidth="md"
      actions={
        <>
          <AppButton variant="outlined" onClick={onClose} disabled={saving} labelKey="انصراف" />
          <AppButton variant="contained" onClick={handleSave} loading={saving} disabled={saving} labelKey="ذخیره" />
        </>
      }
    >
      <Stack spacing={2.5}>
        {/* ── بخش گزارش (فقط‌خواندنی) ── */}
        <Box sx={{ p: 2, borderRadius: 2, bgcolor: 'action.hover' }}>
          <Grid container spacing={2}>
            <ReportItem label="کد ماموریت">{mission.missionCode || '—'}</ReportItem>
            <ReportItem label="پلاک خودرو">
              {mission.vehicleName ? <IranPlate value={mission.vehicleName} /> : '—'}
            </ReportItem>
            <ReportItem label="نام راننده">{mission.driverName?.trim() || '—'}</ReportItem>
            <ReportItem label="نوع">{t(tripTypeLabel(mission.tripType))}</ReportItem>
            <Grid size={{ xs: 12, md: 8 }}>
              <Typography variant="caption" color="text.secondary" component="div">
                {t('مسیر')}
              </Typography>
              <Box sx={{ fontWeight: 600, mt: 0.25 }}>
                {formatMissionRoute(mission.originLocationName, mission.destinationLocationName, mission.tripType)}
              </Box>
            </Grid>
            <ReportItem label="تاریخ شروع">{formatJalaliDate(mission.startDate)}</ReportItem>
            <ReportItem label="ساعت شروع">{shortTime(mission.startTime)}</ReportItem>
            <ReportItem label="کیلومتر خودرو در شروع">{formatNumber(mission.startOdometerKm)}</ReportItem>
            <ReportItem label="وضعیت فعلی">
              <StatusChip status={missionStatusChipKey[mission.status]} />
            </ReportItem>
          </Grid>
        </Box>

        {missing.length > 0 && (
          <Alert severity="info" sx={{ '& .MuiAlert-message': { typography: 'bodyText' } }}>
            {t('اطلاعات تکمیل‌نشده')}: {missing.map((label) => t(label)).join(t('، '))}
          </Alert>
        )}

        {/* ── وضعیت ── */}
        <Box>
          <Typography variant="subtitle2" fontWeight={700} mb={1}>
            {t('وضعیت ماموریت')}
          </Typography>
          <ToggleButtonGroup
            exclusive
            value={form.status}
            onChange={handleStatus}
            size="small"
            sx={{ flexWrap: 'wrap', gap: 1, '& .MuiToggleButton-root': { borderRadius: '8px !important', border: 1, borderColor: 'divider', px: 2 } }}
          >
            {STATUS_BUTTONS.map((option) => (
              <ToggleButton key={option.value} value={option.value} color="primary">
                {t(option.label)}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>
        </Box>

        <Divider />

        {/* ── اطلاعات قابل تکمیل ── */}
        <Grid container spacing={2}>
          {startTimeMissing && (
            <Grid size={{ xs: 12, md: 6 }}>
              <AppTimePicker
                fullWidth
                label="زمان شروع مأموریت"
                value={form.startTime}
                onChange={(event) => setField('startTime', event.target.value)}
                error={!!errors.startTime}
                helperText={err('startTime')}
              />
            </Grid>
          )}

          {startKmMissing && (
            <Grid size={{ xs: 12, md: 6 }}>
              <AppTextField
                fullWidth
                type="number"
                label="کیلومتر خودرو در شروع"
                value={form.startOdometerKm}
                onChange={(event) => setField('startOdometerKm', event.target.value)}
                error={!!errors.startOdometerKm}
                helperText={err('startOdometerKm')}
              />
            </Grid>
          )}

          <Grid size={{ xs: 12, md: 6 }}>
            <AppJalaliDatePicker
              label={roundTrip ? 'تاریخ بازگشت به مبدأ' : 'تاریخ پایان ماموریت'}
              value={form.endDate}
              onChange={(value) => setField('endDate', value)}
              error={!!errors.endDate}
              helperText={err('endDate')}
            />
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <AppTimePicker
              fullWidth
              label={roundTrip ? 'زمان بازگشت به مبدأ' : 'زمان پایان مأموریت'}
              value={form.endTime ?? ''}
              onChange={(event) => setField('endTime', event.target.value)}
              error={!!errors.endTime}
              helperText={err('endTime')}
            />
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <AppTextField
              fullWidth
              type="number"
              label={roundTrip ? 'کیلومتر خودرو در بازگشت به مبدأ' : 'کیلومتر خودرو در پایان'}
              value={form.endOdometerKm}
              onChange={(event) => setField('endOdometerKm', event.target.value)}
              error={!!errors.endOdometerKm}
              helperText={err('endOdometerKm')}
            />
          </Grid>

          <Grid size={{ xs: 12, md: 6 }}>
            <AppTextField
              fullWidth
              type="number"
              label={roundTrip ? 'مسافت کل رفت و برگشت (کیلومتر)' : 'مسافت مبدا و مقصد (کیلومتر)'}
              value={form.distanceKm}
              onChange={(event) => setField('distanceKm', event.target.value)}
              error={!!errors.distanceKm}
              helperText={
                err('distanceKm') ||
                (isEmpty(form.distanceKm) && odometerDiff !== null
                  ? t('بر اساس کیلومتر شروع و پایان: {{km}} کیلومتر', { km: formatNumber(odometerDiff) })
                  : undefined)
              }
            />
          </Grid>

          <Grid size={12}>
            <AppTextField
              fullWidth
              multiline
              minRows={2}
              label="توضیحات"
              value={form.description}
              onChange={(event) => setField('description', event.target.value)}
              error={!!errors.description}
              helperText={err('description')}
            />
          </Grid>
        </Grid>

        {saveError && <Alert severity="error">{saveError}</Alert>}
      </Stack>
    </AppDialog>
  );
};

export default memo(MissionQuickUpdateDialog);
