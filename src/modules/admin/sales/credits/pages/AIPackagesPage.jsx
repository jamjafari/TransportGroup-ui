import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Alert,
  Button,
  Chip,
  Divider,
  FormControlLabel,
  Grid,
  MenuItem,
  Stack,
  Switch,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableRow,
  Tabs,
  TextField,
  Typography,
} from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import RefreshIcon from '@mui/icons-material/Refresh';
import SaveIcon from '@mui/icons-material/Save';

import { currencyName, formatDate, formatMoneyExact, formatNumber } from '@/utils';

import SalesPageShell from '../../components/SalesPageShell';
import {
  createAIProviderPrice,
  createAIPackage,
  createAIPackageVersion,
  createAICreditRate,
  getAICreditCatalog,
  updateAICreditSettings,
  updateAIPackage,
} from '../../api/salesApi';
import { EXHAUSTION_POLICY, ORDER_OPTIONS, OPERATION_LABEL, packageKind } from '../creditLabels';
import { PackageDialog, PackageVersionDialog, ProviderPriceDialog, RateDialog } from '../components/CreditDialogs';

const SettingsForm = ({ settings, onSaved }) => {
  const { t } = useTranslation();
  const [form, setForm] = useState(settings);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);

  if (!form) return null;

  const save = async () => {
    setSaving(true);
    setError(null);
    setMessage(null);
    try {
      const updated = await updateAICreditSettings(form);
      setForm(updated);
      setMessage(t('تنظیمات ذخیره شد.'));
      onSaved?.(updated);
    } catch (err) {
      setError(err);
    } finally {
      setSaving(false);
    }
  };

  return (
    <Stack spacing={2} sx={{ maxWidth: 760 }}>
      {error && <Alert severity="error">{error.message}</Alert>}
      {message && <Alert severity="success">{message}</Alert>}
      <Typography variant="body2" color="text.secondary">
        {t('این مقادیر فقط از این فرم تغییر می‌کنند و هر تغییر در تاریخچه‌ی تغییرات ثبت می‌شود.')}
      </Typography>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField fullWidth type="number" label={t('اعتبار رایگان ماهانه‌ی هر سازمان')} value={form.freeMonthlyCredits}
            onChange={(e) => setForm({ ...form, freeMonthlyCredits: Number(e.target.value) })} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField fullWidth type="number" label={t('ارزش اعتبار معوق ({{unit}})', { unit: currencyName() })} value={form.overageCreditValueToman}
            onChange={(e) => setForm({ ...form, overageCreditValueToman: Number(e.target.value) })}
            helperText={t('فقط وقتی سیاست «مصرف معوق» انتخاب شده باشد؛ برای صورت‌حساب فاز ۷.')} />
        </Grid>
        <Grid size={{ xs: 4 }}>
          <TextField fullWidth type="number" label={t('هشدار اول (٪)')} value={form.warningPercent1}
            onChange={(e) => setForm({ ...form, warningPercent1: Number(e.target.value) })} />
        </Grid>
        <Grid size={{ xs: 4 }}>
          <TextField fullWidth type="number" label={t('هشدار دوم (٪)')} value={form.warningPercent2}
            onChange={(e) => setForm({ ...form, warningPercent2: Number(e.target.value) })} />
        </Grid>
        <Grid size={{ xs: 4 }}>
          <TextField fullWidth type="number" label={t('هشدار سوم (٪)')} value={form.warningPercent3}
            onChange={(e) => setForm({ ...form, warningPercent3: Number(e.target.value) })} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField fullWidth select label={t('ترتیب مصرف')} value={form.consumptionOrder}
            onChange={(e) => setForm({ ...form, consumptionOrder: e.target.value })}>
            {ORDER_OPTIONS.map((o) => <MenuItem key={o.value} value={o.value}>{t(o.label)}</MenuItem>)}
          </TextField>
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField fullWidth select label={t('سیاست اتمام اعتبار')} value={form.exhaustionPolicy}
            onChange={(e) => setForm({ ...form, exhaustionPolicy: e.target.value })}
            helperText={t(EXHAUSTION_POLICY[form.exhaustionPolicy]?.description ?? '')}>
            {Object.entries(EXHAUSTION_POLICY).map(([value, p]) => <MenuItem key={value} value={value}>{t(p.label)}</MenuItem>)}
          </TextField>
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <TextField fullWidth type="number" label={t('نرخ تبدیل دلار ({{unit}})', { unit: currencyName() })} value={form.usdToTomanRate}
            onChange={(e) => setForm({ ...form, usdToTomanRate: Number(e.target.value) })}
            helperText={t('برای گزارش حاشیه‌ی سود؛ ۰ یعنی هزینه فقط به ارز اصلی نمایش داده می‌شود.')} />
        </Grid>
        <Grid size={{ xs: 12, sm: 6 }}>
          <FormControlLabel
            control={<Switch checked={form.rolloverEnabled} onChange={(e) => setForm({ ...form, rolloverEnabled: e.target.checked })} />}
            label={t('انتقال اعتبار مصرف‌نشده به ماه بعد (Rollover)')}
          />
        </Grid>
        <Grid size={12}>
          <TextField fullWidth label={t('دلیل تغییر')} value={form.reason ?? ''} onChange={(e) => setForm({ ...form, reason: e.target.value })} />
        </Grid>
      </Grid>
      <Stack direction="row" justifyContent="flex-end">
        <Button variant="contained" startIcon={<SaveIcon />} onClick={save} disabled={saving}>{t('ذخیره‌ی تنظیمات')}</Button>
      </Stack>
    </Stack>
  );
};

// ✅ بسته‌ها، نرخ عملیات، قیمت مدل‌ها و تنظیمات اعتبار (همه نسخه‌دار و قابل ویرایش توسط ادمین)
const AIPackagesPage = () => {
  const { t } = useTranslation();
  const [catalog, setCatalog] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [tab, setTab] = useState('packages');
  const [dialog, setDialog] = useState(null);
  const [message, setMessage] = useState(null);
  const [reloadKey, setReloadKey] = useState(0);

  useEffect(() => {
    let active = true;
    getAICreditCatalog()
      .then((data) => active && setCatalog(data))
      .catch((err) => active && setError(err))
      .finally(() => active && setLoading(false));
    return () => { active = false; };
  }, [reloadKey]);

  const openDialog = (kind, props = {}) =>
    setDialog((prev) => ({ kind, ...props, seq: (prev?.seq ?? 0) + 1 }));

  const reload = (text) => {
    if (text) setMessage({ severity: 'success', text: t(text) });
    setLoading(true);
    setError(null);
    setReloadKey((k) => k + 1);
  };

  const savePackage = async (payload) => {
    if (dialog?.pkg) await updateAIPackage(dialog.pkg.id, payload);
    else await createAIPackage(payload);
    reload('بسته ذخیره شد.');
  };

  return (
    <SalesPageShell
      title="بسته‌ها و نرخ اعتبار هوش مصنوعی"
      subtitle="بسته‌های اعتبار، نرخ هر عملیات، قیمت مدل‌ها و سیاست مصرف؛ همه با تاریخ اعتبار و قابل ویرایش"
      loading={loading && !catalog}
      error={error}
      actions={
        <>
          <Button startIcon={<RefreshIcon />} onClick={() => reload()} disabled={loading}>{t('بازخوانی')}</Button>
          {tab === 'packages' && (
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => openDialog('package')}>
              {t('بسته‌ی تازه')}
            </Button>
          )}
          {tab === 'prices' && (
            <Button variant="contained" startIcon={<AddIcon />} onClick={() => openDialog('providerPrice')}>
              {t('قیمت تازه')}
            </Button>
          )}
        </>
      }
    >
      {message && <Alert severity={message.severity} onClose={() => setMessage(null)}>{message.text}</Alert>}

      <Tabs value={tab} onChange={(_, value) => setTab(value)}>
        <Tab value="packages" label={t('بسته‌ها')} />
        <Tab value="rates" label={t('نرخ عملیات')} />
        <Tab value="prices" label={t('قیمت مدل‌ها')} />
        <Tab value="settings" label={t('تنظیمات اعتبار')} />
      </Tabs>

      {catalog && tab === 'packages' && (
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>{t('بسته')}</TableCell>
              <TableCell>{t('نوع')}</TableCell>
              <TableCell>{t('اعتبار')}</TableCell>
              <TableCell>{t('قیمت')}</TableCell>
              <TableCell>{t('ارزش هر اعتبار')}</TableCell>
              <TableCell>{t('مدت اعتبار')}</TableCell>
              <TableCell>{t('وضعیت')}</TableCell>
              <TableCell>{t('عملیات')}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {catalog.packages.length === 0 && (
              <TableRow><TableCell colSpan={8}>{t('هنوز بسته‌ای تعریف نشده است.')}</TableCell></TableRow>
            )}
            {catalog.packages.map((p) => {
              const kind = packageKind(p.kind);
              const current = p.currentVersion;
              return (
                <TableRow key={p.id}>
                  <TableCell>
                    <Typography variant="body2">{p.name}</Typography>
                    <Typography variant="caption" color="text.secondary">{p.code}</Typography>
                  </TableCell>
                  <TableCell><Chip size="small" color={kind.color} label={t(kind.label)} /></TableCell>
                  <TableCell>{current ? formatNumber(current.credits) : '—'}</TableCell>
                  <TableCell>{current ? formatMoneyExact(current.price) : '—'}</TableCell>
                  <TableCell>{current ? formatMoneyExact(current.unitValueToman) : '—'}</TableCell>
                  <TableCell>{current ? (current.validityDays ? t('{{n}} روز', { n: formatNumber(current.validityDays) }) : t('بدون انقضا')) : '—'}</TableCell>
                  <TableCell><Chip size="small" color={p.isActive ? 'success' : 'default'} label={p.isActive ? t('فعال') : t('غیرفعال')} /></TableCell>
                  <TableCell>
                    <Stack direction="row" spacing={0.5}>
                      <Button size="small" onClick={() => openDialog('package', { pkg: p })}>{t('ویرایش')}</Button>
                      <Button size="small" onClick={() => openDialog('version', { pkg: p })}>{t('نسخه‌ی تازه')}</Button>
                    </Stack>
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      )}

      {catalog && tab === 'rates' && (
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>{t('عملیات')}</TableCell>
              <TableCell>{t('نرخ فعلی (اعتبار)')}</TableCell>
              <TableCell>{t('از تاریخ')}</TableCell>
              <TableCell>{t('تعداد نسخه')}</TableCell>
              <TableCell>{t('عملیات')}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {catalog.operations.map((op) => (
              <TableRow key={op.key}>
                <TableCell>{t(OPERATION_LABEL[op.key] ?? op.name)}</TableCell>
                <TableCell>{formatNumber(op.credits)}</TableCell>
                <TableCell>{op.versions[0] ? formatDate(op.versions[0].effectiveFrom) : t('پیش‌فرض')}</TableCell>
                <TableCell>{formatNumber(op.versions.length)}</TableCell>
                <TableCell>
                  <Button size="small" onClick={() => openDialog('rate', { operation: op })}>{t('نرخ تازه')}</Button>
                </TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {catalog && tab === 'prices' && (
        <Table size="small">
          <TableHead>
            <TableRow>
              <TableCell>{t('نوع')}</TableCell>
              <TableCell>{t('مدل')}</TableCell>
              <TableCell>{t('ورودی / میلیون')}</TableCell>
              <TableCell>{t('خروجی / میلیون')}</TableCell>
              <TableCell>{t('هر درخواست')}</TableCell>
              <TableCell>{t('ارز')}</TableCell>
              <TableCell>{t('از تاریخ')}</TableCell>
            </TableRow>
          </TableHead>
          <TableBody>
            {catalog.providerPrices.length === 0 && (
              <TableRow><TableCell colSpan={7}>{t('قیمتی ثبت نشده است؛ قیمت‌های appsettings فقط مقدار اولیه‌اند.')}</TableCell></TableRow>
            )}
            {catalog.providerPrices.map((p) => (
              <TableRow key={p.id}>
                <TableCell>{p.providerKind === 'cloud' ? t('ابری') : t('محلی')}</TableCell>
                <TableCell>{p.model}</TableCell>
                <TableCell>{formatNumber(p.inputPerMillionTokens, { maximumFractionDigits: 6 })}</TableCell>
                <TableCell>{formatNumber(p.outputPerMillionTokens, { maximumFractionDigits: 6 })}</TableCell>
                <TableCell>{formatNumber(p.perRequest, { maximumFractionDigits: 6 })}</TableCell>
                <TableCell>{p.currency}</TableCell>
                <TableCell>{formatDate(p.effectiveFrom)}</TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      )}

      {catalog && tab === 'settings' && (
        <>
          <Divider />
          <SettingsForm key={reloadKey} settings={catalog.settings} onSaved={() => reload()} />
        </>
      )}

      <PackageDialog
        open={dialog?.kind === 'package'}
        key={`PackageDialog-${dialog?.seq ?? 0}`}
        pkg={dialog?.pkg}
        onClose={() => setDialog(null)}
        onSave={savePackage}
      />
      <PackageVersionDialog
        open={dialog?.kind === 'version'}
        key={`PackageVersionDialog-${dialog?.seq ?? 0}`}
        pkg={dialog?.pkg}
        onClose={() => setDialog(null)}
        onSave={async (payload) => { await createAIPackageVersion(dialog.pkg.id, payload); reload('نسخه ذخیره شد.'); }}
      />
      <RateDialog
        open={dialog?.kind === 'rate'}
        key={`RateDialog-${dialog?.seq ?? 0}`}
        operation={dialog?.operation}
        onClose={() => setDialog(null)}
        onSave={async (payload) => { await createAICreditRate(payload); reload('نرخ ذخیره شد.'); }}
      />
      <ProviderPriceDialog
        open={dialog?.kind === 'providerPrice'}
        key={`ProviderPriceDialog-${dialog?.seq ?? 0}`}
        onClose={() => setDialog(null)}
        onSave={async (payload) => { await createAIProviderPrice(payload); reload('قیمت ذخیره شد.'); }}
      />
    </SalesPageShell>
  );
};

export default AIPackagesPage;
