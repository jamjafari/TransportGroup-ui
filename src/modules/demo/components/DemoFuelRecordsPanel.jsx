import { memo, useEffect, useState } from 'react';

import {
  Alert,
  Box,
  Button,
  Paper,
  Skeleton,
  Stack,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Typography,
} from '@mui/material';
import LocalGasStationIcon from '@mui/icons-material/LocalGasStation';
import PhoneAndroidIcon from '@mui/icons-material/PhoneAndroid';

import i18n from '@/i18n';
import { formatCurrency, formatDate, formatNumber, moneyUnit } from '@/utils';
import { IranPlate } from '@/components/common/plate';
import DriverEntryReviewBar from '@/components/common/review/DriverEntryReviewBar';
import { highlightRowSx } from '@/components/common/review/highlightRowSx';

import { publicDemoApi } from '../api/publicDemoApi';
import useDemoReview, { DEMO_REVIEW_NOTE } from '../utils/useDemoReview';

const PAGE = 10;
// دمو شناسه نمی‌فرستد؛ خودرو + کیلومتر در عمل یکتاست
const fuelKey = (f) => `${f.fleetCode ?? f.plateNumber}-${f.odometerKm}`;

// labelValues ⇐ متغیرهای برچسب (مثلاً {{unit}} برای واحد مبالغ)
const Kpi = ({ label, labelValues, value }) => (
  <Paper variant="outlined" sx={{ px: 2, py: 1.25, borderRadius: 2, flex: '1 1 140px', minWidth: 0 }}>
    <Typography variant="caption" color="text.secondary" noWrap component="div">
      {i18n.t(label, labelValues)}
    </Typography>
    <Typography variant="h6" fontWeight={800} noWrap>
      {value}
    </Typography>
  </Paper>
);

// ✅ سوخت‌گیری‌های اخیر از نگاه دفتر: هر سوخت‌گیری که راننده در اپ ثبت کرده برجسته است
// تا اپراتور رسید/مدارک را کامل کند و «تکمیل شد» بزند (در دمو فقط محلی).
const DemoFuelRecordsPanel = ({ restartToken }) => {
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);
  const [shown, setShown] = useState(PAGE);

  useEffect(() => {
    let active = true;
    publicDemoApi
      .fuelRecords()
      .then((result) => {
        if (!active) return;
        setData(result);
        setFailed(false);
      })
      .catch(() => {
        if (active) setFailed(true);
      });
    return () => {
      active = false;
    };
  }, [restartToken]);

  const items = data?.items ?? [];
  const review = useDemoReview(items, fuelKey, restartToken);

  return (
    <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, minWidth: 0 }} id="demo-fuel-records">
      <Stack direction="row" spacing={1} alignItems="center" sx={{ mb: 1.5 }}>
        <LocalGasStationIcon color="primary" />
        <Typography variant="subtitle1" fontWeight={800}>
          {i18n.t('سوخت‌گیری‌ها')}
        </Typography>
      </Stack>

      {failed && !data && <Alert severity="warning">{i18n.t('دریافت سوخت‌گیری‌ها ممکن نشد.')}</Alert>}
      {!data && !failed && <Skeleton variant="rounded" height={160} />}

      {data && (
        <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap sx={{ mb: 2 }}>
          <Kpi label="سوخت‌گیری در ۳۰ روز" value={formatNumber(data.count)} />
          <Kpi label="لیتر در ۳۰ روز" value={formatNumber(Math.round(data.liters))} />
          <Kpi label="هزینه در ۳۰ روز ({{unit}})" labelValues={{ unit: moneyUnit() }} value={formatCurrency(data.cost)} />
          <Kpi label="نیازمند تکمیل" value={formatNumber(review.pendingCount)} />
        </Stack>
      )}

      {items.length > 0 && (
        <>
          <DriverEntryReviewBar
            count={review.pendingCount}
            filtering={review.filtering}
            onToggle={review.toggleReviewOnly}
            note={DEMO_REVIEW_NOTE}
          />
          <TableContainer sx={{ maxWidth: '100%', overflowX: 'auto' }}>
            <Table size="small" sx={{ minWidth: 820 }}>
              <TableHead>
                <TableRow>
                  <TableCell>{i18n.t('تاریخ')}</TableCell>
                  <TableCell>{i18n.t('خودرو')}</TableCell>
                  <TableCell>{i18n.t('راننده')}</TableCell>
                  <TableCell>{i18n.t('کیلومتر')}</TableCell>
                  <TableCell>{i18n.t('لیتر')}</TableCell>
                  <TableCell>{i18n.t('مبلغ ({{unit}})', { unit: moneyUnit() })}</TableCell>
                  <TableCell>{i18n.t('ثبت از')}</TableCell>
                  <TableCell>{i18n.t('بررسی دفتر')}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {review.visible.slice(0, shown).map((f) => (
                  <TableRow key={fuelKey(f)} hover sx={highlightRowSx(review.isPending(f) ? 'warning' : null)}>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>{formatDate(f.fuelDate)}</TableCell>
                    <TableCell>
                      <IranPlate value={f.plateNumber} color={f.plateColor ?? 1} size="small" />
                    </TableCell>
                    <TableCell>{f.driverName ?? '—'}</TableCell>
                    <TableCell>{formatNumber(f.odometerKm)}</TableCell>
                    <TableCell>{formatNumber(f.liters)}</TableCell>
                    <TableCell>{formatCurrency(f.totalCost)}</TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                      {f.fromDriverApp && <PhoneAndroidIcon fontSize="inherit" sx={{ verticalAlign: 'middle', me: 0.5 }} />}
                      {i18n.t(f.fromDriverApp ? 'اپ راننده' : 'دفتر')}
                    </TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                      {review.isPending(f) ? (
                        <Button size="small" variant="contained" color="warning" onClick={() => review.complete(f)}>
                          {i18n.t('تکمیل شد')}
                        </Button>
                      ) : f.fromDriverApp ? (
                        <Typography variant="caption" color="success.main">
                          {i18n.t('بررسی شد')}
                        </Typography>
                      ) : (
                        '—'
                      )}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
          {review.visible.length > shown && (
            <Box sx={{ textAlign: 'center', mt: 1 }}>
              <Button size="small" onClick={() => setShown((n) => n + PAGE)}>
                {i18n.t('نمایش بیشتر')}
              </Button>
            </Box>
          )}
        </>
      )}
    </Paper>
  );
};

export default memo(DemoFuelRecordsPanel);
