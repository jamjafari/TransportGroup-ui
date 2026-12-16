import React, { memo } from 'react';

import Grid from '@mui/material/Grid';

import {
  AppFormSection,
  AppTextField,
  AppSwitch,
  AppSelect,
  AppJalaliDatePicker,
} from '@/components';

const PLAN_ITEMS = [
  { id: 'Basic', title: 'Basic' },
  { id: 'Pro', title: 'Pro' },
  { id: 'Enterprise', title: 'Enterprise' },
];

const TenantGeneralSection = ({
  values,
  errors,
  onChange,
  setFieldValue,
  isEdit,
}) => {
  return (
    <AppFormSection title="اطلاعات سازمان (تننت)" divider>
      <Grid container spacing={2}>
        <Grid size={{ xs: 12, md: 6 }}>
          <AppTextField
            fullWidth
            required
            label="نام سازمان"
            name="name"
            value={values.name}
            onChange={onChange}
            error={!!errors?.name}
            helperText={errors?.name}
          />
        </Grid>

        {/* ✅ نام انگلیسی (اختیاری) — در محیط انگلیسی به‌جای نام فارسی نمایش داده می‌شود */}
        <Grid size={{ xs: 12, md: 6 }}>
          <AppTextField
            fullWidth
            label="نام انگلیسی سازمان"
            name="nameEn"
            value={values.nameEn ?? ''}
            onChange={onChange}
            error={!!errors?.nameEn}
            helperText={
              errors?.nameEn ||
              'اختیاری؛ اگر خالی بماند، در حالت انگلیسی هم نام فارسی نمایش داده می‌شود'
            }
          />
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <AppTextField
            fullWidth
            label="موبایل سازمان (برای پیامک)"
            name="contactPhone"
            value={values.contactPhone ?? ''}
            onChange={onChange}
            error={!!errors?.contactPhone}
            helperText={errors?.contactPhone || 'نمونه: 09121234567 — اختیاری'}
            slotProps={{ htmlInput: { dir: 'ltr', inputMode: 'tel', maxLength: 20 } }}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <AppTextField
            fullWidth
            required
            disabled={isEdit}
            label="Slug (شناسه یکتا)"
            name="slug"
            value={values.slug}
            onChange={onChange}
            error={!!errors?.slug}
            helperText={errors?.slug || 'بعد از ایجاد قابل تغییر نیست'}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <AppSelect
            fullWidth
            label="پلن اشتراک"
            items={PLAN_ITEMS}
            value={values.subscriptionPlan || ''}
            onChange={(value) => setFieldValue('subscriptionPlan', value)}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <AppJalaliDatePicker
            required
            label="تاریخ انقضاء"
            name="subscriptionExpiresAt"
            value={values.subscriptionExpiresAt}
            onChange={(value) => setFieldValue('subscriptionExpiresAt', value)}
            error={!!errors?.subscriptionExpiresAt}
            helperText={errors?.subscriptionExpiresAt}
          />
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <AppTextField
            fullWidth
            type="number"
            label="حداکثر تعداد خودرو"
            name="maxVehicles"
            value={values.maxVehicles ?? ''}
            onChange={onChange}
            helperText="خالی بگذارید برای نامحدود"
          />
        </Grid>

        <Grid size={{ xs: 12, md: 6 }}>
          <AppTextField
            fullWidth
            type="number"
            label="حداکثر تعداد کاربر"
            name="maxUsers"
            value={values.maxUsers ?? ''}
            onChange={onChange}
            helperText="خالی بگذارید برای نامحدود"
          />
        </Grid>

        {isEdit && (
          <Grid size={{ xs: 12, md: 6 }}>
            <AppSwitch
              label="سازمان فعال است"
              name="isActive"
              checked={!!values.isActive}
              onChange={(e) => setFieldValue('isActive', e.target.checked)}
            />
          </Grid>
        )}

        {/* ✅ قابلیت «درخواست خودرو» برای همین سازمان (فقط سوپرادمین این فرم را می‌بیند) */}
        <Grid size={{ xs: 12, md: 6 }}>
          <AppSwitch
            label="درخواست خودرو فعال است"
            name="vehicleRequestsEnabled"
            checked={!!values.vehicleRequestsEnabled}
            onChange={(e) => setFieldValue('vehicleRequestsEnabled', e.target.checked)}
          />
        </Grid>

        {/* ✅ افزونه‌ی «بارنامه» برای سازمان‌هایی که با کامیون بار جابه‌جا می‌کنند */}
        <Grid size={{ xs: 12, md: 6 }}>
          <AppSwitch
            label="بارنامه فعال است"
            name="waybillsEnabled"
            checked={!!values.waybillsEnabled}
            onChange={(e) => setFieldValue('waybillsEnabled', e.target.checked)}
            helperText="امکان انتخابی، مفید برای باربری‌ها و سازمان‌هایی که برای هر بار کامیون بارنامه دارند: ثبت مشخصات و سند بارنامه، خواندن تصویر بارنامه با هوش مصنوعی و ثبت بارنامه توسط راننده در جاده"
          />
        </Grid>

        {/* ✅ دستیار اسناد: اگر خواندن محلی مطمئن نباشد، تصویر سند برای هوش مصنوعی ابری فرستاده شود؟ */}
        <Grid size={{ xs: 12, md: 6 }}>
          <AppSwitch
            label="خواندن ابری اسناد فعال است"
            name="documentCloudReadingEnabled"
            checked={!!values.documentCloudReadingEnabled}
            onChange={(e) => setFieldValue('documentCloudReadingEnabled', e.target.checked)}
            helperText="تصویر سندهایی که دستیار به‌تنهایی مطمئن نیست برای خواندن دقیق‌تر به سرویس ابری فرستاده می‌شود"
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <AppSwitch
            label="هوش مصنوعی ابری برای ورود اکسل فعال است"
            name="excelCloudAiEnabled"
            checked={!!values.excelCloudAiEnabled}
            onChange={(e) => setFieldValue('excelCloudAiEnabled', e.target.checked)}
            helperText="فقط عنوان ستون‌ها و چند مقدار نمونه (نه کل فایل) برای پیشنهاد نگاشت به سرویس ابری فرستاده می‌شود؛ خاموش = فقط تطبیق محلی"
          />
        </Grid>

        {/* ✅ تحلیل هوشمند ناوگان: جزو امکانات سازمان؛ فقط برای مدیر نقلیه و مشاهده‌کننده */}
        <Grid size={{ xs: 12, md: 6 }}>
          <AppSwitch
            label="تحلیل هوشمند ناوگان فعال است"
            name="aiAnalyticsEnabled"
            checked={!!values.aiAnalyticsEnabled}
            onChange={(e) => setFieldValue('aiAnalyticsEnabled', e.target.checked)}
            helperText="داشبورد تحلیلی و دستیار هوش مصنوعی برای مدیر نقلیه و مشاهده‌کننده"
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <AppSwitch
            label="ارسال خلاصه‌ی تحلیلی به هوش مصنوعی ابری مجاز است"
            name="aiAnalyticsCloudAllowed"
            checked={!!values.aiAnalyticsCloudAllowed}
            disabled={!values.aiAnalyticsEnabled}
            onChange={(e) => setFieldValue('aiAnalyticsCloudAllowed', e.target.checked)}
            helperText="خاموش = فقط مدل محلی سرور شرکت. روشن فقط وقتی اثر دارد که در تنظیمات سرویس‌دهنده هم اجازه داده شده باشد"
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <AppTextField
            fullWidth
            type="number"
            label="سقف ماهانه‌ی سؤال از دستیار"
            name="aiMonthlyRequestQuota"
            value={values.aiMonthlyRequestQuota ?? ''}
            onChange={onChange}
            disabled={!values.aiAnalyticsEnabled}
            helperText="خالی بگذارید برای سقف پیش‌فرض پلن اشتراک"
          />
        </Grid>

        {/* ✅ پیام راننده ⇄ دیسپچ فقط درون برنامه؛ پیامک سامانه فقط نسخه‌ی کمکی پیام دیسپچ به راننده است */}
        <Grid size={{ xs: 12, md: 6 }}>
          <AppSwitch
            label="نسخه‌ی پیامکی پیام دیسپچ به راننده فعال است"
            name="driverSmsEnabled"
            checked={!!values.driverSmsEnabled}
            onChange={(e) => setFieldValue('driverSmsEnabled', e.target.checked)}
            helperText="پیام مدیر نقلیه/اپراتور همیشه در اپ راننده می‌رسد؛ روشن = از درگاه پیامک سامانه هم به موبایل راننده فرستاده می‌شود (هزینه‌دار، با سقف روزانه). فقط وقتی اثر دارد که درگاه پیامک روی سرور تنظیم شده باشد"
          />
        </Grid>
        <Grid size={{ xs: 12, md: 6 }}>
          <AppSwitch
            label="ارسال صدای پیام‌ها به سرویس ابری گفتار به متن مجاز است"
            name="driverVoiceCloudAllowed"
            checked={!!values.driverVoiceCloudAllowed}
            onChange={(e) => setFieldValue('driverVoiceCloudAllowed', e.target.checked)}
            helperText="خاموش = فقط مدل گفتار محلی سرور. صدا ذخیره نمی‌شود"
          />
        </Grid>
      </Grid>
    </AppFormSection>
  );
};

export default memo(TenantGeneralSection);
