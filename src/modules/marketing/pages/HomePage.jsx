import { memo } from 'react';
import { useTranslation } from 'react-i18next';

import { Box } from '@mui/material';

import Band from '../components/bands/Band';
import BandNav from '../components/bands/BandNav';
import DemoShowcase from '../components/bands/DemoShowcase';
import FullScreen from '../components/bands/FullScreen';
import MarketingButton from '../components/MarketingButton';
import MarketingSeo from '../components/MarketingSeo';
import { CONTACT_TOPICS, contactHref } from '../config/marketingConfig';
import { SCREENSHOTS } from '../content/screenshots';
import PartnersSection from '../sections/PartnersSection';
import PricingSection from '../sections/PricingSection';

// ✅ صفحه‌ی اول تجاری (/) — بازنویسی ۱۴۰۵/۰۹ بر اساس طرح Images/banners-export:
// هر ردیف یک صفحه‌ی کامل نمایشگر با رنگ و نوار خودروی خودش، تصویر در یک سو و متنی که هنگام رسیدن به آن صفحه
// از بالا/پایین/دو سو وارد می‌شود؛ نشانه‌ی بخش بعد در پایین هر صفحه و نقطه‌های بخش‌ها در کنار صفحه.
// تصاویر: nav-road / fuel-log / repair-log (تصاویر متحرک طرح)، و دو نمایش گیف‌مانند جدول‌ها و نمودارهای دموی واقعی.
// هر ادعا با قابلیت واقعی برنامه منطبق است (همان قاعده‌ی content/homeSections.js).
const B = `${import.meta.env.BASE_URL}marketing/banners/`;

const Illustration = memo(({ src, alt }) => {
  const { t } = useTranslation();
  return (
    <Box
      component="img"
      src={src}
      alt={t(alt)}
      loading="lazy"
      decoding="async"
      sx={{ display: 'block', width: '100%', aspectRatio: '1 / 1', objectFit: 'cover', borderRadius: 3, bgcolor: 'var(--card)', boxShadow: '0 22px 50px rgba(0,0,0,.28)' }}
    />
  );
});
Illustration.displayName = 'Illustration';

const Screenshot = memo(({ image, ratio }) => {
  const { t } = useTranslation();
  return (
    <Box
      component="img"
      src={image.src}
      alt={t(image.alt)}
      loading="lazy"
      decoding="async"
      sx={{
        display: 'block', width: 'auto', maxWidth: '100%', mx: 'auto', aspectRatio: ratio, objectFit: 'contain', borderRadius: 3,
        // تصویر بلند (عمودی) از یک صفحه بیرون نزند
        maxHeight: { md: 'calc(100svh - 76px - var(--strip-height) - 170px)' },
        bgcolor: '#fff', boxShadow: '0 22px 50px rgba(0,0,0,.28)',
      }}
    />
  );
});
Screenshot.displayName = 'Screenshot';

const NAV = [
  { id: 'start', label: 'مدیریت ناوگان' },
  { id: 'fuel', label: 'سوخت‌گیری' },
  { id: 'invoices', label: 'فاکتور خرید و تعمیر' },
  { id: 'tables', label: 'جدول‌ها' },
  { id: 'charts', label: 'نمودارها' },
  { id: 'driver-app', label: 'اپ راننده و دیسپچ' },
  { id: 'missions', label: 'مأموریت و نگهداری' },
  { id: 'pricing-screen', label: 'تعرفه‌ها' },
  { id: 'partners-screen', label: 'همکاری' },
  { id: 'get-started', label: 'شروع' },
];

const HomePage = () => {
  const { t } = useTranslation();
  const trial = (tone) => <MarketingButton to={contactHref(CONTACT_TOPICS.TRIAL)} tone={tone}>{t('درخواست دوره‌ی آزمایشی رایگان')}</MarketingButton>;
  const demo = (tone) => <MarketingButton to="/demo" tone={tone}>{t('دیدن دموی زنده')}</MarketingButton>;

  return (
    <>
      <MarketingSeo description="باتورو، سامانه‌ی یکپارچه‌ی مدیریت ناوگان: خودروها، رانندگان، مأموریت‌ها، اپ راننده و دیسپچ، سوخت، فاکتور و هزینه‌ها و نگهداری در یک پلتفرم، با دوره‌ی آزمایشی و دموی تعاملی رایگان." />
      <BandNav items={NAV} />

      <Band
        id="start" tone="navy" strip="pickups" titleAs="h1" mediaSide="start" from="top" nextId="fuel"
        media={<Illustration src={`${B}nav-road.webp`} alt="خودروی ناوگان در جاده و نقشه‌ی مسیریابی داخل خودرو که موقعیت آن را نشان می‌دهد" />}
        eyebrow="باتورو — سامانه‌ی مدیریت ناوگان"
        title="مدیریت هوشمند ناوگان، از یک نقطه"
        description="خودروها، رانندگان، مأموریت‌ها، سوخت، هزینه و نگهداری در یک پلتفرم؛ و برای راننده اپی که نقشه را در جهت حرکت می‌چرخاند و موقعیت را حتی بی‌اینترنت می‌فرستد."
        bullets={[
          'نقشه‌ی چرخان در جهت حرکت: زوم روی جاده یا نمای کل مسیر از مبدأ تا مقصد',
          'موقعیت زنده‌ی خودروهای در مأموریت از گوشی راننده یا GPS (از طریق Traccar)',
          'اپ راننده و دیسپچ بدون فروشگاه برنامه؛ نصب از مرورگر',
        ]}
        actions={<>{trial('light')}{demo('lightOutline')}</>}
      />

      <Band
        id="fuel" tone="sand" strip="trucks" mediaSide="end" from="start" nextId="invoices"
        media={<Illustration src={`${B}fuel-log.webp`} alt="راننده در جایگاه سوخت و اپ باتورو که خودرو، کیلومتر، تاریخ، مقدار سوخت و قیمت هر لیتر را ثبت می‌کند" />}
        eyebrow="سوخت‌گیری"
        title="سوخت‌گیری، همان‌جا کنار پمپ ثبت می‌شود"
        description="راننده فرم را در اپ پر می‌کند یا فقط می‌گوید «چهل لیتر زدم، لیتری سه هزار تومن، کیلومتر صد و بیست هزار»؛ خودرو، تاریخ، کیلومتر، مقدار و قیمت هر لیتر در فرم می‌نشیند و پیش از ثبت به او نشان داده می‌شود."
        bullets={[
          'مبلغ با هر ضریبی گفته شود («سه تومن»، «یک و نیم میلیون»، ریال) به تومانِ دقیق ثبت می‌شود',
          'کیلومتر کمتر از آخرین ثبت پذیرفته نمی‌شود',
          'هشدار سوخت‌گیری ثبت‌نشده؛ فاصله‌ی ناقص از میانگین مصرف کنار می‌رود',
          'ثبت‌های راننده تا بررسی اپراتور برجسته می‌مانند',
        ]}
        actions={<>{trial('primary')}{demo('secondary')}</>}
      />

      <Band
        id="invoices" tone="teal" strip="ambulances" mediaSide="start" from="end" nextId="tables"
        media={<Illustration src={`${B}repair-log.webp`} alt="تعمیرکار با گفتگو با دستیار، ردیف‌های فاکتور تعمیر را مستقیم در جدول ثبت می‌کند" />}
        eyebrow="فاکتور خرید و تعمیر"
        title="فاکتور را بگویید؛ ردیف‌ها خودشان در جدول می‌نشینند"
        description="ریز فاکتور تعمیرگاه و لوازم یدکی را با صدا، با چت یا با فرم وارد کنید: قطعات موتوری، لوازم جانبی، روغن و فیلتر، لاستیک و اجرت. جمع ردیف‌ها هزینه‌ی همان خودرو می‌شود و در همه‌ی گزارش‌ها می‌آید."
        bullets={[
          '«دو تا فیلتر روغن هر کدوم سیصد و پنجاه هزار» ⇐ یک ردیف با تعداد، قیمت واحد و جمع',
          'دسته‌بندی خودکار هر قلم از روی نامش، قابل اصلاح',
          'اصلاح در چت: «حذف ردیف ۲»، «حذف آخری»',
          'خواندن تصویر فاکتور با هوش مصنوعی و پر کردن فرم',
        ]}
        actions={<>{trial('light')}{demo('lightOutline')}</>}
      />

      <Band
        id="tables" tone="wine" strip="buses" mediaSide="end" from="bottom" wide nextId="charts"
        media={<DemoShowcase kind="tables" label="جدول‌های داشبورد دمو" />}
        eyebrow="جدول‌های داشبورد"
        title="نُه جدول عملیاتی، یک کلیک فاصله"
        description="وضعیت خودروها و رانندگان، آخرین مأموریت‌ها، فعالیت‌ها، هزینه‌ها و سوخت‌گیری‌ها، یادآوری بیمه و معاینه، سرویس‌های دوره‌ای و جرایم پرداخت‌نشده؛ همان جدول‌های داشبورد واقعی، با پلاک ایرانی و خروجی اکسل و PDF."
        actions={demo('light')}
        footnote="تصاویر از دموی عمومی باتورو با داده‌ی آزمایشی است."
      />

      <Band
        id="charts" tone="slate" strip="cars" mediaSide="start" from="top" wide nextId="driver-app"
        media={<DemoShowcase kind="charts" label="نمودارهای داشبورد دمو" />}
        eyebrow="نمودارها"
        title="روندها را ببینید، نه فقط عددها را"
        description="مصرف سوخت، هزینه‌های ماهیانه، مسافت طی‌شده، مأموریت‌ها و جرایم رانندگی در دوازده ماه گذشته؛ عددها گرد و مبالغ به میلیون تومان (واحد پول قابل تنظیم است)."
        actions={demo('light')}
        footnote="تصاویر از دموی عمومی باتورو با داده‌ی آزمایشی است."
      />

      <Band
        id="driver-app" tone="sand" strip="motorcycles" mediaSide="end" from="start" wide nextId="missions"
        media={<Screenshot image={SCREENSHOTS.driverApp} ratio="16 / 10" />}
        eyebrow="اپ راننده و دیسپچ"
        title="راننده و دیسپچ، همیشه در یک گفت‌وگو"
        description="مأموریت‌ها، نقشه، پیام‌ها، سوخت‌گیری و وضعیت خودرو روی گوشی راننده؛ و برای مدیر نقلیه اپ دیسپچ با نقشه‌ی خودروهای در مأموریت و صندوق پیام مشترک سازمان."
        bullets={[
          'ارسال موقعیت حتی وقتی اینترنت قطع است',
          '«خودروی من»: کارکرد، مصرف سوخت و هزینه در مقایسه با میانگین ناوگان',
          'پیام مستقیم با دیسپچ و اعلان پیام تازه روی گوشی',
        ]}
        actions={<>{trial('primary')}{demo('secondary')}</>}
      />

      <Band
        id="missions" tone="teal" strip="busRun" mediaSide="start" from="end" nextId="pricing-screen"
        media={<Screenshot image={SCREENSHOTS.missions} ratio="453 / 558" />}
        eyebrow="مأموریت، نوبت‌دهی و نگهداری"
        title="از مبدأ تا مقصد، با دید کامل"
        description="مأموریت را با خودرو، راننده و مسیر ثبت کنید و تا بازگشت دنبال کنید؛ باتورو نوبت را عادلانه پیشنهاد می‌دهد و سرویس، بیمه و معاینه را پیش از سررسید یادآوری می‌کند."
        bullets={[
          'نوبت‌دهی عادلانه: راننده و خودرویی که کمترین مسافت را رفته‌اند',
          'یادآوری سرویس دوره‌ای بر اساس کیلومتر یا تاریخ',
          'بارنامه برای باربری‌ها (امکان انتخابی)',
        ]}
        actions={<>{trial('light')}<MarketingButton to="/features" tone="lightOutline">{t('مشاهده امکانات')}</MarketingButton></>}
      />

      <FullScreen id="pricing-screen" background="warm" nextId="partners-screen">
        <PricingSection />
      </FullScreen>

      <FullScreen id="partners-screen" background="paleGreen" nextId="get-started">
        <PartnersSection />
      </FullScreen>

      <Band
        id="get-started" tone="sand" strip="batoroRun" mediaSide="end" from="bottom" wide
        media={<Screenshot image={SCREENSHOTS.dashboard} ratio="16 / 10" />}
        eyebrow="شروع با باتورو"
        title="یک ماه رایگان، روی ناوگان خودتان"
        description="باتورو را با خودروها و رانندگان خودتان امتحان کنید، یا با کارشناسان ما صحبت کنید تا راه‌اندازی را با هم شروع کنیم."
        actions={(
          <>
            {trial('primary')}
            <MarketingButton to={contactHref(CONTACT_TOPICS.DEMO)} tone="secondary">{t('درخواست دمو')}</MarketingButton>
            <MarketingButton to={contactHref(CONTACT_TOPICS.SALES)} tone="secondary">{t('تماس با فروش')}</MarketingButton>
          </>
        )}
      />
    </>
  );
};

export default memo(HomePage);
