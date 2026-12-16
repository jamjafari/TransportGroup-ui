import { useCallback, useEffect, useMemo, useState } from 'react';
import { useParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CardHeader,
  Chip,
  Divider,
  IconButton,
  Stack,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tabs,
  Tooltip,
  Typography,
} from '@mui/material';
import ContentCopyIcon from '@mui/icons-material/ContentCopy';
import EditIcon from '@mui/icons-material/Edit';
import LockIcon from '@mui/icons-material/Lock';
import SaveIcon from '@mui/icons-material/Save';

import { AppDataGrid, AppButton } from '@/components';
import { useAuth, useTranslatedColumns } from '@/hooks';
import { formatDate, formatDateTime, formatMoneyExact, formatNumber, getTenantDisplayName } from '@/utils';

import SalesPageShell from '../../components/SalesPageShell';
import AuditDiffDialog from '../../components/AuditDiffDialog';
import {
  changePartnerStatus,
  createAgreement,
  createCommissionRule,
  getAttributions,
  getPartner,
  getPartnerHistory,
  regenerateReferralCode,
  updateAgreement,
  updateCommissionRule,
  updatePartner,
} from '../../api/salesApi';
import PartnerProfileFields from '../components/PartnerProfileFields';
import { AgreementDialog, RegenerateCodeDialog, RuleDialog, StatusDialog } from '../components/PartnerDialogs';
import { AGREEMENT_STATUSES, HISTORY_ACTIONS, partnerStatus, partnerTypeLabel, referralLink, revenueType } from '../partnerLabels';

const ruleValue = (rule, t) => {
  if (rule.fixedAmount != null) return formatMoneyExact(rule.fixedAmount);
  const value = `${formatNumber(rule.ratePercent)}${t('٪')}`;
  return rule.renewalMonths ? `${value} — ${t('{{n}} ماه', { n: formatNumber(rule.renewalMonths) })}` : value;
};

const ruleState = (rule, agreementActive) => {
  if (rule.isCurrent) return { label: 'جاری', color: 'success' };
  if (agreementActive && new Date(rule.effectiveFrom) > new Date()) return { label: 'آینده', color: 'info' };
  return { label: 'پایان‌یافته', color: 'default' };
};

// ---------- جدول قوانین یک قرارداد ----------
const RulesTable = ({ agreement, canManage, onNewVersion, onEdit }) => {
  const { t } = useTranslation();
  const active = agreement.status === 'Active';
  if (agreement.rules.length === 0) {
    return <Typography variant="body2" color="text.secondary">{t('برای این قرارداد نرخی تعریف نشده است.')}</Typography>;
  }
  return (
    <Box sx={{ overflowX: 'auto' }}>
      <Table size="small">
        <TableHead>
          <TableRow>
            <TableCell>{t('نوع درآمد')}</TableCell>
            <TableCell>{t('نرخ')}</TableCell>
            <TableCell>{t('معتبر از')}</TableCell>
            <TableCell>{t('معتبر تا')}</TableCell>
            <TableCell>{t('وضعیت')}</TableCell>
            {canManage && active && <TableCell>{t('عملیات')}</TableCell>}
          </TableRow>
        </TableHead>
        <TableBody>
          {agreement.rules.map((rule) => {
            const state = ruleState(rule, active);
            const editable = active && !rule.isLocked && state.label !== 'پایان‌یافته';
            return (
              <TableRow key={rule.id}>
                <TableCell>{t(revenueType(rule.revenueType).label)}</TableCell>
                <TableCell>{ruleValue(rule, t)}</TableCell>
                <TableCell>{formatDate(rule.effectiveFrom)}</TableCell>
                <TableCell>{rule.effectiveTo ? formatDate(rule.effectiveTo) : '—'}</TableCell>
                <TableCell>
                  <Stack direction="row" spacing={0.5} alignItems="center">
                    <Chip size="small" color={state.color} label={t(state.label)} />
                    {rule.isLocked && (
                      <Tooltip title={t('در محاسبه‌ی پورسانت استفاده شده و قفل است')}>
                        <LockIcon fontSize="small" color="action" />
                      </Tooltip>
                    )}
                  </Stack>
                </TableCell>
                {canManage && active && (
                  <TableCell>
                    {state.label === 'جاری' && (
                      <Button size="small" onClick={() => onNewVersion(rule.revenueType)}>
                        {t('نسخه‌ی تازه')}
                      </Button>
                    )}
                    {editable && (
                      <Button size="small" onClick={() => onEdit(rule)}>
                        {t('اصلاح')}
                      </Button>
                    )}
                  </TableCell>
                )}
              </TableRow>
            );
          })}
        </TableBody>
      </Table>
    </Box>
  );
};

// ✅ جزئیات بازاریاب: پروفایل، قرارداد و نرخ پورسانت، کد معرفی، تاریخچه
const PartnerDetailPage = () => {
  const { id } = useParams();
  const { t } = useTranslation();
  const { can } = useAuth();
  const [partner, setPartner] = useState(null);
  const [history, setHistory] = useState([]);
  const [attributions, setAttributions] = useState([]);
  const [error, setError] = useState(null);
  const [tab, setTab] = useState('profile');
  const [profile, setProfile] = useState(null);
  const [message, setMessage] = useState(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [dialog, setDialog] = useState(null); // { kind, ...props, key }
  const [historyEntry, setHistoryEntry] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  const canEdit = can('SalesPartners.Edit');
  const canAgreements = can('PartnerAgreements.Manage');
  const canRules = can('CommissionRules.Manage');
  const canSeeCompanies = can('SalesLeads.View');

  useEffect(() => {
    let active = true;
    Promise.all([getPartner(id), getPartnerHistory(id), canSeeCompanies ? getAttributions({ partnerId: id }) : Promise.resolve([])])
      .then(([p, h, a]) => {
        if (!active) return;
        setPartner(p);
        setHistory(h);
        setAttributions(a);
        setProfile({ ...p, sheba: '' });
      })
      .catch((err) => active && setError(err));
    return () => {
      active = false;
    };
  }, [id, reloadKey, canSeeCompanies]);

  const reload = useCallback(() => setReloadKey((k) => k + 1), []);
  const open = (kind, props = {}) => setDialog({ kind, key: Date.now(), ...props });
  const closeDialog = () => setDialog(null);
  const afterSave = (text) => {
    setMessage({ severity: 'success', text: t(text) });
    reload();
  };

  const saveProfile = async () => {
    setSavingProfile(true);
    setMessage(null);
    try {
      await updatePartner(id, {
        partnerType: profile.partnerType,
        name: profile.name,
        companyName: profile.companyName,
        nationalId: profile.nationalId,
        phone: profile.phone,
        email: profile.email,
        city: profile.city,
        region: profile.region,
        sheba: profile.sheba?.trim() ? profile.sheba : null,
        notes: profile.notes,
      });
      afterSave('تغییرات ذخیره شد.');
    } catch (err) {
      setMessage({ severity: 'error', text: err.message });
    } finally {
      setSavingProfile(false);
    }
  };

  const copy = async (text) => {
    try {
      await navigator.clipboard.writeText(text);
      setMessage({ severity: 'success', text: t('کپی شد.') });
    } catch {
      setMessage({ severity: 'warning', text: text });
    }
  };

  const historyColumnsBase = useMemo(
    () => [
      { field: 'createdAt', headerName: 'زمان', width: 150, renderCell: ({ value }) => formatDateTime(value) },
      { field: 'actorFullName', headerName: 'کاربر', width: 150, renderCell: ({ row }) => row.actorFullName || row.actorUserName || '—' },
      { field: 'action', headerName: 'عملیات', width: 200, renderCell: ({ value }) => t(HISTORY_ACTIONS[value] ?? value) },
      { field: 'reason', headerName: 'دلیل', width: 240, renderCell: ({ value }) => value || '—' },
      {
        field: 'details',
        headerName: 'جزئیات',
        width: 100,
        renderCell: ({ row }) => (
          <AppButton size="small" labelKey="مشاهده" onClick={(e) => { e.stopPropagation(); setHistoryEntry(row); }} />
        ),
      },
    ],
    [t],
  );
  const historyColumns = useTranslatedColumns(historyColumnsBase);

  if (!partner) return <SalesPageShell title="بازاریاب" loading={!error} error={error} />;

  const status = partnerStatus(partner.status);
  const activeAgreement = partner.agreements.find((a) => a.status === 'Active');
  const pastAgreements = partner.agreements.filter((a) => a.status !== 'Active');
  const activeCode = partner.referralCodes.find((c) => c.isActive);

  return (
    <SalesPageShell
      titleText={partner.name}
      subtitle={partner.companyName || undefined}
      actions={
        <>
          <Chip color={status.color} label={t(status.label)} />
          <Chip variant="outlined" label={t(partnerTypeLabel(partner.partnerType))} />
          {canEdit && (
            <Button variant="outlined" size="small" onClick={() => open('status')}>
              {t('تغییر وضعیت')}
            </Button>
          )}
        </>
      }
    >
      {message && <Alert severity={message.severity} onClose={() => setMessage(null)}>{message.text}</Alert>}

      <Tabs value={tab} onChange={(_, v) => setTab(v)} variant="scrollable" allowScrollButtonsMobile>
        <Tab value="profile" label={t('پروفایل')} />
        <Tab value="agreements" label={t('قرارداد و نرخ پورسانت')} />
        <Tab value="codes" label={t('کد معرفی')} />
        {canSeeCompanies && <Tab value="companies" label={t('شرکت‌های منتسب')} />}
        <Tab value="history" label={t('تاریخچه')} />
      </Tabs>

      {tab === 'profile' && profile && (
        <Stack spacing={2}>
          <Typography variant="body2" color="text.secondary">
            {t('نام کاربری')}: <span dir="ltr">{partner.userName}</span> — {partner.userIsActive ? t('امکان ورود دارد') : t('امکان ورود ندارد')} —{' '}
            {t('شروع همکاری')}: {formatDate(partner.joinedAt)}
          </Typography>
          <PartnerProfileFields value={profile} onChange={setProfile} disabled={!canEdit} shebaMasked={partner.shebaMasked} />
          {canEdit && (
            <Stack direction="row" justifyContent="flex-end">
              <Button variant="contained" startIcon={<SaveIcon />} onClick={saveProfile} disabled={savingProfile}>
                {t('ذخیره')}
              </Button>
            </Stack>
          )}
        </Stack>
      )}

      {tab === 'agreements' && (
        <Stack spacing={2}>
          {activeAgreement ? (
            <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
              <CardHeader
                title={<Typography variant="cardTitle">{t('قرارداد فعال — نسخه {{v}}', { v: formatNumber(activeAgreement.version) })}</Typography>}
                subheader={`${formatDate(activeAgreement.startDate)} — ${activeAgreement.endDate ? formatDate(activeAgreement.endDate) : t('بدون تاریخ پایان')}`}
                action={
                  canAgreements && (
                    <Stack direction="row" spacing={1}>
                      <Button size="small" startIcon={<EditIcon />} onClick={() => open('agreement', { mode: 'edit', agreement: activeAgreement })}>
                        {t('ویرایش')}
                      </Button>
                      <Button size="small" variant="outlined" onClick={() => open('agreement', { mode: 'create', agreement: activeAgreement })}>
                        {t('قرارداد تازه')}
                      </Button>
                    </Stack>
                  )
                }
              />
              <Divider />
              <CardContent>
                <Stack spacing={2}>
                  {activeAgreement.territory && (
                    <Typography variant="body2"><b>{t('محدوده‌ی فعالیت')}:</b> {activeAgreement.territory}</Typography>
                  )}
                  {activeAgreement.terms && (
                    <Typography variant="body2" sx={{ whiteSpace: 'pre-wrap' }}><b>{t('شرایط قرارداد')}:</b> {activeAgreement.terms}</Typography>
                  )}
                  <Stack direction="row" justifyContent="space-between" alignItems="center">
                    <Typography variant="subtitle2">{t('نرخ‌های پورسانت')}</Typography>
                    {canRules && (
                      <Button size="small" onClick={() => open('rule', { mode: 'create' })}>
                        {t('افزودن نرخ')}
                      </Button>
                    )}
                  </Stack>
                  <RulesTable
                    agreement={activeAgreement}
                    canManage={canRules}
                    onNewVersion={(type) => open('rule', { mode: 'create', presetType: type })}
                    onEdit={(rule) => open('rule', { mode: 'edit', rule })}
                  />
                </Stack>
              </CardContent>
            </Card>
          ) : (
            <Alert severity="warning">{t('این بازاریاب قرارداد فعال ندارد.')}</Alert>
          )}

          {pastAgreements.map((a) => (
            <Card key={a.id} elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
              <CardHeader
                title={<Typography variant="cardTitle">{t('قرارداد نسخه {{v}}', { v: formatNumber(a.version) })} — {t(AGREEMENT_STATUSES[a.status] ?? a.status)}</Typography>}
                subheader={`${formatDate(a.startDate)} — ${a.endDate ? formatDate(a.endDate) : '—'}`}
              />
              <Divider />
              <CardContent>
                <RulesTable agreement={a} canManage={false} />
              </CardContent>
            </Card>
          ))}
        </Stack>
      )}

      {tab === 'codes' && (
        <Stack spacing={2}>
          {activeCode ? (
            <Card elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
              <CardContent>
                <Stack spacing={1.5}>
                  <Stack direction="row" spacing={1} alignItems="center">
                    <Typography variant="body2">{t('کد معرفی فعال')}:</Typography>
                    <Typography variant="h6" dir="ltr" sx={{ fontFamily: 'monospace', letterSpacing: 2 }}>{activeCode.code}</Typography>
                    <IconButton size="small" onClick={() => copy(activeCode.code)} aria-label={t('کپی')}>
                      <ContentCopyIcon fontSize="small" />
                    </IconButton>
                  </Stack>
                  <Stack direction="row" spacing={1} alignItems="center" sx={{ minWidth: 0 }}>
                    <Typography variant="body2">{t('لینک معرفی')}:</Typography>
                    <Typography variant="body2" dir="ltr" sx={{ wordBreak: 'break-all' }}>{referralLink(activeCode.code)}</Typography>
                    <IconButton size="small" onClick={() => copy(referralLink(activeCode.code))} aria-label={t('کپی')}>
                      <ContentCopyIcon fontSize="small" />
                    </IconButton>
                  </Stack>
                  {canEdit && (
                    <Box>
                      <Button variant="outlined" size="small" onClick={() => open('code')}>
                        {t('ساخت کد تازه')}
                      </Button>
                    </Box>
                  )}
                </Stack>
              </CardContent>
            </Card>
          ) : (
            <Alert severity="warning">{t('کد معرفی فعالی وجود ندارد.')}</Alert>
          )}
          {partner.referralCodes.filter((c) => !c.isActive).length > 0 && (
            <Box sx={{ overflowX: 'auto' }}>
              <Typography variant="subtitle2" sx={{ mb: 1 }}>{t('کدهای قبلی (غیرفعال)')}</Typography>
              <Table size="small">
                <TableBody>
                  {partner.referralCodes.filter((c) => !c.isActive).map((c) => (
                    <TableRow key={c.id}>
                      <TableCell dir="ltr" sx={{ fontFamily: 'monospace' }}>{c.code}</TableCell>
                      <TableCell>{formatDateTime(c.createdAt)}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </Box>
          )}
        </Stack>
      )}

      {tab === 'companies' && (
        attributions.length === 0 ? (
          <Typography variant="body2" color="text.secondary">{t('هنوز سازمانی به این بازاریاب منتسب نشده است.')}</Typography>
        ) : (
          <Box sx={{ overflowX: 'auto' }}>
            <Table size="small">
              <TableHead>
                <TableRow>
                  <TableCell>{t('سازمان')}</TableCell>
                  <TableCell>{t('وضعیت')}</TableCell>
                  <TableCell>{t('از')}</TableCell>
                  <TableCell>{t('تا')}</TableCell>
                  <TableCell>{t('دلیل')}</TableCell>
                </TableRow>
              </TableHead>
              <TableBody>
                {attributions.map((a) => (
                  <TableRow key={a.id}>
                    <TableCell>{getTenantDisplayName({ name: a.tenantName, nameEn: a.tenantNameEn })}</TableCell>
                    <TableCell><Chip size="small" color={a.isActive ? 'success' : 'default'} label={t(a.isActive ? 'فعال' : 'پایان‌یافته')} /></TableCell>
                    <TableCell>{formatDate(a.startAt)}</TableCell>
                    <TableCell>{a.endAt ? formatDate(a.endAt) : '—'}</TableCell>
                    <TableCell>{a.reason || '—'}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </Box>
        )
      )}

      {tab === 'history' && (
        <AppDataGrid rows={history} columns={historyColumns} pagination onRowClick={setHistoryEntry} emptyTitle="تغییری ثبت نشده است" />
      )}

      {dialog?.kind === 'status' && (
        <StatusDialog key={dialog.key} open partner={partner} onClose={closeDialog}
          onSubmit={async (data) => { await changePartnerStatus(id, data); afterSave('وضعیت تغییر کرد.'); }} />
      )}
      {dialog?.kind === 'agreement' && (
        <AgreementDialog key={dialog.key} open mode={dialog.mode} agreement={dialog.agreement} onClose={closeDialog}
          onSubmit={async (data) => {
            if (dialog.mode === 'create') await createAgreement(id, data);
            else await updateAgreement(dialog.agreement.id, data);
            afterSave('قرارداد ذخیره شد.');
          }} />
      )}
      {dialog?.kind === 'rule' && (
        <RuleDialog key={dialog.key} open mode={dialog.mode} rule={dialog.rule} presetType={dialog.presetType} onClose={closeDialog}
          onSubmit={async (data) => {
            if (dialog.mode === 'create') await createCommissionRule(id, data);
            else await updateCommissionRule(dialog.rule.id, data);
            afterSave('نرخ پورسانت ذخیره شد.');
          }} />
      )}
      {dialog?.kind === 'code' && (
        <RegenerateCodeDialog key={dialog.key} open onClose={closeDialog}
          onSubmit={async (data) => { await regenerateReferralCode(id, data); afterSave('کد معرفی تازه ساخته شد.'); }} />
      )}

      <AuditDiffDialog entry={historyEntry} title={historyEntry ? t(HISTORY_ACTIONS[historyEntry.action] ?? historyEntry.action) : ''}
        onClose={() => setHistoryEntry(null)} />
    </SalesPageShell>
  );
};

export default PartnerDetailPage;
