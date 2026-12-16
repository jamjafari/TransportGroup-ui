import { useCallback, useEffect, useMemo, useState } from 'react';
import { Link as RouterLink, useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  Chip,
  Divider,
  Grid,
  Link,
  MenuItem,
  Stack,
  Tab,
  Tabs,
  TextField,
  Typography,
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';

import { AppButton, AppDataGrid, AppJalaliDatePicker } from '@/components';
import { useAuth, useTranslatedColumns } from '@/hooks';
import { formatDate, formatDateTime, formatNumber } from '@/utils';

import SalesPageShell from '../../components/SalesPageShell';
import AuditDiffDialog from '../../components/AuditDiffDialog';
import {
  addLeadActivity,
  assignLeadOwner,
  changeLeadPartner,
  changeLeadStatus,
  convertLead,
  getLead,
  getLeadHistory,
  updateLead,
} from '../../api/salesApi';
import { toApiDate } from '../../partners/partnerLabels';
import LeadContactFields, { DuplicateWarning } from '../components/LeadContactFields';
import { LeadConvertDialog, LeadOwnerDialog, LeadPartnerDialog, LeadStatusDialog } from '../components/LeadDialogs';
import {
  ACTIVITY_TYPES,
  DUPLICATE_FIELDS,
  LEAD_HISTORY_ACTIONS,
  OPEN_STATUSES,
  TOPIC_LABELS,
  activityLabel,
  leadSourceLabel,
  leadStatus,
} from '../leadLabels';

const Info = ({ label, children }) => {
  const { t } = useTranslation();
  return (
    <Grid size={{ xs: 12, sm: 6, md: 4 }}>
      <Typography variant="caption" color="text.secondary">{t(label)}</Typography>
      <Box>{children}</Box>
    </Grid>
  );
};

// ---------- فرم ثبت فعالیت ----------
const ActivityForm = ({ onSubmit }) => {
  const { t } = useTranslation();
  const [form, setForm] = useState({ type: 'Call', note: '', nextActionAt: null });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);

  const save = async () => {
    setSaving(true);
    setError(null);
    try {
      await onSubmit({ type: form.type, note: form.note.trim() || null, nextActionAt: toApiDate(form.nextActionAt) });
      setForm({ type: form.type, note: '', nextActionAt: null });
    } catch (err) {
      setError(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
      <CardContent>
        <Stack spacing={2}>
          {error && <Alert severity="error">{error.message}</Alert>}
          <Grid container spacing={2}>
            <Grid size={{ xs: 12, md: 3 }}>
              <TextField select fullWidth size="small" label={t('نوع فعالیت')} value={form.type} onChange={(e) => setForm({ ...form, type: e.target.value })}>
                {ACTIVITY_TYPES.map((a) => (
                  <MenuItem key={a.id} value={a.id}>
                    {t(a.label)}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>
            <Grid size={{ xs: 12, md: 6 }}>
              <TextField fullWidth size="small" label={t('شرح')} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })}
                slotProps={{ htmlInput: { maxLength: 2000 } }} />
            </Grid>
            <Grid size={{ xs: 12, md: 3 }}>
              <AppJalaliDatePicker size="small" label="اقدام بعدی" value={form.nextActionAt} onChange={(v) => setForm({ ...form, nextActionAt: v })} />
            </Grid>
          </Grid>
          <Stack direction="row" justifyContent="flex-end">
            <Button variant="contained" size="small" onClick={save} disabled={saving || (form.type === 'Note' && !form.note.trim())}>
              {t('ثبت فعالیت')}
            </Button>
          </Stack>
        </Stack>
      </CardContent>
    </Card>
  );
};

// ✅ جزئیات سرنخ: خلاصه، مشخصات، پیگیری (تایم‌لاین)، تاریخچه؛ تغییر وضعیت، مسئول، بازاریاب و تبدیل به مشتری
const LeadDetailPage = () => {
  const { id } = useParams();
  const { t } = useTranslation();
  const { can } = useAuth();
  const [lead, setLead] = useState(null);
  const [history, setHistory] = useState([]);
  const [contact, setContact] = useState(null);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);
  const [tab, setTab] = useState('activities');
  const [dialog, setDialog] = useState(null);
  const [historyEntry, setHistoryEntry] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);
  const [savingContact, setSavingContact] = useState(false);

  const canEdit = can('SalesLeads.Create');
  const canAssign = can('SalesLeads.Assign');
  const canConvert = can('SalesLeads.Convert');

  useEffect(() => {
    let active = true;
    Promise.all([getLead(id), getLeadHistory(id)])
      .then(([l, h]) => {
        if (!active) return;
        setLead(l);
        setHistory(h);
        setContact(l);
      })
      .catch((err) => active && setError(err));
    return () => {
      active = false;
    };
  }, [id, reloadKey]);

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);
  const open = (kind) => setDialog({ kind, key: Date.now() });
  const done = (text) => {
    setMessage({ severity: 'success', text: t(text) });
    reload();
  };

  const saveContact = async () => {
    setSavingContact(true);
    setMessage(null);
    try {
      await updateLead(id, {
        companyName: contact.companyName,
        nationalId: contact.nationalId,
        contactName: contact.contactName,
        phone: contact.phone,
        email: contact.email,
        city: contact.city,
        fleetSizeEstimate: contact.fleetSizeEstimate,
        needs: contact.needs,
        nextFollowUpAt: lead.nextFollowUpAt,
      });
      done('تغییرات ذخیره شد.');
    } catch (err) {
      setMessage({ severity: 'error', text: err.message });
    } finally {
      setSavingContact(false);
    }
  };

  const historyBase = useMemo(
    () => [
      { field: 'createdAt', headerName: 'زمان', width: 150, renderCell: ({ value }) => formatDateTime(value) },
      { field: 'actorFullName', headerName: 'کاربر', width: 150, renderCell: ({ row }) => row.actorFullName || row.actorUserName || t('فرم سایت') },
      { field: 'action', headerName: 'عملیات', width: 180, renderCell: ({ value }) => t(LEAD_HISTORY_ACTIONS[value] ?? value) },
      { field: 'reason', headerName: 'دلیل', width: 240, renderCell: ({ value }) => value || '—' },
      {
        field: 'details',
        headerName: 'جزئیات',
        width: 100,
        renderCell: ({ row }) => <AppButton size="small" labelKey="مشاهده" onClick={(e) => { e.stopPropagation(); setHistoryEntry(row); }} />,
      },
    ],
    [t],
  );
  const historyColumns = useTranslatedColumns(historyBase);

  if (!lead) return <SalesPageShell title="سرنخ" loading={!error} error={error} />;

  const status = leadStatus(lead.status);
  const isOpen = OPEN_STATUSES.includes(lead.status);
  const isConverted = lead.status === 'Converted';

  return (
    <SalesPageShell
      titleText={lead.companyName}
      subtitle={`${lead.contactName} — ${lead.phone}`}
      actions={
        <>
          <Chip color={status.color} label={t(status.label)} />
          {canEdit && !isConverted && (
            <Button size="small" variant="outlined" onClick={() => open('status')}>
              {t('تغییر وضعیت')}
            </Button>
          )}
          {canAssign && !isConverted && (
            <>
              <Button size="small" variant="outlined" onClick={() => open('owner')}>
                {t('مسئول')}
              </Button>
              {can('SalesPartners.View') && (
                <Button size="small" variant="outlined" onClick={() => open('partner')}>
                  {t('بازاریاب')}
                </Button>
              )}
            </>
          )}
          {canConvert && isOpen && (
            <Button size="small" variant="contained" onClick={() => open('convert')}>
              {t('تبدیل به مشتری')}
            </Button>
          )}
        </>
      }
    >
      {message && <Alert severity={message.severity} onClose={() => setMessage(null)}>{message.text}</Alert>}

      {lead.possibleDuplicate && (
        <Alert severity="warning">
          {t('این درخواست از فرم سایت آمده و احتمالاً تکراری است.')}{' '}
          {lead.duplicateOfLeadId && (
            <Link component={RouterLink} to={`/admin/sales/leads/${lead.duplicateOfLeadId}`}>{t('سرنخ اصلی')} #{lead.duplicateOfLeadId}</Link>
          )}
          {lead.matchedTenantName && ` ${t('سازمان مشتری')}: ${lead.matchedTenantName}`}
        </Alert>
      )}
      {isOpen && lead.duplicates.length > 0 && !lead.possibleDuplicate && (
        <Alert severity="warning">
          {t('شرکت‌های مشابه')}:{' '}
          {lead.duplicates.map((d) => `${d.name} (${d.matchedOn.map((m) => t(DUPLICATE_FIELDS[m] ?? m)).join('، ')})`).join(' — ')}
        </Alert>
      )}
      {isConverted && (
        <Alert severity="success">
          {t('تبدیل‌شده به سازمان «{{name}}» در {{date}}.', { name: lead.convertedTenantName ?? `#${lead.convertedTenantId}`, date: formatDate(lead.convertedAt) })}
        </Alert>
      )}
      {lead.closeReason && <Alert severity="info">{t('دلیل بسته شدن')}: {lead.closeReason}</Alert>}

      <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
        <CardContent>
          <Grid container spacing={2}>
            <Info label="منبع">
              {t(leadSourceLabel(lead.source))}
              {lead.topic && TOPIC_LABELS[lead.topic] ? ` — ${t(TOPIC_LABELS[lead.topic])}` : ''}
            </Info>
            <Info label="بازاریاب">
              {lead.partnerId ? (
                can('SalesPartners.View') ? (
                  <Link component={RouterLink} to={`/admin/sales/partners/${lead.partnerId}`}>{lead.partnerName}</Link>
                ) : (
                  lead.partnerName
                )
              ) : (
                '—'
              )}
              {lead.referralCodeUsed && <Typography variant="caption" dir="ltr" sx={{ display: 'block' }}>{lead.referralCodeUsed}</Typography>}
            </Info>
            <Info label="پنجره‌ی انتساب">
              {lead.partnerId ? (
                <Chip size="small" color={lead.attributionValid ? 'success' : 'default'}
                  label={lead.attributionExpiresAt ? `${t(lead.attributionValid ? 'معتبر تا' : 'تمام‌شده')} ${formatDate(lead.attributionExpiresAt)}` : t('معتبر نیست')} />
              ) : (
                '—'
              )}
            </Info>
            <Info label="مسئول پیگیری">{lead.ownerName || '—'}</Info>
            <Info label="پیگیری بعدی">{lead.nextFollowUpAt ? formatDate(lead.nextFollowUpAt) : '—'}</Info>
            <Info label="تعداد تقریبی خودرو">{lead.fleetSizeEstimate == null ? '—' : formatNumber(lead.fleetSizeEstimate)}</Info>
          </Grid>
        </CardContent>
      </Card>

      <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="scrollable" allowScrollButtonsMobile>
        <Tab value="activities" label={t('پیگیری')} />
        <Tab value="contact" label={t('مشخصات')} />
        <Tab value="history" label={t('تاریخچه')} />
      </Tabs>

      {tab === 'activities' && (
        <Stack spacing={2}>
          {canEdit && <ActivityForm onSubmit={async (data) => { await addLeadActivity(id, data); done('فعالیت ثبت شد.'); }} />}
          {lead.activities.length === 0 ? (
            <Typography variant="body2" color="text.secondary">{t('هنوز فعالیتی ثبت نشده است.')}</Typography>
          ) : (
            <Stack divider={<Divider flexItem />} spacing={1.5}>
              {lead.activities.map((a) => (
                <Box key={a.id}>
                  <Stack direction="row" spacing={1} alignItems="center" flexWrap="wrap" useFlexGap>
                    <Chip size="small" variant="outlined" label={t(activityLabel(a.type))} />
                    {a.type === 'StatusChange' && (
                      <Typography variant="body2">
                        {t(leadStatus(a.fromStatus).label)} ⇐ {t(leadStatus(a.toStatus).label)}
                      </Typography>
                    )}
                    <Typography variant="caption" color="text.secondary">
                      {formatDateTime(a.activityAt)} — {a.createdByName || '—'}
                    </Typography>
                    {a.nextActionAt && (
                      <Typography variant="caption" color="primary">{t('اقدام بعدی')}: {formatDate(a.nextActionAt)}</Typography>
                    )}
                  </Stack>
                  {a.note && <Typography variant="body2" sx={{ mt: 0.5, whiteSpace: 'pre-wrap' }}>{a.note}</Typography>}
                </Box>
              ))}
            </Stack>
          )}
        </Stack>
      )}

      {tab === 'contact' && contact && (
        <Stack spacing={2}>
          {canEdit && isOpen && (
            <DuplicateWarning companyName={contact.companyName} nationalId={contact.nationalId} phone={contact.phone} excludeLeadId={lead.id} />
          )}
          <LeadContactFields value={contact} onChange={setContact} disabled={!canEdit || isConverted} />
          {canEdit && !isConverted && (
            <Stack direction="row" justifyContent="flex-end">
              <Button variant="contained" startIcon={<SaveIcon />} onClick={saveContact} disabled={savingContact}>
                {t('ذخیره')}
              </Button>
            </Stack>
          )}
        </Stack>
      )}

      {tab === 'history' && (
        <AppDataGrid rows={history} columns={historyColumns} pagination onRowClick={setHistoryEntry} emptyTitle="تغییری ثبت نشده است" />
      )}

      {dialog?.kind === 'status' && (
        <LeadStatusDialog key={dialog.key} open lead={lead} onClose={() => setDialog(null)}
          onSubmit={async (data) => { await changeLeadStatus(id, data); done('وضعیت تغییر کرد.'); }} />
      )}
      {dialog?.kind === 'owner' && (
        <LeadOwnerDialog key={dialog.key} open lead={lead} onClose={() => setDialog(null)}
          onSubmit={async (data) => { await assignLeadOwner(id, data); done('مسئول پیگیری تغییر کرد.'); }} />
      )}
      {dialog?.kind === 'partner' && (
        <LeadPartnerDialog key={dialog.key} open lead={lead} onClose={() => setDialog(null)}
          onSubmit={async (data) => { await changeLeadPartner(id, data); done('بازاریاب سرنخ تغییر کرد.'); }} />
      )}
      {dialog?.kind === 'convert' && (
        <LeadConvertDialog key={dialog.key} open lead={lead} onClose={() => setDialog(null)}
          onSubmit={async (data) => {
            const result = await convertLead(id, data);
            done(result.attributed ? 'سرنخ به مشتری تبدیل و به بازاریاب منتسب شد.' : 'سرنخ به مشتری تبدیل شد.');
          }} />
      )}

      <AuditDiffDialog entry={historyEntry} title={historyEntry ? t(LEAD_HISTORY_ACTIONS[historyEntry.action] ?? historyEntry.action) : ''}
        onClose={() => setHistoryEntry(null)} />
    </SalesPageShell>
  );
};

export default LeadDetailPage;
