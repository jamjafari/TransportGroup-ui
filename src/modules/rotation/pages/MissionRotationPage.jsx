import { useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Alert, Box, Button, Chip, Dialog, DialogActions, DialogContent, DialogTitle, Paper, Stack, Tab, Table, TableBody,
  MenuItem, TableCell, TableHead, TableRow, Tabs, TextField, ToggleButton, ToggleButtonGroup, Typography,
} from '@mui/material';
import RefreshIcon from '@mui/icons-material/Refresh';

import { AppJalaliDatePicker } from '@/components';
import { useAuth } from '@/hooks';
import { formatDate, formatNumber } from '@/utils';

import { endRotationExclusion, excludeFromRotation, getRotation } from '../api/rotationApi';
import { IranPlate } from '@/components/common/plate';

const STATE = {
  Available: { label: 'آماده', color: 'success' },
  Busy: { label: 'در مأموریت', color: 'info' },
  InRepair: { label: 'در تعمیر', color: 'warning' },
  Excluded: { label: 'خارج از نوبت', color: 'default' },
};

// نوع استثنا؛ فقط مرخصی و استعلاجی راننده را در داشبورد «در مرخصی» نشان می‌دهند
const EXCLUSION_KINDS = {
  Leave: 'مرخصی',
  SickLeave: 'مرخصی استعلاجی',
  Repair: 'تعمیر',
  SpecialAssignment: 'مأموریت ویژه',
  Other: 'سایر',
};
const KINDS_BY_SUBJECT = {
  Driver: ['Leave', 'SickLeave', 'SpecialAssignment', 'Other'],
  Vehicle: ['Repair', 'SpecialAssignment', 'Other'],
};

// ✅ صفحه‌ی «نوبت‌دهی مأموریت»: کمترین مسافت بازه اول (تساوی ⇐ مأموریت کمتر، سپس دورترین مأموریت قبلی).
// در مأموریت، در تعمیر و استثناها پیشنهاد نمی‌شوند. فقط پیشنهاد است؛ انتخاب نهایی با مدیر نقلیه.
const MissionRotationPage = () => {
  const { t } = useTranslation();
  const { can } = useAuth();
  const canManage = can('Rotation.Manage');

  const [months, setMonths] = useState(3);
  const [tab, setTab] = useState('drivers');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);
  const [dialog, setDialog] = useState(null); // { row, subjectType }
  const [kind, setKind] = useState('Leave');
  const [reason, setReason] = useState('');
  const [until, setUntil] = useState(null);
  const [saving, setSaving] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setData(await getRotation(months));
    } catch (err) {
      setError(err);
    } finally {
      setLoading(false);
    }
  }, [months]);

  useEffect(() => { load(); }, [load]);

  const openExclude = (row) => {
    const subjectType = tab === 'drivers' ? 'Driver' : 'Vehicle';
    setKind(KINDS_BY_SUBJECT[subjectType][0]);
    setReason('');
    setUntil(null);
    setDialog({ row, subjectType });
  };

  const saveExclude = async () => {
    setSaving(true);
    try {
      await excludeFromRotation({
        subjectType: dialog.subjectType,
        subjectId: dialog.row.id,
        kind,
        reason,
        until: until ? new Date(until).toISOString() : null,
      });
      setMessage({ severity: 'success', text: t('«{{name}}» از نوبت کنار گذاشته شد.', { name: dialog.row.title }) });
      setDialog(null);
      load();
    } catch (err) {
      setMessage({ severity: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  const restore = async (row) => {
    try {
      await endRotationExclusion(row.exclusionId);
      setMessage({ severity: 'success', text: t('«{{name}}» به نوبت برگشت.', { name: row.title }) });
      load();
    } catch (err) {
      setMessage({ severity: 'error', text: err.message });
    }
  };

  const rows = tab === 'drivers' ? data?.drivers ?? [] : data?.vehicles ?? [];
  const next = rows.find((r) => r.rank === 1);

  return (
    <Paper elevation={0} sx={{ p: { xs: 2, md: 3 }, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
      <Stack spacing={2.5}>
        <Stack direction={{ xs: 'column', md: 'row' }} spacing={1.5} justifyContent="space-between" alignItems={{ md: 'center' }}>
          <Stack spacing={0.5}>
            <Typography variant="pageTitle">{t('نوبت‌دهی مأموریت')}</Typography>
            <Typography variant="pageSubtitle" color="text.secondary">
              {t('رانندگان و خودروهایی که در این بازه کمترین مسافت را داشته‌اند، اول پیشنهاد می‌شوند.')}
            </Typography>
          </Stack>
          <Stack direction="row" spacing={1} alignItems="center">
            <ToggleButtonGroup size="small" exclusive value={months} onChange={(_, v) => v && setMonths(v)}>
              <ToggleButton value={1}>{t('یک ماه اخیر')}</ToggleButton>
              <ToggleButton value={3}>{t('سه ماه اخیر')}</ToggleButton>
            </ToggleButtonGroup>
            <Button startIcon={<RefreshIcon />} onClick={load} disabled={loading}>{t('بازخوانی')}</Button>
          </Stack>
        </Stack>

        {error && <Alert severity="error">{error.message}</Alert>}
        {message && <Alert severity={message.severity} onClose={() => setMessage(null)}>{message.text}</Alert>}

        <Tabs value={tab} onChange={(_, v) => setTab(v)}>
          <Tab value="drivers" label={t('رانندگان')} />
          <Tab value="vehicles" label={t('خودروها')} />
        </Tabs>

        {next && (
          <Alert severity="info">
            {t('نوبت بعدی: {{name}} — {{km}} کیلومتر در این بازه', { name: next.title, km: formatNumber(next.distanceKm) })}
          </Alert>
        )}

        <Box sx={{ overflowX: 'auto' }}>
          <Table size="small">
            <TableHead>
              <TableRow>
                <TableCell>{t('نوبت')}</TableCell>
                <TableCell>{tab === 'drivers' ? t('راننده') : t('خودرو')}</TableCell>
                <TableCell>{t('مسافت (کیلومتر)')}</TableCell>
                <TableCell>{t('تعداد مأموریت')}</TableCell>
                <TableCell>{t('آخرین مأموریت')}</TableCell>
                <TableCell>{t('وضعیت')}</TableCell>
                {canManage && <TableCell>{t('عملیات')}</TableCell>}
              </TableRow>
            </TableHead>
            <TableBody>
              {rows.length === 0 && !loading && (
                <TableRow><TableCell colSpan={7}>{t('موردی ثبت نشده است.')}</TableCell></TableRow>
              )}
              {rows.map((row) => {
                const state = STATE[row.state] ?? STATE.Available;
                return (
                  <TableRow key={`${tab}-${row.id}`} sx={{ opacity: row.state === 'Available' ? 1 : 0.75 }}>
                    <TableCell>
                      {row.rank ? <Chip size="small" color={row.rank === 1 ? 'primary' : 'default'} label={formatNumber(row.rank)} /> : '—'}
                    </TableCell>
                    <TableCell>
                      {tab === 'vehicles'
                        ? <IranPlate value={row.title} />
                        : <Typography variant="body2" fontWeight={600}>{row.title}</Typography>}
                      {row.subtitle && <Typography variant="caption" color="text.secondary" display="block">{row.subtitle}</Typography>}
                    </TableCell>
                    <TableCell>{formatNumber(row.distanceKm)}</TableCell>
                    <TableCell>{formatNumber(row.missionCount)}</TableCell>
                    <TableCell>{row.lastMissionAt ? formatDate(row.lastMissionAt) : '—'}</TableCell>
                    <TableCell>
                      <Chip size="small" color={state.color} label={t(state.label)} />
                      {row.state === 'Excluded' && (
                        <Typography variant="caption" color="text.secondary" display="block">
                          {row.exclusionKind && row.exclusionKind !== 'Other' ? `${t(EXCLUSION_KINDS[row.exclusionKind] ?? row.exclusionKind)}: ` : ''}
                          {row.exclusionReason}{row.excludedUntil ? ` — ${t('تا {{date}}', { date: formatDate(row.excludedUntil) })}` : ''}
                        </Typography>
                      )}
                    </TableCell>
                    {canManage && (
                      <TableCell>
                        {row.state === 'Excluded' ? (
                          <Button size="small" onClick={() => restore(row)}>{t('بازگرداندن به نوبت')}</Button>
                        ) : (
                          <Button size="small" color="warning" onClick={() => openExclude(row)}>{t('کنار گذاشتن')}</Button>
                        )}
                      </TableCell>
                    )}
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </Box>

        <Typography variant="caption" color="text.secondary">
          {t('مسافت از مأموریت‌های انجام‌شده یا در جریان این بازه حساب می‌شود (مسافت ثبت‌شده یا اختلاف کیلومتر پایان و شروع). مأموریت لغوشده حساب نمی‌شود. این فهرست فقط پیشنهاد است و انتخاب نهایی با شماست.')}
        </Typography>
      </Stack>

      <Dialog open={!!dialog} onClose={() => !saving && setDialog(null)} fullWidth maxWidth="xs">
        <DialogTitle>{t('کنار گذاشتن از نوبت — {{name}}', { name: dialog?.row?.title ?? '' })}</DialogTitle>
        <DialogContent dividers>
          <Stack spacing={2}>
            <TextField
              select
              required
              label={t('نوع استثنا')}
              value={kind}
              onChange={(e) => setKind(e.target.value)}
              helperText={dialog?.subjectType === 'Driver' ? t('مرخصی و مرخصی استعلاجی در داشبورد، راننده را «در مرخصی» نشان می‌دهد.') : undefined}
            >
              {(KINDS_BY_SUBJECT[dialog?.subjectType] ?? []).map((k) => (
                <MenuItem key={k} value={k}>{t(EXCLUSION_KINDS[k])}</MenuItem>
              ))}
            </TextField>
            <TextField
              autoFocus
              required
              label={t('دلیل')}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder={t('مثلاً مرخصی استحقاقی تا پایان هفته')}
              slotProps={{ htmlInput: { maxLength: 500 } }}
            />
            <AppJalaliDatePicker
              label="تا تاریخ (اختیاری)"
              value={until}
              onChange={setUntil}
              helperText={t('خالی بگذارید تا وقتی خودتان برگردانید؛ با گذشتن تاریخ، خودکار به نوبت برمی‌گردد.')}
            />
          </Stack>
        </DialogContent>
        <DialogActions>
          <Button variant="outlined" onClick={() => setDialog(null)} disabled={saving}>{t('انصراف')}</Button>
          <Button variant="contained" color="warning" onClick={saveExclude} disabled={saving || reason.trim().length < 2}>
            {t('کنار گذاشتن')}
          </Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
};

export default MissionRotationPage;
