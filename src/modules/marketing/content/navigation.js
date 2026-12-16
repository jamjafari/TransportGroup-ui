import { CONTACT_TOPICS, contactHref } from '../config/marketingConfig';

// ✅ پیوندهای سربرگ و پانویس صفحه‌ی تجاری. همه به مسیر واقعی می‌روند (هیچ پیوند بی‌عمل).
export const NAV_LINKS = [
  { to: '/features', label: 'امکانات' },
  { to: '/pricing', label: 'تعرفه‌ها' },
  { to: '/partners', label: 'همکاری در فروش' },
  { to: '/demo', label: 'دموی تعاملی' },
  { to: '/contact', label: 'تماس با ما' },
];

export const FOOTER_GROUPS = [
  {
    title: 'محصول',
    links: [
      { to: '/features', label: 'امکانات' },
      { to: '/pricing', label: 'تعرفه‌ها' },
      { to: '/demo', label: 'دموی تعاملی' },
      { to: '/login', label: 'ورود به سامانه' },
    ],
  },
  {
    title: 'شرکت',
    links: [
      { to: '/partners', label: 'برنامه‌ی همکاری در فروش' },
      { to: '/contact', label: 'تماس با ما' },
      { to: contactHref(CONTACT_TOPICS.DEMO), label: 'درخواست دمو' },
    ],
  },
  {
    title: 'قوانین',
    links: [
      { to: '/privacy', label: 'حریم خصوصی' },
      { to: '/terms', label: 'شرایط استفاده' },
    ],
  },
];
