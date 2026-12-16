import { memo } from 'react';

import { Box, Typography } from '@mui/material';
import { useTranslation } from 'react-i18next';

import FeatureShowcaseSection from '../components/FeatureShowcaseSection';
import MarketingSeo from '../components/MarketingSeo';
import PageIntro from '../components/PageIntro';
import { MarketingSection, SectionHeading } from '../components/MarketingSection';
import { FEATURE_SECTIONS } from '../content/homeSections';
import FinalCtaSection from '../sections/FinalCtaSection';
import { MK } from '../theme/marketingPalette';

// قابلیت‌های دیگری که در برنامه وجود دارند (بدون تصویر جداگانه)
const MORE_FEATURES = [
  { title: 'تایرها', text: 'ثبت تایرها، نصب و جابه‌جایی روی خودروها و سوابق هر تایر.' },
  { title: 'تصادفات', text: 'ثبت تصادف با خودرو، راننده و مأموریت مرتبط و پیگیری خسارت.' },
  { title: 'جرایم رانندگی', text: 'ثبت جریمه‌ها، وضعیت پرداخت یا اعتراض و راننده‌ی مسئول.' },
  { title: 'درخواست خودرو', text: 'کارکنان درخواست خودرو ثبت می‌کنند و مدیر نقلیه پاسخ می‌دهد.' },
  { title: 'ورود اطلاعات از اکسل', text: 'ورود یک‌جای خودروها، رانندگان و سوابق از فایل اکسل با پیش‌نمایش و بررسی خطا.' },
  { title: 'دستیار خواندن اسناد', text: 'خواندن کارت خودرو، گواهینامه، بیمه‌نامه و فاکتور و پیشنهاد مقادیر فرم.' },
  { title: 'گزارش‌های مدیریتی', text: 'گزارش ناوگان، مالی، سوخت، بیمه، معاینه‌ی فنی، سرویس و فعالیت‌ها با خروجی اکسل و PDF.' },
  { title: 'کاربران و نقش‌ها', text: 'دسترسی هر کاربر بر اساس نقش و مجوزهای جداگانه برای هر بخش.' },
  { title: 'دوزبانه', text: 'رابط کامل فارسی و انگلیسی با تقویم شمسی و میلادی.' },
  { title: 'پلاک ایرانی', text: 'نمایش پلاک خودروها با الگوی پلاک ایران در همه‌ی فهرست‌ها، فرم‌ها و اپ راننده.' },
  { title: 'راهنمای داخل برنامه', text: 'راهنمای هر صفحه، جست‌وجوی متنی و صوتی، و ترتیب پیشنهادی ورود اطلاعات برای شروع سریع.' },
  { title: 'خرید و تمدید آنلاین', text: 'مدیر سازمان طرح و تعداد خودرو را انتخاب می‌کند، فاکتور می‌گیرد و آنلاین پرداخت می‌کند؛ تمدید از پایان اشتراک فعلی شروع می‌شود.' },
  { title: 'دوره‌ی آزمایشی رایگان', text: 'یک ماه استفاده‌ی رایگان با داده‌ی محدود، تا پیش از خرید باتورو را روی ناوگان خودتان امتحان کنید.' },
  { title: 'بازیابی رمز با پیامک', text: 'کاربری که رمزش را فراموش کرده، از صفحه‌ی ورود به مدیر سازمان خبر می‌دهد و رمز موقت با پیامک می‌گیرد.' },
];

// ✅ /features — همه‌ی قابلیت‌ها
const FeaturesPage = () => {
  const { t } = useTranslation();

  return (
    <>
      <MarketingSeo title="امکانات" description="امکانات باتورو: مدیریت خودروها، رانندگان، مأموریت‌ها، اپ راننده و دیسپچ، نوبت‌دهی عادلانه، نقشه‌ی ناوگان، سوخت و هزینه، نگهداری و سرویس، و تحلیل هوشمند ناوگان." />
      <PageIntro
        eyebrow="امکانات"
        title="هرآنچه برای اداره‌ی ناوگان لازم دارید"
        description="از ثبت خودرو و راننده تا مأموریت، اپ راننده، هزینه، نگهداری و گزارش مدیریتی؛ همه در یک سامانه."
      />

      {FEATURE_SECTIONS.map((section) => (
        <FeatureShowcaseSection key={section.id} {...section} />
      ))}

      <MarketingSection id="more-features" background="light" labelledBy="more-features-title">
        <SectionHeading id="more-features-title" sx={{ color: MK.navy, textAlign: 'center', mb: 5 }}>
          امکانات بیشتر
        </SectionHeading>
        <Box
          component="ul"
          sx={{ listStyle: 'none', p: 0, m: 0, display: 'grid', gap: 2.5, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr', md: 'repeat(3, 1fr)' } }}
        >
          {MORE_FEATURES.map((item) => (
            <Box component="li" key={item.title} sx={{ p: 3, borderRadius: 3, bgcolor: MK.white, borderInlineStart: `4px solid ${MK.teal}` }}>
              <Typography component="h3" sx={{ fontSize: 21, fontWeight: 800, color: MK.navy, mb: 1 }}>
                {t(item.title)}
              </Typography>
              <Typography sx={{ fontSize: 17, lineHeight: 1.65, color: MK.textMuted }}>{t(item.text)}</Typography>
            </Box>
          ))}
        </Box>
      </MarketingSection>

      <FinalCtaSection />
    </>
  );
};

export default memo(FeaturesPage);
