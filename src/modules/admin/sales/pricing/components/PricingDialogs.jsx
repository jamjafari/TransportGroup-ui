import { useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Alert, Button, Grid, IconButton, MenuItem, Stack, TextField, Typography } from '@mui/material';
import AddIcon from '@mui/icons-material/Add';
import DeleteOutlineIcon from '@mui/icons-material/DeleteOutline';

import { AppJalaliDatePicker } from '@/components';

import FormDialog from '../../components/FormDialog';
import { toApiDate } from '../../partners/partnerLabels';
import TierEditor from './TierEditor';
import { emptyTiers, FEATURE_SUGGESTIONS, tiersFromDto, validateTiers } from '../pricingLabels';

const FeatureEditor = ({ features, onChange }) => {
  const { t } = useTranslation();
  const update = (index, patch) => onChange(features.map((f, i) => (i === index ? { ...f, ...patch } : f)));
  return (
    <Stack spacing={1}>
      {features.map((f, index) => (
        <Stack key={index} direction="row" spacing={1}>
          <TextField size="small" label={t('کلید')} value={f.featureKey} onChange={(e) => update(index, { featureKey: e.target.value })}
            sx={{ flex: 1 }} slotProps={{ htmlInput: { dir: 'ltr', maxLength: 50 } }} />
          <TextField size="small" label={t('مقدار')} value={f.value} onChange={(e) => update(index, { value: e.target.value })} sx={{ flex: 1 }} />
          <IconButton size="small" onClick={() => onChange(features.filter((_, i) => i !== index))} aria-label={t('حذف')}>
            <DeleteOutlineIcon fontSize="small" />
          </IconButton>
        </Stack>
      ))}
      <Button size="small" startIcon={<AddIcon />} onClick={() => onChange([...features, { featureKey: '', value: '' }])} sx={{ alignSelf: 'flex-start' }}>
        {t('افزودن حق')}
      </Button>
      <Typography variant="caption" color="text.secondary">
        {t('کلیدهای پیشنهادی')}: {FEATURE_SUGGESTIONS.map((f) => f.key).join('، ')}
      </Typography>
    </Stack>
  );
};

// ✅ ساخت/ویرایش پلن: کد (فقط هنگام ساخت)، نام، تعداد پیش‌فرض خودرو، حقوق و پله‌های قیمت اولیه
export const PlanDialog = ({ open, plan, onClose, onSubmit }) => {
  const { t } = useTranslation();
  const editing = !!plan;
  const [form, setForm] = useState(() => ({
    code: plan?.code ?? '',
    name: plan?.name ?? '',
    nameEn: plan?.nameEn ?? '',
    description: plan?.description ?? '',
    defaultVehicleCount: plan?.defaultVehicleCount ?? 10,
    isCustomPriced: plan?.isCustomPriced ?? false,
    isActive: plan?.isActive ?? true,
    sortOrder: plan?.sortOrder ?? 0,
  }));
  const [features, setFeatures] = useState(() => (plan?.features ?? []).map((f) => ({ featureKey: f.featureKey, value: f.value })));
  const [tiers, setTiers] = useState(() => (editing && plan?.currentPrice ? tiersFromDto(plan.currentPrice.tiers) : emptyTiers()));
  const set = (key) => (e) => setForm((f) => ({ ...f, [key]: e.target.value }));

  const problems = editing && form.isCustomPriced ? [] : validateTiers(tiers, t);
  const valid = form.name.trim() && (!editing ? /^[a-z0-9][a-z0-9-]{0,28}[a-z0-9]$/.test(form.code) : true)
    && features.every((f) => f.featureKey.trim() && f.value.trim()) && problems.length === 0;

  const submit = () =>
    onSubmit(
      editing
        ? {
            name: form.name, nameEn: form.nameEn || null, description: form.description || null,
            defaultVehicleCount: Number(form.defaultVehicleCount), isCustomPriced: form.isCustomPriced,
            isActive: form.isActive, sortOrder: Number(form.sortOrder),
            features: features.map((f) => ({ featureKey: f.featureKey.trim(), value: f.value.trim() })),
          }
        : {
            ...form,
            defaultVehicleCount: Number(form.defaultVehicleCount),
            sortOrder: Number(form.sortOrder),
            features: features.map((f) => ({ featureKey: f.featureKey.trim(), value: f.value.trim() })),
            tiers: form.isCustomPriced ? [] : tiers.map((x) => ({ fromVehicle: Number(x.fromVehicle), toVehicle: x.toVehicle, unitPrice: Number(x.unitPrice) })),
          },
    );

  return (
    <FormDialog open={open} maxWidth="lg" title={editing ? 'ویرایش پلن' : 'پلن تازه'} onClose={onClose} onSubmit={submit} disabled={!valid}>
      {problems.length > 0 && (
        <Alert severity="warning">
          <Stack component="ul" spacing={0.5} sx={{ m: 0, ps: 2.5 }}>
            {[...new Set(problems)].map((p) => (
              <li key={p}>{p}</li>
            ))}
          </Stack>
        </Alert>
      )}
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 4 }}>
          <TextField fullWidth required label={t('کد پلن')} value={form.code} disabled={editing}
            onChange={(e) => set('code')(e.target.value.toLowerCase())} helperText={editing ? t('کد پلن پس از ساخت تغییر نمی‌کند.') : t('حروف کوچک انگلیسی، رقم و خط تیره.')}
            slotProps={{ htmlInput: { dir: 'ltr', maxLength: 30 } }} />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <TextField fullWidth required label={t('نام پلن')} value={form.name} onChange={set('name')} slotProps={{ htmlInput: { maxLength: 100 } }} />
        </Grid>
        <Grid size={{ xs: 12, md: 4 }}>
          <TextField fullWidth label={t('نام انگلیسی')} value={form.nameEn} onChange={set('nameEn')} slotProps={{ htmlInput: { dir: 'ltr', maxLength: 100 } }} />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <TextField fullWidth label={t('توضیح')} value={form.description} onChange={set('description')} slotProps={{ htmlInput: { maxLength: 1000 } }} />
        </Grid>
        <Grid size={{ xs: 12, md: 3 }}>
          <TextField fullWidth type="number" label={t('تعداد پیش‌فرض خودرو')} value={form.defaultVehicleCount} onChange={set('defaultVehicleCount')}
            slotProps={{ htmlInput: { min: 0, step: 1 } }} />
        </Grid>
        <Grid size={{ xs: 12, md: 3 }}>
          <TextField fullWidth type="number" label={t('ترتیب نمایش')} value={form.sortOrder} onChange={set('sortOrder')}
            slotProps={{ htmlInput: { min: 0, step: 1 } }} />
        </Grid>
        <Grid size={{ xs: 12, md: 3 }}>
          <TextField select fullWidth label={t('قیمت')} value={form.isCustomPriced ? 'custom' : 'fixed'} onChange={(e) => setForm({ ...form, isCustomPriced: e.target.value === 'custom' })}>
            <MenuItem value="fixed">{t('پلکانی (نرخ هر خودرو)')}</MenuItem>
            <MenuItem value="custom">{t('توافقی')}</MenuItem>
          </TextField>
        </Grid>
        <Grid size={{ xs: 12, md: 3 }}>
          <TextField select fullWidth label={t('وضعیت')} value={form.isActive ? 'active' : 'inactive'} onChange={(e) => setForm({ ...form, isActive: e.target.value === 'active' })}>
            <MenuItem value="active">{t('فعال')}</MenuItem>
            <MenuItem value="inactive">{t('غیرفعال')}</MenuItem>
          </TextField>
        </Grid>
        <Grid size={{ xs: 12 }}>
          <Typography variant="subtitle2" sx={{ mb: 1 }}>{t('حقوق پلن')}</Typography>
          <FeatureEditor features={features} onChange={setFeatures} />
        </Grid>
        {!form.isCustomPriced && (
          <Grid size={{ xs: 12 }}>
            <Typography variant="subtitle2" sx={{ mb: 1 }}>{t('پله‌های قیمت')}</Typography>
            {editing ? (
              <Alert severity="info">{t('برای تغییر قیمت، از دکمه‌ی «نسخه‌ی قیمت تازه» در کارت پلن استفاده کنید تا سوابق قبلی حفظ شود.')}</Alert>
            ) : (
              <TierEditor tiers={tiers} onChange={setTiers} />
            )}
          </Grid>
        )}
      </Grid>
    </FormDialog>
  );
};

// ✅ نسخه‌ی قیمت تازه برای یک پلن
export const PriceVersionDialog = ({ open, plan, onClose, onSubmit }) => {
  const { t } = useTranslation();
  const [tiers, setTiers] = useState(() => (plan?.currentPrice ? tiersFromDto(plan.currentPrice.tiers) : emptyTiers()));
  const [form, setForm] = useState({ effectiveFrom: null, note: '', reason: '' });
  const problems = validateTiers(tiers, t);
  const valid = problems.length === 0 && form.reason.trim();

  return (
    <FormDialog open={open} maxWidth="lg" title={t('نسخه‌ی قیمت تازه — {{name}}', { name: plan?.name ?? '' })} onClose={onClose}
      disabled={!valid}
      onSubmit={() =>
        onSubmit({
          effectiveFrom: toApiDate(form.effectiveFrom),
          note: form.note || null,
          reason: form.reason.trim(),
          tiers: tiers.map((x) => ({ fromVehicle: Number(x.fromVehicle), toVehicle: x.toVehicle, unitPrice: Number(x.unitPrice) })),
        })
      }>
      <Alert severity="info">{t('نسخه‌ی فعلی در تاریخ شروع نسخه‌ی تازه بسته می‌شود. سفارش‌های قبلی با قیمت ثبت خودشان می‌مانند.')}</Alert>
      {problems.length > 0 && (
        <Alert severity="warning">
          <Stack component="ul" spacing={0.5} sx={{ m: 0, ps: 2.5 }}>
            {[...new Set(problems)].map((p) => (
              <li key={p}>{p}</li>
            ))}
          </Stack>
        </Alert>
      )}
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 4 }}>
          <AppJalaliDatePicker label="معتبر از (خالی: همین حالا)" value={form.effectiveFrom} onChange={(v) => setForm({ ...form, effectiveFrom: v })} />
        </Grid>
        <Grid size={{ xs: 12, md: 8 }}>
          <TextField fullWidth label={t('توضیح نسخه (اختیاری)')} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })}
            slotProps={{ htmlInput: { maxLength: 1000 } }} />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <TierEditor tiers={tiers} onChange={setTiers} />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <TextField fullWidth required multiline minRows={2} label={t('دلیل تغییر قیمت')} value={form.reason}
            onChange={(e) => setForm({ ...form, reason: e.target.value })} helperText={t('در تاریخچه‌ی تغییرات ثبت می‌شود.')}
            slotProps={{ htmlInput: { maxLength: 1000 } }} />
        </Grid>
      </Grid>
    </FormDialog>
  );
};

// ✅ دوره‌ی پرداخت و تخفیف آن
export const PeriodDialog = ({ open, period, onClose, onSubmit }) => {
  const { t } = useTranslation();
  const [form, setForm] = useState({
    months: period?.months ?? 1,
    discountPercent: period?.discountPercent ?? 0,
    isActive: period?.isActive ?? true,
    reason: '',
  });

  return (
    <FormDialog open={open} title={period ? 'ویرایش دوره‌ی پرداخت' : 'دوره‌ی پرداخت تازه'} onClose={onClose}
      disabled={Number(form.months) < 1 || Number(form.discountPercent) < 0 || Number(form.discountPercent) > 100}
      onSubmit={() =>
        onSubmit({
          months: Number(form.months),
          discountPercent: Number(form.discountPercent),
          isActive: form.isActive,
          reason: form.reason.trim() || null,
        })
      }>
      <Grid container spacing={2}>
        <Grid size={{ xs: 6 }}>
          <TextField fullWidth required type="number" label={t('تعداد ماه')} value={form.months} onChange={(e) => setForm({ ...form, months: e.target.value })}
            slotProps={{ htmlInput: { min: 1, max: 60, step: 1 } }} />
        </Grid>
        <Grid size={{ xs: 6 }}>
          <TextField fullWidth required type="number" label={t('تخفیف دوره (٪)')} value={form.discountPercent}
            onChange={(e) => setForm({ ...form, discountPercent: e.target.value })} slotProps={{ htmlInput: { min: 0, max: 100, step: 0.01 } }} />
        </Grid>
        <Grid size={{ xs: 12 }}>
          <TextField select fullWidth label={t('وضعیت')} value={form.isActive ? 'active' : 'inactive'} onChange={(e) => setForm({ ...form, isActive: e.target.value === 'active' })}>
            <MenuItem value="active">{t('فعال')}</MenuItem>
            <MenuItem value="inactive">{t('غیرفعال')}</MenuItem>
          </TextField>
        </Grid>
        <Grid size={{ xs: 12 }}>
          <TextField fullWidth multiline minRows={2} label={t('دلیل (اختیاری)')} value={form.reason} onChange={(e) => setForm({ ...form, reason: e.target.value })}
            slotProps={{ htmlInput: { maxLength: 1000 } }} />
        </Grid>
      </Grid>
    </FormDialog>
  );
};
