import { memo } from 'react';

import { Box, Stack, ToggleButton, ToggleButtonGroup, Typography } from '@mui/material';
import EmailOutlinedIcon from '@mui/icons-material/EmailOutlined';
import PhoneOutlinedIcon from '@mui/icons-material/PhoneOutlined';
import PlayCircleOutlineIcon from '@mui/icons-material/PlayCircleOutline';
import { useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';

import { CONTACT_TOPICS, HAS_SALES_CONTACT, SALES_CONTACT, mailtoHref, telHref } from '../config/marketingConfig';
import MarketingButton from '../components/MarketingButton';
import MarketingSeo from '../components/MarketingSeo';
import PageIntro from '../components/PageIntro';
import { MarketingSection } from '../components/MarketingSection';
import { MK } from '../theme/marketingPalette';
import LeadRequestForm from '../components/LeadRequestForm';

// موضوع ⇐ عنوان و موضوع ایمیل
const TOPICS = [
  { id: CONTACT_TOPICS.TRIAL, label: 'دوره‌ی آزمایشی رایگان', subject: 'درخواست دوره‌ی آزمایشی باتورو', text: 'مشخصات سازمان را بفرستید تا حساب آزمایشی یک‌ماهه‌ی رایگان برایتان ساخته شود و نام کاربری و رمز را دریافت کنید.' },
  { id: CONTACT_TOPICS.DEMO, label: 'درخواست دمو', subject: 'درخواست دموی باتورو', text: 'یک جلسه‌ی آشنایی با باتورو برای ناوگان خودتان هماهنگ کنید.' },
  { id: CONTACT_TOPICS.SALES, label: 'مشاوره و فروش', subject: 'درخواست مشاوره‌ی باتورو', text: 'درباره‌ی نیاز ناوگان، طرح مناسب و راه‌اندازی با تیم فروش صحبت کنید.' },
  { id: CONTACT_TOPICS.QUOTE, label: 'پیش‌فاکتور', subject: 'درخواست پیش‌فاکتور باتورو', text: 'تعداد خودروها و کاربران را بگویید تا پیش‌فاکتور طرح مناسب برایتان ارسال شود.' },
  { id: CONTACT_TOPICS.REGISTER, label: 'ثبت‌نام سازمان', subject: 'درخواست ثبت‌نام سازمان در باتورو', text: 'حساب سازمان شما پس از هماهنگی با تیم باتورو ساخته و راه‌اندازی می‌شود.' },
  { id: CONTACT_TOPICS.PARTNER, label: 'همکاری در فروش', subject: 'درخواست همکاری در فروش باتورو', text: 'برای آشنایی با برنامه‌ی همکاری و قرارداد آن با ما تماس بگیرید.' },
];

// ✅ /contact — تماس با فروش: تلفن و ایمیل فروش از env (VITE_SALES_PHONE / VITE_SALES_EMAIL) با موضوع آماده،
// و فرم ثبت درخواست که در بخش «سرنخ‌ها» ثبت می‌شود (فاز ۳ ماژول فروش).
const ContactPage = () => {
  const { t } = useTranslation();
  const [params, setParams] = useSearchParams();
  const topic = TOPICS.find((item) => item.id === params.get('topic')) ?? TOPICS[0];

  const chooseTopic = (_, value) => {
    if (value) setParams({ topic: value }, { replace: true });
  };

  const mailto = mailtoHref(t(topic.subject));
  const tel = telHref();

  return (
    <>
      <MarketingSeo title="تماس با ما" description="برای درخواست دمو، مشاوره، پیش‌فاکتور، ثبت‌نام سازمان یا همکاری در فروش با تیم باتورو تماس بگیرید." />
      <PageIntro
        eyebrow="تماس با ما"
        title="با تیم باتورو در ارتباط باشید"
        description="موضوع درخواست خود را انتخاب کنید و از راه تلفن یا ایمیل با ما تماس بگیرید."
      />

      <MarketingSection id="contact" background="white" labelledBy="contact-topic-title">
        <Box sx={{ maxWidth: 860, mx: 'auto' }}>
          <Typography id="contact-topic-title" component="h2" sx={{ fontSize: 24, fontWeight: 800, color: MK.navy, mb: 2 }}>
            {t('موضوع درخواست')}
          </Typography>

          <ToggleButtonGroup
            exclusive
            value={topic.id}
            onChange={chooseTopic}
            aria-labelledby="contact-topic-title"
            sx={{ flexWrap: 'wrap', gap: 1, '& .MuiToggleButton-root': { border: `1px solid ${MK.border} !important`, borderRadius: '10px !important', px: 2, color: MK.text } , '& .Mui-selected': { bgcolor: `${MK.navy} !important`, color: `${MK.white} !important` } }}
          >
            {TOPICS.map((item) => (
              <ToggleButton key={item.id} value={item.id}>
                {t(item.label)}
              </ToggleButton>
            ))}
          </ToggleButtonGroup>

          <Box sx={{ mt: 4, p: { xs: 3, md: 4 }, borderRadius: 3, bgcolor: MK.paleBlue }}>
            <Typography component="h3" sx={{ fontSize: 26, fontWeight: 800, color: MK.navy, mb: 1 }}>
              {t(topic.label)}
            </Typography>
            <Typography sx={{ fontSize: 19, lineHeight: 1.7, color: MK.textMuted, mb: 3 }}>{t(topic.text)}</Typography>

            {HAS_SALES_CONTACT ? (
              <Stack direction={{ xs: 'column', sm: 'row' }} spacing={1.5} flexWrap="wrap" useFlexGap>
                {tel && (
                  <MarketingButton href={tel} startIcon={<PhoneOutlinedIcon sx={{ marginInlineEnd: 0.5 }} />}>
                    <Box component="span" sx={{ direction: 'ltr', unicodeBidi: 'isolate' }}>{SALES_CONTACT.phone}</Box>
                  </MarketingButton>
                )}
                {mailto && (
                  <MarketingButton href={mailto} tone="secondary" startIcon={<EmailOutlinedIcon sx={{ marginInlineEnd: 0.5 }} />}>
                    <Box component="span" sx={{ direction: 'ltr', unicodeBidi: 'isolate' }}>{SALES_CONTACT.email}</Box>
                  </MarketingButton>
                )}
              </Stack>
            ) : (
              <Typography role="status" sx={{ fontSize: 18, fontWeight: 700, color: MK.text }}>
                {t('اطلاعات تماس تیم فروش به‌زودی در این صفحه اعلام می‌شود.')}
              </Typography>
            )}
          </Box>

          <Box sx={{ mt: 4, p: { xs: 3, md: 4 }, borderRadius: 3, border: `1px solid ${MK.border}` }}>
            <Typography id="contact-form-title" component="h3" sx={{ fontSize: 24, fontWeight: 800, color: MK.navy, mb: 1 }}>
              {t('ثبت درخواست')}
            </Typography>
            <Typography sx={{ fontSize: 17, color: MK.textMuted, mb: 3 }}>
              {t('مشخصات را بنویسید تا کارشناسان فروش با شما تماس بگیرند.')}
            </Typography>
            <LeadRequestForm topic={topic.id} />
          </Box>

          <Stack direction={{ xs: 'column', sm: 'row' }} spacing={2} alignItems={{ sm: 'center' }} sx={{ mt: 5, p: 3, borderRadius: 3, bgcolor: MK.paleGreen }}>
            <Typography sx={{ fontSize: 19, flexGrow: 1 }}>{t('تا پاسخ ما، می‌توانید همین حالا دموی تعاملی باتورو را ببینید.')}</Typography>
            <MarketingButton to="/demo" tone="secondary" startIcon={<PlayCircleOutlineIcon sx={{ marginInlineEnd: 0.5 }} />}>
              {t('مشاهده دموی تعاملی')}
            </MarketingButton>
          </Stack>
        </Box>
      </MarketingSection>
    </>
  );
};

export default memo(ContactPage);
