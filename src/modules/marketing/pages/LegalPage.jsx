import { memo } from 'react';

import { Box, Typography } from '@mui/material';
import { Link as RouterLink } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import MarketingSeo from '../components/MarketingSeo';
import PageIntro from '../components/PageIntro';
import { MarketingSection } from '../components/MarketingSection';
import { MK } from '../theme/marketingPalette';

// ✅ خلاصه‌ی حریم خصوصی و شرایط استفاده، فقط بر اساس رفتار واقعی سامانه.
// متن حقوقی کامل باید توسط مشاور حقوقی تهیه و جایگزین شود (docs/Marketing-Site.md).
const CONTENT = {
  privacy: {
    title: 'حریم خصوصی',
    description: 'خلاصه‌ی نحوه‌ی نگهداری و حفاظت از اطلاعات سازمان‌ها در باتورو.',
    items: [
      { title: 'جدا بودن اطلاعات هر سازمان', text: 'اطلاعات هر سازمان جدا نگهداری می‌شود و کاربران یک سازمان به اطلاعات سازمان دیگر دسترسی ندارند.' },
      { title: 'دسترسی بر اساس نقش', text: 'هر کاربر فقط بخش‌هایی را می‌بیند که مدیر سازمان برای نقش او مجاز کرده است.' },
      { title: 'هوش مصنوعی و انتقال داده', text: 'تحلیل هوشمند اولویت را به مدل داخلی می‌دهد. ارسال داده به سرویس هوش مصنوعی خارجی فقط وقتی انجام می‌شود که مدیر سامانه و سازمان آن را مجاز کرده باشند.' },
      { title: 'موقعیت مکانی', text: 'موقعیت خودروها فقط برای خودروهای در مأموریت و از گوشی راننده یا دستگاه GPS ثبت‌شده‌ی سازمان دریافت می‌شود.' },
      { title: 'دموی عمومی', text: 'دموی تعاملی فقط داده‌ی ساختگی دارد و به اطلاعات هیچ مشتری‌ای متصل نیست.' },
    ],
  },
  terms: {
    title: 'شرایط استفاده',
    description: 'خلاصه‌ی شرایط استفاده از سامانه‌ی باتورو.',
    items: [
      { title: 'حساب سازمان', text: 'حساب هر سازمان پس از هماهنگی با تیم باتورو ساخته می‌شود و مدیر سازمان کاربران آن را تعریف می‌کند.' },
      { title: 'اشتراک', text: 'استفاده از سامانه با اشتراک فعال امکان‌پذیر است؛ طرح و مدت اشتراک در قرارداد هر سازمان تعیین می‌شود.' },
      { title: 'مسئولیت اطلاعات', text: 'صحت اطلاعاتی که کاربران هر سازمان ثبت می‌کنند بر عهده‌ی همان سازمان است.' },
      { title: 'افزونه‌های اختیاری', text: 'قابلیت‌هایی مانند تحلیل هوشمند و اتصال GPS جداگانه و بر اساس قرارداد فعال می‌شوند.' },
    ],
  },
};

const LegalPage = ({ kind }) => {
  const { t } = useTranslation();
  const page = CONTENT[kind] ?? CONTENT.privacy;

  return (
    <>
      <MarketingSeo title={page.title} description={page.description} />
      <PageIntro title={page.title} description={page.description} />
      <MarketingSection id={kind} background="white" labelledBy="page-title">
        <Box component="article" sx={{ maxWidth: 820, mx: 'auto' }}>
          {page.items.map((item) => (
            <Box key={item.title} sx={{ mb: 4 }}>
              <Typography component="h2" sx={{ fontSize: 24, fontWeight: 800, color: MK.navy, mb: 1 }}>
                {t(item.title)}
              </Typography>
              <Typography sx={{ fontSize: 19, lineHeight: 1.8, color: MK.text }}>{t(item.text)}</Typography>
            </Box>
          ))}
          <Typography sx={{ fontSize: 17, color: MK.textMuted, mt: 6, pt: 3, borderTop: `1px solid ${MK.border}` }}>
            {t('این صفحه خلاصه‌ای از اصول کار باتوروست و جایگزین قرارداد هر سازمان نمی‌شود.')}
          </Typography>
          <Box component={RouterLink} to="/contact" sx={{ display: 'inline-block', mt: 1.5, color: MK.blue, fontWeight: 700, fontSize: 17 }}>
            {t('پرسشی دارید؟ با ما تماس بگیرید')}
          </Box>
        </Box>
      </MarketingSection>
    </>
  );
};

export default memo(LegalPage);
