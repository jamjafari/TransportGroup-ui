import { memo, useEffect, useState } from 'react';

import {
  Alert,
  Box,
  Button,
  Chip,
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
import ReceiptLongIcon from '@mui/icons-material/ReceiptLong';
import PhoneAndroidIcon from '@mui/icons-material/PhoneAndroid';
import RecordVoiceOverIcon from '@mui/icons-material/RecordVoiceOver';

import i18n from '@/i18n';
import { formatCurrency, formatDate, formatNumber, moneyUnit } from '@/utils';
import { IranPlate } from '@/components/common/plate';
import { WAYBILL_STATUS_COLOR, waybillSourceLabel, waybillStatusLabel } from '@/modules/waybills/constants';

import DriverEntryReviewBar from '@/components/common/review/DriverEntryReviewBar';
import { highlightRowSx } from '@/components/common/review/highlightRowSx';

import { publicDemoApi } from '../api/publicDemoApi';
import { routeArrow } from '../utils/display';
import useDemoReview, { DEMO_REVIEW_NOTE } from '../utils/useDemoReview';
import DemoWaybillConversation from './DemoWaybillConversation';

const PAGE = 10;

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

const waybillKey = (w) => w.waybillNumber;

const tons = (kg) => (kg ? i18n.t('{{t}} تن', { t: formatNumber(Math.round(kg / 100) / 10) }) : '—');

// ✅ بارنامه‌ها در دمو: امکان انتخابی برای باربری‌ها که مدیر سامانه برای سازمان روشن می‌کند.
// یادآوری انتخابی بودن و کاربرد آن بالای بخش نمایش داده می‌شود.
const DemoWaybillsPanel = ({ restartToken }) => {
  const [data, setData] = useState(null);
  const [failed, setFailed] = useState(false);
  const [shown, setShown] = useState(PAGE);
  const [conversationOpen, setConversationOpen] = useState(false);

  useEffect(() => {
    let active = true;
    publicDemoApi
      .waybills()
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

  const summary = data?.summary;
  const items = data?.items ?? [];
  const voice = items.find((w) => w.hasConversation);
  // ✅ بارنامه‌های ثبت راننده که دفتر هنوز «تکمیل شد» نزده: برجسته
  const review = useDemoReview(items, waybillKey, restartToken);

  return (
    <Paper variant="outlined" sx={{ p: 2, borderRadius: 2, minWidth: 0 }} id="demo-waybills">
      <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap sx={{ mb: 1.5 }}>
        <ReceiptLongIcon color="primary" />
        <Typography variant="subtitle1" fontWeight={800}>
          {i18n.t('بارنامه‌ها')}
        </Typography>
        <Chip size="small" color="secondary" variant="outlined" label={i18n.t('امکان انتخابی')} />
        <Chip size="small" color="primary" variant="outlined" label={i18n.t('مناسب باربری‌ها')} />
      </Stack>

      <Alert severity="info" variant="outlined" sx={{ mb: 2 }}>
        {i18n.t(
          'یادآوری: بارنامه یک امکان انتخابی است که مدیر سامانه برای هر سازمان جداگانه فعال می‌کند. برای باربری‌ها و شرکت‌هایی که برای هر بار کامیون بارنامه دارند مفید است: ثبت مشخصات بارنامه در دفتر، خواندن تصویر بارنامه با هوش مصنوعی و ثبت بارنامه توسط راننده در جاده با گفتگو. در این سازمان نمونه روشن است.',
        )}
      </Alert>

      {failed && !data && <Alert severity="warning">{i18n.t('دریافت بارنامه‌ها ممکن نشد.')}</Alert>}

      {!data && !failed && <Skeleton variant="rounded" height={160} />}

      {summary && (
        <Stack direction="row" spacing={1.5} flexWrap="wrap" useFlexGap sx={{ mb: 2 }}>
          <Kpi label="بار در راه" value={formatNumber(summary.inTransit)} />
          <Kpi label="تحویل‌شده" value={formatNumber(summary.delivered)} />
          <Kpi label="ثبت راننده در جاده" value={formatNumber(summary.fromDriverApp)} />
          <Kpi label="نیازمند تکمیل" value={formatNumber(review.pendingCount)} />
          <Kpi label="جمع وزن" value={tons(summary.totalWeightKg)} />
          <Kpi label="جمع کرایه ({{unit}})" labelValues={{ unit: moneyUnit() }} value={formatCurrency(summary.totalFreight)} />
        </Stack>
      )}

      {voice && (
        <Paper
          variant="outlined"
          sx={{ p: 1.5, mb: 2, borderRadius: 2, borderColor: 'secondary.main', display: 'flex', gap: 1.5, alignItems: 'center', flexWrap: 'wrap' }}
        >
          <RecordVoiceOverIcon color="secondary" />
          <Box sx={{ flex: '1 1 260px', minWidth: 0 }}>
            <Typography variant="body2" fontWeight={700}>
              {i18n.t('نمونه: بارنامه‌ای که راننده در جاده با گفتگو ثبت کرد')}
            </Typography>
            <Typography variant="caption" color="text.secondary" component="div">
              {i18n.t('بارنامه‌ی {{number}} · {{driver}} · {{origin}} ← {{destination}} · {{cargo}}', {
                number: voice.waybillNumber,
                driver: voice.driverName ?? '—',
                origin: voice.origin,
                destination: voice.destination,
                cargo: voice.cargoType,
              })}
            </Typography>
          </Box>
          <Button variant="contained" color="secondary" size="small" startIcon={<RecordVoiceOverIcon />} onClick={() => setConversationOpen(true)}>
            {i18n.t('دیدن گفتگو')}
          </Button>
        </Paper>
      )}

      {items.length > 0 && (
        <>
          <DriverEntryReviewBar
            count={review.pendingCount}
            filtering={review.filtering}
            onToggle={review.toggleReviewOnly}
            note={DEMO_REVIEW_NOTE}
          />
          <Typography variant="caption" color="text.secondary" component="div" sx={{ mb: 1 }}>
            {i18n.t('بارنامه‌های {{days}} روز اخیر؛ بارهای در راه اول آمده‌اند.', { days: summary?.days ?? 60 })}
          </Typography>
          <TableContainer sx={{ maxWidth: '100%', overflowX: 'auto' }}>
            <Table size="small" sx={{ minWidth: 1000 }}>
              <TableHead>
                <TableRow>
                  <TableCell>{i18n.t('شماره بارنامه')}</TableCell>
                  <TableCell>{i18n.t('تاریخ صدور')}</TableCell>
                  <TableCell>{i18n.t('خودرو')}</TableCell>
                  <TableCell>{i18n.t('راننده')}</TableCell>
                  <TableCell>{i18n.t('مسیر')}</TableCell>
                  <TableCell>{i18n.t('کالا')}</TableCell>
                  <TableCell>{i18n.t('وزن')}</TableCell>
                  <TableCell>{i18n.t('کرایه ({{unit}})', { unit: moneyUnit() })}</TableCell>
                  <TableCell>{i18n.t('وضعیت')}</TableCell>
                  <TableCell>{i18n.t('ثبت از')}</TableCell>
                  <TableCell>{i18n.t('بررسی دفتر')}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {review.visible.slice(0, shown).map((w) => (
                  <TableRow key={w.waybillNumber} hover sx={highlightRowSx(review.isPending(w) ? 'warning' : null)}>
                    <TableCell sx={{ fontFamily: 'monospace', direction: 'ltr', textAlign: 'start' }}>{w.waybillNumber}</TableCell>
                    <TableCell>{formatDate(w.issueDate)}</TableCell>
                    <TableCell>
                      <IranPlate value={w.plateNumber} color={w.plateColor ?? 1} size="small" />
                    </TableCell>
                    <TableCell>{w.driverName ?? '—'}</TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                      {w.origin} {routeArrow()} {w.destination}
                    </TableCell>
                    <TableCell>
                      {w.cargoType}
                      {w.packageCount ? (
                        <Typography variant="caption" color="text.secondary" component="div">
                          {formatNumber(w.packageCount)} {w.packagingType}
                        </Typography>
                      ) : null}
                    </TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>{tons(w.weightKg)}</TableCell>
                    <TableCell>{formatCurrency(w.freightAmount)}</TableCell>
                    <TableCell>
                      <Chip size="small" color={WAYBILL_STATUS_COLOR[w.status] ?? 'default'} label={i18n.t(waybillStatusLabel(w.status))} />
                    </TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                      {w.source === 'DriverApp' && <PhoneAndroidIcon fontSize="inherit" sx={{ verticalAlign: 'middle', me: 0.5 }} />}
                      {i18n.t(waybillSourceLabel(w.source))}
                      {w.hasConversation && (
                        <Button size="small" color="secondary" sx={{ ms: 0.5, minWidth: 0 }} onClick={() => setConversationOpen(true)}>
                          {i18n.t('گفتگو')}
                        </Button>
                      )}
                    </TableCell>
                    <TableCell sx={{ whiteSpace: 'nowrap' }}>
                      {review.isPending(w) ? (
                        <Button size="small" variant="contained" color="warning" onClick={() => review.complete(w)}>
                          {i18n.t('تکمیل شد')}
                        </Button>
                      ) : w.source === 'DriverApp' ? (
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
      <DemoWaybillConversation open={conversationOpen} onClose={() => setConversationOpen(false)} />
    </Paper>
  );
};

export default memo(DemoWaybillsPanel);
