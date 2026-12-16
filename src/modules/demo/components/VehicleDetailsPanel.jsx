import { memo, useEffect, useState } from 'react';

import {
  Alert,
  Box,
  Button,
  Chip,
  CircularProgress,
  Divider,
  Drawer,
  IconButton,
  LinearProgress,
  Stack,
  Typography,
} from '@mui/material';
import CloseIcon from '@mui/icons-material/Close';
import MyLocationIcon from '@mui/icons-material/MyLocation';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';

import i18n from '@/i18n';
import { formatDate, formatDateTime, formatMoney, formatNumber } from '@/utils';

import { publicDemoApi } from '../api/publicDemoApi';
import {
  COMPLIANCE_STATUS,
  DRIVER_STATUS,
  MISSION_STATUS,
  REPAIR_STATUS,
  statusOf,
  VEHICLE_STATUS,
} from '../utils/demoUtils';
import { IranPlate } from '@/components/common/plate';

const Section = ({ title, children }) => (
  <Box sx={{ py: 1.5 }}>
    <Typography variant="subtitle2" fontWeight={700} sx={{ mb: 1 }}>
      {i18n.t(title)}
    </Typography>
    {children}
  </Box>
);

const Field = ({ label, value }) => (
  <Box sx={{ minWidth: 0 }}>
    <Typography variant="caption" color="text.secondary" display="block">
      {i18n.t(label)}
    </Typography>
    <Typography variant="body2" fontWeight={600} sx={{ overflowWrap: 'anywhere' }}>
      {value ?? '—'}
    </Typography>
  </Box>
);

const StatusChip = ({ map, value }) => {
  const s = statusOf(map, value);
  return <Chip size="small" color={s.color} label={i18n.t(s.label)} />;
};

const ComplianceRow = ({ title, data }) => (
  <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1} sx={{ py: 0.5 }}>
    <Box>
      <Typography variant="body2" fontWeight={600}>{i18n.t(title)}</Typography>
      <Typography variant="caption" color="text.secondary">
        {data.expiryDate
          ? i18n.t('انقضا: {{date}} ({{days}} روز)', { date: formatDate(data.expiryDate), days: data.remainingDays })
          : '—'}
        {data.provider ? ` · ${data.provider}` : ''}
      </Typography>
    </Box>
    <StatusChip map={COMPLIANCE_STATUS} value={data.status} />
  </Stack>
);

// ✅ جزئیات یک خودرو در پنل کناری
const VehicleDetailsPanel = ({ fleetCode, restartToken, onClose, onLocate }) => {
  // نتیجه همراه کلید درخواست نگه داشته می‌شود؛ «در حال بارگذاری» یعنی نتیجه‌ی کلید فعلی هنوز نرسیده
  const requestKey = fleetCode ? `${fleetCode}|${restartToken}` : null;
  const [result, setResult] = useState({ key: null, detail: null, error: false });

  useEffect(() => {
    if (!requestKey) return undefined;
    let cancelled = false;
    publicDemoApi
      .vehicle(fleetCode)
      .then((detail) => !cancelled && setResult({ key: requestKey, detail, error: false }))
      .catch(() => !cancelled && setResult({ key: requestKey, detail: null, error: true }));
    return () => {
      cancelled = true;
    };
  }, [requestKey, fleetCode]);

  const current = result.key === requestKey;
  const loading = Boolean(requestKey) && !current;
  const error = current && result.error;
  const detail = current ? result.detail : null;
  const v = detail?.vehicle;
  const arrow = i18n.dir() === 'rtl' ? '←' : '→';

  return (
    <Drawer
      // MUI جهت را در تم راست‌به‌چپ خودش برعکس می‌کند ⇒ در هر دو زبان، سمت «انتهای» صفحه
      anchor="right"
      open={Boolean(fleetCode)}
      onClose={onClose}
      PaperProps={{ sx: { width: { xs: '100%', sm: 440 }, p: 2.5 } }}
    >
      <Stack direction="row" alignItems="center" spacing={1}>
        <Box sx={{ flexGrow: 1 }}>
          <Typography variant="h6" fontWeight={800}>{fleetCode}</Typography>
          {v && <IranPlate value={v.plateNumber} color={v.plateColor ?? 1} size="medium" />}
        </Box>
        {v && <StatusChip map={VEHICLE_STATUS} value={v.status} />}
        <IconButton onClick={onClose} aria-label={i18n.t('بستن')}><CloseIcon /></IconButton>
      </Stack>

      {loading && <Box sx={{ py: 6, textAlign: 'center' }}><CircularProgress /></Box>}
      {error && <Alert severity="warning" sx={{ mt: 2 }}>{i18n.t('دریافت جزئیات خودرو ممکن نشد.')}</Alert>}

      {detail && (
        <>
          <Section title="مشخصات خودرو">
            <Box sx={{ display: 'grid', gridTemplateColumns: 'repeat(2, minmax(0, 1fr))', gap: 1.5 }}>
              <Field label="نوع خودرو" value={v.vehicleType} />
              <Field label="برند و مدل" value={`${v.brand} ${v.model}`} />
              <Field label="سال ساخت" value={v.productionYear} />
              <Field label="کیلومتر فعلی" value={formatNumber(v.currentOdometer)} />
              <Field label="آخرین سرویس" value={v.lastServiceDate ? formatDate(v.lastServiceDate) : null} />
              <Field label="سرویس بعدی در کیلومتر" value={v.nextServiceDueOdometer ? formatNumber(v.nextServiceDueOdometer) : null} />
            </Box>
          </Section>
          <Divider />

          <Section title="راننده">
            {detail.driver ? (
              <Stack direction="row" alignItems="center" justifyContent="space-between">
                <Box>
                  <Typography variant="body2" fontWeight={600}>{detail.driver.fullName}</Typography>
                  <Typography variant="caption" color="text.secondary">
                    {detail.driver.personnelCode} · {detail.driver.mobileNumber}
                  </Typography>
                </Box>
                <StatusChip map={DRIVER_STATUS} value={detail.driver.status} />
              </Stack>
            ) : (
              <Typography variant="body2" color="text.secondary">{i18n.t('راننده‌ای تخصیص داده نشده است.')}</Typography>
            )}
          </Section>
          <Divider />

          {/* در مأموریت: مسیر، پیشرفت و دکمه‌ی نمایش روی نقشه */}
          {detail.currentMission && (
            <>
              <Section title="مأموریت جاری">
                <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
                  <Typography variant="body2" fontWeight={600}>
                    {detail.currentMission.origin.name} {arrow} {detail.currentMission.destination.name}
                  </Typography>
                  <StatusChip map={MISSION_STATUS} value={detail.currentMission.status} />
                </Stack>
                <Typography variant="caption" color="text.secondary" display="block">
                  {detail.currentMission.missionCode} · {detail.currentMission.cargo} ·{' '}
                  {i18n.t('{{km}} کیلومتر', { km: formatNumber(detail.currentMission.distanceKm) })}
                </Typography>
                <LinearProgress variant="determinate" value={detail.currentMission.progressPercentage} sx={{ my: 1, height: 6, borderRadius: 3 }} />
                <Typography variant="caption" display="block">
                  {detail.currentMission.estimatedArrival
                    ? i18n.t('زمان تخمینی رسیدن: {{time}}', { time: formatDateTime(detail.currentMission.estimatedArrival) })
                    : i18n.t('مأموریت به مقصد رسید')}
                </Typography>
                <Button size="small" variant="contained" startIcon={<MyLocationIcon />} sx={{ mt: 1 }} onClick={() => onLocate(fleetCode)}>
                  {i18n.t('نمایش روی نقشه')}
                </Button>
                <Typography variant="caption" color="warning.main" display="block" sx={{ mt: 0.5 }}>
                  {i18n.t('موقعیت شبیه‌سازی‌شده — GPS واقعی نیست')}
                </Typography>
              </Section>
              <Divider />
            </>
          )}

          {/* آماده: وضعیت آمادگی برای تخصیص */}
          {v.status === 'Available' && (
            <>
              <Section title="آمادگی برای تخصیص">
                <Alert severity={detail.readyForAssignment ? 'success' : 'warning'} icon={detail.readyForAssignment ? <CheckCircleIcon /> : undefined}>
                  {detail.readyForAssignment
                    ? i18n.t('این خودرو برای تخصیص به مأموریت جدید آماده است.')
                    : i18n.t('این خودرو پیش از تخصیص نیاز به رسیدگی دارد.')}
                  {detail.readinessNotes.map((note) => (
                    <Typography key={note} variant="caption" display="block">• {note}</Typography>
                  ))}
                </Alert>
              </Section>
              <Divider />
            </>
          )}

          {detail.repairs.length > 0 && (
            <>
              <Section title="تعمیرات">
                <Stack spacing={1.25}>
                  {detail.repairs.map((r) => (
                    <Box key={`${r.title}-${r.startDate}`} sx={{ p: 1.25, border: '1px solid', borderColor: 'divider', borderRadius: 1 }}>
                      <Stack direction="row" alignItems="center" justifyContent="space-between" spacing={1}>
                        <Typography variant="body2" fontWeight={700}>{r.title}</Typography>
                        <StatusChip map={REPAIR_STATUS} value={r.status} />
                      </Stack>
                      <Typography variant="caption" color="text.secondary" display="block" sx={{ my: 0.5 }}>
                        {r.problemDescription}
                      </Typography>
                      {r.status !== 'Completed' && (
                        <LinearProgress
                          variant="determinate"
                          value={r.progressPercentage}
                          color={r.status === 'Delayed' ? 'error' : r.status === 'WaitingForParts' ? 'info' : 'warning'}
                          sx={{ height: 6, borderRadius: 3, mb: 0.5 }}
                        />
                      )}
                      {r.status === 'WaitingForParts' && r.partsNote && (
                        <Alert severity="info" variant="outlined" sx={{ py: 0, mb: 0.5 }}>
                          <Typography variant="caption" display="block" fontWeight={600}>{r.partsNote}</Typography>
                          {r.partsExpectedDate && (
                            <Typography variant="caption" display="block">
                              {i18n.t('رسیدن قطعه: {{date}}', { date: formatDate(r.partsExpectedDate) })}
                            </Typography>
                          )}
                        </Alert>
                      )}
                      <Typography variant="caption" display="block">
                        {i18n.t('شروع: {{start}} · پایان پیش‌بینی‌شده: {{end}}', { start: formatDate(r.startDate), end: formatDate(r.estimatedCompletionDate) })}
                      </Typography>
                      <Typography variant="caption" display="block">
                        {i18n.t('هزینه‌ی برآوردی: {{cost}}', { cost: formatMoney(r.estimatedCost) })}
                        {r.actualCost != null && ` · ${i18n.t('هزینه‌ی واقعی: {{cost}}', { cost: formatMoney(r.actualCost) })}`}
                      </Typography>
                    </Box>
                  ))}
                </Stack>
              </Section>
              <Divider />
            </>
          )}

          <Section title="بیمه و معاینه‌ی فنی">
            <ComplianceRow title="بیمه" data={detail.insurance} />
            <ComplianceRow title="معاینه‌ی فنی" data={detail.technicalInspection} />
          </Section>
          <Divider />

          {detail.alerts.length > 0 && (
            <>
              <Section title="هشدارها">
                <Stack spacing={0.75}>
                  {detail.alerts.map((a) => (
                    <Alert key={a.id} severity={a.severity} variant="outlined">{a.message}</Alert>
                  ))}
                </Stack>
              </Section>
              <Divider />
            </>
          )}

          <Section title="تاریخچه‌ی سرویس دوره‌ای">
            <Stack spacing={0.75}>
              {detail.services.map((s) => (
                <Stack key={`${s.serviceType}-${s.serviceDate}`} direction="row" justifyContent="space-between" spacing={1}>
                  <Box>
                    <Typography variant="body2" fontWeight={600}>{s.serviceType}</Typography>
                    <Typography variant="caption" color="text.secondary">
                      {formatDate(s.serviceDate)} · {i18n.t('{{km}} کیلومتر', { km: formatNumber(s.odometerKm) })}
                      {s.nextServiceKm ? ` · ${i18n.t('بعدی: {{km}} کیلومتر', { km: formatNumber(s.nextServiceKm) })}` : ''}
                    </Typography>
                  </Box>
                  <Typography variant="caption" sx={{ whiteSpace: 'nowrap' }}>
                    {s.cost != null ? formatMoney(s.cost) : '—'}
                  </Typography>
                </Stack>
              ))}
            </Stack>
          </Section>
        </>
      )}
    </Drawer>
  );
};

export default memo(VehicleDetailsPanel);
