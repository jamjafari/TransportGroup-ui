import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Alert,
  Button,
  Card,
  CardContent,
  CardHeader,
  CircularProgress,
  Divider,
  Grid,
  InputAdornment,
  Paper,
  Stack,
  TextField,
  Typography,
} from '@mui/material';
import SaveIcon from '@mui/icons-material/Save';

import { currencyName, formatDateTime } from '@/utils';

import { getBillingSettings, updateBillingSettings } from '../api/salesApi';

// ✅ تنظیمات تک‌مقداری فروش و صورت‌حساب (فقط سوپرادمین). هیچ‌کدام از این نرخ‌ها در کد ثابت نیست؛
// هر ذخیره در «تاریخچه‌ی تغییرات» با مقدار قبل و بعد ثبت می‌شود.
// واحد مبلغ (نام پول تنظیم‌شده) هنگام نمایش از currencyName() خوانده می‌شود
const CURRENCY_UNIT = '__currency__';
const GENERAL_FIELDS = [
  {
    key: 'attributionWindowDays',
    label: 'پنجره‌ی انتساب سرنخ',
    unit: 'روز',
    min: 1,
    max: 3650,
    step: 1,
    help: 'سرنخی که در این مدت توسط یک بازاریاب ثبت شده باشد به نام همان بازاریاب می‌ماند.',
  },
  {
    key: 'annualDiscountPercent',
    label: 'تخفیف پرداخت سالانه',
    unit: '٪',
    min: 0,
    max: 100,
    step: 0.01,
    help: 'تخفیف پیش‌فرض وقتی مشتری اشتراک یک‌ساله را یکجا پرداخت می‌کند.',
  },
  {
    key: 'maxDiscountWithoutApprovalPercent',
    label: 'سقف تخفیف بدون تأیید',
    unit: '٪',
    min: 0,
    max: 100,
    step: 0.01,
    help: 'تخفیف کل بیشتر از این مقدار در یک سفارش فقط با تأیید مدیر فروش یا سوپرادمین ممکن است.',
  },
  {
    key: 'vatPercent',
    label: 'نرخ مالیات بر ارزش افزوده',
    unit: '٪',
    min: 0,
    max: 100,
    step: 0.01,
    help: 'روی فاکتورها جداگانه نمایش داده می‌شود. با نرخ قانونی روز تطبیق دهید.',
  },
  {
    key: 'defaultOnboardingFee',
    label: 'هزینه‌ی پیش‌فرض راه‌اندازی اولیه',
    unit: CURRENCY_UNIT,
    min: 0,
    step: 1,
    help: 'مبلغ پیشنهادی ورود اطلاعات، آموزش و تنظیم اولیه؛ در هر سفارش قابل تغییر یا حذف است.',
  },
];

const pct = (key, label, help) => ({ key, label, unit: '٪', min: 0, max: 100, step: 0.01, help });

// نرخ‌های پیش‌فرض پورسانت: هنگام ساخت قرارداد بازاریاب به قوانین آن کپی می‌شوند (قراردادهای موجود تغییر نمی‌کنند)
const COMMISSION_FIELDS = [
  pct('referralInitialPercent', 'پورسانت فروش اولیه‌ی معرف', 'درصد از مبلغ خالص وصول‌شده‌ی اشتراک پایه در اولین فروش.'),
  pct('referralRenewalPercent', 'پورسانت تمدید معرف', 'درصد از تمدیدهای اشتراک پایه در مدت پورسانت تمدید.'),
  pct('salesAgentInitialPercent', 'پورسانت فروش اولیه‌ی نماینده', 'درصد از مبلغ خالص وصول‌شده‌ی اشتراک پایه در اولین فروش.'),
  pct('salesAgentRenewalPercent', 'پورسانت تمدید نماینده', 'درصد از تمدیدهای اشتراک پایه در مدت پورسانت تمدید.'),
  {
    key: 'renewalCommissionMonths',
    label: 'مدت پورسانت تمدید',
    unit: 'ماه',
    min: 0,
    max: 120,
    step: 1,
    help: 'تا چند ماه پس از اولین فروش، از تمدیدها پورسانت داده شود. ۰ یعنی پورسانت تمدید ندارد.',
  },
  pct('addOnVehicleRequestsPercent', 'پورسانت افزونه‌ی درخواست خودرو', '۰ یعنی برای فروش این افزونه پورسانتی پرداخت نمی‌شود.'),
  pct('addOnAiPercent', 'پورسانت افزونه‌ی هوش مصنوعی', 'فقط از مبلغ ثابت افزونه، نه از مصرف مازاد. ۰ یعنی بدون پورسانت.'),
  pct('resellerDiscountPercent', 'تخفیف بازفروشنده', 'تخفیف خرید همکاری بازفروشنده به‌جای پورسانت.'),
  {
    key: 'commissionHoldDays',
    label: 'مهلت نگهداری پورسانت',
    unit: 'روز',
    min: 0,
    max: 365,
    step: 1,
    help: 'پورسانت تا این مدت پس از وصول وجه (مهلت استرداد) قابل پرداخت نمی‌شود.',
  },
  {
    key: 'minimumPayoutAmount',
    label: 'حداقل مبلغ تسویه',
    unit: CURRENCY_UNIT,
    min: 0,
    step: 1,
    help: 'بازاریاب برای مبلغ کمتر از این نمی‌تواند درخواست تسویه بدهد.',
  },
];

const BADGE_FIELDS = [
  {
    key: 'partnerSilverFromToman',
    label: 'آستانه‌ی نشان نقره',
    unit: CURRENCY_UNIT,
    min: 0,
    step: 1,
    help: 'مجموع پورسانت ۱۲ ماه اخیر برای رسیدن به نشان نقره. ۰ یعنی نشان نقره غیرفعال است.',
  },
  {
    key: 'partnerGoldFromToman',
    label: 'آستانه‌ی نشان طلا',
    unit: CURRENCY_UNIT,
    min: 0,
    step: 1,
    help: 'باید بیشتر از آستانه‌ی نقره باشد. ۰ یعنی نشان طلا غیرفعال است.',
  },
];

// ✅ دوره‌ی آزمایشی: مشتری و بازاریاب با سقف فعالیت محدود و یک ماه آزاد، سپس خرید اشتراک (متن پیام همیشه نمایش داده می‌شود)
const num = (key, label, help, max = 1000) => ({ key, label, unit: 'مورد', min: 0, max, step: 1, help });
const TRIAL_FIELDS = [
  {
    key: 'trialDays',
    label: 'مدت دوره‌ی آزمایشی',
    unit: 'روز',
    min: 1,
    max: 365,
    step: 1,
    help: 'پس از پایان این دوره، فعالیت سازمان فقط خواندنی می‌شود؛ ورود و مشاهده‌ی اطلاعات همچنان ممکن است.',
  },
  num('trialMaxVehicles', 'سقف خودرو در دوره‌ی آزمایشی', 'سازمان آزمایشی تا این تعداد خودرو می‌تواند ثبت کند. ۰ یعنی بی‌سقف.'),
  num('trialMaxDrivers', 'سقف راننده در دوره‌ی آزمایشی', '۰ یعنی تعداد راننده محدود نیست.'),
  num('trialMaxMissions', 'سقف مأموریت در دوره‌ی آزمایشی', '۰ یعنی تعداد مأموریت محدود نیست.'),
  num('trialMaxFuelRecords', 'سقف سوخت‌گیری در دوره‌ی آزمایشی', '۰ یعنی تعداد سوخت‌گیری محدود نیست.'),
  num('trialMaxExpenses', 'سقف هزینه در دوره‌ی آزمایشی', '۰ یعنی تعداد هزینه محدود نیست.'),
  num('trialMaxUsers', 'سقف کاربر در دوره‌ی آزمایشی', 'مدیر سازمان، مدیر نقلیه، اپراتور و مشاهده‌کننده؛ ۰ یعنی بی‌سقف.'),
];

const SECTIONS = [
  { title: 'نرخ‌ها و قواعد کلی', fields: GENERAL_FIELDS },
  { title: 'نرخ‌های پیش‌فرض پورسانت و تسویه', fields: COMMISSION_FIELDS, note: 'این نرخ‌ها فقط برای قراردادهای تازه کپی می‌شوند؛ نرخ هر بازاریاب در صفحه‌ی همان بازاریاب قابل تغییر است.' },
  { title: 'نشان و رشد بازاریاب', fields: BADGE_FIELDS, note: 'نشان بر اساس مجموع پورسانت ۱۲ ماه اخیر محاسبه می‌شود و در پنل بازاریاب نمایش داده می‌شود.' },
  {
    title: 'دوره‌ی آزمایشی',
    fields: TRIAL_FIELDS,
    note: 'بازاریاب یا سوپرادمین سازمان آزمایشی می‌سازد؛ متن «برای گسترش فعالیت، اشتراک تهیه کنید» همیشه به کاربر آزمایشی نشان داده می‌شود.',
  },
];

const FIELDS = SECTIONS.flatMap((section) => section.fields);

const BillingSettingsPage = () => {
  const { t } = useTranslation();
  const [data, setData] = useState(null);
  const [form, setForm] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);

  useEffect(() => {
    getBillingSettings()
      .then((result) => {
        setData(result);
        setForm(result);
      })
      .catch(setError)
      .finally(() => setLoading(false));
  }, []);

  const invalid = (field) => {
    const raw = form?.[field.key];
    if (raw === '' || raw === null || raw === undefined) return true;
    const value = Number(raw);
    return Number.isNaN(value) || value < field.min || (field.max !== undefined && value > field.max);
  };

  const hasErrors = form && FIELDS.some(invalid);

  const save = async () => {
    setSaving(true);
    setMessage(null);
    try {
      const payload = Object.fromEntries(FIELDS.map((f) => [f.key, Number(form[f.key])]));
      const saved = await updateBillingSettings(payload);
      setData(saved);
      setForm(saved);
      setMessage({ severity: 'success', text: t('تنظیمات ذخیره شد.') });
    } catch (err) {
      setMessage({ severity: 'error', text: err.message });
    } finally {
      setSaving(false);
    }
  };

  return (
    <Paper elevation={0} sx={{ p: { xs: 2, md: 3 }, borderRadius: 2, border: '1px solid', borderColor: 'divider' }}>
      <Stack spacing={2.5}>
        <Stack spacing={0.5}>
          <Typography variant="pageTitle">{t('تنظیمات فروش و صورت‌حساب')}</Typography>
          <Typography variant="pageSubtitle" color="text.secondary">
            {t('نرخ‌های کلی که در قیمت‌گذاری، فاکتور و انتساب سرنخ استفاده می‌شوند')}
          </Typography>
        </Stack>

        {loading && <CircularProgress size={28} />}
        {error && <Alert severity="error">{error.message}</Alert>}

        {form && (
          <>
            {message && <Alert severity={message.severity}>{message.text}</Alert>}
            {data?.isDefault && (
              <Alert severity="info">
                {t('این مقادیر پیش‌فرض هستند و هنوز ذخیره نشده‌اند. پیش از شروع فروش، به‌خصوص نرخ مالیات را بررسی و ذخیره کنید.')}
              </Alert>
            )}

            {SECTIONS.map((section) => (
              <Card key={section.title} elevation={0} sx={{ border: '1px solid', borderColor: 'divider' }}>
                <CardHeader
                  title={<Typography variant="cardTitle">{t(section.title)}</Typography>}
                  subheader={section.note ? t(section.note) : undefined}
                />
                <Divider />
                <CardContent>
                  <Grid container spacing={2}>
                    {section.fields.map((field) => (
                      <Grid key={field.key} size={{ xs: 12, md: 6 }}>
                        <TextField
                          fullWidth
                          type="number"
                          label={t(field.label)}
                          value={form[field.key] ?? ''}
                          onChange={(e) => setForm({ ...form, [field.key]: e.target.value })}
                          error={invalid(field)}
                          helperText={t(field.help)}
                          slotProps={{
                            htmlInput: { min: field.min, max: field.max, step: field.step },
                            input: { endAdornment: <InputAdornment position="end">{field.unit === CURRENCY_UNIT ? currencyName() : t(field.unit)}</InputAdornment> },
                          }}
                        />
                      </Grid>
                    ))}
                  </Grid>
                </CardContent>
              </Card>
            ))}

            <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }} justifyContent="space-between">
              <Typography variant="body2" color="text.secondary">
                {data?.updatedAt
                  ? t('آخرین تغییر: {{date}} توسط {{name}}', { date: formatDateTime(data.updatedAt), name: data.updatedByName || '—' })
                  : t('هنوز تغییری ذخیره نشده است.')}
              </Typography>
              <Button variant="contained" startIcon={<SaveIcon />} onClick={save} disabled={saving || hasErrors}>
                {t('ذخیره')}
              </Button>
            </Stack>
          </>
        )}
      </Stack>
    </Paper>
  );
};

export default BillingSettingsPage;
