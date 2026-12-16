import { memo } from 'react';
import { useTranslation } from 'react-i18next';

import {
  Alert, Box, FormControlLabel, Link, Stack, Switch, ToggleButton, ToggleButtonGroup, Typography,
} from '@mui/material';
import HelpOutlineIcon from '@mui/icons-material/HelpOutline';

import { useCarDisplay } from './carDisplayContext';
import { isWakeLockSupported } from './useWakeLock';

const Choice = ({ title, hint, value, options, onChange }) => {
  const { t } = useTranslation();
  return (
    <Box>
      <Typography variant="subtitle2" fontWeight={700} mb={0.75}>{t(title)}</Typography>
      <ToggleButtonGroup
        exclusive
        fullWidth
        size="large"
        value={value}
        onChange={(_, next) => next && onChange(next)}
        aria-label={t(title)}
      >
        {options.map((o) => (
          <ToggleButton key={o.value} value={o.value} sx={{ py: 1.25 }}>{t(o.label)}</ToggleButton>
        ))}
      </ToggleButtonGroup>
      {hint && <Typography variant="caption" color="text.secondary" component="p" mt={0.5}>{t(hint)}</Typography>}
    </Box>
  );
};

// ✅ تنظیمات «نمایش روی مانیتور خودرو» (برای همین دستگاه ذخیره می‌شود)
const DriverDisplaySettings = () => {
  const { t } = useTranslation();
  const { settings, active, update } = useCarDisplay();
  const wakeLock = isWakeLockSupported();
  const size = typeof window !== 'undefined' ? `${window.innerWidth}×${window.innerHeight}` : '';

  return (
    <Box sx={{ height: '100%', overflow: 'auto', p: 2 }}>
      <Stack spacing={2.5}>
        <Alert severity={active ? 'success' : 'info'}>
          {active
            ? t('حالت مانیتور خودرو فعال است.')
            : t('حالت مانیتور خودرو خاموش است (چیدمان گوشی).')}
          {' '}
          <Typography component="span" variant="caption" color="text.secondary">
            {t('اندازه‌ی صفحه: {{size}}', { size })}
          </Typography>
        </Alert>

        <Choice
          title="حالت مانیتور خودرو"
          hint="خودکار: وقتی صفحه افقی و پهن است (مانیتور اندرویدی خودرو یا گوشیِ افقی که روی مانیتور نمایش داده می‌شود) نقشه و پنل کنار هم نمایش داده می‌شوند."
          value={settings.mode}
          onChange={(mode) => update({ mode })}
          options={[
            { value: 'auto', label: 'خودکار' },
            { value: 'on', label: 'همیشه' },
            { value: 'off', label: 'خاموش' },
          ]}
        />

        <Choice
          title="اندازه‌ی متن و دکمه‌ها"
          hint="فقط در حالت مانیتور خودرو اعمال می‌شود."
          value={settings.textSize}
          onChange={(textSize) => update({ textSize })}
          options={[
            { value: 'normal', label: 'معمولی' },
            { value: 'large', label: 'بزرگ' },
            { value: 'xlarge', label: 'خیلی بزرگ' },
          ]}
        />

        <Choice
          title="رنگ صفحه"
          hint="خودکار: از ساعت ۶ صبح روشن و از ساعت ۱۸ تیره، تا شب چشم راننده را نزند. «مثل اپ» یعنی همان حالت انتخابی اپ."
          value={settings.theme}
          onChange={(theme) => update({ theme })}
          options={[
            { value: 'auto', label: 'خودکار' },
            { value: 'light', label: 'حالت روشن' },
            { value: 'dark', label: 'حالت تیره' },
            { value: 'app', label: 'مثل اپ' },
          ]}
        />

        <Box>
          <FormControlLabel
            control={<Switch checked={settings.keepAwake} onChange={(e) => update({ keepAwake: e.target.checked })} />}
            label={t('صفحه در طول مأموریت خاموش نشود')}
          />
          <Typography variant="caption" color="text.secondary" component="p">
            {wakeLock
              ? t('تا وقتی مأموریت باز است و اپ روی صفحه است، صفحه روشن می‌ماند (در گوشی و مانیتور، با حالت خودرو یا بدون آن). ثبت خودکار موقعیت هم با خاموش شدن صفحه ممکن است متوقف شود.')
              : t('این مرورگر روشن نگه داشتن صفحه را پشتیبانی نمی‌کند (یا اپ با HTTPS باز نشده است). زمان خاموش شدن صفحه را در تنظیمات خود دستگاه زیاد کنید.')}
          </Typography>
        </Box>

        <Link href="/help?topic=driver-car-display" underline="hover" sx={{ display: 'inline-flex', alignItems: 'center', gap: 0.5 }}>
          <HelpOutlineIcon fontSize="small" />
          {t('راهنمای نصب روی مانیتور خودرو')}
        </Link>
      </Stack>
    </Box>
  );
};

export default memo(DriverDisplaySettings);
