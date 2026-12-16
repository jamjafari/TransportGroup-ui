import { memo, useState } from 'react';

import {
  Box,
  Button,
  Dialog,
  DialogActions,
  DialogContent,
  DialogTitle,
  Grid,
  Paper,
  Stack,
  Typography,
} from '@mui/material';
import EventAvailableIcon from '@mui/icons-material/EventAvailable';
import SupportAgentIcon from '@mui/icons-material/SupportAgent';
import WorkspacePremiumIcon from '@mui/icons-material/WorkspacePremium';
import BusinessIcon from '@mui/icons-material/Business';

import { Link as RouterLink } from 'react-router-dom';

import i18n from '@/i18n';
import { CONTACT_TOPICS, MARKETING_ENABLED, contactHref } from '@/modules/marketing/config/marketingConfig';

import { SALES_CONTACT } from '../config/demoMapConfig';

// ✅ هر اقدام به صفحه‌ی موجود سایت تجاری می‌رود (تماس با موضوع آماده، یا پلن‌ها)
const ACTIONS = [
  { id: 'live-demo', title: 'درخواست دموی زنده', text: 'یک جلسه‌ی آنلاین با کارشناس ما برای ناوگان خودتان رزرو کنید.', icon: EventAvailableIcon, to: contactHref(CONTACT_TOPICS.DEMO) },
  { id: 'sales', title: 'تماس با فروش', text: 'درباره‌ی نیازهای سازمان و قیمت‌گذاری با تیم فروش صحبت کنید.', icon: SupportAgentIcon, to: contactHref(CONTACT_TOPICS.SALES) },
  { id: 'plans', title: 'مشاهده‌ی پلن‌های اشتراک', text: 'پلن مناسب با تعداد خودرو و کاربران خود را انتخاب کنید.', icon: WorkspacePremiumIcon, to: '/pricing' },
  { id: 'register', title: 'ثبت‌نام سازمان', text: 'سازمان خود را ثبت کنید و ناوگان واقعی خود را مدیریت کنید.', icon: BusinessIcon, to: contactHref(CONTACT_TOPICS.REGISTER) },
];

// ✅ اقدام‌های تبدیل بازدیدکننده به مشتری: صفحه‌های سایت تجاری (تماس با موضوع، پلن‌ها).
// در نسخه‌ی اینترانت (بدون سایت تجاری) همان پنجره‌ی اطلاعات تماس فروش باز می‌شود.
// هیچ مشتری یا اشتراکی به‌صورت خودکار ساخته نمی‌شود.
const DemoConversionPanel = () => {
  const [action, setAction] = useState(null);
  const hasContact = Boolean(SALES_CONTACT.phone || SALES_CONTACT.email);

  return (
    <Paper variant="outlined" sx={{ p: { xs: 2, md: 3 }, borderRadius: 2 }}>
      <Typography variant="h6" fontWeight={800}>
        {i18n.t('آماده‌اید ناوگان خودتان را همین‌طور مدیریت کنید؟')}
      </Typography>
      <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
        {i18n.t('آنچه دیدید با داده‌ی ساختگی بود؛ با باتورو همین داشبورد را برای خودروها و رانندگان واقعی خود خواهید داشت.')}
      </Typography>

      <Grid container spacing={1.5}>
        {ACTIONS.map(({ id, title, text, icon: Icon, to }) => (
          <Grid key={id} size={{ xs: 12, sm: 6, md: 3 }}>
            <Box sx={{ p: 1.5, height: '100%', border: '1px solid', borderColor: 'divider', borderRadius: 1.5, display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Stack direction="row" alignItems="center" spacing={1}>
                <Icon color="primary" />
                <Typography variant="subtitle2" fontWeight={700}>{i18n.t(title)}</Typography>
              </Stack>
              <Typography variant="caption" color="text.secondary" sx={{ flexGrow: 1 }}>{i18n.t(text)}</Typography>
              <Button
                size="small"
                variant={id === 'live-demo' ? 'contained' : 'outlined'}
                {...(MARKETING_ENABLED ? { component: RouterLink, to } : { onClick: () => setAction(title) })}
              >
                {i18n.t(title)}
              </Button>
            </Box>
          </Grid>
        ))}
      </Grid>

      <Dialog open={Boolean(action)} onClose={() => setAction(null)} maxWidth="xs" fullWidth>
        <DialogTitle>{action ? i18n.t(action) : ''}</DialogTitle>
        <DialogContent>
          {hasContact ? (
            <Stack spacing={1}>
              <Typography variant="body2">{i18n.t('برای ادامه با تیم فروش باتورو تماس بگیرید:')}</Typography>
              {SALES_CONTACT.phone && (
                <Typography variant="body1" fontWeight={700} dir="ltr">{SALES_CONTACT.phone}</Typography>
              )}
              {SALES_CONTACT.email && (
                <Typography variant="body1" fontWeight={700} dir="ltr">{SALES_CONTACT.email}</Typography>
              )}
            </Stack>
          ) : (
            <Typography variant="body2">
              {i18n.t('اطلاعات تماس فروش به‌زودی در این بخش قرار می‌گیرد.')}
            </Typography>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setAction(null)}>{i18n.t('بستن')}</Button>
        </DialogActions>
      </Dialog>
    </Paper>
  );
};

export default memo(DemoConversionPanel);
