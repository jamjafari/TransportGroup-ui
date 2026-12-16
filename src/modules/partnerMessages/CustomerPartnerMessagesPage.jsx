import { memo, useCallback, useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';

import { Alert, Box, Paper, Stack, Typography } from '@mui/material';

import { customerPartnerMessaging } from '@/modules/messaging/api/messagingApi';
import ConversationPanel from '@/modules/messaging/components/ConversationPanel';
import PushToggle from '@/modules/messaging/components/PushToggle';

// ✅ مدیر سازمانِ مشتری ⇄ بازاریاب سازمان (فقط درون برنامه)
const CustomerPartnerMessagesPage = () => {
  const { t } = useTranslation();
  const [context, setContext] = useState(null);

  useEffect(() => {
    let active = true;
    customerPartnerMessaging.context().then((response) => {
      if (active && response.success) setContext(response.data);
    });
    return () => {
      active = false;
    };
  }, []);

  const markRead = useCallback(() => customerPartnerMessaging.markRead(), []);

  return (
    <Box sx={{ p: { xs: 1, md: 2 }, maxWidth: 820, mx: 'auto' }}>
      <Stack direction="row" alignItems="center" justifyContent="space-between" flexWrap="wrap" gap={1} mb={2}>
        <Box>
          <Typography variant="h6" fontWeight={700}>{t('پیام با بازاریاب')}</Typography>
          {context?.partnerName && (
            <Typography variant="body2" color="text.secondary">{context.partnerName}</Typography>
          )}
        </Box>
        {context?.hasPartner && <PushToggle app="admin" />}
      </Stack>

      {context && !context.hasPartner ? (
        <Alert severity="info">
          {t('سازمان شما بازاریاب (نماینده‌ی فروش) ندارد. برای پشتیبانی از راه‌های تماس سایت استفاده کنید.')}
        </Alert>
      ) : context && (
        <Paper variant="outlined" sx={{ p: 2, height: { md: '70vh' }, display: 'flex', flexDirection: 'column' }}>
          <ConversationPanel
            load={customerPartnerMessaging.list}
            send={customerPartnerMessaging.send}
            markRead={markRead}
            incoming="partner"
            mine="customer"
            namedFrom={['customer']}
            maxLength={context.maxBodyLength}
            readOnly={!context.canSend}
            readOnlyText={t('همکاری بازاریاب با سازمان شما پایان یافته است؛ تاریخچه فقط خواندنی است.')}
            notice={t('این گفت‌وگو بین مدیر سازمان شما و بازاریاب است و پشتیبانی پلتفرم برای رسیدگی به اختلاف می‌تواند آن را ببیند.')}
            emptyText={t('هنوز پیامی با بازاریاب رد و بدل نشده است.')}
            sx={{ flexGrow: 1 }}
          />
        </Paper>
      )}
    </Box>
  );
};

export default memo(CustomerPartnerMessagesPage);
