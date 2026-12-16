import { useEffect, useMemo, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { Alert, Button, Chip, FormControlLabel, Grid, MenuItem, Stack, Switch, TextField, Tooltip } from '@mui/material';
import SmsIcon from '@mui/icons-material/Sms';
import HowToRegIcon from '@mui/icons-material/HowToReg';
import AddIcon from '@mui/icons-material/Add';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';

import { AppButton, AppDataGrid } from '@/components';
import { useAuth, useTranslatedColumns } from '@/hooks';
import { formatDate, formatNumber } from '@/utils';

import SalesPageShell from '../../components/SalesPageShell';
import { convertLead, getLead, getLeads, getPartners } from '../../api/salesApi';
import LeadSmsDialog from '../components/LeadSmsDialog';
import { LeadConvertDialog } from '../components/LeadDialogs';
import { LEAD_SOURCES, LEAD_STATUSES, OPEN_STATUSES, TOPIC_LABELS, leadSourceLabel, leadStatus } from '../leadLabels';

// ✅ فهرست سرنخ‌ها با فیلتر وضعیت، منبع و بازاریاب؛ پیش‌فرض فقط سرنخ‌های باز
const LeadListPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { can } = useAuth();
  // ✅ فیلتر اولیه از آدرس (مثلاً ?source=Website&status=New از آیکن «درخواست‌های سایت»)
  const [params] = useSearchParams();
  const [filters, setFilters] = useState(() => ({
    status: LEAD_STATUSES.some((s) => s.id === params.get('status')) ? params.get('status') : '',
    source: LEAD_SOURCES.some((s) => s.id === params.get('source')) ? params.get('source') : '',
    partnerId: '',
    openOnly: true,
  }));
  const [rows, setRows] = useState([]);
  const [partners, setPartners] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  // ✅ اقدام‌های سریع روی ردیف: پیامک و تبدیل به مشتری (همان فرم صفحه‌ی جزئیات)
  const [smsLead, setSmsLead] = useState(null);
  const [convertTarget, setConvertTarget] = useState(null);
  const [message, setMessage] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    if (!can('SalesPartners.View')) return undefined;
    let active = true;
    getPartners().then((list) => active && setPartners(list)).catch(() => {});
    return () => {
      active = false;
    };
  }, [can]);

  useEffect(() => {
    let active = true;
    getLeads({
      status: filters.status || undefined,
      source: filters.source || undefined,
      partnerId: filters.partnerId || undefined,
      openOnly: filters.openOnly,
    })
      .then((data) => active && setRows(data))
      .catch((err) => active && setError(err))
      .finally(() => active && setLoading(false));
    return () => {
      active = false;
    };
  }, [filters, reloadKey]);

  const change = (patch) => {
    setLoading(true);
    setError(null);
    setFilters((f) => ({ ...f, ...patch }));
  };

  const baseColumns = useMemo(
    () => [
      {
        field: 'companyName',
        headerName: 'نام شرکت',
        width: 190,
        renderCell: ({ row }) => (
          <Stack direction="row" spacing={0.5} alignItems="center">
            <span>{row.companyName}</span>
            {row.possibleDuplicate && (
              <Tooltip title={t('احتمالاً تکراری؛ بررسی کنید')}>
                <ContentCopyIcon fontSize="small" color="warning" />
              </Tooltip>
            )}
          </Stack>
        ),
      },
      { field: 'contactName', headerName: 'شخص تماس', width: 140 },
      { field: 'phone', headerName: 'شماره تماس', width: 130, renderCell: ({ value }) => <span dir="ltr">{value}</span> },
      {
        field: 'status',
        headerName: 'وضعیت',
        width: 150,
        renderCell: ({ value }) => {
          const s = leadStatus(value);
          return <Chip size="small" color={s.color} label={t(s.label)} />;
        },
      },
      {
        field: 'source',
        headerName: 'منبع',
        width: 150,
        renderCell: ({ row }) => `${t(leadSourceLabel(row.source))}${row.topic && TOPIC_LABELS[row.topic] ? ` — ${t(TOPIC_LABELS[row.topic])}` : ''}`,
      },
      { field: 'partnerName', headerName: 'بازاریاب', width: 140, renderCell: ({ value }) => value || '—' },
      { field: 'ownerName', headerName: 'مسئول', width: 130, renderCell: ({ value }) => value || '—' },
      { field: 'fleetSizeEstimate', headerName: 'خودرو', width: 80, renderCell: ({ value }) => (value == null ? '—' : formatNumber(value)) },
      { field: 'city', headerName: 'شهر', width: 100, renderCell: ({ value }) => value || '—' },
      { field: 'nextFollowUpAt', headerName: 'پیگیری بعدی', width: 120, renderCell: ({ value }) => (value ? formatDate(value) : '—') },
      { field: 'createdAt', headerName: 'تاریخ ثبت', width: 120, renderCell: ({ value }) => formatDate(value) },
      {
        field: 'actions',
        headerName: 'عملیات',
        width: 230,
        sortable: false,
        renderCell: ({ row }) => (
          <Stack direction="row" spacing={0.5} alignItems="center" sx={{ height: '100%' }}>
            {can('SalesLeads.Create') && (
              <Button size="small" startIcon={<SmsIcon />} onClick={(e) => { e.stopPropagation(); setSmsLead(row); }}>
                {t('پیامک')}
              </Button>
            )}
            {can('SalesLeads.Convert') && OPEN_STATUSES.includes(row.status) && (
              <Button size="small" color="success" startIcon={<HowToRegIcon />}
                onClick={async (e) => {
                  e.stopPropagation();
                  try {
                    setConvertTarget(await getLead(row.id));
                  } catch (err) {
                    setMessage({ severity: 'error', text: err.message });
                  }
                }}>
                {t('تبدیل به مشتری')}
              </Button>
            )}
          </Stack>
        ),
      },
    ],
    [t, can],
  );
  const columns = useTranslatedColumns(baseColumns);

  return (
    <SalesPageShell
      title="سرنخ‌ها"
      subtitle="شرکت‌های معرفی‌شده یا علاقه‌مند، پیگیری و تبدیل به مشتری"
      error={error}
      actions={
        can('SalesLeads.Create') && (
          <AppButton startIcon={<AddIcon />} onClick={() => navigate('/admin/sales/leads/create')}>
            {t('افزودن سرنخ')}
          </AppButton>
        )
      }
    >
      <Grid container spacing={2} alignItems="center">
        <Grid size={{ xs: 6, md: 3 }}>
          <TextField select fullWidth size="small" label={t('وضعیت')} value={filters.status} onChange={(e) => change({ status: e.target.value })}>
            <MenuItem value="">{t('همه')}</MenuItem>
            {LEAD_STATUSES.map((x) => (
              <MenuItem key={x.id} value={x.id}>
                {t(x.label)}
              </MenuItem>
            ))}
          </TextField>
        </Grid>
        <Grid size={{ xs: 6, md: 3 }}>
          <TextField select fullWidth size="small" label={t('منبع')} value={filters.source} onChange={(e) => change({ source: e.target.value })}>
            <MenuItem value="">{t('همه')}</MenuItem>
            {LEAD_SOURCES.map((x) => (
              <MenuItem key={x.id} value={x.id}>
                {t(x.label)}
              </MenuItem>
            ))}
          </TextField>
        </Grid>
        {partners.length > 0 && (
          <Grid size={{ xs: 6, md: 3 }}>
            <TextField select fullWidth size="small" label={t('بازاریاب')} value={filters.partnerId} onChange={(e) => change({ partnerId: e.target.value })}>
              <MenuItem value="">{t('همه')}</MenuItem>
              {partners.map((p) => (
                <MenuItem key={p.id} value={p.id}>
                  {p.name}
                </MenuItem>
              ))}
            </TextField>
          </Grid>
        )}
        <Grid size={{ xs: 6, md: 3 }}>
          <FormControlLabel control={<Switch checked={filters.openOnly} onChange={(e) => change({ openOnly: e.target.checked })} />}
            label={t('فقط سرنخ‌های باز')} />
        </Grid>
      </Grid>
      {message && <Alert severity={message.severity} onClose={() => setMessage(null)}>{message.text}</Alert>}
      <AppDataGrid rows={rows} columns={columns} loading={loading} toolbar pagination
        onRowClick={(row) => navigate(`/admin/sales/leads/${row.id}`)} emptyTitle="سرنخی پیدا نشد" />

      {smsLead && (
        <LeadSmsDialog key={`sms-${smsLead.id}`} open lead={smsLead} onClose={() => setSmsLead(null)}
          onSent={(result) => setMessage({ severity: 'success', text: t('پیامک به {{phone}} ارسال شد.', { phone: result.maskedPhone }) })} />
      )}
      {convertTarget && (
        <LeadConvertDialog key={`convert-${convertTarget.id}`} open lead={convertTarget} onClose={() => setConvertTarget(null)}
          onSubmit={async (data) => {
            const result = await convertLead(convertTarget.id, data);
            setMessage({ severity: 'success', text: t(result.attributed ? 'سرنخ به مشتری تبدیل و به بازاریاب منتسب شد.' : 'سرنخ به مشتری تبدیل شد.') });
            setLoading(true);
            setReloadKey((k) => k + 1);
          }} />
      )}
    </SalesPageShell>
  );
};

export default LeadListPage;
