import { memo, useCallback, useEffect, useState } from 'react';
import { LargerTextScope } from '@/components/common/utility';
import { useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import {
  Alert,
  Box,
  Button,
  Card,
  CardContent,
  CircularProgress,
  Stack,
  Step,
  StepButton,
  Stepper,
  Table,
  TableBody,
  TableCell,
  TableRow,
  TextField,
  Typography,
  useMediaQuery,
} from '@mui/material';
import { useTheme } from '@mui/material/styles';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import RadioButtonUncheckedIcon from '@mui/icons-material/RadioButtonUnchecked';
import FormatListNumberedIcon from '@mui/icons-material/FormatListNumbered';

import { useTenantContext } from '@/context';
import { IMPORT_ENTITY } from '@/modules/dataImport';

import {
  completeOnboarding,
  getOnboardingStatus,
  saveOnboardingStep,
  updateOnboardingProfile,
} from '../api/onboardingApi';
import EntitySetupCard from '../components/EntitySetupCard';

const STEPS = [
  'مشخصات سازمان',
  'شعب و مکان‌ها',
  'رانندگان',
  'خودروها',
  'کارت سوخت و تامین‌کنندگان',
  'انواع هزینه',
  'اتصال GPS (اختیاری)',
  'بررسی نهایی و فعال‌سازی',
];
const LAST_STEP = STEPS.length - 1;

// ✅ ویزارد راه‌اندازی اولیه‌ی سازمان تازه
const OnboardingPage = () => {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const theme = useTheme();
  const vertical = useMediaQuery(theme.breakpoints.down('md'));
  const { refetch: refetchTenant } = useTenantContext();

  const [status, setStatus] = useState(null);
  const [step, setStep] = useState(0);
  const [profile, setProfile] = useState({ name: '', nameEn: '' });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState(null);
  const [message, setMessage] = useState(null);

  const loadStatus = useCallback(async () => {
    const result = await getOnboardingStatus();
    setStatus(result);
    return result;
  }, []);

  useEffect(() => {
    let active = true;
    getOnboardingStatus()
      .then((result) => {
        if (!active) return;
        setStatus(result);
        setStep(Math.min(result.currentStep ?? 0, LAST_STEP));
        setProfile({ name: result.companyName ?? '', nameEn: result.companyNameEn ?? '' });
      })
      .catch((err) => active && setError(err.message));
    return () => {
      active = false;
    };
  }, []);

  const refreshCounts = useCallback(() => {
    loadStatus().catch((err) => setError(err.message));
  }, [loadStatus]);

  const goTo = async (next) => {
    setError(null);
    setMessage(null);
    setStep(next);
    // مرحله ذخیره می‌شود تا کاربر بعداً از همین‌جا ادامه دهد (خطای آن مانع ادامه نیست)
    saveOnboardingStep(next).catch(() => {});
  };

  const saveProfile = async () => {
    if (!profile.name.trim()) {
      setError(t('نام سازمان الزامی است.'));
      return false;
    }
    setBusy(true);
    try {
      await updateOnboardingProfile({ name: profile.name, nameEn: profile.nameEn || null });
      refetchTenant?.();
      return true;
    } catch (err) {
      setError(err.message);
      return false;
    } finally {
      setBusy(false);
    }
  };

  const handleNext = async () => {
    if (step === 0 && !(await saveProfile())) return;
    goTo(Math.min(step + 1, LAST_STEP));
  };

  const handleComplete = async () => {
    setBusy(true);
    setError(null);
    try {
      await completeOnboarding();
      await loadStatus();
      setMessage(t('راه‌اندازی سازمان با موفقیت به پایان رسید.'));
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  if (!status && !error) {
    return (
      <Box display="flex" justifyContent="center" py={6}>
        <CircularProgress />
      </Box>
    );
  }

  const counts = status ?? {};

  const reviewItems = [
    { label: 'شعب و مکان‌ها', count: counts.locations, step: 1 },
    { label: 'رانندگان', count: counts.drivers, step: 2 },
    { label: 'خودروها', count: counts.vehicles, step: 3, required: true },
    { label: 'کارت‌های سوخت', count: counts.fuelCards, step: 4 },
    { label: 'تامین‌کنندگان', count: counts.vendors, step: 4 },
    { label: 'انواع هزینه', count: counts.expenseTypes, step: 5 },
    { label: 'خودروهای متصل به GPS', count: counts.vehiclesWithGps, step: 6 },
  ];

  const renderStep = () => {
    switch (step) {
      case 0:
        return (
          <Card variant="outlined">
            <CardContent>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {t('نام سازمان در سامانه و گزارش‌ها نمایش داده می‌شود. نام انگلیسی برای محیط انگلیسی است (اختیاری).')}
              </Typography>
              <Stack spacing={2} sx={{ maxWidth: 480 }}>
                <TextField
                  label={t('نام سازمان')}
                  required
                  value={profile.name}
                  inputProps={{ maxLength: 100 }}
                  onChange={(event) => setProfile((prev) => ({ ...prev, name: event.target.value }))}
                />
                <TextField
                  label={t('نام انگلیسی سازمان')}
                  value={profile.nameEn}
                  inputProps={{ maxLength: 100, dir: 'ltr' }}
                  onChange={(event) => setProfile((prev) => ({ ...prev, nameEn: event.target.value }))}
                />
              </Stack>
            </CardContent>
          </Card>
        );
      case 1:
        return (
          <EntitySetupCard
            title="شعب و مکان‌ها"
            description="دفاتر، پارکینگ‌ها و مبدأ/مقصدهای پرتکرار مأموریت‌ها را ثبت کنید."
            count={counts.locations}
            entityType={IMPORT_ENTITY.LOCATION}
            createPath="/locations/create"
            createPermission="Location.Create"
            onImported={refreshCounts}
          />
        );
      case 2:
        return (
          <EntitySetupCard
            title="رانندگان"
            description="رانندگان را با کد پرسنلی، کد ملی و مشخصات گواهینامه ثبت کنید. رانندگان پیش از خودروها ثبت می‌شوند تا در فرم خودرو بتوانید راننده را به آن تخصیص دهید."
            count={counts.drivers}
            entityType={IMPORT_ENTITY.DRIVER}
            createPath="/drivers/create"
            createPermission="Driver.Create"
            onImported={refreshCounts}
          />
        );
      case 3:
        return (
          <EntitySetupCard
            title="خودروها"
            description="خودروهای ناوگان را با پلاک، مشخصات فنی و تاریخ خرید ثبت کنید و راننده‌ی هر خودرو را تخصیص دهید. کارت سوخت، لاستیک و بیمه به خودروها وابسته‌اند."
            count={counts.vehicles}
            entityType={IMPORT_ENTITY.VEHICLE}
            createPath="/fleet/vehicles/create"
            createPermission="Vehicle.Create"
            onImported={refreshCounts}
          />
        );
      case 4:
        return (
          <Stack spacing={2}>
            <EntitySetupCard
              title="کارت‌های سوخت"
              description="هر کارت سوخت با پلاک یکی از خودروهای ثبت‌شده مرتبط می‌شود."
              count={counts.fuelCards}
              entityType={IMPORT_ENTITY.FUEL_CARD}
              createPath="/fuelcards/create"
              createPermission="FuelCard.Create"
              onImported={refreshCounts}
            />
            <EntitySetupCard
              title="تامین‌کنندگان"
              description="تعمیرگاه‌ها، جایگاه‌های سوخت، شرکت‌های بیمه و سایر تامین‌کنندگان."
              count={counts.vendors}
              entityType={IMPORT_ENTITY.VENDOR}
              createPath="/vendors/create"
              createPermission="Vendor.Create"
              onImported={refreshCounts}
            />
          </Stack>
        );
      case 5:
        return (
          <EntitySetupCard
            title="انواع هزینه"
            description="دسته‌بندی هزینه‌ها (سوخت، تعمیر، بیمه، عوارض و ...) برای گزارش‌های مالی."
            count={counts.expenseTypes}
            entityType={IMPORT_ENTITY.EXPENSE_TYPE}
            createPath="/expensetypes/create"
            createPermission="ExpenseType.Create"
            onImported={refreshCounts}
          />
        );
      case 6:
        return (
          <Card variant="outlined">
            <CardContent>
              <Typography variant="h6" fontWeight={700} sx={{ mb: 1 }}>
                {t('اتصال GPS (اختیاری)')}
              </Typography>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                {t('اگر خودروها ردیاب GPS (مثلاً Traccar) دارند، شناسه‌ی دستگاه (IMEI) هر خودرو را در ستون «شناسه دستگاه GPS» قالب اکسل خودروها وارد کنید. موقعیت‌های ارسالی دستگاه به همان خودرو نسبت داده می‌شود. این مرحله اختیاری است و بعداً هم قابل انجام است.')}
              </Typography>
              <Alert severity={counts.vehiclesWithGps > 0 ? 'success' : 'info'}>
                {t('{{gps}} از {{total}} خودرو به GPS متصل است.', {
                  gps: counts.vehiclesWithGps ?? 0,
                  total: counts.vehicles ?? 0,
                })}
              </Alert>
            </CardContent>
          </Card>
        );
      default:
        return (
          <Card variant="outlined">
            <CardContent>
              <Typography variant="h6" fontWeight={700} sx={{ mb: 1 }}>
                {t('خلاصه‌ی اطلاعات ثبت‌شده')}
              </Typography>
              <Table size="small" sx={{ maxWidth: 520, mb: 2 }}>
                <TableBody>
                  {reviewItems.map((item) => (
                    <TableRow key={item.label} hover sx={{ cursor: 'pointer' }} onClick={() => goTo(item.step)}>
                      <TableCell sx={{ width: 40 }}>
                        {item.count > 0 ? (
                          <CheckCircleIcon color="success" fontSize="small" />
                        ) : (
                          <RadioButtonUncheckedIcon color={item.required ? 'error' : 'disabled'} fontSize="small" />
                        )}
                      </TableCell>
                      <TableCell>
                        {t(item.label)}
                        {item.required && (
                          <Box component="span" sx={{ color: 'error.main' }}>
                            {' *'}
                          </Box>
                        )}
                      </TableCell>
                      <TableCell align="right">{item.count ?? 0}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {status?.isCompleted ? (
                <Alert severity="success">{t('راه‌اندازی سازمان انجام شده است.')}</Alert>
              ) : (
                <Typography variant="body2" color="text.secondary">
                  {t('برای فعال‌سازی دست‌کم یک خودرو لازم است. سایر موارد را بعداً هم می‌توانید از منوها یا همین صفحه تکمیل کنید.')}
                </Typography>
              )}
            </CardContent>
          </Card>
        );
    }
  };

  return (
    <LargerTextScope>
      <Box sx={{ maxWidth: 1000, mx: 'auto', py: 3 }}>
        <Typography variant="h5" fontWeight={700} sx={{ mb: 0.5 }}>
          {t('راه‌اندازی اولیه‌ی سازمان')}
        </Typography>
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1} justifyContent="space-between" alignItems={{ sm: 'center' }} sx={{ mb: 3 }}>
          <Typography variant="body2" color="text.secondary">
            {t('اطلاعات پایه را مرحله‌به‌مرحله از فایل اکسل وارد کنید یا دستی ثبت کنید.')}
          </Typography>
          {/* ✅ راهنمای ترتیب پیشنهادی پر کردن فرم‌ها (وابستگی فرم‌ها به هم) */}
          <Button
            variant="outlined"
            size="small"
            startIcon={<FormatListNumberedIcon />}
            onClick={() => navigate('/help?topic=data-entry-order')}
            sx={{ flexShrink: 0 }}
          >
            {t('ترتیب پیشنهادی ثبت اطلاعات')}
          </Button>
        </Stack>

        <Stepper
          nonLinear
          activeStep={step}
          orientation={vertical ? 'vertical' : 'horizontal'}
          alternativeLabel={!vertical}
          sx={{ mb: 3 }}
        >
          {STEPS.map((label, index) => (
            <Step key={label} completed={status?.isCompleted || index < step}>
              <StepButton onClick={() => goTo(index)}>{t(label)}</StepButton>
            </Step>
          ))}
        </Stepper>

        {error && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {error}
          </Alert>
        )}
        {message && (
          <Alert severity="success" sx={{ mb: 2 }}>
            {message}
          </Alert>
        )}

        {status && renderStep()}

        <Stack direction="row" spacing={1} justifyContent="space-between" sx={{ mt: 3 }} flexWrap="wrap" useFlexGap>
          <Button disabled={step === 0 || busy} onClick={() => goTo(step - 1)}>
            {t('قبلی')}
          </Button>
          {step < LAST_STEP ? (
            <Button variant="contained" onClick={handleNext} disabled={busy || !status}>
              {busy ? <CircularProgress size={22} color="inherit" /> : t('بعدی')}
            </Button>
          ) : status?.isCompleted ? (
            <Button variant="contained" onClick={() => navigate('/dashboard')}>
              {t('رفتن به داشبورد')}
            </Button>
          ) : (
            <Button
              variant="contained"
              color="success"
              onClick={handleComplete}
              disabled={busy || !(counts.vehicles > 0)}
            >
              {busy ? <CircularProgress size={22} color="inherit" /> : t('پایان راه‌اندازی و فعال‌سازی')}
            </Button>
          )}
        </Stack>
      </Box>
    </LargerTextScope>
  );
};

export default memo(OnboardingPage);
