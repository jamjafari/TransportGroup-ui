import { memo, useState } from 'react';

import {
  Box,
  Chip,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Tabs,
  Typography,
} from '@mui/material';

import i18n from '@/i18n';
import { formatDate, formatNumber } from '@/utils';

import { DRIVER_STATUS, statusOf, VEHICLE_STATUS } from '../utils/demoUtils';
import { IranPlate } from '@/components/common/plate';

const StatusChip = ({ map, value }) => {
  const s = statusOf(map, value);
  return <Chip size="small" color={s.color} label={i18n.t(s.label)} />;
};

// گواهینامه‌ای که تاریخ اعتبارش گذشته (مقایسه‌ی روز، نه ساعت)
const isExpired = (date) => {
  if (!date) return false;
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return new Date(date) < today;
};

// موعد سرویس: هر کدام از کیلومتر یا تاریخ زودتر برسد (هم‌راستا با داشبورد اصلی: ≤ ۱۰۰۰ کیلومتر یا ≤ ۳۰ روز)
const serviceDueByDate = (v) =>
  v.remainingServiceDays != null && v.remainingServiceDays <= 30 && !(v.remainingServiceKm != null && v.remainingServiceKm <= 1000);

const serviceSoon = (v) =>
  (v.remainingServiceKm != null && v.remainingServiceKm <= 1000) || serviceDueByDate(v);

const nextServiceText = (v) => {
  if (v.remainingServiceKm == null && v.remainingServiceDays == null) return '—';
  if ((v.remainingServiceKm != null && v.remainingServiceKm <= 0) || (v.remainingServiceDays != null && v.remainingServiceDays < 0)) {
    return i18n.t('معوق');
  }
  if (serviceDueByDate(v)) return i18n.t('{{days}} روز دیگر', { days: formatNumber(v.remainingServiceDays) });
  return i18n.t('{{km}} کیلومتر دیگر', { km: formatNumber(v.remainingServiceKm) });
};

// ✅ وضعیت ۱۰ خودرو و ۱۲ راننده؛ کلیک روی ردیف خودرو جزئیات آن را باز می‌کند
const VehicleStatusTable = ({ vehicles, drivers, onOpenVehicle }) => {
  const [tab, setTab] = useState('vehicles');

  return (
    <Box>
      <Tabs value={tab} onChange={(_, v) => setTab(v)} sx={{ mb: 1 }}>
        <Tab value="vehicles" label={i18n.t('خودروها ({{count}})', { count: vehicles.length })} />
        <Tab value="drivers" label={i18n.t('رانندگان ({{count}})', { count: drivers.length })} />
      </Tabs>

      <TableContainer sx={{ overflowX: 'auto' }}>
        {tab === 'vehicles' ? (
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>{i18n.t('کد ناوگان')}</TableCell>
                <TableCell>{i18n.t('پلاک')}</TableCell>
                <TableCell>{i18n.t('نوع خودرو')}</TableCell>
                <TableCell>{i18n.t('وضعیت')}</TableCell>
                <TableCell>{i18n.t('راننده')}</TableCell>
                <TableCell>{i18n.t('سرویس بعدی')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {vehicles.map((v) => (
                <TableRow
                  key={v.fleetCode}
                  hover
                  tabIndex={0}
                  onClick={() => onOpenVehicle(v.fleetCode)}
                  onKeyDown={(e) => e.key === 'Enter' && onOpenVehicle(v.fleetCode)}
                  sx={{ cursor: 'pointer' }}
                >
                  <TableCell sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>{v.fleetCode}</TableCell>
                  <TableCell sx={{ whiteSpace: 'nowrap' }}><IranPlate value={v.plateNumber} color={v.plateColor ?? 1} /></TableCell>
                  <TableCell>
                    {v.vehicleType}
                    <Typography variant="caption" color="text.secondary" display="block">
                      {v.brand} {v.model}
                    </Typography>
                  </TableCell>
                  <TableCell><StatusChip map={VEHICLE_STATUS} value={v.status} /></TableCell>
                  <TableCell>{v.driverName || '—'}</TableCell>
                  <TableCell
                    sx={{ color: serviceSoon(v) ? 'warning.main' : 'inherit', whiteSpace: 'nowrap' }}
                  >
                    {nextServiceText(v)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        ) : (
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>{i18n.t('کد پرسنلی')}</TableCell>
                <TableCell>{i18n.t('نام')}</TableCell>
                <TableCell>{i18n.t('وضعیت')}</TableCell>
                <TableCell>{i18n.t('خودروی تخصیص‌یافته')}</TableCell>
                <TableCell>{i18n.t('اعتبار گواهینامه')}</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {drivers.map((d) => (
                <TableRow key={d.personnelCode} hover>
                  <TableCell sx={{ fontWeight: 700, whiteSpace: 'nowrap' }}>{d.personnelCode}</TableCell>
                  <TableCell>{d.fullName}</TableCell>
                  <TableCell>
                    <StatusChip map={DRIVER_STATUS} value={d.status} />
                    {d.status === 'OnLeave' && (
                      <Typography variant="caption" color="text.secondary" display="block" sx={{ mt: 0.5, whiteSpace: 'nowrap' }}>
                        {d.leaveReason}
                        {d.leaveUntil ? ` · ${i18n.t('تا {{date}}', { date: formatDate(d.leaveUntil) })}` : ''}
                      </Typography>
                    )}
                  </TableCell>
                  <TableCell>
                    {d.assignedVehicleFleetCode ? (
                      <Box
                        component="button"
                        type="button"
                        onClick={() => onOpenVehicle(d.assignedVehicleFleetCode)}
                        sx={{ all: 'unset', cursor: 'pointer', color: 'primary.main', fontWeight: 600 }}
                      >
                        {d.assignedVehicleFleetCode}
                      </Box>
                    ) : '—'}
                  </TableCell>
                  <TableCell sx={{ whiteSpace: 'nowrap' }}>
                    {formatDate(d.licenseExpiryDate)}
                    {isExpired(d.licenseExpiryDate) && (
                      <Chip size="small" color="error" label={i18n.t('منقضی')} sx={{ ms: 1, fontWeight: 700 }} />
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        )}
      </TableContainer>
    </Box>
  );
};

export default memo(VehicleStatusTable);
