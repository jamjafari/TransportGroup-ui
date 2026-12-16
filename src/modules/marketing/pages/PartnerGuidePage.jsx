import { useTranslation } from 'react-i18next';

import { Box, Stack, Typography } from '@mui/material';

import MarketingButton from '../components/MarketingButton';
import MarketingSeo from '../components/MarketingSeo';
import PageIntro from '../components/PageIntro';
import { MarketingSection } from '../components/MarketingSection';
import { MK } from '../theme/marketingPalette';

const Section = ({ id, title, children }) => (
  <Box component="section" id={id} sx={{ scrollMarginTop: 90 }}>
    <Typography component="h2" sx={{ fontSize: { xs: 22, md: 26 }, fontWeight: 800, color: MK.navy, mb: 1.5 }}>
      {title}
    </Typography>
    <Stack spacing={1.5}>{children}</Stack>
  </Box>
);

const P = ({ children }) => (
  <Typography sx={{ fontSize: 17, lineHeight: 1.8, color: MK.text }}>{children}</Typography>
);

const Card = ({ title, text }) => (
  <Box sx={{ p: 2.5, borderRadius: 3, bgcolor: MK.light, height: '100%' }}>
    <Typography sx={{ fontWeight: 800, color: MK.navy, mb: 0.75 }}>{title}</Typography>
    <Typography sx={{ fontSize: 15.5, lineHeight: 1.7, color: MK.textMuted }}>{text}</Typography>
  </Box>
);

// ✅ فاز ۱۱: راهنمای شروع کار بازاریاب — پورسانت، رشد، رقابت و استفاده از هوش مصنوعی
const PartnerGuidePage = () => {
  const { t } = useTranslation();

  return (
    <>
      <MarketingSeo title="راهنمای همکاری در فروش" description="راهنمای شروع کار بازاریاب باتورو: مدل پورسانت، مسیر رشد، رقابت ماهانه و استفاده از هوش مصنوعی در فروش." />
      <PageIntro
        eyebrow="راهنمای همکاری"
        title="از معرفی تا اولین پورسانت"
        description="این راهنما نشان می‌دهد همکاری چطور شروع می‌شود، پورسانت چگونه محاسبه می‌شود، چطور رشد می‌کنید و چطور از هوش مصنوعی برای فروش بهتر استفاده کنید."
      >
        <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} justifyContent="center" sx={{ mt: 4 }}>
          <MarketingButton to="/partners/apply">{t('شروع همکاری در فروش')}</MarketingButton>
          <MarketingButton to="/partners/status" tone="secondary">{t('پیگیری درخواست')}</MarketingButton>
        </Stack>
      </PageIntro>

      <MarketingSection background="white">
        <Stack spacing={5} sx={{ maxWidth: 900, mx: 'auto' }}>
          <Section id="steps" title={t('۱. همکاری چگونه شروع می‌شود؟')}>
            <P>{t('فرم درخواست همکاری را پر می‌کنید. تیم فروش درخواست را بررسی می‌کند و پس از تأیید، حساب شما فعال می‌شود. در قرارداد همکاری، نوع همکاری، نرخ پورسانت و شرایط پرداخت تعیین می‌شود.')}</P>
            <P>{t('پس از فعال شدن حساب، لینک معرفی و کد اختصاصی شما در پنل بازاریاب ساخته می‌شود؛ همان لینک را برای شرکت‌های آشنا می‌فرستید یا سرنخ را خودتان در پنل ثبت می‌کنید.')}</P>
          </Section>

          <Section id="commission" title={t('۲. پورسانت شما چگونه محاسبه می‌شود؟')}>
            <P>{t('پورسانت بر اساس قرارداد همکاری شماست و نرخ‌ها در همان قرارداد و در پنل بازاریاب نمایش داده می‌شوند. مدل کلی شامل پورسانت فروش اولیه، پورسانت تمدید سالانه (تا سقف ماه‌های توافقی) و پورسانت افزونه‌هاست.')}</P>
            <P>{t('پورسانت فقط پس از پرداخت واقعی مشتری و پس از مهلت نگهداری (برای امکان استرداد) قابل پرداخت می‌شود. اگر پرداخت مشتری مسترد شود، ردیف برگشتی ثبت می‌شود و از مانده کم می‌شود.')}</P>
            <Box sx={{ p: 2, borderRadius: 2, border: `1px solid ${MK.border}`, bgcolor: MK.white }}>
              <Typography sx={{ fontSize: 15.5, color: MK.textMuted }}>
                {t('مبلغ و وضعیت هر پورسانت، مانده‌ی قابل پرداخت و درخواست تسویه، همه در تب «پورسانت‌های من» پنل بازاریاب است.')}
              </Typography>
            </Box>
          </Section>

          <Section id="growth" title={t('۳. مسیر رشد و نشان‌ها')}>
            <P>{t('نشان شما بر اساس مجموع پورسانت ۱۲ ماه اخیر محاسبه می‌شود: برنز، نقره و طلا. آستانه‌ها توسط مدیر فروش تنظیم می‌شوند و در پنل، مبلغ باقی‌مانده تا نشان بعدی را می‌بینید.')}</P>
            <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: 'repeat(3, 1fr)' } }}>
              <Card title={t('برنز')} text={t('شروع مسیر؛ با اولین فروش‌ها و سرنخ‌های تبدیل‌شده، پایه‌ی پورسانت شما ساخته می‌شود.')} />
              <Card title={t('نقره')} text={t('با رسیدن به آستانه‌ی نقره، در تابلوی رقابت بالاتر دیده می‌شوید و مسیر رشد شما مشخص‌تر است.')} />
              <Card title={t('طلا')} text={t('بالاترین سطح؛ نشانه‌ی عملکرد پایدار در فروش و تمدید اشتراک سازمان‌ها.')} />
            </Box>
          </Section>

          <Section id="competition" title={t('۴. رقابت با دیگر بازاریابان')}>
            <P>{t('هر ماه، تابلوی رقابت بر اساس پورسانت کسب‌شده در همان ماه مرتب می‌شود. رتبه و مبلغ شما و ده نفر اول نمایش داده می‌شود؛ نام سایر بازاریابان برای حفظ حریم خصوصی نیمه‌پنهان است.')}</P>
            <P>{t('هدف رقابت، شفافیت و انگیزه است، نه افشای اطلاعات تجاری. تابلو فقط بین بازاریابان فعال دیده می‌شود.')}</P>
          </Section>

          <Section id="ai" title={t('۵. از هوش مصنوعی برای فروش بهتر استفاده کنید')}>
            <P>{t('باتورو قابلیت‌های هوش مصنوعی دارد که گفت‌وگو با مشتری را ساده‌تر می‌کند: دستیار پاسخ‌گویی و تحلیل، ورود اطلاعات از فایل‌های Excel با کمک هوش مصنوعی، و گزارش‌های مدیریتی برای نشان دادن ارزش به سازمان.')}</P>
            <Box sx={{ display: 'grid', gap: 2, gridTemplateColumns: { xs: '1fr', sm: '1fr 1fr' } }}>
              <Card title={t('در دمو چه نشان دهید؟')} text={t('کاهش کار دستی ورود اطلاعات، گزارش مصرف سوخت و مأموریت، و پاسخ سریع به پرسش‌های مدیر ناوگان با دستیار هوشمند.')} />
              <Card title={t('چطور شروع کنید؟')} text={t('یک شرکت آشنا را به دموی عمومی دعوت کنید، نیاز اصلی‌اش را یادداشت کنید و همان را در سرنخ ثبت کنید تا پیگیری تیم فروش دقیق‌تر باشد.')} />
            </Box>
            <Box>
              <MarketingButton to="/demo" tone="secondary">{t('دیدن دموی محصول')}</MarketingButton>
            </Box>
          </Section>

          <Section id="checklist" title={t('۶. چک‌لیست شروع کار')}>
            <P>{t('این چهار قدم را در پنل بازاریاب کامل کنید: پروفایل و شماره شبا، قرارداد فعال، ثبت اولین سرنخ، و تبدیل اولین سرنخ به سازمان مشتری. پیشرفت هر قدم در داشبورد نشان داده می‌شود.')}</P>
          </Section>

          <Section id="faq" title={t('۷. پرسش‌های پرتکرار')}>
            <Card title={t('آیا درآمد ثابت دارد؟')} text={t('نه. همکاری در فروش بر اساس پورسانت است و درآمد تضمینی نیست؛ نرخ و شرایط در قرارداد همکاری مشخص می‌شود.')} />
            <Card title={t('چه زمانی پرداخت می‌شود؟')} text={t('پس از پرداخت مشتری و پایان مهلت نگهداری، پورسانت «قابل پرداخت» می‌شود. درخواست تسویه را از پنل ثبت می‌کنید و تیم مالی آن را بررسی می‌کند.')} />
            <Card title={t('اگر درخواستم رد شود چه می‌شود؟')} text={t('دلیل رد در صفحه‌ی پیگیری نمایش داده می‌شود. در صورت رفع مشکل می‌توانید دوباره درخواست دهید؛ درخواست ردشده مانع درخواست جدید نیست.')} />
            <Card title={t('اطلاعات من چه می‌شود؟')} text={t('اطلاعات فقط برای بررسی همکاری و تماس تیم فروش استفاده می‌شود. رمز عبور فقط هش‌شده ذخیره می‌شود و در تابلوی رقابت نام‌ها نیمه‌پنهان است.')} />
          </Section>

          <Box sx={{ textAlign: 'center', pt: 2 }}>
            <MarketingButton to="/partners/apply">{t('همین حالا درخواست بدهید')}</MarketingButton>
          </Box>
        </Stack>
      </MarketingSection>
    </>
  );
};

export default PartnerGuidePage;
